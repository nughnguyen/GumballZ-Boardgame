// 🎴 Baccarat — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action bet/clear/lock/next/timeup).
// Xu trong ván là xu ảo riêng của ván (mỗi người 1.000), tách
// khỏi ví xu thưởng toàn web (thắng +10/chơi +2 qua stats.js).
import {
  SPOTS, SPOT_IDS, CHIPS, DEFAULT_OPTS, CHOICES, optOk,
  createGame, applyAction, viewFor, actors, RANK_LABEL, SUITS,
} from './engine.js?v=2';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'baccarat', min: 1, max: 8, maxSeats: 8, allowLocal: false,
  minMsg: 'Baccarat chơi 1–8 người: đặt xu một mình, thêm máy, hoặc mời bạn vào bàn.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});
const fmt = n => n.toLocaleString('vi-VN');
const signed = n => (n > 0 ? '+' : '') + fmt(n);

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'solo';
let playerCount = 4;
try {
  const c = +localStorage.getItem('gumballz-baccarat-count');
  if ([2, 4, 6, 8].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-baccarat-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'solo' ? '🎴 Đặt xu một mình'
    : m === 'ai-easy' ? `🤖 Vào bàn máy Dễ (${playerCount} người)` : `🧠 Vào bàn máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-baccarat-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-baccarat-mode');
  if (['solo', 'ai-easy', 'ai-hard', 'online'].includes(sm)) setMode(sm); else setMode('solo');
} catch (e) { setMode('solo'); }

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/8 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost || mode === 'solo' ? '' : (n < 8
    ? `<div class="row-btns"><button class="btn" id="btn-addbot-easy">🤖 Thêm máy Dễ</button><button class="btn" id="btn-addbot-hard">🧠 Thêm máy Khó</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  const seg = (key, labels) => `<div class="seg">${CHOICES[key].map(v => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}" ${dis}>${labels[v]}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🔁 Số lượt</b>${seg('rounds', { 10: '10 lượt', 20: '20 lượt', 30: '30 lượt' })}<small>Mỗi người bắt đầu 1.000 xu ảo, hết lượt nhiều xu nhất thắng.</small></div>
    <div class="opt"><b>⏱️ Giờ đặt cược</b>${seg('seconds', { 15: '15 giây', 30: '30 giây', 60: '60 giây' })}</div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 1 || n > 8;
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
let chipSel = 50;
let endShownFor = '';
let revealShownFor = '';
let timeupSentFor = '';
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const fmtTime = ms => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};
function cardHtml(c) {
  const red = c.s === 1 || c.s === 2;
  return `<div class="bc-card ${red ? 'red' : 'black'}"><span class="rk">${RANK_LABEL[c.r]}</span><span class="su">${SUITS[c.s]}</span></div>`;
}
const backHtml = () => '<div class="bc-card back">🎴</div>';
function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; revealShownFor = ''; return; }
  const you = v.you;
  $('#round-label').textContent = `Lượt ${v.round}/${v.roundsTotal}`;
  const left = v.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = v.phase === 'ended' ? '🏁 Xong' : v.phase === 'reveal' ? '🎴 Lật bài' : `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', v.phase === 'betting' && left < 8000);
  $('#xu-label').textContent = you ? `🪙 ${fmt(you.xu)} xu${you.betTotal ? ` · đã đặt ${fmt(you.betTotal)}` : ''}` : '👀 Đang xem';
  /* bảng cầu + thống kê */
  $('#road').innerHTML = v.road.slice(-60).map(r =>
    `<i class="${r}" title="${SPOTS[r].name}">${r === 'con' ? 'C' : r === 'cai' ? '' : 'H'}</i>`).join('');
  const st = v.stats, done = st.con + st.cai + st.hoa;
  $('#stats').textContent = done
    ? `🔵 Con ${st.con} · 🔴 Cái ${st.cai} · 🟢 Hoà ${st.hoa} · Đôi Con ${st.pairCon} · Đôi Cái ${st.pairCai} · hộp còn ${v.shoeLeft} lá`
    : `Hộp 8 bộ · còn ${v.shoeLeft} lá — đặt xu rồi bấm Chốt!`;
  /* hai tay bài */
  const hand = v.hand;
  $('#cards-con').innerHTML = hand ? hand.con.map(cardHtml).join('') : backHtml() + backHtml();
  $('#cards-cai').innerHTML = hand ? hand.cai.map(cardHtml).join('') : backHtml() + backHtml();
  $('#total-con').textContent = hand ? `${hand.conTotal} điểm` : '';
  $('#total-cai').textContent = hand ? `${hand.caiTotal} điểm` : '';
  $('#hand-con').classList.toggle('win', !!hand && hand.result === 'con');
  $('#hand-cai').classList.toggle('win', !!hand && hand.result === 'cai');
  $('#result').textContent = hand
    ? (hand.result === 'hoa' ? `🟢 Hoà ${hand.conTotal}–${hand.caiTotal}! Xu cửa Con/Cái được trả lại.`
      : `${hand.result === 'con' ? '🔵 Con' : '🔴 Cái'} thắng · Con ${hand.conTotal} – Cái ${hand.caiTotal}${hand.natural ? ' · tự nhiên!' : ''}${hand.pairCon ? ' · Đôi Con!' : ''}${hand.pairCai ? ' · Đôi Cái!' : ''}`)
    : (you && you.locked && !you.resigned ? '✅ Đã chốt — chờ cả bàn…' : '');
  /* ô đặt cược */
  const canBet = v.phase === 'betting' && you && !you.locked && !you.resigned;
  $('#spots').innerHTML = SPOT_IDS.map(spot => {
    const amt = you ? you.bets[spot] : 0;
    const hit = hand && ((spot === hand.result) || (spot === 'doiCon' && hand.pairCon) || (spot === 'doiCai' && hand.pairCai));
    const cls = spot === 'doiCon' || spot === 'doiCai' ? `doi ${spot}` : spot;
    return `<button type="button" class="bc-spot ${cls} ${hit ? 'hit' : ''}" data-spot="${spot}" ${canBet ? '' : 'disabled'} aria-label="Đặt cửa ${SPOTS[spot].name}">
      <span class="nm">${spot === 'con' ? '🔵' : spot === 'cai' ? '🔴' : spot === 'hoa' ? '🟢' : '👯'} ${SPOTS[spot].name}</span>
      <span class="pay">${SPOTS[spot].label}</span>
      <span class="amt">${amt ? '🪙 ' + fmt(amt) : '—'}</span>
    </button>`;
  }).join('');
  $('#chips').innerHTML = CHIPS.map(c =>
    `<button type="button" class="bc-chip c${c} ${c === chipSel ? 'on' : ''}" data-chip="${c}" ${canBet ? '' : 'disabled'} aria-label="Chip ${c} xu">${c}</button>`).join('');
  $('#btn-clear').disabled = !canBet || !you.betTotal;
  $('#btn-lock').disabled = !canBet || !you.betTotal;
  $('#btn-lock').title = canBet && !you.betTotal ? 'Đặt xu vào một cửa trước đã' : '';
  $('#btn-lock').textContent = you && you.locked ? '✅ Đã chốt' : '✅ Chốt cược';
  $('#btn-resign').disabled = !(v.phase === 'betting' && you && !you.resigned);
  /* người chơi */
  const sorted = [...v.players].sort((a, b) => b.xu - a.xu);
  $('#players').innerHTML = v.players.length > 1 ? sorted.map(p => `
    <div class="bc-player ${p.id === v.me ? 'me' : ''} ${p.resigned ? 'out' : ''}">
      <span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}</span>
      <span>${p.resigned ? '🏳️ xin thua' : p.locked ? '✅ đã chốt' : v.phase === 'betting' ? '🎴 đang đặt…' : ''}${p.betTotal ? ` · đặt ${fmt(p.betTotal)}` : ''}</span>
      ${p.roundDelta != null && p.roundDelta !== 0 ? `<span class="delta ${p.roundDelta > 0 ? 'up' : 'down'}">${signed(p.roundDelta)}</span>` : ''}
      <span>🪙 ${fmt(p.xu)}</span>
    </div>`).join('') : '';
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  if (v.phase === 'reveal' && hand) {
    const key = v.gid + ':reveal:' + v.round;
    if (revealShownFor !== key) {
      revealShownFor = key;
      Snd.deal();
      const meRow = v.players.find(p => p.id === v.me);
      if (meRow && meRow.roundDelta > 0) setTimeout(() => Snd.win(meRow.roundDelta), 350);
      else if (meRow && meRow.roundDelta < 0) setTimeout(() => Snd.lose(), 350);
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
  if (!cur || cur.phase !== 'betting') return;
  const left = cur.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', left < 8000);
  if (left <= 0 && timeupSentFor !== cur.gid + ':' + cur.round && !cur.spec) {
    timeupSentFor = cur.gid + ':' + cur.round;
    ui.act({ type: 'timeup' });
  }
}, 250);

/* ---------- hộp lật bài / kết thúc ---------- */
function showReveal(v) {
  const hand = v.hand;
  const rows = [...v.players].sort((a, b) => (b.roundDelta || 0) - (a.roundDelta || 0)).map(p => {
    const detail = p.roundDetail ? Object.entries(p.roundDetail)
      .map(([spot, d]) => `${SPOTS[spot].name} ${fmt(d.bet)} → ${signed(d.delta)}`).join(' · ') : '';
    return `<div class="row"><span class="nm">${esc(nameOf(v, p.id))}${p.id === v.me ? ' (bạn)' : ''}<br><small>${esc(detail || 'không đặt')}</small></span><span>${signed(p.roundDelta || 0)} · 🪙 ${fmt(p.xu)}</span></div>`;
  }).join('');
  const last = v.round >= v.roundsTotal;
  ui.openModal(`<h2>${hand.result === 'hoa' ? '🟢 Hoà' : hand.result === 'con' ? '🔵 Con thắng' : '🔴 Cái thắng'} · Con ${hand.conTotal} – Cái ${hand.caiTotal}${hand.natural ? ' · tự nhiên!' : ''}</h2>
    <div class="bc-table" style="margin-bottom:10px">
      <div class="bc-hand con ${hand.result === 'con' ? 'win' : ''}"><div class="bc-hand-head">🔵 CON <span class="bc-total">${hand.conTotal} điểm</span></div><div class="bc-cards">${hand.con.map(cardHtml).join('')}</div></div>
      <div class="bc-hand cai ${hand.result === 'cai' ? 'win' : ''}"><div class="bc-hand-head">🔴 CÁI <span class="bc-total">${hand.caiTotal} điểm</span></div><div class="bc-cards">${hand.cai.map(cardHtml).join('')}</div></div>
    </div>
    <div class="bc-reveal-rows">${rows}</div>
    <div class="btns"><button class="btn big pri" id="m-next">${last ? '🏁 Xem kết quả chung cuộc' : '▶ Lượt tiếp theo'}</button></div>`, 'lock');
  $('#m-next').onclick = () => { ui.closeModal(); ui.act({ type: 'next' }); };
}
function showEnd(v) {
  const iWon = (v.winnerIds || []).includes(v.me);
  const solo = v.players.length === 1;
  const title = iWon
    ? (solo ? '🎉 Hết lượt! Xem bạn gom được bao nhiêu xu nào!' : '👑 Bạn thắng — nhiều xu nhất bàn!')
    : v.winnerIds && v.winnerIds.length
      ? `🏁 ${v.winnerIds.map(id => esc(nameOf(v, id))).join(', ')} thắng!`
      : '🏁 Ván kết thúc';
  const rows = [...v.players].sort((a, b) => b.xu - a.xu).map(p => {
    const sum = v.final && v.final.summary[p.id];
    return `<tr><td style="text-align:left">${esc(cleanName(p.name))}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>🪙 ${fmt(p.xu)}</td><td>${sum ? signed(sum.net) : ''}</td><td>${sum ? sum.tieHits : 0} Hoà · ${sum ? sum.pairHits : 0} Đôi</td></tr>`;
  }).join('');
  const st = v.stats;
  const body = `<table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Xu cuối</th><th>Lời/lỗ</th><th>Ăn cửa phụ</th></tr>${rows}</table>
    <p class="note">Bảng cầu cả ván: 🔵 Con ${st.con} · 🔴 Cái ${st.cai} · 🟢 Hoà ${st.hoa}. Xu ảo cho vui thôi nhé! ${iWon ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- đặt cược ---------- */
$('#chips').addEventListener('click', e => {
  const b = e.target.closest('[data-chip]');
  if (!b) return;
  chipSel = +b.dataset.chip;
  Snd.chip();
  if (cur) render(cur, cur);
});
$('#spots').addEventListener('click', e => {
  const b = e.target.closest('[data-spot]');
  if (!b || !cur || cur.phase !== 'betting' || !cur.you || cur.you.locked) return;
  if (cur.you.betTotal + chipSel > cur.you.xu) {
    tip(`Không đủ xu — bạn còn ${fmt(cur.you.xu)} xu, đã đặt ${fmt(cur.you.betTotal)}.`);
    return;
  }
  Snd.chip();
  ui.act({ type: 'bet', spot: b.dataset.spot, amount: chipSel });
});
$('#btn-clear').addEventListener('click', () => { Snd.unchip(); ui.act({ type: 'clear' }); });
$('#btn-lock').addEventListener('click', () => { Snd.lock(); ui.act({ type: 'lock' }); });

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
  const r = await confirmBox('Nhận thua ván này? Xu đang có được giữ nguyên nhưng không thắng chung cuộc được nữa.', { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.act({ type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'baccarat', net: NET,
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
