// 📄 Gấp Giấy — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action fold/finish/next/timeup/resign).
// Cả phòng (1–10 người) cùng gấp một hình mẫu; view giấu giấy
// người khác tới lúc lật kết quả. Kéo/chạm trên tờ giấy SVG để gấp.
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
  game: 'gapgiay', min: 1, max: 10, maxSeats: 10, allowLocal: false,
  minMsg: 'Gấp Giấy chơi 1–10 người: gấp một mình, thêm máy, hoặc mời bạn vào phòng gấp cùng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'solo';
let playerCount = 4;
try {
  const c = +localStorage.getItem('gumballz-gapgiay-count');
  if ([2, 4, 6, 8, 10].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-gapgiay-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'solo' ? '📄 Gấp giấy một mình'
    : m === 'ai-easy' ? `🤖 Gấp với máy Dễ (${playerCount} người)` : `🧠 Gấp với máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-gapgiay-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-gapgiay-mode');
  if (['solo', 'ai-easy', 'ai-hard', 'online'].includes(sm)) setMode(sm); else setMode('solo');
} catch (e) { setMode('solo'); }

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/10 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost || mode === 'solo' ? '' : (n < 10
    ? `<div class="row-btns"><button class="btn" id="btn-addbot-easy">🤖 Thêm máy Dễ</button><button class="btn" id="btn-addbot-hard">🧠 Thêm máy Khó</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  const seg = (key, labels) => `<div class="seg">${CHOICES[key].map(v => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}" ${dis}>${labels[v]}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🔁 Số vòng</b>${seg('rounds', { 3: '3 vòng', 5: '5 vòng', 8: '8 vòng' })}<small>Mỗi vòng một hình khác nhau, cả phòng gấp cùng hình.</small></div>
    <div class="opt"><b>⏱️ Giờ mỗi vòng</b>${seg('seconds', { 45: '45 giây', 60: '60 giây', 90: '90 giây' })}</div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 1 || n > 10;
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

/* ---------- trạng thái hiển thị ---------- */
let cur = null;
let endShownFor = '';
let revealShownFor = '';
let timeupSentFor = '';
let drag = null; /* {x, y} điểm đang kéo trên giấy */
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const fmtTime = ms => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};
const canFold = v => v && v.phase === 'folding' && v.you && !v.you.finished && !v.you.resigned
  && v.you.step < v.you.stepsTotal;

function drawPaper(v) {
  const sh = v.shape;
  const you = v.you;
  const step = you ? you.step : 0;
  const parts = [];
  /* hình đích mờ ở giữa giấy */
  parts.push(`<text class="shape-emoji" x="50" y="50">${sh.icon}</text>`);
  /* nếp đã gấp của mình */
  if (you) {
    you.folds.forEach(f => {
      const st = sh.steps[f.step];
      parts.push(`<line class="folded" x1="${st.from[0]}" y1="${st.from[1]}" x2="${f.x}" y2="${f.y}"/>`);
      parts.push(`<circle class="fold-dot" cx="${f.x}" cy="${f.y}" r="1.5"/>`);
    });
  }
  if (canFold(v)) {
    const st = sh.steps[step];
    parts.push(`<line class="crease" x1="${st.crease[0][0]}" y1="${st.crease[0][1]}" x2="${st.crease[1][0]}" y2="${st.crease[1][1]}"/>`);
    /* vòng đích: vòng ngoài + vòng hoàn hảo + tâm */
    parts.push(`<circle class="target-ring" cx="${st.to[0]}" cy="${st.to[1]}" r="9"/>`);
    parts.push(`<circle class="target-core" cx="${st.to[0]}" cy="${st.to[1]}" r="2"/>`);
    parts.push(`<circle class="target-dot" cx="${st.to[0]}" cy="${st.to[1]}" r="0.9"/>`);
    /* điểm gấp: đang kéo thì theo tay, chưa kéo thì ở điểm bắt đầu */
    const hx = drag ? drag.x : st.from[0];
    const hy = drag ? drag.y : st.from[1];
    parts.push(`<line class="handle-line" id="handle-line" x1="${st.from[0]}" y1="${st.from[1]}" x2="${hx}" y2="${hy}"/>`);
    parts.push(`<circle class="handle" id="handle" cx="${hx}" cy="${hy}" r="4.2"/>`);
  } else if (you && you.finished && v.phase === 'folding') {
    parts.push(`<text class="shape-emoji" x="50" y="88">✅</text>`);
  }
  $('#paper').innerHTML = parts.join('');
}

function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; revealShownFor = ''; return; }
  const you = v.you;
  $('#round-label').textContent = `Vòng ${v.round}/${v.roundsTotal}`;
  $('#shape-label').textContent = `${v.shape.icon} ${v.shape.name}`;
  const left = v.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = v.phase === 'ended' ? '🏁 Xong' : v.phase === 'reveal' ? '🔎 Lật kết quả' : `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', v.phase === 'folding' && left < 10000);
  $('#score').textContent = you ? `⭐ ${you.total} điểm` : '👀 Đang xem';
  /* thanh bước hiện tại */
  const bar = $('#stepbar');
  if (v.phase === 'folding' && you && !you.finished) {
    bar.textContent = you.step < you.stepsTotal
      ? `Bước ${you.step + 1}/${you.stepsTotal}: ${v.shape.steps[you.step].label}`
      : '🎉 Gấp đủ bước rồi — bấm Hoàn thành để ăn thưởng tốc độ!';
  } else if (v.phase === 'folding' && you && you.finished) {
    bar.textContent = '✅ Đã nộp giấy — chờ cả phòng gấp xong…';
  } else if (v.phase === 'reveal') bar.textContent = '🔎 Lật giấy của mọi người!';
  else bar.textContent = you ? '' : '👀 Bạn đang xem cả phòng gấp giấy';
  drawPaper(v);
  $('#steps').innerHTML = v.shape.steps.map((st, i) => {
    const cls = you && i < you.step ? 'done' : you && i === you.step && v.phase === 'folding' ? 'now' : '';
    const mark = you && i < you.step ? ` ✓ ${you.folds[i] ? you.folds[i].score : ''}` : '';
    return `<span class="gg-step ${cls}">Bước ${i + 1}${mark}</span>`;
  }).join('');
  $('#btn-finish').disabled = !(v.phase === 'folding' && you && !you.finished && !you.resigned);
  $('#btn-finish').textContent = you && you.step >= you.stepsTotal ? '✅ Hoàn thành!' : '📄 Nộp giấy sớm';
  $('#btn-resign').disabled = !(v.phase === 'folding' && you && !you.resigned);
  /* âm thanh + báo điểm nếp vừa gấp của mình */
  if (prev && you && prev.you && you.folds.length > prev.you.folds.length
    && v.gid === prev.gid && v.round === prev.round) {
    const f = you.folds[you.folds.length - 1];
    Snd.fold(f.score);
    tip(f.score >= 100 ? '✨ Nếp gấp hoàn hảo 100 điểm!' : `📄 Bước ${f.step + 1}: ${f.score} điểm`);
  }
  /* người chơi: chỉ thấy bước + đã xong chưa */
  const sorted = [...v.players].sort((a, b) => b.total - a.total);
  $('#players').innerHTML = v.players.length > 1 ? sorted.map(p => `
    <div class="gg-player ${p.id === v.me ? 'me' : ''} ${p.resigned ? 'out' : ''}">
      <span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}</span>
      <span>${p.resigned ? '🏳️ xin thua' : p.finished ? '✅ đã xong' : v.phase === 'folding' ? `📄 bước ${Math.min(p.step + 1, p.stepsTotal)}/${p.stepsTotal}` : ''}</span>
      <span>⭐ ${p.total}</span>
    </div>`).join('') : '';
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  if (v.phase === 'reveal' && v.reveal) {
    const key = v.gid + ':reveal:' + v.round;
    if (revealShownFor !== key) {
      revealShownFor = key;
      const myRow = v.reveal.rows.find(r => r.id === v.me);
      if (myRow) Snd.reveal(myRow.score);
      showReveal(v);
    }
  }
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
setInterval(() => {
  if (!cur || cur.phase !== 'folding') return;
  const left = cur.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', left < 10000);
  if (left <= 0 && timeupSentFor !== cur.gid + ':' + cur.round && !cur.spec) {
    timeupSentFor = cur.gid + ':' + cur.round;
    drag = null;
    ui.act({ type: 'timeup' });
  }
}, 250);

/* ---------- hộp lật kết quả / kết thúc ---------- */
function showReveal(v) {
  const r = v.reveal;
  const rows = r.rows.slice().sort((a, b) => b.score - a.score).map(row => `
    <div class="gg-reveal-cell">
      <div class="big">${v.shape.icon}</div>
      <div>${esc(nameOf(v, row.id))}${row.id === v.me ? ' (bạn)' : ''}</div>
      <div>${row.score} điểm · ⭐ ${row.total}</div>
      <small>chính xác ${row.accuracy}% · ${row.stepsDone}/${row.stepsTotal} bước${row.speedBonus ? ` · tốc độ +${row.speedBonus}` : ''}${row.secondsUsed != null ? ` · ${row.secondsUsed}s` : ''}</small>
    </div>`).join('');
  const last = v.round >= v.roundsTotal;
  ui.openModal(`<h2>🔎 Vòng ${r.round} — ${v.shape.icon} ${esc(v.shape.name)}</h2>
    <div class="gg-reveal-grid">${rows}</div>
    <div class="btns"><button class="btn big pri" id="m-next">${last ? '🏁 Xem kết quả chung cuộc' : '▶ Vòng tiếp theo'}</button></div>`, 'lock');
  $('#m-next').onclick = () => { ui.closeModal(); ui.act({ type: 'next' }); };
}
function showEnd(v) {
  const iWon = (v.winnerIds || []).includes(v.me);
  const solo = v.players.length === 1;
  const title = iWon
    ? (solo ? '🎉 Gấp xong! Tay khéo lắm!' : '👑 Bạn thắng — gấp đẹp nhất bàn!')
    : v.winnerIds && v.winnerIds.length
      ? `🏁 ${v.winnerIds.map(id => esc(nameOf(v, id))).join(', ')} thắng!`
      : '🏁 Ván kết thúc';
  const rows = [...v.players].sort((a, b) => b.total - a.total).map(p => {
    const sum = v.final && v.final.summary[p.id];
    return `<tr><td style="text-align:left">${esc(cleanName(p.name))}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>${sum ? sum.roundScores.join(' · ') : ''}</td><td>⭐ ${p.total}</td><td>${sum ? sum.perfectFolds : 0} ✨</td></tr>`;
  }).join('');
  const body = `<table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Điểm từng vòng</th><th>Tổng</th><th>Nếp hoàn hảo</th></tr>${rows}</table>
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

/* ---------- kéo / chạm trên tờ giấy ---------- */
const paperEl = $('#paper');
const paperPoint = e => {
  const rect = paperEl.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(100, (e.clientX - rect.left) / rect.width * 100)),
    y: Math.max(0, Math.min(100, (e.clientY - rect.top) / rect.height * 100)),
  };
};
paperEl.addEventListener('pointerdown', e => {
  if (!canFold(cur)) return;
  e.preventDefault();
  drag = paperPoint(e);
  try { paperEl.setPointerCapture(e.pointerId); } catch (err) {}
  drawPaper(cur);
});
paperEl.addEventListener('pointermove', e => {
  if (!drag || !canFold(cur)) return;
  drag = paperPoint(e);
  const handle = $('#handle'), line = $('#handle-line');
  if (handle) { handle.setAttribute('cx', drag.x); handle.setAttribute('cy', drag.y); }
  if (line) { line.setAttribute('x2', drag.x); line.setAttribute('y2', drag.y); }
});
const endDrag = e => {
  if (!drag) return;
  const point = paperPoint(e);
  drag = null;
  if (!canFold(cur)) { if (cur) drawPaper(cur); return; }
  ui.act({ type: 'fold', step: cur.you.step, x: Math.round(point.x * 10) / 10, y: Math.round(point.y * 10) / 10 });
};
paperEl.addEventListener('pointerup', endDrag);
paperEl.addEventListener('pointercancel', () => { drag = null; if (cur) drawPaper(cur); });
$('#btn-finish').addEventListener('click', async () => {
  if (!cur || !cur.you) return;
  if (cur.you.step < cur.you.stepsTotal) {
    const r = await confirmBox(`Bạn mới gấp ${cur.you.step}/${cur.you.stepsTotal} bước. Nộp sớm thì bước chưa gấp tính 0 và không có thưởng tốc độ.`, { title: '📄 Nộp giấy sớm?', ok: 'Nộp luôn', cancel: 'Gấp tiếp' });
    if (!r) return;
  }
  Snd.finish();
  ui.act({ type: 'finish' });
});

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
  const r = await confirmBox('Nhận thua ván này? Điểm các vòng sau tính 0.', { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.act({ type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'gapgiay', net: NET,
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
