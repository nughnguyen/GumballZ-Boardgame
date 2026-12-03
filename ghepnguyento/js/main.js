// 🧪 Ghép Nguyên Tố – giao diện. Luật ở engine.js, dữ liệu ở data.js, phòng/mạng dùng shared/net/simplenet.js.
// Chơi một mình: sandbox tự do, lưu tiến độ vào localStorage. Thi đấu: phòng online, cả bàn cùng 1 mục tiêu, ai chế ra trước thắng vòng.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { combine, DEPTH } from './data.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const TOTAL = E.TOTAL;
const LS_FOUND = 'gnt-found', LS_LOG = 'gnt-log', LS_OPTS = 'gnt-opts';
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
const chip = (id, cls = '') => `<button type="button" class="el ${cls}" data-el="${id}" draggable="true"><span class="e">${E.emojiOf(id)}</span><span class="n">${esc(E.nameOf(id))}</span></button>`;
const loadOpts = () => { try { return { ...E.DEFAULT_OPTS, ...JSON.parse(ls.get(LS_OPTS) || '{}') }; } catch (e) { return { ...E.DEFAULT_OPTS }; } };
const saveOpts = o => { try { ls.set(LS_OPTS, JSON.stringify(o)); } catch (e) {} };

// ---------- khu vực ghép chung (dùng cho cả chơi một mình và thi đấu) ----------
function bindWorkspace(root, getFound, onCombine) {
  const sel = [];
  const draw = (hl) => {
    const found = getFound();
    root.querySelector('.slots').innerHTML = [0, 1].map(i => {
      const id = sel[i];
      return `<div class="slot" data-slot="${i}">${id ? `<span class="e">${E.emojiOf(id)}</span><span class="n">${esc(E.nameOf(id))}</span><button type="button" class="x" data-unsel="${i}" aria-label="Bỏ chọn">✕</button>` : '<span class="ph">Chọn 1 thứ…</span>'}</div>`;
    }).join('<div class="plus">+</div>');
    root.querySelector('.palette').innerHTML = found.map(id => chip(id, hl === id ? 'new' : '')).join('');
    root.querySelector('.go').disabled = sel.length < 2;
  };
  root.addEventListener('click', e => {
    const un = e.target.closest('[data-unsel]');
    if (un) { sel.splice(+un.dataset.unsel, 1); draw(); return; }
    if (e.target.closest('.go')) {
      if (sel.length === 2) { const [a, b] = sel; sel.length = 0; onCombine(a, b); draw(); }
      return;
    }
    const c = e.target.closest('[data-el]'); if (!c) return;
    const id = c.dataset.el, at = sel.indexOf(id);
    if (at >= 0) { sel.splice(at, 1); draw(); return; }
    if (sel.length >= 2) sel.shift();
    sel.push(id); draw();
    if (sel.length === 2) { const [a, b] = sel; sel.length = 0; onCombine(a, b); draw(); }
  });
  root.addEventListener('dragstart', e => { const c = e.target.closest('[data-el]'); if (c) e.dataTransfer.setData('text/plain', c.dataset.el); });
  root.addEventListener('dragover', e => { if (e.target.closest('.slot')) e.preventDefault(); });
  root.addEventListener('drop', e => {
    const sl = e.target.closest('.slot'); if (!sl) return; e.preventDefault();
    const id = e.dataTransfer.getData('text/plain'); if (!id || sel.includes(id)) return;
    sel[+sl.dataset.slot] = id;
    if (sel[0] && sel[1]) { const [a, b] = sel; sel.length = 0; onCombine(a, b); }
    draw();
  });
  return { draw, clear: () => { sel.length = 0; draw(); } };
}

// ---------- chơi một mình (sandbox) ----------
let solo = { found: [...E.STARTERS], log: [], sort: 'discovered', q: '' };
try {
  const f = JSON.parse(ls.get(LS_FOUND) || 'null');
  if (Array.isArray(f) && f.length >= 4 && f.every(id => E.ITEMS[id])) solo.found = f;
  const l = JSON.parse(ls.get(LS_LOG) || 'null');
  if (Array.isArray(l)) solo.log = l.filter(x => x && E.ITEMS[x.r]);
} catch (e) {}
const saveSolo = () => { try { ls.set(LS_FOUND, JSON.stringify(solo.found)); ls.set(LS_LOG, JSON.stringify(solo.log.slice(0, 200))); } catch (e) {} };
const soloRoot = $('#solo-ws');
const soloWs = bindWorkspace(soloRoot, () => sortedSolo(), (a, b) => {
  const r = combine(a, b);
  if (!r) { ui.toast('Hai thứ này không hợp nhau, thử cặp khác nhé!'); return; }
  if (solo.found.includes(r)) { ui.toast('Đã có ' + E.nameOf(r) + ' rồi!'); return; }
  solo.found.push(r); solo.log.unshift({ a, b, r }); saveSolo(); renderSolo(r);
});
function sortedSolo() {
  let list = [...solo.found];
  const q = fold(solo.q);
  if (q) list = list.filter(id => fold(E.nameOf(id)).includes(q));
  if (solo.sort === 'az') list.sort((x, y) => E.nameOf(x).localeCompare(E.nameOf(y), 'vi'));
  else if (solo.sort === 'depth') list.sort((x, y) => (DEPTH[x] - DEPTH[y]) || E.nameOf(x).localeCompare(E.nameOf(y), 'vi'));
  return list;
}
function renderSolo(hl) {
  $('#solo-count').textContent = `Đã tìm ra ${solo.found.length - 4} / ${TOTAL - 4} món`;
  $('#solo-bar').style.width = ((solo.found.length - 4) / (TOTAL - 4) * 100).toFixed(1) + '%';
  soloWs.draw(hl);
  $('#solo-log').innerHTML = solo.log.length ? solo.log.slice(0, 60).map(x =>
    `<li>${E.emojiOf(x.a)} ${esc(E.nameOf(x.a))} + ${E.emojiOf(x.b)} ${esc(E.nameOf(x.b))} = <b>${E.emojiOf(x.r)} ${esc(E.nameOf(x.r))}</b></li>`).join('')
    : '<li class="dim">Chưa tìm ra món nào – thử ghép 🔥 + 💧 xem!</li>';
}
$('#solo-search').addEventListener('input', e => { solo.q = e.target.value; renderSolo(); });
$('#solo-sort').addEventListener('change', e => { solo.sort = e.target.value; renderSolo(); });
$('#solo-reset').onclick = async () => {
  if (!await confirmBox('Xoá hết những gì đã tìm ra và bắt đầu lại từ 4 nguyên tố gốc?', { title: '🔄 Chơi lại từ đầu?', ok: 'Chơi lại', cancel: 'Để đó', danger: true })) return;
  solo.found = [...E.STARTERS]; solo.log = []; saveSolo(); soloWs.clear(); renderSolo();
};
$('#btn-solo').onclick = () => { if (ui.net) ui.leave(); ui.show('screen-solo'); renderSolo(); };
$('#btn-solo-back').onclick = () => ui.show('screen-home');
renderSolo();

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled';
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${info.players.length} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected === false ? 'off' : ''}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="chip" data-rm="${p.id}" aria-label="Mời ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && info.players.length < NET.MAX ? '<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>' : '';
  $('#opts').innerHTML = `<div class="opt"><b>🔁 Số vòng</b>${seg('rounds', [[3, '3'], [5, '5'], [10, '10']])}</div>
    <div class="opt"><b>⏱️ Thời gian mỗi vòng</b>${seg('time', [[90, '90 giây'], [180, '180 giây'], [0, 'Không giới hạn']])}</div>
    <div class="opt"><b>🤖 Độ khó máy</b>${seg('bot', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}</div>
    <p class="note">Cả phòng cùng 1 mục tiêu – ai chế ra trước thắng vòng (+100đ). Mỗi món mới tìm ra +1đ (tối đa 20đ/vòng).</p>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot({ level: h.opts.bot || 2 });
  else if (b.dataset.opt) { const k = b.dataset.opt, v = +b.dataset.v; h.setOpt(k, v); saveOpts({ ...h.opts, [k]: v }); }
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start({});

// ---------- ván thi đấu ----------
let skew = 0, toSent = '', shown = '';
const left = v => v.deadline ? (v.deadline - (Date.now() + skew)) / 1000 : null;
const stars = d => '★'.repeat(Math.max(1, Math.min(5, d - 1))) + '☆'.repeat(Math.max(0, 5 - Math.max(1, Math.min(5, d - 1))));
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId);
  $('#round').textContent = v.i < 0 ? 'Chuẩn bị…' : `Vòng ${v.i + 1}/${v.total}`;
  $('#myscore').textContent = me ? `⭐ ${me.pts}đ · ${me.found} món` : '';
  const t = left(v);
  $('#tbar').innerHTML = t === null ? '<i style="width:100%"></i>' : `<i style="width:${Math.max(0, Math.min(100, t / (v.phase === 'intro' ? E.INTRO_T : v.phase === 'rev' ? E.REV_T : (v.t || 180)) * 100))}%"></i>`;
  const board = [...v.players].sort((a, b) => b.pts - a.pts || b.found - a.found);
  $('#board').innerHTML = '<h3>🏆 Bảng điểm</h3>' + board.map((p, i) =>
    `<div class="brow ${p.id === ui.myId ? 'me' : ''}">${i + 1}. ${avatar(p.name, 28)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}</span><span class="ct">${p.found} món</span><b>${p.pts}đ</b>${p.wins ? ` <span class="win">🏆${p.wins}</span>` : ''}${p.done ? (p.gave ? ' 🏳️' : ' ✅') : ''}</div>`).join('');
  const stage = $('#stage'), acts = $('#acts');
  if (v.phase === 'intro') {
    stage.innerHTML = `<div class="intro"><div class="big">🧪</div><p>Vòng ${v.i + 2 <= v.total ? v.i + 2 : v.total} sắp bắt đầu…</p><p class="dim">Mục tiêu sẽ hiện sau vài giây – chuẩn bị ghép nhanh tay!</p></div>`;
    acts.innerHTML = '';
  } else if (v.phase === 'q') {
    const tg = v.target;
    stage.innerHTML = `<div class="target">🎯 Mục tiêu: <b>${tg.e} ${esc(tg.n)}</b> <span class="stars" title="Độ khó">${stars(DEPTH[tg.id] || 2)}</span></div>
      <div id="race-ws"><div class="slots"></div><div class="palette"></div><button type="button" class="btn pri go">⚗️ Ghép!</button></div>
      <div class="mylog"><h4>📜 Món bạn đã tìm ra (${v.me ? v.me.log.length : 0})</h4>${v.me && v.me.log.length ? '<ul>' + v.me.log.map(x => `<li>${E.emojiOf(x.a)} ${esc(E.nameOf(x.a))} + ${E.emojiOf(x.b)} ${esc(E.nameOf(x.b))} = <b>${E.emojiOf(x.r)} ${esc(E.nameOf(x.r))}</b></li>`).join('') + '</ul>' : '<p class="dim">Chưa tìm ra món nào – bắt đầu từ 4 nguyên tố gốc!</p>'}</div>`;
    // bind lại workspace vì stage vừa được vẽ lại
    const ws = bindWorkspace($('#race-ws'), () => (ui.view && ui.view.me ? ui.view.me.found : [...E.STARTERS]), (a, b) => ui.act({ type: 'combine', a, b }));
    ws.draw();
    acts.innerHTML = v.me && !v.me.done ? '<button class="btn" data-a="give">🏳️ Bỏ cuộc vòng này</button>' : '<p class="wait">Bạn đã xong vòng này – chờ cả bàn…</p>';
  } else if (v.phase === 'rev') {
    const w = v.players.find(p => p.id === v.roundWinner);
    const chain = (v.chain || []).map(s => `${E.emojiOf(s.a)} ${esc(E.nameOf(s.a))} + ${E.emojiOf(s.b)} ${esc(E.nameOf(s.b))} = <b>${E.emojiOf(s.r)} ${esc(E.nameOf(s.r))}</b>`).join('<br>→ ');
    stage.innerHTML = `<div class="rev">${w ? `<div class="big">🎉 ${esc(cleanName(w.name))} chế ra <b>${v.target.e} ${esc(v.target.n)}</b> trước!</div>` : `<div class="big">⏰ Hết giờ – không ai chế ra <b>${v.target.e} ${esc(v.target.n)}</b>.</div>`}
      <div class="chain"><h4>💡 Công thức ngắn nhất</h4><p>${chain}</p></div></div>`;
    acts.innerHTML = `<div class="row"><button class="btn" data-a="share">📤 Chia sẻ</button>${ui.isHost ? `<button class="btn pri nx" data-a="next">${v.i + 1 >= v.total ? '🏁 Kết quả' : 'Tiếp ▶'}</button>` : `<button class="btn" data-a="playrev">👀 Xem lại</button>`}</div>${ui.isHost ? '' : '<p class="wait">Chờ chủ phòng sang vòng tiếp…</p>'}`;
  } else if (v.phase === 'ended') {
    const win = v.winners.length ? v.winners.map(id => { const p = v.players.find(x => x.id === id); return p ? esc(cleanName(p.name)) : ''; }).join(', ') : 'Không ai';
    stage.innerHTML = `<div class="end"><div class="big">🏆 ${win} thắng!</div>
      ${board.map((p, i) => `<div class="brow ${v.winners.includes(p.id) ? 'win' : ''}">${i + 1}. ${avatar(p.name, 28)}<span class="nm">${esc(cleanName(p.name))}</span><span class="ct">${p.wins} vòng thắng</span><b>${p.pts}đ</b></div>`).join('')}</div>`;
    acts.innerHTML = ui.isHost ? '<button class="btn big pri" data-a="again">🔁 Chơi lại</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '<p class="wait">Chờ chủ phòng mở ván mới…</p>';
  }
}
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'again') ui.net.raw.start({});
  else if (a === 'lobby') ui.net.raw.restart();
  else if (a === 'next') { ui.act({ type: 'next' }); }
  else if (a === 'give') { ui.act({ type: 'give' }); }
  else if (a === 'playrev') { ui.toast('Công thức ở trên kìa 👀'); }
  else if (a === 'share') {
    const v = ui.view; if (!v) return;
    const txt = `Ghép Nguyên Tố 🧪 – mình được ${v.players.find(p => p.id === ui.myId)?.pts || 0}đ sau ${v.total} vòng! gumballzgames.vercel.app/ghepnguyento/`;
    (navigator.clipboard ? navigator.clipboard.writeText(txt).then(() => ui.toast('Đã chép kết quả 📋'), () => ui.toast(txt)) : Promise.resolve()).catch(() => ui.toast(txt));
  }
});
setInterval(() => {
  const v = ui.view; if (!v || !ui.net || v.phase === 'ended' || !v.deadline) return;
  const t = left(v);
  if (t <= -0.5 && toSent !== v.gid + ':' + v.seq) { toSent = v.gid + ':' + v.seq; ui.act({ type: 'timeout' }); }
}, 200);
$('#hostbar').addEventListener('click', async e => { const b = e.target.closest('[data-h]'); if (b && ui.isHost && await confirmBox('Kết thúc ván và xem kết quả nhé?', { title: '🏁 Kết thúc?', ok: 'Kết thúc', cancel: 'Chơi tiếp' })) ui.act({ type: 'end' }); });

// ---------- cách chơi ----------
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Ghép Nguyên Tố</h2>
  <p><b>Chơi một mình:</b> bắt đầu với 4 nguyên tố gốc 🔥 Lửa, 💧 Nước, 🌱 Đất, 🌬️ Gió. Bấm 2 thứ (hoặc kéo thả) để ghép – ghép đúng sẽ ra món mới, món mới lại ghép tiếp được. Tìm hết ${TOTAL - 4} món nhé!</p>
  <p><b>Thi đấu:</b> mỗi vòng game chọn 1 mục tiêu (vd. 🐉 Rồng). Cả phòng cùng chế – ai chế ra mục tiêu trước thắng vòng (+100đ). Mỗi món mới tìm ra trong vòng +1đ (tối đa 20đ/vòng). Hết giờ mà chưa ai ra thì không ai thắng vòng đó. Hết ${'số vòng đã chọn'} vòng, ai nhiều điểm nhất thắng chung cuộc.</p>
  <p>💡 Mẹo: xem lại công thức ngắn nhất ở màn lật đáp án để học cách chế nhanh hơn vòng sau.</p>
  <p><a href="huong-dan/" target="_blank" rel="noopener">Xem hướng dẫn đầy đủ →</a></p>
  <p><button class="btn pri" id="m-close">Chơi ngay</button></p></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;

const ui = gameKit({
  game: 'ghepnguyento', net: NET,
  onLobby: (info, u) => renderLobby(info, u),
  onState: (v, prev) => {
    if (v) {
      render(v, prev);
      $('#hostbar').innerHTML = ui.isHost && v.phase !== 'ended' ? '<button class="chip" data-h="end">🏁 Kết thúc ván</button>' : '';
    } else { shown = ''; }
  },
});

// ---------- đua với máy ----------
// PHẢI gán SAU gameKit(): gameKit() tự gán #btn-offline = mở phòng offline, sẽ ghi đè handler này nếu gán trước.
$('#btn-offline').onclick = () => {
  if (ui.closeModal) ui.closeModal();
  if (ui.net) ui.leave();
  const o = loadOpts(), h = ui.startHost(true, true);
  h.addBot({ level: o.bot }); h.addBot({ level: o.bot }); h.addBot({ level: o.bot });
  h.start({});
};
