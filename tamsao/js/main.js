// 🌀 Tam Sao Thất Bản — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action submit/like/finish/timeup).
// Chuyền máy: view của chủ phòng kèm phần việc các ghế cùng máy,
// giao diện hiện màn che "chuyền máy cho…" giữa từng người để
// không ai nhìn trộm câu/tranh của người trước.
import {
  PALETTE, COLOR_NAMES, BRUSHES, CANVAS_W, CANVAS_H, MAX_TEXT, MAX_STROKES, MAX_POINTS,
  KIND_LABEL, DEFAULT_OPTS, CHOICES, optOk,
  createGame, applyAction, viewFor, actors,
} from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox, promptBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'tamsao', min: 2, max: 12, maxSeats: 12, allowLocal: true,
  minMsg: 'Tam Sao Thất Bản chơi 2–12 người: chuyền máy cùng bạn, thêm máy, hoặc mời bạn vào phòng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'local';
let playerCount = 4;
try {
  const c = +localStorage.getItem('gumballz-tamsao-count');
  if ([3, 4, 6, 8, 12].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-tamsao-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = m === 'ai' ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'local' ? '👥 Lập bàn chuyền máy' : `🤖 Chơi với máy (${playerCount} người)`;
  $('#mode-note').textContent = m === 'local'
    ? 'Chuyền máy: vào phòng chờ rồi thêm tên từng người chơi chung thiết bị này (2–12 người).'
    : 'Máy biết viết câu, vẽ hình khối và đoán câu — đoán sai hơi nhiều, càng vui!';
  try { localStorage.setItem('gumballz-tamsao-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-tamsao-mode');
  setMode(['local', 'ai', 'online'].includes(sm) ? sm : 'local');
} catch (e) { setMode('local'); }

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/12 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.local ? ' <small>· cùng máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost || n >= 12 ? '' : `<div class="row-btns">
    <button class="btn" id="btn-addlocal">👥 Thêm người cùng máy</button>
    <button class="btn" id="btn-addbot">🤖 Thêm máy</button></div>`;
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  $('#opts').innerHTML = `
    <div class="opt"><b>⏱️ Giờ mỗi bước</b><div class="seg">${CHOICES.seconds.map(v =>
      `<button type="button" data-opt="seconds" data-v="${v}" aria-pressed="${String(o.seconds) === v}" ${dis}>${v} giây</button>`).join('')}</div>
      <small>Số bước bằng số người — bàn càng đông chuỗi càng dài và càng thất bản!</small></div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 2 || n > 12;
  $('#wait-msg').style.display = ui2.isHost ? 'none' : '';
  $('#wait-msg').textContent = n < 2 ? 'Cần ít nhất 2 người — mời bạn vào phòng nhé…' : 'Đang chờ chủ phòng bắt đầu…';
}
$('#screen-lobby').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !ui.net) return;
  const h = ui.net.raw;
  if (!h) return;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot();
  else if (b.id === 'btn-addlocal') {
    const n = await promptBox('Mọi người chuyền máy cho nhau, tới lượt ai người đó cầm.', { title: '👥 Tên người chơi', placeholder: 'VD: Bơ', maxlength: 16, ok: 'Thêm', required: true });
    if (n) h.addLocal(n);
  } else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.v);
});
$('#btn-start-online').onclick = () => ui.isHost && ui.net.raw.start();
$('#btn-start').onclick = () => { ui.startHost(true); };

/* ---------- vẽ nét lên canvas ---------- */
function paintStrokes(cv, strokes) {
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const st of strokes || []) {
    ctx.strokeStyle = ctx.fillStyle = PALETTE[st.c] || PALETTE[0];
    ctx.lineWidth = BRUSHES[st.w] || BRUSHES[1];
    const p = st.p;
    if (p.length === 2) { ctx.beginPath(); ctx.arc(p[0], p[1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); continue; }
    ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.stroke();
  }
}

/* ---------- trạng thái hiển thị ---------- */
let cur = null;
let stageKey = '';
let coverFor = null; /* pid đang chờ chuyền máy (màn che) */
let albumChain = 0;
let drawState = null; /* { strokes, color, brush, key } bản nháp tranh */
let timeupSentFor = '';
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const fmtTime = ms => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};
/* các phần việc máy này cầm: của mình + ghế cùng máy (chủ phòng) */
function controlled(v) {
  const list = [];
  if (v.you) list.push({ pid: v.me, ...v.you });
  for (const a of v.localAssignments || []) list.push(a);
  return list;
}

function render(v, prev) {
  cur = v;
  if (!v) { stageKey = ''; coverFor = null; drawState = null; return; }
  const reveal = v.phase === 'reveal' || v.phase === 'ended';
  $('#step-label').textContent = reveal ? '📖 Album' : `Bước ${v.step + 1}/${v.totalSteps}`;
  $('#kind-label').textContent = reveal ? (v.phase === 'ended' ? '🏁 Đã đóng album' : '📖 Mở album') : KIND_LABEL[v.kind];
  const doneN = v.players.filter(p => p.done).length;
  $('#done-label').textContent = reveal ? `${v.players.length} chuỗi` : `${doneN}/${v.players.length} đã nộp`;
  paintTimer();
  $('#players').innerHTML = v.players.map(p => `
    <div class="ts-player ${p.id === v.me ? 'me' : ''}">
      <span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.local ? ' 👥' : ''}${p.id === v.me ? ' (bạn)' : ''}</span>
      <span>${reveal ? `❤️ ${p.likes}` : p.done ? '✅ đã nộp' : '⏳ đang làm…'}</span>
    </div>`).join('');
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  if (prev && prev.gid === v.gid && prev.phase !== v.phase) {
    if (v.phase === 'reveal') Snd.reveal(); else if (!reveal) Snd.step();
  }
  renderStage(v);
}
function paintTimer() {
  if (!cur) return;
  const reveal = cur.phase === 'reveal' || cur.phase === 'ended';
  const left = cur.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = reveal ? '📖 Album' : `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', !reveal && left < 10000);
}
setInterval(() => {
  if (!cur || cur.phase === 'reveal' || cur.phase === 'ended') return;
  paintTimer();
  const left = cur.deadline - Date.now();
  const key = cur.gid + ':' + cur.step;
  if (left <= 0 && timeupSentFor !== key && !cur.spec && (ui.isHost || left < -6000)) {
    timeupSentFor = key;
    ui.act({ type: 'timeup' });
  }
}, 250);

function renderStage(v) {
  const stage = $('#stage');
  if (v.phase === 'reveal' || v.phase === 'ended') {
    albumChain = Math.max(0, Math.min(albumChain, v.album.length - 1));
    const key = `album:${v.gid}:${v.phase}:${albumChain}`;
    if (key === stageKey) { /* chỉ cập nhật số tim tại chỗ */
      const a = v.album[albumChain];
      const btn = $('#btn-like');
      if (btn) btn.textContent = `${a.likedByMe ? '❤️' : '🤍'} Thả tim chuỗi này (${a.likes})`;
      return;
    }
    stageKey = key;
    renderAlbum(v);
    return;
  }
  const mine = controlled(v);
  const pending = mine.filter(a => !a.done);
  const multi = mine.length > 1;
  const actor = pending[0] || null;
  const key = actor
    ? `act:${v.gid}:${v.step}:${actor.pid}:${multi && coverFor !== actor.pid ? 'cover' : 'work'}`
    : `wait:${v.gid}:${v.step}:${v.spec ? 'spec' : 'done'}`;
  if (key === stageKey) return;
  stageKey = key;
  if (!actor) {
    stage.innerHTML = `<div class="ts-card"><div class="ts-waiting">${v.spec
      ? '👀 Bạn đang xem — ván sau bạn sẽ được chơi. Cả bàn đang ' + (v.kind === 'draw' ? 'vẽ tranh' : 'viết câu') + '…'
      : '✅ Bạn nộp rồi! Chờ cả bàn xong bước này nhé…'}</div></div>`;
    return;
  }
  if (multi && coverFor !== actor.pid) {
    stage.innerHTML = `<div class="ts-card ts-cover">
      <div class="big">🙈</div>
      <h2>Chuyền máy cho ${esc(nameOf(v, actor.pid))}</h2>
      <p class="ts-hint">${KIND_LABEL[actor.kind]} — người khác đừng nhìn trộm nhé!</p>
      <div class="ts-controls"><button class="btn big pri" id="btn-uncover" type="button">👀 Tôi là ${esc(nameOf(v, actor.pid))}, mở ra</button></div>
    </div>`;
    $('#btn-uncover').onclick = () => { coverFor = actor.pid; Snd.pop(); stageKey = ''; renderStage(v); };
    return;
  }
  if (actor.kind === 'draw') renderDraw(v, actor);
  else renderWrite(v, actor);
}

function renderWrite(v, actor) {
  const isGuess = actor.kind === 'guess';
  $('#stage').innerHTML = `<div class="ts-card">
    <h2>${isGuess ? '🔎 Tranh này vẽ gì? Đoán thành câu!' : '✍️ Viết câu mở đầu chuỗi của bạn'}</h2>
    <p class="ts-hint">${isGuess ? 'Bạn chỉ thấy tranh của người trước — câu gốc đã đi đâu mất rồi…' : 'Câu càng "có hình" càng vui: ai + làm gì + ở đâu?'}</p>
    ${isGuess ? '<div class="ts-canvas-wrap"><canvas class="ts-view" id="prompt-canvas" width="' + CANVAS_W + '" height="' + CANVAS_H + '"></canvas></div>' : ''}
    <div style="margin-top:14px"><input class="ts-input" id="text-input" maxlength="${MAX_TEXT}" placeholder="${isGuess ? 'VD: Một chú mèo lái xe đi mua cá' : 'VD: Tên lửa chở cây kem bay lên mặt trăng'}" autocomplete="off"></div>
    <div class="ts-count"><span id="text-count">0</span>/${MAX_TEXT} ký tự</div>
    <div class="ts-controls"><button class="btn big pri" id="btn-submit" type="button">✅ Nộp câu</button></div>
  </div>`;
  if (isGuess) paintStrokes($('#prompt-canvas'), actor.promptStrokes);
  const input = $('#text-input');
  input.addEventListener('input', () => { $('#text-count').textContent = input.value.length; });
  const submit = () => {
    const text = input.value.trim();
    if (!text) { tip('Viết một câu đã nhé.'); input.focus(); return; }
    Snd.submit();
    coverFor = null;
    ui.actAs(actor.pid, { type: 'submit', text });
  };
  $('#btn-submit').onclick = submit;
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) submit(); });
  setTimeout(() => input.focus(), 60);
}

function renderDraw(v, actor) {
  const key = `${v.gid}:${v.step}:${actor.pid}`;
  if (!drawState || drawState.key !== key) drawState = { key, strokes: [], color: 0, brush: 1 };
  const d = drawState;
  $('#stage').innerHTML = `<div class="ts-card">
    <h2>🎨 Vẽ câu này thành tranh</h2>
    <div class="ts-prompt">“${esc(actor.promptText || '')}”</div>
    <p class="ts-hint">Vẽ hình thôi — <b>cấm viết chữ</b> trong tranh nhé!</p>
    <div class="ts-canvas-wrap"><canvas class="ts-board" id="board" width="${CANVAS_W}" height="${CANVAS_H}" aria-label="Bảng vẽ"></canvas></div>
    <div class="ts-tools" id="tools">
      ${PALETTE.map((c, i) => `<button type="button" class="ts-swatch ${i === d.color ? 'on' : ''}" data-color="${i}" style="background:${c}" aria-label="Màu ${COLOR_NAMES[i]}" title="${COLOR_NAMES[i]}"></button>`).join('')}
      ${BRUSHES.map((_, i) => `<button type="button" class="ts-brush ${i === d.brush ? 'on' : ''}" data-brush="${i}" aria-label="Cỡ bút ${['nhỏ', 'vừa', 'to'][i]}">${['·', '●', '⬤'][i]}</button>`).join('')}
      <button type="button" class="ts-brush" id="btn-undo">↩️ Hoàn tác</button>
      <button type="button" class="ts-brush" id="btn-clear">🧹 Xoá hết</button>
    </div>
    <div class="ts-controls"><button class="btn big pri" id="btn-submit" type="button">✅ Nộp tranh</button></div>
  </div>`;
  const cv = $('#board');
  paintStrokes(cv, d.strokes);
  const pointCount = () => d.strokes.reduce((m, s) => m + s.p.length / 2, 0);
  let curStroke = null;
  const pos = e => {
    const r = cv.getBoundingClientRect();
    return [Math.max(0, Math.min(CANVAS_W, Math.round((e.clientX - r.left) / r.width * CANVAS_W))),
      Math.max(0, Math.min(CANVAS_H, Math.round((e.clientY - r.top) / r.height * CANVAS_H)))];
  };
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (d.strokes.length >= MAX_STROKES) { tip(`Tối đa ${MAX_STROKES} nét — hoàn tác bớt nhé.`); return; }
    if (pointCount() >= MAX_POINTS) { tip('Tranh đủ chi tiết rồi — nộp thôi!'); return; }
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    const [x, y] = pos(e);
    curStroke = { c: d.color, w: d.brush, p: [x, y] };
    d.strokes.push(curStroke);
    paintStrokes(cv, d.strokes);
  });
  cv.addEventListener('pointermove', e => {
    if (!curStroke) return;
    e.preventDefault();
    const [x, y] = pos(e);
    const p = curStroke.p, lx = p[p.length - 2], ly = p[p.length - 1];
    if (Math.hypot(x - lx, y - ly) < 5) return;
    if (pointCount() >= MAX_POINTS) return;
    p.push(x, y);
    const ctx = cv.getContext('2d');
    ctx.strokeStyle = PALETTE[curStroke.c]; ctx.lineWidth = BRUSHES[curStroke.w];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke();
  });
  const endStroke = () => { curStroke = null; };
  cv.addEventListener('pointerup', endStroke);
  cv.addEventListener('pointercancel', endStroke);
  $('#tools').addEventListener('click', e => {
    const sw = e.target.closest('[data-color]');
    const br = e.target.closest('[data-brush]');
    if (sw) { d.color = +sw.dataset.color; }
    else if (br) { d.brush = +br.dataset.brush; }
    else if (e.target.closest('#btn-undo')) { d.strokes.pop(); paintStrokes(cv, d.strokes); return; }
    else if (e.target.closest('#btn-clear')) { d.strokes = []; paintStrokes(cv, d.strokes); return; }
    else return;
    document.querySelectorAll('.ts-swatch').forEach(el => el.classList.toggle('on', +el.dataset.color === d.color));
    document.querySelectorAll('[data-brush]').forEach(el => el.classList.toggle('on', +el.dataset.brush === d.brush));
  });
  $('#btn-submit').onclick = () => {
    if (!d.strokes.length) { tip('Vẽ ít nhất một nét rồi hãy nộp nhé.'); return; }
    Snd.submit();
    coverFor = null;
    ui.actAs(actor.pid, { type: 'submit', strokes: d.strokes });
  };
}

function renderAlbum(v) {
  const a = v.album[albumChain];
  const ended = v.phase === 'ended';
  const top = ended && v.final && v.final.topChains.length
    ? `<p class="ts-hint">❤️ Chuỗi được yêu thích nhất: ${v.final.topChains.map(c => 'chuỗi của ' + esc(nameOf(v, v.album[c].ownerId))).join(', ')}</p>` : '';
  $('#stage').innerHTML = `<div class="ts-card">
    <h2>📖 Album thất bản</h2>
    ${top}
    <div class="ts-album-nav">
      <button class="btn" id="btn-prev-chain" type="button" ${albumChain <= 0 ? 'disabled' : ''}>⬅️ Chuỗi trước</button>
      <span class="where">Chuỗi của ${esc(nameOf(v, a.ownerId))} · ${albumChain + 1}/${v.album.length}</span>
      <button class="btn" id="btn-next-chain" type="button" ${albumChain >= v.album.length - 1 ? 'disabled' : ''}>Chuỗi sau ➡️</button>
    </div>
    <div class="ts-chain">
      ${a.entries.map((e, i) => {
        if (!e) return '';
        const who = `${i === 0 ? '✍️ Câu gốc' : e.kind === 'draw' ? '🎨 Tranh' : '🔎 Câu đoán'} · ${esc(nameOf(v, e.by))}${e.timeout ? ' · hết giờ' : ''}`;
        const body = e.kind === 'draw'
          ? `<canvas data-entry="${i}" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>${e.strokes && e.strokes.length ? '' : '<div class="text">(tranh trắng — hết giờ)</div>'}`
          : `<div class="text">“${esc(e.text || '')}”</div>`;
        return `${i ? '<div class="ts-arrow">⬇️</div>' : ''}<div class="ts-entry"><div class="who">${who}</div>${body}</div>`;
      }).join('')}
    </div>
    <div class="ts-controls" style="margin-top:16px">
      ${ended ? '' : `<button class="btn ts-like" id="btn-like" type="button">${a.likedByMe ? '❤️' : '🤍'} Thả tim chuỗi này (${a.likes})</button>`}
      ${!ended && ui.isHost ? '<button class="btn big pri" id="btn-finish" type="button">🏁 Đóng album</button>' : ''}
      ${ended && ui.isHost ? '<button class="btn big pri" id="btn-again" type="button">🔁 Ván mới</button><button class="btn" id="btn-lobby" type="button">Về phòng chờ</button>' : ''}
      ${ended ? '<button class="btn" id="btn-home2" type="button">🏠 Về trang chủ</button>' : ''}
    </div>
    ${!ended && !ui.isHost ? '<p class="ts-hint">Xem hết các chuỗi và thả tim nhé — chủ phòng sẽ đóng album.</p>' : ''}
  </div>`;
  document.querySelectorAll('canvas[data-entry]').forEach(cv => {
    const e = a.entries[+cv.dataset.entry];
    if (e) paintStrokes(cv, e.strokes);
  });
  const prev = $('#btn-prev-chain'), next = $('#btn-next-chain');
  if (prev) prev.onclick = () => { albumChain--; stageKey = ''; renderStage(v); };
  if (next) next.onclick = () => { albumChain++; stageKey = ''; renderStage(v); };
  const like = $('#btn-like');
  if (like) like.onclick = () => { Snd.like(); ui.act({ type: 'like', chain: albumChain }); };
  const finish = $('#btn-finish');
  if (finish) finish.onclick = () => ui.act({ type: 'finish' });
  const again = $('#btn-again');
  if (again) again.onclick = () => { albumChain = 0; ui.net.raw.start(); };
  const lobby = $('#btn-lobby');
  if (lobby) lobby.onclick = () => ui.net.raw.restart();
  const home = $('#btn-home2');
  if (home) home.onclick = () => ui.leave();
}

/* ---------- nút phụ ---------- */
function openGuide() { ui.openModal(GUIDE_HTML); const c = $('#m-close'); if (c) c.onclick = ui.closeModal; }
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
$('#btn-log').onclick = () => {
  const v = cur, log = v ? v.log.slice().reverse() : [];
  ui.openModal(`<h2>📜 Nhật ký ván chơi</h2>${log.length ? `<ul class="logl">${log.map(l => `<li class="${l.kind || ''}">${esc(l.text)}</li>`).join('')}</ul>` : '<p style="text-align:center;color:var(--muted)">Chưa có gì.</p>'}<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};
$('#btn-new').onclick = async () => {
  if (!cur) return;
  if (!ui.isHost) { tip('Chỉ chủ phòng mở ván mới được.'); return; }
  const r = await confirmBox('Bỏ ván đang chơi để mở ván mới?', { title: '🆕 Ván mới', ok: 'Ván mới', cancel: 'Chơi tiếp' });
  if (r) { albumChain = 0; coverFor = null; ui.net.raw.start(); }
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'tamsao', net: NET,
  offline: h => {
    if (mode === 'ai') for (let i = 0; i < playerCount - 1; i++) h.addBot();
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: (v, prev) => { render(v, prev); },
});

$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ phòng: rời đi là cả phòng giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời ván?', ok: 'Rời ván', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
