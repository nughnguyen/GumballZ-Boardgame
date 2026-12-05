// 🏛️ Bảy Kỳ Quan – giao diện. Luật ở engine.js, dữ liệu ở cards.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { RES, SCI, COLOR, GUILD_TXT, WONDERS } from './cards.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const Cd = E.Cd;
let sound = ls.get('kyquan-sound') !== '0', ac = null, endShown = null, sel = null, sel2 = null, how = null, how2 = null, view = 'city', digFor = null;
const ROMAN = ['', 'I', 'II', 'III'];
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { pick: [[523, 0, .06], [659, .05, .08]], war: [[110, 0, .25], [147, .15, .25]], age: [[392, 0, .12], [523, .12, .12], [659, .24, .2]], end: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.08, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
const resTxt = s => [...s].map(ch => RES[ch] ? `${RES[ch][0]}` : ch).join('');
function costTxt(c) {
  if (!c) return '<span class="free">miễn phí</span>';
  const { coins, res } = E.costOf(c);
  return (coins ? `🪙${coins}` : '') + (res ? `<span class="rs">${resTxt(res)}</span>` : '');
}
function effTxt(e) {
  const out = [];
  if (e.res) out.push(e.res.includes('/') ? e.res.split('/').map(r => RES[r][0]).join(' hoặc ') : resTxt(e.res));
  if (e.vp && !e.per) out.push(`⭐${e.vp}`);
  if (e.sh) out.push(`🛡️`.repeat(e.sh));
  if (e.sci) out.push(e.sci === '*' ? '🔬 khoa học tuỳ chọn' : SCI[e.sci][0] + ' ' + SCI[e.sci][1]);
  if (e.coin && !e.per) out.push(`🪙+${e.coin}`);
  if (e.trade === 'gy') out.push('mua Xám 2 bên 1🪙');
  if (e.trade === 'L') out.push('mua Nâu bên trái 1🪙');
  if (e.trade === 'R') out.push('mua Nâu bên phải 1🪙');
  if (e.trade === 'raw2') out.push('mua Nâu 2 bên 1🪙');
  if (e.any) out.push(e.any === 'raw' ? '1 Nâu tuỳ chọn' : '1 Xám tuỳ chọn');
  if (e.per) out.push(`🪙${e.coin}${e.vp ? ` + ⭐${e.vp}` : ''} / ${e.per === 'wonder' ? 'tầng Kỳ quan' : 'lá ' + COLOR[e.per]} (${e.who === 'self' ? 'của mình' : e.who === 'nb' ? 'của 2 hàng xóm' : 'của mình + 2 hàng xóm'})`);
  if (e.guild) out.push(GUILD_TXT[e.guild]);
  if (e.free) out.push('xây miễn phí 1 lá mỗi kỷ');
  if (e.dig) out.push('xây miễn phí 1 lá từ chồng bỏ');
  if (e.last) out.push('chơi cả 2 lá ở lượt cuối kỷ');
  if (e.copy) out.push('chép 1 Hội của hàng xóm');
  return out.join(' · ');
}
const cardHTML = (id, cls = '') => { const c = Cd(id); return `<div class="kc col-${c.col} ${cls}"><div class="kh"><b>${esc(c.n)}</b><span>${costTxt(c.cost)}</span></div><div class="ke">${effTxt(c.eff)}</div>${c.from.length ? `<small class="kf">🔗 miễn phí nếu có ${c.from.map(k => esc((E.ALL.find(x => x.k === k) || {}).n || k)).join(' / ')}</small>` : ''}</div>`; };
$('#hero').innerHTML = `<div class="hw">🏛️</div>`;
// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length, seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/7 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 7 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🏛️ Mặt bảng Kỳ quan</b>${seg('side', [['A', '☀️ Ngày'], ['B', '🌙 Đêm'], ['mix', '🎲 Ngẫu nhiên']])}<small>Mặt Đêm khó hơn, có năng lực đặc biệt (chơi 2 lá cuối kỷ, chép Hội…).</small></div>
    <div class="opt"><b>🤖 Sức máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Chỉ dùng khi có máy trong bàn.</small></div>
    <div class="opt"><b>👥 Số người</b><small>3–7 người. Mỗi kỷ 7 lá / người, chọn 1 lá rồi chuyền tay (kỷ I, III sang trái · kỷ II sang phải).</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 3; $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();
// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
function cityHTML(v, p) {
  const W = WONDERS[p.w], st = W[p.side];
  const stages = st.map((x, k) => `<div class="stg${k < p.stages ? ' done' : ''}"><span>${costTxt(x[0])}</span><b>${effTxt(x[1])}</b></div>`).join('');
  const groups = Object.keys(COLOR).map(col => { const ids = p.built.filter(id => Cd(id).col === col); return ids.length ? `<div class="grp col-${col}"><b>${COLOR[col]}</b>${ids.map(id => `<span title="${esc(Cd(id).n)}">${esc(Cd(id).n)}</span>`).join('')}</div>` : ''; }).join('');
  return `<div class="wb"><b>🏛️ ${esc(W.n)}</b> <small>${p.side === 'A' ? '☀️ Ngày' : '🌙 Đêm'} · gốc ${RES[W.res][0]} ${RES[W.res][1]}</small></div><div class="stgs">${stages}</div>
    <div class="prod">Sản xuất: ${p.prod.map(o => o.length > 1 ? `<i class="ch">${[...o].map(r => RES[r][0]).join('/')}</i>` : RES[o][0]).join(' ')}</div>
    <div class="grps">${groups || '<small>Chưa xây công trình nào.</small>'}</div>`;
}
function sendPick() {
  const v = ui.view; if (!v || sel == null || !how) return;
  const a = { type: 'pick', i: sel, how };
  if (v.canDouble && sel2 != null && how2) { a.i2 = sel2; a.how2 = how2; }
  sel = sel2 = how = how2 = null;
  beep('pick');
  ui.act(a);
}
function draw(v) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended', n = v.players.length;
  if (sel != null && (!v.hopts || sel >= v.hopts.length || v.picked)) { sel = null; how = null; sel2 = null; how2 = null; }
  if (sel2 != null && (!v.hopts || sel2 >= v.hopts.length)) { sel2 = null; how2 = null; }
  const iL = v.idx >= 0 ? (v.idx + 1) % n : -1, iR = v.idx >= 0 ? (v.idx + n - 1) % n : -1;
  $('#round').textContent = ended ? '🏁 Hết ván' : v.phase === 'dig' ? '⛏️ Xây miễn phí từ chồng bỏ' : `🏛️ Kỷ ${ROMAN[v.age]} · lượt ${v.turn}/6 · chuyền ${v.age === 2 ? 'phải ➡' : '⬅ trái'}`;
  $('#opps').innerHTML = v.players.map((p, j) => `<button type="button" class="opp${p.id === ui.myId ? ' mine' : ''}${j === iL ? ' nl' : ''}${j === iR ? ' nr' : ''}${view === p.id ? ' open' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}" data-view="${p.id}">
    <span class="row1">${avatar(p.name, 20)}<b>${p.id === ui.myId ? 'Bạn' : esc(cleanName(p.name))}</b>${j === iL ? '<em>⬅ trái</em>' : j === iR ? '<em>➡ phải</em>' : ''}${v.phase === 'pick' ? (p.ready ? '<i class="ok">✔</i>' : '<i class="th">…</i>') : ''}</span>
    <span class="row2">🪙${p.coins} · 🛡️${p.sh} · 🏛️${p.stages}/${WONDERS[p.w][p.side].length} · ⚔️${p.mil.reduce((a, x) => a + x, 0)}${p.live != null ? ` · ⭐${p.live}` : ''}</span></button>`).join('');
  const shown = view !== 'city' && view !== ui.myId ? v.players.find(p => p.id === view) : me;
  $('#city').innerHTML = shown ? `${shown !== me ? `<div class="who">Thành phố của <b>${nmOf(v, shown.id)}</b> <button class="chip" data-view="city">✕ Về của bạn</button></div>` : ''}${cityHTML(v, shown)}` : '';
  let msg = '', acts = '';
  const picking = v.hopts && !v.picked;
  if (ended) {
    msg = (v.winners || v.winner || []).includes(ui.myId) ? `🎉 Bạn thắng!` : `🏆 ${v.winner.map(id => nmOf(v, id)).join(', ')} thắng!`;
    acts = `<button class="btn" data-a="result">📊 Bảng điểm</button>` + (ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '');
  } else if (v.spec) msg = '<small>👀 Bạn đang xem.</small>';
  else if (v.phase === 'dig') {
    msg = v.dig === ui.myId ? '⛏️ Bạn được xây miễn phí 1 lá từ chồng bỏ (chọn lá hoặc bỏ qua).' : '<small>Chờ người khác đào từ chồng bỏ…</small>';
  } else if (v.picked) {
    msg = `✔ Bạn đã chọn <b>${esc(Cd(v.picked.id).n)}</b> (${v.picked.how === 'build' ? 'xây' : v.picked.how === 'wonder' ? 'xây tầng Kỳ quan' : v.picked.how === 'free' ? 'xây miễn phí' : 'bán'}). Đang chờ cả bàn…`;
    acts = `<button class="btn" data-a="undo">↩ Đổi lựa chọn</button>`;
  } else if (picking) {
    const o = sel != null ? v.hopts[sel] : null;
    const cost = (r) => r.ok ? (r.free ? '✅ miễn phí' : (r.coins + r.L + r.R) ? `🪙${r.coins + r.L + r.R}` : '✅') : '🔒';
    msg = v.canDouble ? '🌙 Lượt cuối kỷ: bạn được chơi cả 2 lá! Chọn lá thứ nhất, rồi lá thứ hai.' : 'Chọn 1 lá trên tay, rồi chọn <b>Xây</b>, <b>Kỳ quan</b> hoặc <b>Bán</b>.';
    if (o) {
      const c = Cd(o.id);
      acts = `<button class="btn pri" data-a="do" data-h="build" ${o.build.ok ? '' : 'disabled'}>🧱 Xây ${cost(o.build)}</button>`
        + `<button class="btn" data-a="do" data-h="wonder" ${o.wonder.ok ? '' : 'disabled'}>🏛️ Kỳ quan ${cost(o.wonder)}</button>`
        + (o.free.ok ? `<button class="btn" data-a="do" data-h="free">✨ Miễn phí</button>` : '')
        + `<button class="btn" data-a="do" data-h="sell">💰 Bán +3🪙</button>`;
      if (v.canDouble && sel2 == null) acts += `<button class="btn" data-a="send1">Gửi luôn 1 lá</button>`;
      if (v.canDouble && sel2 != null && how2) acts += `<button class="btn pri" data-a="send2">✔ Gửi cả 2 lá</button>`;
      msg += `<br><b>${esc(c.n)}</b> · ${effTxt(c.eff)}`;
    } else msg += '<br>Chạm 1 lá để xem các lựa chọn.';
  }
  $('#hand').innerHTML = picking ? v.hopts.map((o, k) => `<button type="button" class="hc${sel === k ? ' sel' : ''}${sel2 === k ? ' sel2' : ''}${o.build.ok ? ' can' : ' no'}" data-k="${k}">${cardHTML(o.id)}<span class="hb">${o.build.ok ? '✅' : '🔒'}</span></button>`).join('')
    : v.picked ? `<div class="picked">${cardHTML(v.picked.id)}</div>` : '';
  if (!ended && v.log.length) msg += `<br><small>${esc(v.log[v.log.length - 1])}</small>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  if (!v.spec && v.phase === 'dig' && v.dig === ui.myId) { if (digFor !== v.gid + ':' + v.seq) { digFor = v.gid + ':' + v.seq; openDig(v); } } else digFor = null;
}
function openDig(v) {
  const list = (v.disc || []).map(id => `<button class="btn digc" data-id="${id}">${cardHTML(id)}</button>`).join('');
  ui.openModal(`<h2>⛏️ Xây miễn phí từ chồng bỏ</h2><p class="center">Nhờ tầng Kỳ quan Halicarnassus, bạn được xây miễn phí 1 lá đã bị bỏ:</p><div class="diglist">${list || '<p class="center">Chồng bỏ trống.</p>'}</div><div class="btns"><button class="btn" id="m-skip">Bỏ qua</button></div>`);
  $('#m-skip').onclick = () => { ui.closeModal(); ui.act({ type: 'dig', id: null }); };
  document.querySelectorAll('.digc').forEach(b => { b.onclick = () => { ui.closeModal(); ui.act({ type: 'dig', id: +b.dataset.id }); }; });
}
function openResult(v) {
  const rows = v.scores.map((s, j) => ({ ...s, p: v.players[j] })).sort((a, b) => b.tot - a.tot);
  ui.openModal(`<h2>📊 Bảng điểm</h2><div style="overflow-x:auto"><table class="res"><tr><th>Người chơi</th><th>🏛️</th><th>🪙</th><th>⚔️</th><th>🔵</th><th>🟡</th><th>🟣</th><th>🔬</th><th>Tổng</th></tr>${rows.map(r => `<tr class="${v.winner.includes(r.p.id) ? 'win' : ''}"><td>${nmOf(v, r.p.id)}</td><td>${r.wonder}</td><td>${r.coin}</td><td>${r.mil}</td><td>${r.blue}</td><td>${r.yellow}</td><td>${r.guild}</td><td>${r.sci}</td><td><b>${r.tot}</b></td></tr>`).join('')}</table></div>
    <p class="hint center">🏛️ Kỳ quan · 🪙 xu (3 xu = 1 điểm) · ⚔️ quân sự · 🔵 Xanh dương · 🟡 Vàng · 🟣 Hội · 🔬 Khoa học</p><div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
}
function render(v, prev) {
  if (!v) { endShown = null; sel = sel2 = how = how2 = null; return; }
  if (!prev || prev.gid !== v.gid) { sel = sel2 = how = how2 = null; digFor = null; }
  if (prev && prev.gid === v.gid && prev.seq !== v.seq) {
    if (v.last && v.last.t === 'war') beep('war');
    else if (prev.age !== v.age) beep('age');
  }
  draw(v);
  if (v.phase === 'ended' && endShown !== v.gid) { endShown = v.gid; beep('end'); openResult(v); }
  if (v.phase !== 'ended') endShown = null;
}
$('#hand').addEventListener('click', e => {
  const b = e.target.closest('.hc'); if (!b || !ui.view) return;
  const k = +b.dataset.k, v = ui.view;
  if (!v.hopts) return;
  if (v.canDouble && sel != null && how && k !== sel) { sel2 = k; how2 = null; draw(v); return; }
  sel = k; how = null; draw(v);
});
$('#opps').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) { view = b.dataset.view; draw(ui.view); } });
$('#city').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b) { view = b.dataset.view; draw(ui.view); } });
function onAct(e) {
  const b = e.target.closest('button'), v = ui.view; if (!b || !v || b.disabled) return; const a = b.dataset.a;
  if (a === 'result') openResult(v);
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
  else if (a === 'undo') ui.act({ type: 'undo' });
  else if (a === 'send1') sendPick();
  else if (a === 'send2') sendPick();
  else if (a === 'do') {
    if (sel == null) return;
    const h = b.dataset.h;
    if (v.canDouble && sel2 != null && how) { how2 = h; sendPick(); return; }
    if (v.canDouble && !how) { how = h; toast('Chọn lá thứ hai trên tay (hoặc bấm “Gửi luôn 1 lá”).'); draw(v); return; }
    how = h; sendPick();
  }
}
$('#acts').addEventListener('click', onAct);
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Bảy Kỳ Quan</h2>
    <p><b>Mục tiêu:</b> sau 3 kỷ, ai nhiều điểm nhất thì thắng. Điểm tới từ Kỳ quan, xu (3 xu = 1 điểm), quân sự, lá Xanh dương, lá Vàng, Hội (Tím) và Khoa học.</p>
    <h3>Mỗi kỷ – 6 lượt chọn cùng lúc</h3><ul>
    <li>Mỗi người được chia 7 lá. Cùng lúc, mỗi người chọn 1 lá trên tay để <b>Xây</b> (trả tài nguyên/xu), <b>Xây tầng Kỳ quan</b> (úp lá xuống dưới bảng Kỳ quan) hoặc <b>Bán</b> (+3 xu).</li>
    <li>Xong thì <b>chuyền tay còn lại</b>: kỷ I và III chuyền sang <b>trái</b>, kỷ II chuyền sang <b>phải</b>. Lá cuối cùng của mỗi kỷ bị bỏ.</li></ul>
    <h3>Tài nguyên &amp; mua bán</h3><ul>
    <li>7 loại: 🪵 Gỗ · 🪨 Đá · 🧱 Gạch · ⛏️ Quặng (nâu) · 🔮 Thuỷ tinh · 📄 Giấy · 🧵 Vải (xám). Mỗi người bắt đầu với 1 tài nguyên gốc của Kỳ quan mình.</li>
    <li>Thiếu tài nguyên thì <b>mua của 2 hàng xóm</b>, 2 xu / 1 đơn vị (1 xu nếu có lá Chợ / Trạm buôn). Chỉ mua được loại hàng xóm sản xuất.</li>
    <li>Lá có 🔗: nếu đã xây lá tiền thân thì xây <b>miễn phí</b>.</li></ul>
    <h3>Quân sự ⚔️</h3><ul><li>Hết mỗi kỷ, so khiên 🛡️ với 2 hàng xóm: thắng +1 (kỷ I) / +3 (kỷ II) / +5 (kỷ III), thua −1, hoà 0.</li></ul>
    <h3>Khoa học 🔬</h3><ul><li>3 biểu tượng: 📐 Compa · ⚙️ Bánh răng · 📜 Bia đá. Điểm = tổng bình phương mỗi loại + 7 điểm / mỗi bộ 3 khác nhau.</li></ul>
    <h3>Kỳ quan &amp; Hội</h3><ul>
    <li>Mỗi người có 1 Kỳ quan 2–4 tầng: xây tầng cho điểm, xu, khiên hoặc năng lực đặc biệt (xây miễn phí, chơi 2 lá cuối kỷ, chép Hội…).</li>
    <li>Kỷ III có thêm lá Hội (Tím): điểm theo lá của hàng xóm, tầng Kỳ quan, hoặc +7 nếu xây xong Kỳ quan.</li></ul>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('kyquan-sound', sound ? '1' : '0'); drawSound(); beep('pick'); };
const ui = gameKit({ game: 'kyquan', net: NET, onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); }, onState: (v, prev) => render(v, prev), offline: h => { h.addBot(); h.addBot(); h.addBot(); } });
