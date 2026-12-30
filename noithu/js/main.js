// 🐾 Nối Thú — giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng
// dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ state, khách chỉ
// gửi action {type:'match'|'hint'|'shuffle'|'resign'|'timeup'}). Mỗi
// người một bản sao của cùng bố cục bàn; view chỉ chứa bàn của mình và
// tiến độ của mọi người. Đua tối đa 8 người, không khóa 2 người.
import { createGame, applyAction, viewFor, actors, ANIMALS, DIFFS, DEFAULT_OPTS, optOk, CHOICES, findPath } from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'noithu', min: 1, max: 8, maxSeats: 8, allowLocal: false,
  minMsg: 'Nối Thú chơi 1–8 người: chơi một mình, thêm máy, hoặc mời bạn vào phòng đua cùng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'solo'; /* solo | ai-easy | ai-hard | online */
let playerCount = 4; /* đấu máy: tổng số người đua (bạn + máy) */
try {
  const c = +localStorage.getItem('gumballz-noithu-count');
  if ([2, 3, 4, 6, 8].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-noithu-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'solo' ? '🧩 Bắt đầu dọn bàn một mình'
    : m === 'ai-easy' ? `🤖 Đua với máy Dễ (${playerCount} người)` : `🧠 Đua với máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-noithu-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-noithu-mode');
  if (['solo', 'ai-easy', 'ai-hard', 'online'].includes(sm)) setMode(sm); else setMode('solo');
} catch (e) { setMode('solo'); }

/* ---------- phòng chờ ---------- */
const DIFF_LABEL = { easy: 'Dễ · 8×6 · 4 phút', medium: 'Vừa · 10×7 · 6 phút', hard: 'Khó · 12×8 · 8 phút' };
function renderLobby(info, ui) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/8 người (chơi đơn 1 · đua 2–8)`;
  $('#plist').innerHTML = info.players.map((p, i) => {
    const teamTag = (info.opts && info.opts.team === 'team' && n > 1) ? ` <small>· đội ${i % 2 === 0 ? '🟠 Cam' : '🔵 Xanh'}</small>` : '';
    return `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}${teamTag}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`;
  }).join('');
  $('#add-box').innerHTML = !ui.isHost || mode === 'solo' ? '' : (n < 8
    ? `<div class="row-btns"><button class="btn" id="btn-addbot-easy">🤖 Thêm máy Dễ</button><button class="btn" id="btn-addbot-hard">🧠 Thêm máy Khó</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui.isHost ? '' : 'disabled';
  $('#opts').innerHTML = `<div class="opt"><b>🎚️ Độ khó</b><div class="seg">${CHOICES.difficulty.map(v => `<button type="button" data-opt="difficulty" data-v="${v}" aria-pressed="${o.difficulty === v}" ${dis}>${DIFF_LABEL[v]}</button>`).join('')}</div><small>Bàn càng to càng nhiều cặp và nhiều loài thú. Cả phòng đua cùng một bố cục.</small></div>
  ${n > 1 ? `<div class="opt"><b>👥 Chia đội</b><div class="seg"><button type="button" data-opt="team" data-v="off" aria-pressed="${o.team !== 'team'}" ${dis}>Đua cá nhân</button><button type="button" data-opt="team" data-v="team" aria-pressed="${o.team === 'team'}" ${dis}>Chia đội 2v2…</button></div><small>Chia đội: ghế chẵn đội 🟠 Cam, ghế lẻ đội 🔵 Xanh. Đội có người sạch bàn trước thắng; hết giờ so tiến độ trung bình.</small></div>` : ''}`;
  $('#btn-start-online').style.display = ui.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 1 || n > 8;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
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
let selected = -1;
let endShownFor = '';
let lastCombo = 0;
let timeupSentFor = '';
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const fmtTime = ms => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};

function renderBoard(v) {
  const boardEl = $('#board');
  const you = v.you;
  boardEl.style.gridTemplateColumns = `repeat(${v.cols}, 1fr)`;
  if (!you) {
    boardEl.innerHTML = `<div style="grid-column:1/-1;text-align:center;font-weight:800;padding:28px 10px">👀 Bạn đang xem cuộc đua — tiến độ của mọi người ở thanh đua phía trên.</div>`;
    return;
  }
  const hintSet = new Set(you.hint || []);
  /* cỡ emoji theo bề ngang bàn: bàn càng nhiều cột càng nhỏ */
  const emoSize = v.cols <= 8 ? 'clamp(22px, 6vw, 40px)' : v.cols <= 10 ? 'clamp(19px, 5vw, 34px)' : 'clamp(16px, 4.2vw, 30px)';
  boardEl.innerHTML = you.board.map((t, i) => {
    if (t < 0) return `<div class="nt-cell empty" aria-hidden="true"></div>`;
    const a = ANIMALS[t];
    const cls = ['nt-cell', i === selected ? 'sel' : '', hintSet.has(i) ? 'hint' : ''].join(' ');
    return `<button type="button" class="${cls}" data-cell="${i}" role="gridcell" aria-label="${esc(a.name)}" title="${esc(a.name)}"><span class="emo" style="font-size:${emoSize}">${a.icon}</span></button>`;
  }).join('');
}
function drawPath(v) {
  const svg = $('#path-svg');
  const you = v && v.you;
  if (!you || !you.lastPath || v.phase !== 'playing') { svg.innerHTML = ''; return; }
  const wrap = $('#board-wrap');
  const boardEl = $('#board');
  const wr = wrap.getBoundingClientRect();
  const br = boardEl.getBoundingClientRect();
  if (!br.width) { svg.innerHTML = ''; return; }
  const cellW = br.width / v.cols, cellH = br.height / v.rows;
  const pts = you.lastPath.map(pt => {
    const x = (br.left - wr.left) + (pt.x + 0.5) * cellW;
    const y = (br.top - wr.top) + (pt.y + 0.5) * cellH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  svg.setAttribute('viewBox', `0 0 ${wr.width} ${wr.height}`);
  svg.innerHTML = `<polyline points="${pts}"></polyline>`;
  clearTimeout(drawPath._t);
  drawPath._t = setTimeout(() => { svg.innerHTML = ''; }, 650);
}
function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; selected = -1; return; }
  const you = v.you;
  /* HUD */
  const left = v.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = v.phase === 'ended' ? '🏁 Xong' : `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', v.phase === 'playing' && left < 30000);
  $('#score').textContent = you ? `⭐ ${you.score} điểm` : '👀 Đang xem';
  const comboEl = $('#combo');
  if (you && you.combo >= 2 && v.phase === 'playing') {
    comboEl.textContent = `🔥 Combo ×${you.combo}`;
    if (you.combo !== lastCombo) { comboEl.classList.remove('pop'); void comboEl.offsetWidth; comboEl.classList.add('pop'); }
  } else comboEl.textContent = '';
  lastCombo = you ? you.combo : 0;
  const pct = you ? Math.round((you.cleared / v.totalPairs) * 100) : 0;
  $('#progress-bar').style.width = pct + '%';
  $('#progress-text').textContent = you ? `${you.cleared}/${v.totalPairs} cặp · ${pct}%` : '';
  /* thanh đua */
  const sorted = [...v.players].sort((a, b) => b.cleared - a.cleared || b.score - a.score);
  $('#racers').innerHTML = v.players.length > 1 ? sorted.map(p => `
    <div class="nt-racer ${p.id === v.me ? 'me' : ''} ${p.team === 1 ? 'team1' : ''} ${p.failed ? 'out' : ''}">
      <span class="nm">${p.team === 0 ? '🟠 ' : p.team === 1 ? '🔵 ' : ''}${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}</span>
      <span class="track"><span class="fill" style="width:${p.pct}%"></span></span>
      <span class="pct">${p.finished ? '🏁 sạch bàn' : p.failed ? '🏳️ xin thua' : `${p.cleared}/${v.totalPairs} · ${p.pct}%`}</span>
    </div>`).join('') : '';
  renderBoard(v);
  /* điều khiển */
  const playing = v.phase === 'playing' && you && !you.failed && !you.finished;
  $('#btn-hint').disabled = !playing || you.hintsLeft <= 0;
  $('#btn-shuffle').disabled = !playing || you.shufflesLeft <= 0;
  $('#hint-count').textContent = you ? you.hintsLeft : 0;
  $('#shuffle-count').textContent = you ? you.shufflesLeft : 0;
  $('#btn-resign').disabled = !playing;
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  /* âm thanh + đường nối khi mình vừa nối trúng */
  if (prev && you && prev.you && you.cleared > prev.you.cleared) {
    Snd.match(you.combo);
    drawPath(v);
  }
  if (you && prev && prev.you && you.autoShuffles > prev.you.autoShuffles) {
    Snd.shuffle();
    tip('🔀 Hết đường nối — bàn tự xáo lại miễn phí!');
    selected = -1;
  }
  if (v.phase === 'ended') {
    selected = -1;
    const key = v.gid + ':' + v.seq;
    if (endShownFor !== key) {
      endShownFor = key;
      showEnd(v);
      if ((v.winnerIds || []).includes(v.me)) Snd.winJingle();
      else if (prev && prev.phase !== 'ended') Snd.lose();
    }
  }
}
/* đồng hồ đếm ngược + chốt hết giờ (chủ phòng/máy mình gửi timeup) */
setInterval(() => {
  if (!cur || cur.phase !== 'playing') return;
  const left = cur.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', left < 30000);
  if (left <= 0 && timeupSentFor !== cur.gid && !cur.spec) {
    timeupSentFor = cur.gid;
    ui.act({ type: 'timeup' });
  }
}, 250);

/* ---------- hộp kết thúc ---------- */
function showEnd(v) {
  const iWon = (v.winnerIds || []).includes(v.me);
  const solo = v.players.length === 1;
  const title = iWon
    ? (solo ? '🎉 Qua màn! Dọn sạch bàn!' : '👑 Bạn thắng cuộc đua!')
    : v.winnerIds && v.winnerIds.length
      ? `🏁 ${v.winnerIds.map(id => esc(nameOf(v, id))).join(', ')} thắng!`
      : '😢 Không ai thắng ván này';
  const reason = v.endReason === 'clear' ? 'Dọn sạch bàn trước tiên.'
    : v.endReason === 'timeup' ? 'Hết giờ — xếp theo số cặp đã dọn, rồi điểm.'
    : v.endReason === 'last' ? 'Đối thủ đã xin thua.'
    : 'Mọi người đều xin thua.';
  const rows = [...v.players]
    .sort((a, b) => b.cleared - a.cleared || b.score - a.score)
    .map(p => `<tr><td>${p.team === 0 ? '🟠 ' : p.team === 1 ? '🔵 ' : ''}${esc(cleanName(p.name))}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>${p.cleared}/${v.totalPairs}</td><td>⭐ ${p.score}</td><td>🔥 ×${p.bestCombo}</td></tr>`).join('');
  const body = `<p class="note">${reason}</p><table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Cặp</th><th>Điểm</th><th>Combo</th></tr>${rows}</table><p class="note">${iWon ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); selected = -1; ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- chạm ô thú ---------- */
$('#board').addEventListener('click', e => {
  const cell = e.target.closest('[data-cell]');
  if (!cell || !cur || cur.phase !== 'playing' || !cur.you || cur.you.failed || cur.you.finished) return;
  const i = +cell.dataset.cell;
  const board = cur.you.board;
  if (board[i] < 0) return;
  if (selected === -1) {
    selected = i;
    Snd.select();
    renderBoard(cur);
    return;
  }
  if (selected === i) {
    selected = -1;
    renderBoard(cur);
    return;
  }
  const a = selected;
  selected = -1;
  if (board[a] !== board[i]) {
    /* khác loài: chuyển chọn sang ô mới */
    selected = i;
    Snd.select();
    renderBoard(cur);
    return;
  }
  if (!findPath(board, cur.cols, cur.rows, a, i)) {
    Snd.error();
    tip('Không nối được: đường phải rẽ không quá 2 lần và chỉ qua ô trống.');
    renderBoard(cur);
    const el = document.querySelector(`[data-cell="${i}"]`);
    if (el) el.classList.add('bad');
    return;
  }
  ui.act({ type: 'match', a, b: i });
});
$('#btn-hint').addEventListener('click', () => {
  if (!cur || cur.phase !== 'playing') return;
  Snd.hint();
  ui.act({ type: 'hint' });
});
$('#btn-shuffle').addEventListener('click', () => {
  if (!cur || cur.phase !== 'playing') return;
  selected = -1;
  Snd.shuffle();
  ui.act({ type: 'shuffle' });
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
  selected = -1;
  ui.net.raw.start();
};
$('#btn-resign').onclick = async () => {
  const v = cur;
  if (!v || v.phase === 'ended') return;
  const r = await confirmBox('Nhận thua ván này? Bạn rời cuộc đua luôn.', { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.act({ type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'noithu', net: NET,
  offline: h => {
    if (mode === 'ai-easy' || mode === 'ai-hard') {
      for (let i = 0; i < playerCount - 1; i++) h.addBot({ level: mode === 'ai-easy' ? 'easy' : 'hard' });
    }
    /* solo: một mình dọn bàn; online: chủ phòng thêm máy trong phòng chờ */
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: (v, prev) => { render(v, prev); },
});

/* 🏠 nút home phải về đúng trang chủ web (gameKit chỉ về màn hình đầu của game) */
$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ phòng: rời đi là cả phòng giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời ván?', ok: 'Rời ván', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
