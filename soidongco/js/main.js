// 🐺 Sói Đồng Cỏ — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action {type:'bid'|'challenge'|'next'|'resign'}).
// View giấu lá trên trán của chính người xem. Chơi chung một máy:
// màn hình che bài và hiện theo góc nhìn của người tới lượt sau khi
// người đó bấm xác nhận đã cầm máy (đưa máy qua lại).
import { createGame, applyAction, viewFor, actors, cardLabel, isSpecial, SPECIALS, DEFAULT_OPTS, optOk, CHOICES } from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=2';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { promptBox, toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'soidongco', min: 2, max: 10, maxSeats: 10, allowLocal: true,
  minMsg: 'Sói Đồng Cỏ cần 2–10 người: thêm máy, thêm người chơi cùng máy, hoặc mời bạn vào phòng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'ai-hard'; /* ai-easy | ai-hard | pvp | online */
let playerCount = 5; /* đấu máy: tổng số người (bạn + máy) */
try {
  const c = +localStorage.getItem('gumballz-soidongco-count');
  if ([2, 3, 4, 5, 6, 8, 10].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-soidongco-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'pvp' ? '👥 Mở phòng chung máy' : m === 'ai-easy' ? `🤖 Bắt đầu chơi với máy Dễ (${playerCount} người)` : `🧠 Bắt đầu chơi với máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-soidongco-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-soidongco-mode');
  if (['ai-easy', 'ai-hard', 'pvp', 'online'].includes(sm)) setMode(sm); else setMode('ai-hard');
} catch (e) { setMode('ai-hard'); }

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/10 người (cần 2–10)`;
  $('#plist').innerHTML = info.players.map(p => {
    return `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.local ? ' <small>· cùng máy</small>' : p.id === 'host' ? ` <small>· chủ phòng</small>` : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`;
  }).join('');
  $('#add-box').innerHTML = !ui.isHost ? '' : (n < 10
    ? `<div class="row-btns"><button class="btn" id="btn-addbot">🤖 Thêm máy</button><button class="btn" id="btn-addlocal">👥 Người chơi cùng máy</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui.isHost ? '' : 'disabled';
  $('#opts').innerHTML = `<div class="opt"><b>❤️ Mạng mỗi người</b><div class="seg">${CHOICES.lives.map(v => `<button type="button" data-opt="lives" data-v="${v}" aria-pressed="${o.lives === v}" ${dis}>${v} mạng</button>`).join('')}</div><small>Mặc định 3 mạng như luật gốc. Hết mạng thì bị loại, người cuối cùng còn lại thắng.</small></div>
  <div class="opt"><b>🐺 Bộ bài</b><div class="role-note">36 lá: số 20, 15, 10, 5, 4, 3, 2, 1, 0, -5, -10 và ❓ Bốc thêm, 🌙 Trăng (lá lớn nhất = 0), ✖2 Nhân đôi.</div></div>`;
  $('#btn-start-online').style.display = ui.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 2 || n > 10;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
  $('#wait-msg').textContent = n < 2 ? `Cần ít nhất 2 người mới bắt đầu (đang có ${n}).` : 'Đang chờ chủ phòng bắt đầu…';
}
$('#screen-lobby').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || !ui.net) return;
  const h = ui.net.raw;
  if (!h) return;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot({ level: mode === 'ai-easy' ? 'easy' : 'hard' });
  else if (b.dataset.opt) h.setOpt('lives', +b.dataset.v);
  else if (b.id === 'btn-addlocal') {
    const n = await promptBox('Chơi chung một máy: tới lượt ai, đưa máy cho người đó và bấm xác nhận để xem bàn từ góc của họ — bài của người tới lượt luôn được che.', { title: '👥 Tên người chơi', placeholder: 'VD: Bơ', maxlength: 16, ok: 'Thêm', required: true });
    if (n) h.addLocal(n);
  }
});
$('#btn-start-online').onclick = () => ui.isHost && ui.net.raw.start();
$('#btn-start').onclick = () => { ui.startHost(true); };

/* ---------- trạng thái hiển thị ---------- */
let cur = null;
let endShownFor = '';
let passConfirmedKey = '';
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const hearts = (lives, max) => Array.from({ length: max }, (_, i) =>
  `<span class="${i < lives ? '' : 'lost'}">❤️</span>`).join('');

/* người trên cùng thiết bị này (chủ máy + người cùng máy, không tính bot) */
function controlledHumans(v) {
  return v.players.filter(p => !p.isBot && ui.controls(p.id));
}
/* góc nhìn hiện tại: chung máy thì theo người tới lượt, còn lại là mình */
function perspective(v) {
  const humans = controlledHumans(v);
  if (humans.length <= 1) return { pid: v.me, needPass: false };
  if (v.phase !== 'bidding') return { pid: null, needPass: false };
  const turnP = v.players.find(p => p.id === v.turn);
  if (!turnP || turnP.isBot || !ui.controls(turnP.id)) return { pid: null, needPass: false };
  const key = [v.gid, v.round, v.turn, v.seq].join(':');
  return { pid: v.turn, needPass: passConfirmedKey !== key, key };
}
function cardHtml(v, p, persp) {
  if (p.out || p.lives <= 0) return `<div class="sdc-card none">đã bị<br>loại</div>`;
  const revealAll = v.phase === 'reveal' || v.phase === 'ended';
  const mineOnDevice = !p.isBot && ui.controls(p.id);
  let show = p.card != null;
  if (!revealAll && mineOnDevice) show = persp.pid != null && persp.pid !== p.id && !persp.needPass;
  if (!revealAll && p.id === v.me && controlledHumans(v).length <= 1) show = false;
  if (!show || p.card == null) {
    const label = p.id === persp.pid ? 'lá của bạn<br>đang che' : 'đang che';
    return `<div class="sdc-card hidden" aria-label="Lá bài đang che"><span class="big">🐺</span><span class="sub">${label}</span></div>`;
  }
  const c = p.card;
  if (isSpecial(c)) {
    return `<div class="sdc-card special" aria-label="Lá ${SPECIALS[c].name}"><span class="big">${cardLabel(c)}</span><span class="sub">${SPECIALS[c].name}</span></div>`;
  }
  const val = parseInt(c, 10);
  return `<div class="sdc-card ${val < 0 ? 'neg' : ''}" aria-label="Lá ${val}"><span class="big">${val}</span><span class="sub">điểm</span></div>`;
}
function revealHtml(v) {
  if (v.phase !== 'reveal' && v.phase !== 'ended') return '';
  const r = v.reveal;
  if (!r) return '';
  const parts = Object.entries(r.cards).map(([pid, c]) => {
    let txt = `${esc(nameOf(v, pid))}: <b>${esc(cardLabel(c))}</b>`;
    if (c === '?' && r.drawn[pid] != null) txt += ` → bốc <b>${esc(r.drawn[pid])}</b>`;
    if (r.moonZeroed && r.moonZeroed.pid === pid) txt += ` → 🌙 thành <b>0</b>`;
    return txt;
  }).join(' · ');
  const loserName = esc(nameOf(v, r.loser));
  const aliveCount = v.players.filter(p => !p.out && p.lives > 0).length;
  return `<div class="sdc-reveal-box">
    <h3>🐺 ${esc(nameOf(v, r.challenger))} hô SÓI!</h3>
    <div>${parts}</div>
    <div>Cộng lại: <b>${r.sum}</b>${r.doubled ? ' ✖2 nhân đôi' : ''} → <span class="total">tổng ${r.total}</span> · đã hô <b>${r.bid.value}</b> (${esc(nameOf(v, r.bid.pid))})</div>
    <div class="${r.loser === v.me ? 'bad' : 'good'}">${r.total < r.bid.value ? 'Tổng nhỏ hơn số hô — người hô lố!' : 'Tổng không nhỏ hơn số hô — bắt nhầm!'} ${loserName} mất 1 ❤️${aliveCount <= 1 ? ' và ván kết thúc.' : ', vòng sau ' + loserName + ' hô trước (nếu còn mạng).'}</div>
  </div>`;
}

function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; $('#pass').style.display = 'none'; return; }
  const me = v.players.find(p => p.id === v.me) || {};
  const turnP = v.players.find(p => p.id === v.turn);
  const persp = perspective(v);
  $('#round').textContent = v.phase === 'ended'
    ? `🏁 Ván đã kết thúc — ${v.winner ? nameOf(v, v.winner) + ' thắng!' : 'không có người thắng.'}`
    : v.phase === 'reveal'
      ? `🐺 Vòng ${v.round}: đã lật bài!`
      : `🌙 Vòng ${v.round} · lượt hô: ${turnP ? cleanName(turnP.name) : '—'}${v.turn === v.me ? ' (bạn)' : ''}`;
  $('#bidbanner').innerHTML = v.phase === 'bidding'
    ? (v.bid
      ? `🗣️ ${esc(nameOf(v, v.bid.pid))} đang hô <b>${v.bid.value}</b> — hô cao hơn hoặc hô SÓI!`
      : `🗣️ ${turnP ? esc(cleanName(turnP.name)) : '—'} hô số mở đầu vòng ${v.round}`)
    : '';
  $('#players').innerHTML = v.players.map(p => `
    <div class="sdc-player ${p.id === v.me ? 'me' : ''} ${p.id === v.turn && v.phase === 'bidding' ? 'turn' : ''} ${p.out ? 'out' : ''} ${v.reveal && v.reveal.loser === p.id && v.phase !== 'bidding' ? 'loser' : ''}" data-id="${p.id}">
      <div class="sdc-phead">${avatar(p.name, 40)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${p.id === v.winner ? ' 👑' : ''}</span></div>
      <div class="sdc-lives" aria-label="Còn ${p.lives} mạng">${hearts(Math.max(0, p.lives), v.opts.lives)}</div>
      ${p.out ? '<span class="sdc-out-tag">💀 Đã bị loại</span>'
        : v.bid && v.bid.pid === p.id && v.phase === 'bidding' ? `<span class="sdc-bid-tag">🗣️ đang hô ${v.bid.value}</span>`
        : p.id === v.turn && v.phase === 'bidding' ? '<span class="sdc-turn-tag">🐺 Tới lượt hô</span>'
        : '<span class="sdc-turn-tag" style="visibility:hidden">·</span>'}
      ${cardHtml(v, p, persp)}
      <div class="sdc-pmeta">🐺 bắt đúng ${p.challengeWins}/${p.challenges} · hô ${p.bids} lần</div>
    </div>`).join('');
  $('#reveal').innerHTML = revealHtml(v);

  /* điều khiển: chỉ bật khi máy này điều khiển người tới lượt */
  const myTurn = v.phase === 'bidding' && ui.controls(v.turn) && !persp.needPass;
  const input = $('#bid-input');
  if (myTurn && document.activeElement !== input) {
    const min = v.bid ? v.bid.value + 1 : null;
    if (input.dataset.turnKey !== [v.gid, v.round, v.turn, v.seq].join(':')) {
      input.dataset.turnKey = [v.gid, v.round, v.turn, v.seq].join(':');
      input.value = min != null ? min : suggestedBid(v, persp);
    }
  }
  input.disabled = !myTurn;
  $('#btn-bid').disabled = !myTurn;
  document.querySelectorAll('.sdc-q').forEach(b => { b.disabled = !myTurn; });
  $('#btn-wolf').disabled = !(myTurn && v.bid);
  const showNext = v.phase === 'reveal';
  $('#btn-next').style.display = showNext ? '' : 'none';
  $('#btn-wolf').style.display = showNext ? 'none' : '';
  document.querySelector('.sdc-bidbox').style.display = showNext ? 'none' : '';
  $('#btn-next').disabled = !(showNext && !me.out && !v.spec);

  /* màn che đưa máy khi chơi chung máy */
  if (persp.needPass && $('#screen-game').classList.contains('active')) {
    $('#pass-title').textContent = `Đưa máy cho ${nameOf(v, persp.pid)}`;
    $('#pass').style.display = '';
  } else {
    $('#pass').style.display = 'none';
  }

  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');

  /* âm thanh theo sự kiện mới nhất */
  if (prev && v.lastEvent && (!prev.lastEvent || prev.lastEvent.seq !== v.lastEvent.seq)) {
    if (v.lastEvent.type === 'bid') Snd.bid();
    else if (v.lastEvent.type === 'challenge') { Snd.howl(); popWolf(); setTimeout(() => Snd.hurt(), 650); }
  }
  if (v.phase === 'ended') {
    const key = v.gid + ':' + v.seq;
    if (endShownFor !== key) { endShownFor = key; showEnd(v); }
    if (v.winner === v.me) Snd.winJingle(); else if (prev && prev.phase !== 'ended') Snd.lose();
  }
}
/* số gợi ý mở đầu: tổng lá đang thấy + 4 (lá mình thường tầm 3–5) */
function suggestedBid(v, persp) {
  let sum = 0;
  for (const p of v.players) {
    if (p.out || p.card == null || p.id === persp.pid) continue;
    const val = parseInt(p.card, 10);
    if (!Number.isNaN(val)) sum += val;
  }
  return sum + 4;
}
function popWolf() {
  const b = $('#btn-wolf');
  b.classList.remove('howl-pop'); void b.offsetWidth; b.classList.add('howl-pop');
}

/* ---------- hộp kết thúc ---------- */
function showEnd(v) {
  const winner = v.players.find(p => p.id === v.winner);
  const title = v.winner === v.me ? '👑 Bạn thắng ván!' : winner ? `🏁 ${esc(cleanName(winner.name))} thắng ván!` : '😢 Không ai thắng';
  const rows = [...v.players].sort((a, b) => b.lives - a.lives || b.challengeWins - a.challengeWins).map(p =>
    `<tr><td>${esc(cleanName(p.name))}${p.id === v.winner ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>${'❤️'.repeat(Math.max(0, p.lives)) || '💀'}</td><td>🐺 ${p.challengeWins}/${p.challenges}</td><td>🗣️ ${p.bids}</td></tr>`).join('');
  const body = `<p class="note">Người cuối cùng còn lại thắng, sau ${v.round} vòng.</p><table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Mạng</th><th>Bắt đúng</th><th>Hô số</th></tr>${rows}</table><p class="note">${v.winner === v.me ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- hô số / hô SÓI / vòng tiếp ---------- */
function doBid() {
  if (!cur || cur.phase !== 'bidding' || !ui.controls(cur.turn)) return;
  const v = parseInt($('#bid-input').value, 10);
  if (!Number.isInteger(v)) { tip('Nhập một số nguyên để hô.'); return; }
  if (cur.bid && v <= cur.bid.value) { tip(`Phải hô cao hơn ${cur.bid.value}, hoặc hô SÓI!`); return; }
  ui.actAs(cur.turn, { type: 'bid', value: v });
}
$('#btn-bid').addEventListener('click', doBid);
$('#bid-input').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); doBid(); } });
document.querySelectorAll('.sdc-q').forEach(b => b.addEventListener('click', () => {
  const input = $('#bid-input');
  const base = parseInt(input.value, 10);
  input.value = (Number.isInteger(base) ? base : (cur && cur.bid ? cur.bid.value : 0)) + (+b.dataset.add);
  input.focus();
}));
$('#btn-wolf').addEventListener('click', () => {
  if (!cur || cur.phase !== 'bidding' || !cur.bid || !ui.controls(cur.turn)) return;
  popWolf();
  ui.actAs(cur.turn, { type: 'challenge' });
});
$('#btn-next').addEventListener('click', () => {
  if (!cur || cur.phase !== 'reveal') return;
  ui.act({ type: 'next' });
});
$('#btn-pass').addEventListener('click', () => {
  if (!cur) return;
  const persp = perspective(cur);
  if (persp.key) passConfirmedKey = persp.key;
  render(cur, cur);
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
  const r = await confirmBox('Nhận thua ván này? Bạn bị loại khỏi ván luôn.', { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.act({ type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'soidongco', net: NET,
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
