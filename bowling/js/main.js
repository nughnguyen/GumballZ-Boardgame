// 🎳 Bowling — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action throw/next/resign). Bảng điểm công
// khai; sau mỗi cú ném hoạt hình bóng lăn + pin đổ từ lastThrow.
import {
  DEFAULT_OPTS, CHOICES, optOk,
  createGame, applyAction, viewFor, actors,
} from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'bowling', min: 1, max: 6, maxSeats: 6, allowLocal: false,
  minMsg: 'Bowling chơi 1–6 người: ném một mình, thêm máy, hoặc mời bạn vào phòng ném cùng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'solo';
let playerCount = 4;
try {
  const c = +localStorage.getItem('gumballz-bowling-count');
  if ([2, 3, 4, 6].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-bowling-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'solo' ? '🎳 Ném bóng một mình'
    : m === 'ai-easy' ? `🤖 Ném với máy Dễ (${playerCount} người)` : `🧠 Ném với máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-bowling-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-bowling-mode');
  if (['solo', 'ai-easy', 'ai-hard', 'online'].includes(sm)) setMode(sm); else setMode('solo');
} catch (e) { setMode('solo'); }

/* ---------- phòng chờ ---------- */
const LANE_LABEL = { thuong: '🛣️ Đường thường', kho: '🧊 Đường khó' };
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/6 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost || mode === 'solo' ? '' : (n < 6
    ? `<div class="row-btns"><button class="btn" id="btn-addbot-easy">🤖 Thêm máy Dễ</button><button class="btn" id="btn-addbot-hard">🧠 Thêm máy Khó</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  const seg = (key, labels) => `<div class="seg">${CHOICES[key].map(v => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}" ${dis}>${labels[v]}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🛣️ Đường băng</b>${seg('lane', LANE_LABEL)}<small>Đường khó dầu nhiều: xoáy ăn ít hơn, khó quét pin góc. Ván luôn 10 frame chuẩn.</small></div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 1 || n > 6;
  $('#wait-msg').style.display = ui2.isHost ? 'none' : '';
  $('#wait-msg').textContent = 'Đang chờ chủ phòng bắt đầu…';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net) return;
  const h = ui.net.raw;
  if (!h) return;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot-easy') h.addBot({ level: 'easy' });
  else if (b.id === 'btn-addbot-hard') h.addBot({ level: 'hard' });
  else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.v);
});
$('#btn-start-online').onclick = () => ui.isHost && ui.net.raw.start();
$('#btn-start').onclick = () => { ui.startHost(true); };

/* ---------- pin + bóng ---------- */
const PIN_SVG = `<svg viewBox="0 0 34 62" aria-hidden="true">
  <path d="M17 3c4.5 0 7 3.4 7 7.2 0 3-1.4 5.2-2.4 7.6-1.2 2.9-1.4 5.4-.6 8.6 1.2 4.8 4.6 8.4 5.6 14 .9 5-.6 10.6-2.4 15.2C22.8 58.4 20.4 59 17 59s-5.8-.6-7.2-3.4C8 51 6.5 45.4 7.4 40.4c1-5.6 4.4-9.2 5.6-14 .8-3.2.6-5.7-.6-8.6C11.4 15.4 10 13.2 10 10.2 10 6.4 12.5 3 17 3z" fill="#fffdf5" stroke="#2a2340" stroke-width="2.4"/>
  <path d="M11.6 21.5c3.6 1.4 7.2 1.4 10.8 0l.7 4.2c-4 1.5-8.2 1.5-12.2 0z" fill="#E63950"/>
</svg>`;
const pinLeft = pin => 50 + pin.x * 17;
const pinTop = pin => 80 - pin.y * 23;
function drawPins(v, standing, fallenSet) {
  $('#pins').innerHTML = v.pins.map((pin, i) => `
    <div class="bw-pin ${standing[i] ? '' : 'fallen'}" data-pin="${i}"
      style="left:${pinLeft(pin)}%;top:${pinTop(pin)}%;z-index:${10 - pin.y}">${PIN_SVG}</div>`).join('');
  if (fallenSet) {
    fallenSet.forEach(i => {
      const el = document.querySelector(`[data-pin="${i}"]`);
      if (el) el.classList.add('fallen');
    });
  }
}
function resetBall() {
  const ball = $('#ball');
  ball.classList.remove('rolling');
  ball.style.bottom = '14px';
  ball.style.transform = 'translateX(-50%) scale(1)';
  ball.style.left = (50 + (+$('#aim').value) * 0.35) + '%';
}
let animKey = '';
let animTimer = null;
function animateThrow(v) {
  const t = v.lastThrow;
  const key = [v.gid, t.pid, t.frame, t.ball, t.at].join(':');
  if (key === animKey) return;
  animKey = key;
  clearTimeout(animTimer);
  /* dựng lại pin trước cú ném, bóng ở đầu đường băng */
  drawPins(v, t.pinsBefore);
  const ball = $('#ball');
  ball.classList.remove('rolling');
  ball.style.bottom = '14px';
  ball.style.transform = 'translateX(-50%) scale(1)';
  ball.style.left = (50 + (t.aim - t.spin * 0.4) * 0.35) + '%';
  $('#throw-label').textContent = '';
  Snd.roll();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    ball.classList.add('rolling');
    ball.style.bottom = '54%';
    ball.style.left = (50 + (t.aim / 28 + (t.spin / 50) * 0.22) * 17) + '%';
    ball.style.transform = 'translateX(-50%) scale(.55) rotate(540deg)';
  }));
  animTimer = setTimeout(() => {
    t.knocked.forEach(i => {
      const el = document.querySelector(`[data-pin="${i}"]`);
      if (el) el.classList.add('fallen');
    });
    $('#throw-label').textContent = t.label;
    Snd.pins(t.count);
    if (t.count === 10) tip('🎳 STRIKE!');
  }, 880);
}

/* ---------- bảng điểm ---------- */
function fmtFrame(rolls, idx) {
  const sym = r => r === 10 ? 'X' : r === 0 ? '–' : String(r);
  if (!rolls.length) return '·';
  if (idx < 9) {
    if (rolls[0] === 10) return 'X';
    if (rolls.length === 1) return sym(rolls[0]);
    return sym(rolls[0]) + (rolls[0] + rolls[1] === 10 ? '/' : sym(rolls[1]));
  }
  let out = '';
  rolls.forEach((r, i) => {
    if (i === 1 && rolls[0] !== 10 && rolls[0] + r === 10) out += '/';
    else if (i === 2 && rolls[0] === 10 && rolls[1] !== 10 && rolls[1] + r === 10) out += '/';
    else out += sym(r);
  });
  return out;
}

/* ---------- trạng thái hiển thị ---------- */
let cur = null;
let endShownFor = '';
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; animKey = ''; return; }
  const you = v.you;
  $('#frame-label').textContent = `Frame ${v.frame}/10 · bóng ${v.ball}`;
  $('#turn-label').textContent = v.phase === 'ended' ? '🏁 Xong ván'
    : v.currentId === v.me && v.phase === 'aiming' ? '🎳 Tới lượt bạn — ném đi!'
    : v.phase === 'thrown' ? `🎳 ${nameOf(v, v.lastThrow.pid)} vừa ném`
    : `🎳 Tới lượt ${nameOf(v, v.currentId)}`;
  $('#score').textContent = you ? `⭐ ${you.total} điểm` : '👀 Đang xem';
  /* đường băng */
  if (v.phase === 'thrown' && v.lastThrow) animateThrow(v);
  else {
    animKey = '';
    clearTimeout(animTimer);
    drawPins(v, v.standing);
    resetBall();
    $('#throw-label').textContent = v.phase === 'ended' ? '🏆' : '';
  }
  /* điều khiển */
  const myTurn = v.phase === 'aiming' && you && you.myTurn;
  ['aim', 'power', 'spin'].forEach(id => { $('#' + id).disabled = !myTurn; });
  $('#btn-throw').style.display = v.phase === 'thrown' ? 'none' : '';
  $('#btn-throw').disabled = !myTurn;
  const iThrew = v.phase === 'thrown' && v.lastThrow && v.lastThrow.pid === v.me;
  $('#btn-next').style.display = iThrew ? '' : 'none';
  $('#btn-resign').disabled = !(v.phase !== 'ended' && you && !you.resigned);
  /* bảng điểm từng người */
  $('#cards').innerHTML = v.players.map(p => `
    <div class="bw-card ${p.id === v.me ? 'me' : ''} ${p.id === v.currentId && v.phase !== 'ended' ? 'now' : ''} ${p.resigned ? 'out' : ''}">
      <div class="bw-card-head">
        <span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.resigned ? ' 🏳️' : ''}</span>
        <span>⭐ ${p.total}</span>
      </div>
      <div class="bw-frames">${p.frames.map((fr, i) => `
        <div class="bw-f ${p.id === v.currentId && i === v.frame - 1 && v.phase !== 'ended' ? 'cur' : ''}">
          <div class="rolls">${fmtFrame(fr.rolls, i)}</div>
          <div class="cum">${fr.cumulative == null ? '' : fr.cumulative}</div>
        </div>`).join('')}
      </div>
    </div>`).join('');
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  if (v.phase === 'ended') {
    const key = v.gid + ':end';
    if (endShownFor !== key) {
      endShownFor = key;
      showEnd(v);
      if ((v.winnerIds || []).includes(v.me)) Snd.winJingle();
      else if (prev && prev.phase !== 'ended') Snd.lose();
    }
  }
}
function showEnd(v) {
  const iWon = (v.winnerIds || []).includes(v.me);
  const solo = v.players.length === 1;
  const title = iWon
    ? (solo ? '🎉 Ném xong! Tay nghề lên rồi!' : '👑 Bạn thắng — vua đường băng!')
    : v.winnerIds && v.winnerIds.length
      ? `🏁 ${v.winnerIds.map(id => esc(nameOf(v, id))).join(', ')} thắng!`
      : '🏁 Ván kết thúc';
  const rows = [...v.players].sort((a, b) => b.total - a.total).map(p => {
    const sum = v.final && v.final.summary[p.id];
    return `<tr><td style="text-align:left">${esc(cleanName(p.name))}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>${sum ? sum.strikes : 0} 🎳</td><td>${sum ? sum.spares : 0} ✨</td><td>⭐ ${p.total}</td></tr>`;
  }).join('');
  const body = `<table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Strike</th><th>Spare</th><th>Tổng</th></tr>${rows}</table>
    <p class="note">${iWon ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- thanh trượt + ném ---------- */
['aim', 'power', 'spin'].forEach(id => {
  $('#' + id).addEventListener('input', () => {
    $('#' + id + '-val').textContent = $('#' + id).value;
    if (cur && cur.phase === 'aiming') resetBall();
  });
});
$('#btn-throw').addEventListener('click', () => {
  if (!cur || !cur.you || !cur.you.myTurn) return;
  ui.act({
    type: 'throw',
    aim: +$('#aim').value,
    power: +$('#power').value,
    spin: +$('#spin').value,
  });
});
$('#btn-next').addEventListener('click', () => ui.act({ type: 'next' }));

/* ---------- nút phụ ---------- */
function openGuide() { ui.openModal(GUIDE_HTML); const c = $('#m-close'); if (c) c.onclick = ui.closeModal; }
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
$('#btn-log').onclick = () => {
  const v = cur, log = v ? v.log.slice().reverse() : [];
  ui.openModal(`<h2>📜 Nhật ký ván chơi</h2>${log.length ? `<ul class="logl">${log.map(l => `<li class="${l.kind || ''}">${esc(l.text)}</li>`).join('')}</ul>` : '<p style="text-align:center;color:var(--muted)">Chưa có gì.</p>'}<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};
$('#btn-new').onclick = () => {
  if (!cur) return;
  if (!ui.isHost) { tip('Chỉ chủ phòng mở ván mới được.'); return; }
  ui.net.raw.start();
};
$('#btn-resign').onclick = async () => {
  const v = cur;
  if (!v || v.phase === 'ended') return;
  const r = await confirmBox('Nhận thua ván này? Các frame còn lại tính 0 pin.', { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.act({ type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'bowling', net: NET,
  offline: h => {
    if (mode === 'ai-easy' || mode === 'ai-hard') {
      for (let i = 0; i < playerCount - 1; i++) h.addBot({ level: mode === 'ai-easy' ? 'easy' : 'hard' });
    }
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: (v, prev) => { render(v, prev); },
});

$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ phòng: rời đi là cả phòng giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời ván?', ok: 'Rời ván', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
