// 🎴 Cờ Úp — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state thật gồm mặt úp; khách chỉ nhận view đã che mặt quân).
import {
  GLYPH, TYPE_NAME, SIDE_NAME, FULL_SET, DEFAULT_OPTS, optOk,
  createGame, applyAction, viewFor, actors, legalMovesOf,
} from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'cotuongup', min: 2, max: 2, maxSeats: 2, allowLocal: true,
  minMsg: 'Cờ Úp chơi đúng 2 người: đấu máy 3 mức, 2 người cùng máy, hoặc mời bạn vào phòng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'ai-medium';
const modeBtns = [...document.querySelectorAll('[data-mode]')];
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'pvp' ? '👥 Vào phòng chờ 2 người'
    : `🎴 Đấu máy ${m === 'ai-easy' ? 'Dễ' : m === 'ai-hard' ? 'Khó' : 'Vừa'} (bạn cầm Đỏ)`;
  try { localStorage.setItem('gumballz-cotuongup-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
try {
  const sm = localStorage.getItem('gumballz-cotuongup-mode');
  setMode(['ai-easy', 'ai-medium', 'ai-hard', 'pvp', 'online'].includes(sm) ? sm : 'ai-medium');
} catch (e) { setMode('ai-medium'); }

/* ---------- phòng chờ ---------- */
const LV = { easy: 'Dễ', medium: 'Vừa', hard: 'Khó' };
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/2 kỳ thủ`;
  $('#plist').innerHTML = info.players.map((p, i) => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${i === 0 ? '🔴' : '⚫'} ${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${LV[p.level] || 'Vừa'}</small>` : p.local ? ' <small>· cùng máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost || n >= 2 ? '' : `<div class="row-btns">
    <button class="btn" id="btn-addbot-easy">🤖 Máy Dễ</button>
    <button class="btn" id="btn-addbot-medium">😐 Máy Vừa</button>
    <button class="btn" id="btn-addbot-hard">🧠 Máy Khó</button>
    <button class="btn" id="btn-addlocal">👥 Người cùng máy</button></div>`;
  $('#opts').innerHTML = '<div class="opt"><small>Người vào trước cầm <b>Đỏ</b> đi trước, người còn lại cầm <b>Đen</b>. Quân úp xáo ngẫu nhiên mỗi ván.</small></div>';
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n !== 2;
  $('#wait-msg').style.display = ui2.isHost ? 'none' : '';
  $('#wait-msg').textContent = n < 2 ? 'Đang chờ kỳ thủ thứ hai…' : 'Đang chờ chủ phòng bắt đầu…';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net) return;
  const h = ui.net.raw;
  if (!h) return;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot-easy') h.addBot({ level: 'easy' });
  else if (b.id === 'btn-addbot-medium') h.addBot({ level: 'medium' });
  else if (b.id === 'btn-addbot-hard') h.addBot({ level: 'hard' });
  else if (b.id === 'btn-addlocal') {
    const n = prompt('Tên người chơi cùng máy (cầm Đen):', 'Người chơi 2');
    if (n) h.addLocal(n);
  }
});
$('#btn-start-online').onclick = () => ui.isHost && ui.net.raw.start();
$('#btn-start').onclick = () => { ui.startHost(true); };

/* ---------- bàn cờ ---------- */
let cur = null;
let selected = null; /* pieceId */
let endShownFor = '';
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const flipView = v => v && v.mySide === 1 && !v.players.some(p => p.local);
const dispXY = (v, x, y) => flipView(v) ? { dx: 8 - x, dy: 9 - y } : { dx: x, dy: y };
function linesSvg() {
  const L = [];
  for (let y = 0; y < 10; y++) L.push(`<line x1="0" y1="${y * 10}" x2="80" y2="${y * 10}"/>`);
  for (let x = 0; x < 9; x++) {
    if (x === 0 || x === 8) L.push(`<line x1="${x * 10}" y1="0" x2="${x * 10}" y2="90"/>`);
    else { L.push(`<line x1="${x * 10}" y1="0" x2="${x * 10}" y2="40"/>`); L.push(`<line x1="${x * 10}" y1="50" x2="${x * 10}" y2="90"/>`); }
  }
  L.push('<line x1="30" y1="0" x2="50" y2="20"/><line x1="50" y1="0" x2="30" y2="20"/>');
  L.push('<line x1="30" y1="70" x2="50" y2="90"/><line x1="50" y1="70" x2="30" y2="90"/>');
  return `<svg viewBox="0 0 80 90" preserveAspectRatio="none" aria-hidden="true"><g stroke="#7a4a21" stroke-width="0.7">${L.join('')}</g></svg>`;
}
function myTurnSide(v) {
  if (!v || v.phase !== 'playing') return null;
  const p = v.players[v.turn];
  if (!p || p.isBot) return null;
  if (p.local || p.id === v.me) return v.turn;
  return null;
}
function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; selected = null; return; }
  if (selected && !v.pieces.some(p => p.id === selected)) selected = null;
  if (myTurnSide(v) == null) selected = null;
  const turnP = v.players[v.turn];
  $('#players').innerHTML = [1, 0].map(side => {
    const p = v.players[side];
    if (!p) return '';
    const hidden = v.pieces.filter(q => q.side === side && !q.faceUp).length;
    return `<div class="ctu-player ${side === 0 ? 'red' : 'black'} ${v.phase === 'playing' && v.turn === side ? 'turn' : ''}">
      <span class="dot"></span><span>${esc(cleanName(p.name))}${p.isBot ? ` 🤖 ${LV[p.level] || ''}` : ''}${p.id === v.me ? ' (bạn)' : ''} · ${SIDE_NAME[side]}</span>
      <span class="sub">🎴 còn úp ${hidden} · ăn ${p.captures}</span></div>`;
  }).join('');
  const st = $('#status');
  if (v.phase === 'ended') {
    st.textContent = v.winnerIds.length ? `🏆 ${nameOf(v, v.winnerIds[0])} thắng!` : '🤝 Hoà!';
    st.className = 'ctu-status';
  } else if (v.checkSide != null) {
    st.textContent = `⚠️ CHIẾU! ${nameOf(v, v.players[v.checkSide].id)} phải gỡ chiếu`;
    st.className = 'ctu-status check';
  } else {
    const mine = myTurnSide(v) != null;
    st.textContent = mine ? `👉 Lượt của ${nameOf(v, turnP.id)} (${SIDE_NAME[v.turn]}) — chạm quân để đi`
      : `⏳ ${nameOf(v, turnP.id)} (${SIDE_NAME[v.turn]}) đang nghĩ…`;
    st.className = 'ctu-status';
  }
  /* ô + quân */
  const selMoves = selected ? legalMovesOf(v.pieces, selected) : [];
  const moveMap = new Map(selMoves.map(m => [m.to.x + ',' + m.to.y, m]));
  let html = `<div class="ctu-lines">${linesSvg()}</div><div class="ctu-river" aria-hidden="true"><span>楚 河</span><span>漢 界</span></div>`;
  for (let y = 0; y < 10; y++) for (let x = 0; x < 9; x++) {
    const { dx, dy } = dispXY(v, x, y);
    const left = 6.25 + dx * 10.9375, top = 5.56 + dy * 9.876;
    const p = v.pieces.find(q => q.x === x && q.y === y);
    const mv = moveMap.get(x + ',' + y);
    const last = v.lastMove && ((v.lastMove.from.x === x && v.lastMove.from.y === y) || (v.lastMove.to.x === x && v.lastMove.to.y === y));
    const inCheckCell = p && v.checkSide === p.side && p.faceUp && p.type === 'K';
    html += `<div class="ctu-cell ${selected && p && p.id === selected ? 'sel' : ''} ${mv && mv.capture ? 'capture' : ''} ${last ? 'last' : ''} ${inCheckCell ? 'incheck' : ''}" data-x="${x}" data-y="${y}" style="left:${left}%;top:${top}%" role="gridcell" aria-label="Ô ${x + 1},${10 - y}${p ? ' ' + (p.faceUp ? TYPE_NAME[p.type] + ' ' + SIDE_NAME[p.side] : 'quân úp ' + SIDE_NAME[p.side]) : ''}">
      ${mv ? '<span class="ctu-dot"></span>' : ''}
      ${p ? `<span class="ctu-piece ${p.side === 0 ? 'red' : 'black'} ${p.faceUp ? '' : 'down'}">${p.faceUp ? GLYPH[p.side][p.type] : '🎴'}</span>` : ''}
    </div>`;
  }
  $('#board').innerHTML = html;
  /* quân đã ăn */
  const capHtml = side => v.captured.filter(c => c.side === side).map(c =>
    `<span class="ctu-cap ${side === 0 ? 'red' : 'black'} ${c.type ? '' : 'unknown'}" title="${c.type ? TYPE_NAME[c.type] : 'Quân úp — chỉ người ăn biết'}">${c.type ? GLYPH[side][c.type] : '?'}</span>`).join('');
  $('#captured').innerHTML = v.captured.length
    ? `Quân Đỏ đã mất: ${capHtml(0) || '—'}<br>Quân Đen đã mất: ${capHtml(1) || '—'}`
    : 'Chưa quân nào bị ăn — lật nắp đầu tiên đi nào!';
  $('#btn-resign').disabled = v.phase !== 'playing' || v.spec;
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  /* âm thanh theo nước vừa đi */
  if (prev && v.seq !== prev.seq && v.lastMove && v.moveNo !== prev.moveNo) {
    if (v.phase === 'ended' && v.winnerIds.includes(v.me)) Snd.winJingle();
    else if (v.checkSide != null) Snd.check();
    else if (v.lastMove.captured) Snd.capture();
    else if (v.lastMove.flipped) Snd.flip();
    else Snd.move();
  }
  if (v.phase === 'ended') {
    const key = v.gid + ':end';
    if (endShownFor !== key) { endShownFor = key; showEnd(v); }
  }
}
$('#board').addEventListener('click', e => {
  const cell = e.target.closest('.ctu-cell');
  if (!cell || !cur || cur.phase !== 'playing') return;
  const side = myTurnSide(cur);
  if (side == null) return;
  const x = +cell.dataset.x, y = +cell.dataset.y;
  const p = cur.pieces.find(q => q.x === x && q.y === y);
  if (selected) {
    const mv = legalMovesOf(cur.pieces, selected).find(m => m.to.x === x && m.to.y === y);
    if (mv) {
      const pid = cur.players[cur.turn].id;
      selected = null;
      ui.actAs(pid, { type: 'move', pieceId: mv.pieceId, from: mv.from, to: mv.to });
      return;
    }
  }
  if (p && p.side === side) {
    selected = selected === p.id ? null : p.id;
    if (selected) Snd.select();
    render(cur, cur);
  } else if (selected) {
    selected = null;
    render(cur, cur);
  }
});

/* ---------- hộp còn úp / kết thúc ---------- */
$('#btn-remaining').onclick = () => {
  if (!cur) return;
  const types = Object.keys(FULL_SET);
  const rows = types.map(t => `<tr><td><b>${GLYPH[0][t]} ${TYPE_NAME[t]}</b></td><td>${cur.remaining[0][t]}</td><td>${cur.remaining[1][t]}</td></tr>`).join('');
  ui.openModal(`<h2>🔍 Còn úp</h2>
    <p style="text-align:center">Quân chưa lộ mặt theo góc nhìn của bạn — quân úp bạn ăn được đã trừ ra vì bạn biết mặt nó.</p>
    <table class="ctu-remaining"><tr><th>Quân</th><th>🔴 Đỏ còn úp</th><th>⚫ Đen còn úp</th></tr>${rows}</table>
    <div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};
const END_LABEL = {
  checkmate: 'chiếu bí', stalemate: 'đối thủ hết nước đi', resign: 'đối thủ xin thua',
  perpetual: 'đối thủ chiếu lặp mãi bị xử thua', repeat: 'thế cờ lặp lại 3 lần',
  quiet60: '60 nước mỗi bên không ăn quân, không lật quân',
};
function showEnd(v) {
  const iWon = v.winnerIds.includes(v.me);
  const title = v.winnerIds.length
    ? (iWon ? '👑 Bạn thắng!' : `🏆 ${esc(nameOf(v, v.winnerIds[0]))} thắng!`)
    : '🤝 Hoà!';
  const rows = v.players.map(p => {
    const sum = v.final && v.final.summary[p.id];
    return `<tr><td style="text-align:left">${p.side === 0 ? '🔴' : '⚫'} ${esc(cleanName(p.name))}${v.winnerIds.includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>${sum ? sum.captures : p.captures} quân ăn</td><td>${sum ? sum.flips : p.flips} lần lật</td><td>${sum ? sum.checks : 0} lần chiếu</td></tr>`;
  }).join('');
  const revealed = [0, 1].map(side => {
    const hidden = v.pieces.filter(p => p.side === side && p.type && p.type !== 'K');
    return `${side === 0 ? '🔴 Đỏ' : '⚫ Đen'} còn trên bàn: ${hidden.map(p => `<span class="ctu-cap ${side === 0 ? 'red' : 'black'}">${GLYPH[side][p.type]}</span>`).join('') || '—'}`;
  }).join('<br>');
  const body = `<p style="text-align:center">Kết thúc sau <b>${v.moveNo}</b> nửa-nước — ${END_LABEL[v.endReason] || ''}.</p>
    <table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center">${rows}</table>
    <p class="ctu-end-pieces">🎴 Lộ hết nắp còn lại:<br>${revealed}</p>
    <p class="note">${iWon ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
  if (!iWon && v.winnerIds.length && !v.spec) Snd.lose();
}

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
  if (!v || v.phase === 'ended' || v.spec) return;
  const pid = v.players.some(p => p.local) ? v.players[v.turn].id : v.me;
  const r = await confirmBox(`${nameOf(v, pid)} nhận thua ván này?`, { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.actAs(pid, { type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'cotuongup', net: NET,
  offline: h => {
    if (mode.startsWith('ai-')) h.addBot({ level: mode.slice(3) });
    /* pvp: chủ phòng thêm người/máy trong phòng chờ */
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: (v, prev) => { render(v, prev); },
});

$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ phòng: rời đi là cả phòng giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời ván?', ok: 'Rời ván', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
