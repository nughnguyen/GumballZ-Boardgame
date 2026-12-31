// 🎬 Rạp Phim — giao diện. Luật/trạng thái chung ở engine.js,
// khán giả máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js
// (máy chủ giữ state videoId/playing/position/updatedAt, khách
// gửi action setVideo/play/pause/seek/react/say/queue/vote/next).
// Video nhúng chính thức từ youtube-nocookie; giao diện đồng bộ
// trình phát của mình theo trạng thái chung và tự sửa lệch
// (drift) qua postMessage của YouTube IFrame API.
import {
  REACTIONS, PHRASES, DEFAULT_OPTS, CHOICES, optOk, parseYouTubeId,
  createGame, applyAction, viewFor, actors,
} from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'rapphim', min: 1, max: 30, maxSeats: 30, allowLocal: false,
  minMsg: 'Rạp Phim chứa 1–30 người: chiếu một mình, thêm khán giả máy, hoặc mời bạn vào xem chung.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ xem (màn hình chính) ---------- */
let mode = 'ambient';
let playerCount = 8;
try {
  const c = +localStorage.getItem('gumballz-rapphim-count');
  if ([4, 8, 12, 20].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-rapphim-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = m === 'ambient' ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'solo' ? '🎟️ Mở rạp một mình' : `🍿 Mở rạp ${playerCount} ghế`;
  try { localStorage.setItem('gumballz-rapphim-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-rapphim-mode');
  setMode(['solo', 'ambient', 'online'].includes(sm) ? sm : 'ambient');
} catch (e) { setMode('ambient'); }

/* ---------- phòng chờ ---------- */
const CONTROL_LABEL = { host: '👑 Chỉ chủ rạp', all: '🙌 Ai cũng được' };
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/30 ghế`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· khán giả máy</small>' : p.id === 'host' ? ' <small>· chủ rạp</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost ? '' : (n < 30
    ? `<div class="row-btns"><button class="btn" id="btn-addbot">🍿 Thêm khán giả máy</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  const seg = (key, labels) => `<div class="seg">${CHOICES[key].map(v => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}" ${dis}>${labels[v]}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🎛️ Ai điều khiển trình chiếu?</b>${seg('control', CONTROL_LABEL)}<small>Phát, tạm dừng, tua và chiếu video mới/tiếp theo.</small></div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 1 || n > 30;
  $('#wait-msg').style.display = ui2.isHost ? 'none' : '';
  $('#wait-msg').textContent = 'Đang chờ chủ rạp mở màn…';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net) return;
  const h = ui.net.raw;
  if (!h) return;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot({ level: 'hard' });
  else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.v);
});
$('#btn-start-online').onclick = () => ui.isHost && ui.net.raw.start();
$('#btn-start').onclick = () => { ui.startHost(true); };

/* ---------- trình phát YouTube + đồng bộ ---------- */
let cur = null;
let endShownFor = '';
let loadedVideoId = null;
let localTime = null;      /* giây, từ infoDelivery của trình phát */
let localState = -1;       /* -1 chưa, 0 hết, 1 phát, 2 dừng, 3 đệm */
let duration = 0;
let syncGuardUntil = 0;    /* đang áp đồng bộ từ xa: đừng phát ngược */
let lastSeekAt = 0;
let lastFeedSeq = -1;
const yt = $('#yt');
const expectedPos = (v, now = Date.now()) => !v || !v.videoId ? 0
  : v.position + (v.playing ? Math.max(0, (now - v.updatedAt) / 1000) : 0);
const fmt = sec => {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
};
function ytCmd(func, args = []) {
  if (!yt.contentWindow) return;
  yt.contentWindow.postMessage(JSON.stringify({ event: 'command', func, args }), 'https://www.youtube-nocookie.com');
}
yt.addEventListener('load', () => {
  /* đăng ký nhận infoDelivery (currentTime/playerState/duration) */
  yt.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'gumballz-rapphim' }), 'https://www.youtube-nocookie.com');
  syncGuardUntil = Date.now() + 2500;
});
window.addEventListener('message', e => {
  if (!/youtube(-nocookie)?\.com$/.test(new URL(e.origin).hostname)) return;
  let data;
  try { data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
  if (!data || data.event !== 'infoDelivery' || !data.info) return;
  const info = data.info;
  const prevTime = localTime, prevState = localState;
  if (Number.isFinite(info.currentTime)) localTime = info.currentTime;
  if (Number.isFinite(info.duration) && info.duration > 0) duration = info.duration;
  if (Number.isInteger(info.playerState)) localState = info.playerState;
  if (!cur || !cur.videoId || cur.phase === 'ended') return;
  /* người điều khiển bấm trực tiếp trên trình phát -> phát cho cả rạp */
  if (cur.canControl && Date.now() > syncGuardUntil && prevState !== localState) {
    if (localState === 1 && !cur.playing) ui.act({ type: 'play', position: localTime ?? expectedPos(cur) });
    else if (localState === 2 && cur.playing) ui.act({ type: 'pause', position: localTime ?? expectedPos(cur) });
  }
  /* tua trực tiếp trên thanh của trình phát: mốc nhảy bất thường */
  if (cur.canControl && Date.now() > syncGuardUntil && prevTime != null && localTime != null
    && Math.abs(localTime - expectedPos(cur)) > 3.5 && Math.abs(localTime - prevTime) > 3.5) {
    syncGuardUntil = Date.now() + 2000;
    ui.act({ type: 'seek', position: localTime });
  }
});
/* sửa lệch định kỳ */
setInterval(() => {
  const v = cur;
  if (!v || !v.videoId || v.phase === 'ended') return;
  const exp = expectedPos(v);
  $('#time').textContent = `${fmt(exp)}${duration ? ' / ' + fmt(duration) : ''}${v.playing ? '' : ' ⏸️'}`;
  const seek = $('#seek');
  if (duration > 0 && document.activeElement !== seek) {
    seek.max = Math.floor(duration);
    seek.value = Math.min(Math.floor(exp), Math.floor(duration));
  }
  if (localTime == null || localState === 3) return; /* chưa biết mốc / đang đệm */
  const drift = localTime - exp;
  if (Math.abs(drift) > 2.5 && Date.now() - lastSeekAt > 3000) {
    lastSeekAt = Date.now();
    syncGuardUntil = Date.now() + 2500;
    ytCmd('seekTo', [exp, true]);
    ytCmd(v.playing ? 'playVideo' : 'pauseVideo');
    return;
  }
  if (v.playing && localState === 2 && !v.canControl) { syncGuardUntil = Date.now() + 2000; ytCmd('playVideo'); }
  if (!v.playing && localState === 1 && !v.canControl) { syncGuardUntil = Date.now() + 2000; ytCmd('pauseVideo'); }
}, 1500);

function loadVideo(v) {
  if (v.videoId === loadedVideoId) {
    /* cùng video: áp trạng thái phát/dừng/tua nếu lệch rõ */
    if (localTime != null && Math.abs(localTime - expectedPos(v)) > 2.5) {
      lastSeekAt = Date.now();
      syncGuardUntil = Date.now() + 2500;
      ytCmd('seekTo', [expectedPos(v), true]);
    }
    syncGuardUntil = Math.max(syncGuardUntil, Date.now() + 1200);
    ytCmd(v.playing ? 'playVideo' : 'pauseVideo');
    return;
  }
  loadedVideoId = v.videoId;
  localTime = null; localState = -1; duration = 0;
  if (!v.videoId) {
    yt.style.display = 'none';
    yt.removeAttribute('src');
    $('#empty').style.display = '';
    return;
  }
  $('#empty').style.display = 'none';
  yt.style.display = '';
  const start = Math.floor(expectedPos(v));
  yt.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.videoId)}`
    + `?enablejsapi=1&rel=0&playsinline=1&autoplay=${v.playing ? 1 : 0}&start=${start}`;
  Snd.showtime();
}

/* ---------- hiển thị ---------- */
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
function spawnFloat(text) {
  const el = document.createElement('span');
  el.className = 'rp-float-item';
  el.textContent = text;
  el.style.left = `${8 + Math.random() * 80}%`;
  $('#float').appendChild(el);
  setTimeout(() => el.remove(), 2800);
}
function render(v) {
  cur = v;
  if (!v) { endShownFor = ''; lastFeedSeq = -1; return; }
  loadVideo(v);
  $('#now').innerHTML = v.videoId
    ? `🎞️ Đang chiếu${v.videoTitle ? `: <b>${esc(v.videoTitle)}</b>` : ''} · ${v.playing ? '▶️ đang phát' : '⏸️ tạm dừng'} · đã chiếu ${v.playedCount} video · ${v.players.length} ghế`
    : `🎬 Rạp đang chờ phim · ${v.players.length} ghế`;
  $('#empty-hint').textContent = v.canControl
    ? 'Dán link YouTube ở dưới để bắt đầu chiếu.'
    : 'Chờ chủ rạp chiếu phim nhé — cứ đề xuất video vào hàng chờ!';
  $('#btn-playpause').textContent = v.playing ? '⏸️ Tạm dừng' : '▶️ Phát';
  const ctrl = v.canControl && !!v.videoId && v.phase !== 'ended';
  $('#btn-playpause').disabled = !ctrl;
  $('#btn-back10').disabled = !ctrl;
  $('#btn-fwd10').disabled = !ctrl;
  $('#seek').disabled = !ctrl;
  $('#btn-next').disabled = !(v.canControl && v.queue.length && v.phase !== 'ended');
  $('#btn-set').disabled = !v.canControl || v.phase === 'ended';
  $('#set-url').disabled = !v.canControl || v.phase === 'ended';
  $('#set-title').disabled = !v.canControl || v.phase === 'ended';
  $('#btn-close-cinema').style.display = v.you && v.you.isHost && v.phase !== 'ended' ? '' : 'none';

  const lastReact = v.feed.length ? v.feed[v.feed.length - 1] : null;
  $('#seats').innerHTML = v.players.map(p => `
    <div class="rp-seat ${p.id === v.me ? 'me' : ''} ${lastReact && lastReact.pid === p.id ? 'reacting' : ''}" title="${esc(cleanName(p.name))}">
      <span class="av">${avatar(p.name)}</span>
      <span class="nm">${esc(cleanName(p.name))}${p.isHost ? ' 👑' : ''}${p.isBot ? ' 🍿' : ''}${p.id === v.me ? ' (bạn)' : ''}</span>
      <small>💬 ${p.reactions + p.phrases}</small>
    </div>`).join('');

  $('#feed').innerHTML = v.feed.slice(-8).reverse().map(f =>
    `<div><b>${esc(cleanName(f.name))}</b> ${esc(f.text)}</div>`).join('');
  /* reaction mới bay lên màn hình */
  for (const f of v.feed) {
    if (f.seq > lastFeedSeq && lastFeedSeq >= 0) spawnFloat(f.text);
  }
  if (v.feed.length) lastFeedSeq = Math.max(lastFeedSeq, v.feed[v.feed.length - 1].seq);
  else if (lastFeedSeq < 0) lastFeedSeq = 0;

  const sorted = v.queue.slice().sort((a, b) => b.votes.length - a.votes.length);
  $('#queue-count').textContent = v.queue.length ? `(${v.queue.length} video)` : '';
  $('#queue').innerHTML = sorted.length ? sorted.map((q, i) => `
    <div class="rp-qitem">
      <span class="rank">${i + 1}</span>
      <img src="https://i.ytimg.com/vi/${encodeURIComponent(q.videoId)}/default.jpg" alt="" loading="lazy" width="64" height="48">
      <span class="info"><b>${esc(q.title || 'Video YouTube')}</b><small>${esc(nameOf(v, q.by))} đề xuất · 👍 ${q.votes.length}</small></span>
      <button type="button" class="btn ${q.votes.includes(v.me) ? 'pri' : ''}" data-vote="${q.id}" aria-pressed="${q.votes.includes(v.me)}">👍 ${q.votes.length}</button>
      ${v.canControl ? `<button type="button" class="btn" data-play="${q.id}">▶️ Chiếu</button>` : ''}
      ${(q.by === v.me || (v.you && v.you.isHost)) ? `<button type="button" class="btn" data-remove="${q.id}" aria-label="Gỡ khỏi hàng chờ">🗑️</button>` : ''}
    </div>`).join('')
    : '<p class="note">Hàng chờ trống — đề xuất video đầu tiên đi!</p>';

  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');

  if (v.phase === 'ended') {
    const key = v.gid + ':end';
    if (endShownFor !== key) { endShownFor = key; showEnd(v); Snd.close(); }
  }
}
function showEnd(v) {
  const rows = v.players.slice()
    .sort((a, b) => (b.reactions + b.phrases) - (a.reactions + a.phrases))
    .map(p => {
      const sum = v.final && v.final.summary[p.id];
      return `<tr><td style="text-align:left">${esc(cleanName(p.name))}${p.isHost ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td>
        <td>🍿 ${sum ? sum.reactions : p.reactions}</td><td>💬 ${sum ? sum.phrases : p.phrases}</td>
        <td>📋 ${sum ? sum.queued : p.queued}</td><td>🎞️ ${sum ? sum.playedMine : p.playedMine}</td></tr>`;
    }).join('');
  const body = `<p class="note">Đã chiếu <b>${v.final ? v.final.playedCount : v.playedCount} video</b> cho ${v.players.length} ghế. Chơi 1 buổi +2 xu.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center">
    <tr><th style="text-align:left">Khán giả</th><th>Reaction</th><th>Câu mẫu</th><th>Đề xuất</th><th>Được chiếu</th></tr>${rows}</table>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Buổi mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>🎬 Rạp đóng cửa — hẹn gặp buổi sau!</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- nút bấm ---------- */
$('#reactions').innerHTML = REACTIONS.map(e =>
  `<button type="button" class="rp-react" data-emoji="${e}" aria-label="Thả ${e}">${e}</button>`).join('');
$('#phrases').innerHTML = PHRASES.map((t, i) =>
  `<button type="button" class="chip" data-phrase="${i}">${esc(t)}</button>`).join('');
$('#reactions').addEventListener('click', e => {
  const b = e.target.closest('[data-emoji]');
  if (!b || !cur || cur.phase === 'ended') return;
  Snd.react();
  ui.act({ type: 'react', emoji: b.dataset.emoji });
});
$('#phrases').addEventListener('click', e => {
  const b = e.target.closest('[data-phrase]');
  if (!b || !cur || cur.phase === 'ended') return;
  Snd.react();
  ui.act({ type: 'say', phrase: +b.dataset.phrase });
});
$('#btn-playpause').onclick = () => {
  if (!cur || !cur.videoId) return;
  const pos = localTime != null ? localTime : expectedPos(cur);
  ui.act({ type: cur.playing ? 'pause' : 'play', position: pos });
};
$('#btn-back10').onclick = () => cur && ui.act({ type: 'seek', position: Math.max(0, expectedPos(cur) - 10) });
$('#btn-fwd10').onclick = () => cur && ui.act({ type: 'seek', position: expectedPos(cur) + 10 });
$('#seek').addEventListener('change', e => {
  if (cur) ui.act({ type: 'seek', position: +e.target.value });
});
$('#btn-next').onclick = () => ui.act({ type: 'next' });
$('#form-set').addEventListener('submit', e => {
  e.preventDefault();
  const url = $('#set-url').value.trim();
  if (!parseYouTubeId(url)) { tip('Link/mã YouTube chưa đúng — dán link dạng youtube.com/watch?v=… nhé.'); return; }
  ui.act({ type: 'setVideo', url, title: $('#set-title').value.trim() });
  $('#set-url').value = ''; $('#set-title').value = '';
});
$('#form-queue').addEventListener('submit', e => {
  e.preventDefault();
  const url = $('#queue-url').value.trim();
  if (!parseYouTubeId(url)) { tip('Link/mã YouTube chưa đúng — dán link dạng youtube.com/watch?v=… nhé.'); return; }
  ui.act({ type: 'queue', url, title: $('#queue-title').value.trim() });
  $('#queue-url').value = ''; $('#queue-title').value = '';
});
$('#queue').addEventListener('click', e => {
  const vote = e.target.closest('[data-vote]');
  const play = e.target.closest('[data-play]');
  const remove = e.target.closest('[data-remove]');
  if (vote) { Snd.vote(); ui.act({ type: 'vote', queueId: vote.dataset.vote }); }
  else if (play) ui.act({ type: 'next', queueId: play.dataset.play });
  else if (remove) ui.act({ type: 'removeQueue', queueId: remove.dataset.remove });
});
$('#btn-close-cinema').onclick = async () => {
  const r = await confirmBox('Đóng rạp và chốt buổi xem này?', { title: '🚪 Đóng rạp', ok: 'Đóng rạp', cancel: 'Xem tiếp', danger: true });
  if (r) ui.act({ type: 'close' });
};

/* ---------- nút phụ ---------- */
function openGuide() { ui.openModal(GUIDE_HTML); const c = $('#m-close'); if (c) c.onclick = ui.closeModal; }
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
$('#btn-log').onclick = () => {
  const v = cur, log = v ? v.log.slice().reverse() : [];
  ui.openModal(`<h2>📜 Nhật ký rạp</h2>${log.length ? `<ul class="logl">${log.map(l => `<li class="${l.kind || ''}">${esc(l.text)}</li>`).join('')}</ul>` : '<p style="text-align:center;color:var(--muted)">Chưa có gì.</p>'}<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'rapphim', net: NET,
  offline: h => {
    if (mode === 'ambient') {
      for (let i = 0; i < playerCount - 1; i++) h.addBot({ level: 'hard' });
    }
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: v => { render(v); },
});

$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ rạp: rời đi là cả rạp giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời rạp?', ok: 'Rời rạp', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
