// 🔔 Chuông Trái Cây — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action {type:'flip'|'ring'|'resign'}; hành
// động áp theo thứ tự nhận nên đập chuông cùng lúc vẫn công bằng).
// Phím Space = đập chuông, Enter = lật bài; trên điện thoại chạm
// nút chuông to và nút Lật bài dính đáy màn hình. Chơi chung máy
// thì mỗi người có nút chuông riêng (phím 1–6 theo ghế).
import { createGame, applyAction, viewFor, actors, FRUITS, fruitOf, cardFruit, cardCount, DEFAULT_OPTS, optOk, CHOICES } from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { promptBox, toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'chuongtraicay', min: 2, max: 6, maxSeats: 6, allowLocal: true,
  minMsg: 'Chuông Trái Cây cần 2–6 người: thêm máy, thêm người chơi cùng máy, hoặc mời bạn vào phòng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'ai-hard'; /* ai-easy | ai-hard | pvp | online */
let playerCount = 4; /* đấu máy: tổng số người (bạn + máy) */
try {
  const c = +localStorage.getItem('gumballz-chuongtraicay-count');
  if (c >= 2 && c <= 6) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-chuongtraicay-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'pvp' ? '👥 Mở phòng chung máy' : m === 'ai-easy' ? `🤖 Bắt đầu chơi với máy Dễ (${playerCount} người)` : `🧠 Bắt đầu chơi với máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-chuongtraicay-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-chuongtraicay-mode');
  if (['ai-easy', 'ai-hard', 'pvp', 'online'].includes(sm)) setMode(sm); else setMode('ai-hard');
} catch (e) { setMode('ai-hard'); }

/* ---------- phòng chờ ---------- */
const TIME_LABEL = { 0: 'Không giới hạn', 180: '3 phút', 300: '5 phút', 600: '10 phút' };
function renderLobby(info, ui) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/6 người (cần 2–6)`;
  $('#plist').innerHTML = info.players.map(p => {
    return `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.local ? ' <small>· cùng máy</small>' : p.id === 'host' ? ` <small>· chủ phòng</small>` : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`;
  }).join('');
  $('#add-box').innerHTML = !ui.isHost ? '' : (n < 6
    ? `<div class="row-btns"><button class="btn" id="btn-addbot">🤖 Thêm máy</button><button class="btn" id="btn-addlocal">👥 Người chơi cùng máy</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui.isHost ? '' : 'disabled';
  $('#opts').innerHTML = `<div class="opt"><b>⏱️ Giới hạn thời gian</b><div class="seg">${CHOICES.timeLimit.map(v => `<button type="button" data-opt="timeLimit" data-v="${v}" aria-pressed="${o.timeLimit === v}" ${dis}>${TIME_LABEL[v]}</button>`).join('')}</div><small>Không giới hạn: người cuối cùng còn lại thắng. Có giới hạn: hết giờ ai nhiều bài nhất thắng.</small></div>
  <div class="opt"><b>🔔 Bộ bài</b><div class="role-note">56 lá chuối 🍌 dâu 🍓 chanh 🍋 mận 🫐, mỗi lá 1–5 quả. Một loại đủ đúng 5 quả trên các lá ngửa là đập chuông ăn hết bài ngửa!</div></div>`;
  $('#btn-start-online').style.display = ui.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 2 || n > 6;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
  $('#wait-msg').textContent = n < 2 ? `Cần ít nhất 2 người mới bắt đầu (đang có ${n}).` : 'Đang chờ chủ phòng bắt đầu…';
}
$('#screen-lobby').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !ui.net) return;
  const h = ui.net.raw;
  if (!h) return;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot({ level: mode === 'ai-easy' ? 'easy' : 'hard' });
  else if (b.dataset.opt) h.setOpt('timeLimit', +b.dataset.v);
  else if (b.id === 'btn-addlocal') {
    const n = await promptBox('Mọi người ngồi quanh một máy, mỗi người có nút chuông riêng trên màn hình (phím 1–6 theo ghế). Thấy đủ 5 quả là chạm chuông của mình!', { title: '👥 Tên người chơi', placeholder: 'VD: Bơ', maxlength: 16, ok: 'Thêm', required: true });
    if (n) h.addLocal(n);
  }
});
$('#btn-start-online').onclick = () => ui.isHost && ui.net.raw.start();
$('#btn-start').onclick = () => { ui.startHost(true); };

/* ---------- trạng thái hiển thị ---------- */
let cur = null;
let endShownFor = '';
let timeupSentFor = '';
const cardHtml = (card) => {
  if (!card) return `<div class="ctc-card none">chưa<br>lật bài</div>`;
  const f = fruitOf(cardFruit(card)), n = cardCount(card);
  return `<div class="ctc-card f-${f.id}" aria-label="${n} quả ${f.name}"><span class="fruits">${f.icon.repeat(n)}</span><span class="cnt">${n} ${f.name}</span></div>`;
};
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
function fmtClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; return; }
  const me = v.players.find(p => p.id === v.me) || {};
  const turnP = v.players.find(p => p.id === v.turn);
  const clock = v.deadline && v.phase === 'playing' ? ` · ⏱️ ${fmtClock(v.deadline - Date.now())}` : '';
  $('#round').textContent = v.phase === 'ended'
    ? `🏁 Ván đã kết thúc — ${v.winner ? nameOf(v, v.winner) + ' thắng!' : 'không có người thắng.'}`
    : `🃏 Lượt lật bài: ${turnP ? cleanName(turnP.name) : '—'}${v.turn === v.me ? ' (bạn)' : ''} · đã lật ${v.flips} lá${clock}`;
  $('#totals').innerHTML = FRUITS.map(f =>
    `<span class="ctc-total" title="Tổng ${f.name} đang ngửa">${f.icon} <b>${v.totals[f.id]}</b></span>`).join('');

  $('#players').innerHTML = v.players.map(p => `
    <div class="ctc-player ${p.id === v.me ? 'me' : ''} ${p.id === v.turn && v.phase === 'playing' ? 'turn' : ''} ${p.out ? 'out' : ''}" data-id="${p.id}">
      <div class="ctc-phead">${avatar(p.name, 40)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${p.id === v.winner ? ' 👑' : ''}</span></div>
      ${p.out ? '<span class="ctc-out-tag">💀 Đã bị loại</span>' : p.id === v.turn && v.phase === 'playing' ? '<span class="ctc-turn-tag">🃏 Đang lật bài</span>' : '<span class="ctc-turn-tag" style="visibility:hidden">·</span>'}
      <div class="ctc-piles">
        <div class="ctc-deck ${p.deckCount ? '' : 'empty'}" title="Chồng bài úp"><span class="n">${p.deckCount}</span><small>bài úp</small></div>
        ${cardHtml(p.pileTop)}
      </div>
      <div class="ctc-pmeta">🃏 ${p.cards} lá · ngửa ${p.pileCount} · 🔔 đúng ${p.correctRings}${p.falseRings ? ' · 🙈 sai ' + p.falseRings : ''}</div>
    </div>`).join('');

  /* nút lật bài: chỉ bật khi máy này điều khiển người tới lượt */
  const canFlip = v.phase === 'playing' && ui.controls(v.turn);
  $('#btn-flip').disabled = !canFlip;
  /* nút chuông chính: của chính mình (chủ phòng khi chơi chung máy) */
  const canRing = v.phase === 'playing' && !me.out && !v.spec;
  $('#btn-bell').disabled = !canRing;
  /* chơi chung máy: nút chuông riêng cho từng người cùng máy */
  const locals = v.players.filter(p => p.local && !p.isBot);
  $('#local-rings').innerHTML = (v.phase === 'playing' && locals.length)
    ? locals.map((p, i) => `<button type="button" class="ctc-local-ring" data-ring="${p.id}" ${p.out ? 'disabled' : ''}>🔔 ${esc(cleanName(p.name))} <small>(${v.players.indexOf(p) + 1})</small></button>`).join('')
    : '';

  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');

  /* âm thanh theo sự kiện mới nhất */
  if (prev && v.phase === 'playing' && v.lastEvent && (!prev.lastEvent || prev.lastEvent.seq !== v.lastEvent.seq)) {
    if (v.lastEvent.type === 'flip') Snd.flip();
    else if (v.lastEvent.type === 'ring-ok') { Snd.bell(); popBell(); }
    else if (v.lastEvent.type === 'ring-bad') Snd.wrong();
  }
  if (v.phase === 'ended') {
    const key = v.gid + ':' + v.seq;
    if (endShownFor !== key) { endShownFor = key; showEnd(v); }
    if (v.winner === v.me) Snd.winJingle(); else if (prev && prev.phase !== 'ended') Snd.lose();
  }
}
function popBell() {
  const b = $('#btn-bell');
  b.classList.remove('ring-pop'); void b.offsetWidth; b.classList.add('ring-pop');
}

/* ---------- hộp kết thúc ---------- */
function showEnd(v) {
  const winner = v.players.find(p => p.id === v.winner);
  const title = v.winner === v.me ? '👑 Bạn thắng ván!' : winner ? `🏁 ${esc(cleanName(winner.name))} thắng ván!` : '😢 Không ai thắng';
  const why = v.endReason === 'time' ? 'Hết giờ — nhiều bài nhất thắng.' : v.endReason === 'cap' ? 'Ván quá dài — nhiều bài nhất thắng.' : 'Người cuối cùng còn lại thắng.';
  const rows = [...v.players].sort((a, b) => b.cards - a.cards || b.correctRings - a.correctRings).map(p =>
    `<tr><td>${esc(cleanName(p.name))}${p.id === v.winner ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>🃏 ${p.cards}</td><td>🔔 ${p.correctRings}</td><td>🙈 ${p.falseRings}</td></tr>`).join('');
  const body = `<p class="note">${why}</p><table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Bài</th><th>Đập đúng</th><th>Đập sai</th></tr>${rows}</table><p class="note">${v.winner === v.me ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- đập chuông / lật bài ---------- */
function ringAs(pid) {
  if (!cur || cur.phase !== 'playing') return;
  const p = cur.players.find(x => x.id === pid);
  if (!p || p.out) return;
  popBell();
  ui.actAs(pid, { type: 'ring' });
}
function flipTurn() {
  if (!cur || cur.phase !== 'playing') return;
  if (!ui.controls(cur.turn)) { tip('Chưa tới lượt lật bài của bạn.'); return; }
  ui.actAs(cur.turn, { type: 'flip' });
}
$('#btn-bell').addEventListener('click', () => ringAs(cur && cur.me));
$('#btn-flip').addEventListener('click', flipTurn);
$('#local-rings').addEventListener('click', e => {
  const b = e.target.closest('[data-ring]');
  if (b) ringAs(b.dataset.ring);
});
/* phím tắt: Space đập chuông, Enter lật bài, 1–6 đập chuông theo ghế
   (chơi chung máy). Không kích hoạt khi đang gõ trong ô nhập liệu. */
document.addEventListener('keydown', e => {
  if (e.isComposing || e.repeat) return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (!$('#screen-game').classList.contains('active') || !cur || cur.phase !== 'playing') return;
  if (e.code === 'Space') { e.preventDefault(); ringAs(cur.me); }
  else if (e.key === 'Enter') { e.preventDefault(); flipTurn(); }
  else if (/^[1-6]$/.test(e.key)) {
    const p = cur.players[+e.key - 1];
    if (p && ui.controls(p.id) && !p.isBot) { e.preventDefault(); ringAs(p.id); }
  }
});

/* đồng hồ giới hạn thời gian: chủ phòng gửi timeup khi hết giờ */
setInterval(() => {
  if (!cur || cur.phase !== 'playing' || !cur.deadline) return;
  if ($('#screen-game').classList.contains('active')) {
    const el = $('#round');
    if (el && el.textContent.includes('⏱️')) el.textContent = el.textContent.replace(/⏱️ [0-9:]+/, '⏱️ ' + fmtClock(cur.deadline - Date.now()));
  }
  if (ui.isHost && Date.now() >= cur.deadline && timeupSentFor !== cur.gid) {
    timeupSentFor = cur.gid;
    ui.act({ type: 'timeup', now: Date.now() });
  }
}, 250);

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
  const r = await confirmBox('Nhận thua ván này? Bạn bị loại khỏi ván luôn.', { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.act({ type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'chuongtraicay', net: NET,
  offline: h => {
    if (mode === 'ai-easy' || mode === 'ai-hard') {
      for (let i = 0; i < playerCount - 1; i++) h.addBot({ level: mode === 'ai-easy' ? 'easy' : 'hard' });
    }
    /* pvp: chủ phòng thêm người trong phòng chờ (thêm máy / người cùng máy) */
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: (v, prev) => { render(v, prev); },
});

/* 🏠 nút home phải về đúng trang chủ web (gameKit chỉ về màn hình đầu của game) */
$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ phòng: rời đi là cả phòng giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời ván?', ok: 'Rời ván', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
