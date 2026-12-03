// 🂠 Úp Mở (Cabo) – giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import * as E from './engine.js?v=1';
import { botAction, botDelay } from './bot.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet({
  srv: true, /* phòng online do máy chủ giữ ván (server/src/srvhost.js) */
  game: 'upmo', min: 2, max: 5, minMsg: 'Cần ít nhất 2 người: mời bạn vào phòng hoặc thêm bot.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay,
  botNames: ['Mochi', 'Bơ', 'Pudding', 'Kẹo', 'Xôi', 'Đậu'],
});
const pwCls = v => E.POWER[v] === 'peek' ? 'pw-peek' : E.POWER[v] === 'spy' ? 'pw-spy' : E.POWER[v] === 'swap' ? 'pw-swap' : '';
const valCard = (v, cls = '', attrs = '', tag = 'div') => `<${tag} class="um-card v${v} ${pwCls(v)} ${cls}" ${attrs}><b>${v}</b><span>${E.POWER_TXT[v] || ''}</span></${tag}>`;
const backCard = (note, cls = '', attrs = '', tag = 'div') => `<${tag} class="um-card back ${cls}" ${attrs}><b>?</b><span>Úp Mở</span>${note != null ? `<i class="nt">nhớ: ${note}</i>` : ''}</${tag}>`;
let sound = ls.get('upmo-sound') !== '0';
$('#hero').innerHTML = [[0, -14], [7, -5], [9, 5], [12, 14]].map(([c, r]) => valCard(c, '', `style="--rot:${r}deg;--up:${Math.abs(r) / 2}"`)).join('');

let ac = null;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { turn: [[660, 0, .09], [880, .09, .13]], play: [[420, 0, .05], [300, .04, .07]], cabo: [[523, 0, .12], [392, .12, .12], [523, .24, .12], [784, .36, .25]], end: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.12, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  $('#pcount').textContent = `${n}/${info.max} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < info.max ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  const seg = (k, items) => `<div class="seg">${items.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🤖 Độ khó của bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Bot Khó nhớ bài tốt hơn và hô KHUI chuẩn hơn.</small></div>
    <div class="opt"><b>🎯 Điểm thua (mốc kết thúc)</b>${seg('goal', [[50, '50 điểm'], [100, '100 điểm']])}<small>Có người vượt mốc thì hết ván, ít điểm nhất thắng.</small></div>
    <div class="opt"><b>⏱️ Giờ mỗi lượt</b>${seg('time', [[0, 'Không giới hạn'], [20, '20 giây'], [30, '30 giây'], [60, '60 giây']])}<small>Hết giờ máy tự đi hộ một nước an toàn.</small></div>
    <div class="opt"><b>🧠 Trí nhớ</b>${seg('memo', [[0, 'Tự nhớ'], [1, 'Hiện lá đã nhớ']])}<small>Bật để lá bạn đã xem trộm / dòm được hiện số luôn trên bài.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
let sel = [], selOpp = null, notes = {}, flashKey = '', endShown = null, revealShown = null;
const nameOf = (v, id) => { const p = v.players.find(p => p.id === id); return p ? esc(cleanName(p.name)) : '?'; };
const lastTxt = v => {
  const L = v.last; if (!L) return '';
  if (L.t === 'cabo') return `📣 <b>${nameOf(v, L.pid)}</b> hô <b>KHUI!</b> – mọi người còn 1 lượt cuối.`;
  if (L.t === 'swap') return `${nameOf(v, L.pid)} đổi 1 lá${L.src === 'pile' ? ' (lá từ chồng bỏ)' : ''}.`;
  if (L.t === 'multi') return `${nameOf(v, L.pid)} đổi ${L.n} lá cùng số ${L.out} – bớt được lá!`;
  if (L.t === 'miss') return `${nameOf(v, L.pid)} đoán sai ${L.n} lá cùng số – bị lật ngửa!`;
  if (L.t === 'discard') return `${nameOf(v, L.pid)} bỏ lá <b>${L.v}</b>${E.POWER[L.v] ? ' – dùng chiêu!' : ''}`;
  if (L.t === 'peek') return `${nameOf(v, L.pid)} xem 1 lá của mình.`;
  if (L.t === 'spy') return `${nameOf(v, L.pid)} dòm bài ${nameOf(v, L.tp)}.`;
  if (L.t === 'bswap') return `${nameOf(v, L.pid)} đổi mù 1 lá với ${nameOf(v, L.tp)}.`;
  return '';
};
function render(v, prev) {
  const me = ui.myId, mine = v.players.find(p => p.id === me), myTurn = v.cur === me && !v.spec && v.phase === 'turn';
  if (v.flash) { const k = v.round + ':' + v.flash.list.map(x => x.id).join(','); if (k !== flashKey) { flashKey = k; for (const x of v.flash.list) notes[x.id] = x.v; } }
  if (mine) sel = sel.filter(i => i >= 0 && i < mine.slots.length);
  $('#round').textContent = v.phase === 'ended' ? '🏁 Hết ván' : v.phase === 'reveal' ? `🏁 Lật bài vòng ${v.round}` : v.phase === 'peek' ? `👀 Vòng ${v.round} · xem trộm 2 lá` : `🂠 Vòng ${v.round} · nọc ${v.deckN} lá · mốc ${v.opts.goal}`;
  // đối thủ
  $('#opps').innerHTML = v.players.filter(p => p.id !== me).map(p => {
    const targeting = myTurn && v.step === 'power' && (v.power === 'spy' || v.power === 'swap');
    return `<div class="opp${p.id === v.cur ? ' turn' : ''}" data-pid="${p.id}"><div class="who">${avatar(p.name, 26)}<b>${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}</b><small>${p.score} điểm</small></div>
      <div class="slots">${p.slots.map((x, i) => x.v != null ? valCard(x.v, selOpp && selOpp.pid === p.id && selOpp.i === i ? 'sel' : '', `data-pid="${p.id}" data-i="${i}"`, 'button') : backCard(notes[x.id], selOpp && selOpp.pid === p.id && selOpp.i === i ? 'sel' : '', `data-pid="${p.id}" data-i="${i}"`, 'button')).join('')}</div>
      ${v.cabo === p.id ? '<span class="cabo-tag">📣 KHUI!</span>' : ''}${v.phase === 'peek' && !p.ready ? '<small style="color:var(--muted);font-weight:700">đang xem bài…</small>' : ''}${targeting ? '<small style="color:var(--acc);font-weight:800">chạm 1 lá để chọn</small>' : ''}</div>`;
  }).join('');
  // giữa bàn: nọc + chồng bỏ + lá đang cầm
  const top = v.pile[v.pile.length - 1];
  $('#mid').innerHTML = `<div class="pile" data-a="draw" title="Bốc bài">${v.deckN ? `${backCard(null)}<span class="cnt">${v.deckN} lá</span>` : '<span class="cnt">Hết nọc</span>'}</div>
    <div class="tbl">${top ? valCard(top.v, '', 'data-a="take" style="cursor:pointer" title="Lấy lá này"') : ''}<span>${lastTxt(v) || (v.phase === 'peek' ? 'Nhớ kỹ 2 lá bạn vừa xem!' : v.phase === 'reveal' ? 'Lật bài – xem ai thấp nhất!' : 'Chạm vào nọc để bốc, chạm lá bỏ để lấy.')}<small>${v.cabo ? `📣 ${nameOf(v, v.cabo)} đã hô KHUI – còn 1 lượt cuối mỗi người.` : `Chồng bỏ: ${v.pileN} lá · lá trên cùng ai cũng thấy số.`}</small></span></div>
    ${v.hold ? `<div class="holdbox">${v.hold.v != null ? valCard(v.hold.v) : backCard(null)}<span>${v.hold.src === 'pile' ? 'lá từ chồng bỏ' : 'lá vừa bốc'}</span></div>` : ''}`;
  // bài của tôi + điểm ước lượng
  const hand = $('#hand');
  if (v.spec || !mine) { hand.innerHTML = ''; $('#mine').innerHTML = ''; }
  else {
    const est = mine.slots.map(x => x.v != null ? x.v : (notes[x.id] ?? null));
    const known = est.filter(x => x != null), sumTxt = known.length === est.length ? `Tổng bài bạn: <b>${known.reduce((a, b) => a + b, 0)}</b>` : `Tổng (ước): <b>${known.reduce((a, b) => a + b, 0)} + ${est.length - known.length} lá chưa biết</b>`;
    hand.innerHTML = mine.slots.map((x, i) => x.v != null ? valCard(x.v, sel.includes(i) ? 'sel' : '', `data-i="${i}"`, 'button') : backCard(notes[x.id], sel.includes(i) ? 'sel' : '', `data-i="${i}"`, 'button')).join('');
    $('#mine').innerHTML = `<span>⭐ Điểm của bạn: <b>${mine.score}</b></span><span>${sumTxt}</span>${v.cabo === me ? '<span>📣 Bạn đã hô KHUI!</span>' : ''}`;
  }
  // lời nhắc + nút
  let msg = '', acts = '';
  if (v.phase === 'ended') acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván mới</button><button class="btn" data-a="sum">🏅 Kết quả</button>' : '<button class="btn" data-a="sum">🏅 Kết quả</button>';
  else if (v.phase === 'reveal') { msg = '🏁 Lật bài! Ai thấp nhất vòng này được 0 điểm.'; acts = ui.isHost ? '<button class="btn pri" data-a="next">▶ Vòng tiếp</button><button class="btn" data-a="sum">🏅 Kết quả vòng</button>' : '<button class="btn" data-a="sum">🏅 Kết quả vòng</button><small style="align-self:center">Chờ chủ phòng mở vòng tiếp…</small>'; }
  else if (v.spec || !mine) msg = '<small>👀 Bạn đang xem – ván sau sẽ được chơi.</small>';
  else if (v.phase === 'peek') {
    if (mine.ready) msg = 'Bạn đã xem xong 2 lá – <small>chờ mọi người xem xong.</small>';
    else { msg = '👀 <b>Chạm 2 lá của bạn</b> để xem trộm, rồi bấm “Đã xem xong”. Nhớ kỹ số của chúng!'; acts = `<button class="btn pri" data-a="peek" ${sel.length === 2 ? '' : 'disabled'}>👀 Đã xem xong (${sel.length}/2)</button>`; }
  }
  else if (myTurn && v.step === 'start') { msg = 'Tới lượt bạn: <b>bốc bài</b>, <b>lấy lá bỏ</b>, hoặc hô <b>KHUI!</b> nếu tin tổng mình thấp nhất.'; acts = `<button class="btn pri" data-a="draw" ${v.deckN ? '' : 'disabled'}>🂠 Bốc bài</button><button class="btn" data-a="take">🗑️ Lấy lá bỏ${top ? ` (${top.v})` : ''}</button>${v.cabo ? '' : '<button class="btn cabo" data-a="cabo">📣 KHUI!</button>'}`; }
  else if (myTurn && (v.step === 'drawn' || v.step === 'taken')) {
    msg = v.step === 'taken' ? 'Lá lấy từ chồng bỏ <b>bắt buộc phải đổi</b> vào bài – chạm 1 lá (hoặc nhiều lá cùng số) rồi bấm Đổi.' : 'Chạm 1 lá để đổi (hoặc nhiều lá cùng số để bớt lá), hoặc bỏ lá vừa bốc đi.';
    acts = `<button class="btn pri" data-a="swap" ${sel.length ? '' : 'disabled'}>🔀 Đổi vào lá đã chọn${sel.length > 1 ? ` (${sel.length} lá)` : ''}</button>${v.step === 'drawn' ? '<button class="btn" data-a="discard">🗑️ Bỏ lá vừa bốc</button>' : ''}`;
  }
  else if (myTurn && v.step === 'power' && v.power === 'peek') { msg = '👀 Chiêu <b>Xem bài mình</b> (lá 7–8): chạm 1 lá của bạn để xem.'; acts = `<button class="btn pri" data-a="pp" ${sel.length === 1 ? '' : 'disabled'}>👀 Xem lá này</button><button class="btn" data-a="skip">⏭️ Bỏ qua</button>`; }
  else if (myTurn && v.step === 'power' && v.power === 'spy') { msg = '🔍 Chiêu <b>Dòm bài người khác</b> (lá 9–10): chạm 1 lá của đối thủ để dòm.'; acts = `<button class="btn pri" data-a="spy" ${selOpp ? '' : 'disabled'}>🔍 Dòm lá này</button><button class="btn" data-a="skip">⏭️ Bỏ qua</button>`; }
  else if (myTurn && v.step === 'power' && v.power === 'swap') { msg = '🔀 Chiêu <b>Đổi mù</b> (lá 11–12): chạm 1 lá của bạn rồi 1 lá của đối thủ – đổi mù, không ai được xem trước!'; acts = `<button class="btn pri" data-a="bswap" ${sel.length === 1 && selOpp ? '' : 'disabled'}>🔀 Đổi mù</button><button class="btn" data-a="skip">⏭️ Bỏ qua</button>`; }
  else msg = `<small>${v.phase === 'peek' ? 'Chờ mọi người xem bài…' : `Chờ ${nameOf(v, v.cur)}…`}</small>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  if (prev && prev.gid === v.gid) {
    if (v.seq !== prev.seq) beep(v.last && v.last.t === 'cabo' ? 'cabo' : 'play');
    if (myTurn && prev.cur !== me) beep('turn');
  }
  if (v.phase === 'reveal') { if (revealShown !== v.gid + ':' + v.round) { revealShown = v.gid + ':' + v.round; setTimeout(() => ui.view === v && showRound(v), 800); } }
  else revealShown = null;
  if (v.phase === 'ended') { if (endShown !== v.gid) { endShown = v.gid; beep('end'); setTimeout(() => ui.view === v && showFinal(v), 800); } } else endShown = null;
}
$('#hand').addEventListener('click', e => {
  const b = e.target.closest('[data-i]'), v = ui.view; if (!b || !v || v.spec || v.phase !== 'play' && v.phase !== 'peek') return;
  const i = +b.dataset.i;
  if (v.phase === 'peek') { sel = sel.includes(i) ? sel.filter(x => x !== i) : sel.length < 2 ? [...sel, i] : [sel[1], i]; }
  else if (v.cur === ui.myId && v.phase === 'turn' && (v.step === 'drawn' || v.step === 'taken')) { sel = sel.includes(i) ? sel.filter(x => x !== i) : [...sel, i]; }
  else if (v.cur === ui.myId && v.step === 'power' && v.power === 'peek') { sel = sel.includes(i) ? [] : [i]; }
  else if (v.cur === ui.myId && v.step === 'power' && v.power === 'swap') { sel = sel.includes(i) ? [] : [i]; }
  else return;
  render(v, null);
});
$('#opps').addEventListener('click', e => {
  const b = e.target.closest('[data-pid][data-i]'), v = ui.view; if (!b || !v || v.spec) return;
  if (v.cur === ui.myId && v.phase === 'turn' && v.step === 'power' && (v.power === 'spy' || v.power === 'swap')) {
    selOpp = selOpp && selOpp.pid === b.dataset.pid && selOpp.i === +b.dataset.i ? null : { pid: b.dataset.pid, i: +b.dataset.i };
    render(v, null);
  }
});
$('#mid').addEventListener('click', e => {
  const b = e.target.closest('[data-a]'), v = ui.view; if (!b || !v || v.spec) return;
  if (v.cur === ui.myId && v.phase === 'turn' && v.step === 'start') ui.act({ type: b.dataset.a });
});
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('button'), v = ui.view; if (!b || !v) return; const a = b.dataset.a;
  if (a === 'peek' && sel.length === 2) { ui.act({ type: 'peek', i: sel }); sel = []; }
  else if (a === 'draw' || a === 'take' || a === 'cabo' || a === 'discard' || a === 'skip') ui.act({ type: a });
  else if (a === 'swap' && sel.length) { ui.act({ type: 'swap', slots: sel }); sel = []; }
  else if (a === 'pp' && sel.length === 1) { ui.act({ type: 'peek', i: sel[0] }); sel = []; }
  else if (a === 'spy' && selOpp) { ui.act({ type: 'spy', pid: selOpp.pid, i: selOpp.i }); selOpp = null; }
  else if (a === 'bswap' && sel.length === 1 && selOpp) { ui.act({ type: 'bswap', i: sel[0], pid: selOpp.pid, j: selOpp.i }); sel = []; selOpp = null; }
  else if (a === 'next') ui.act({ type: 'next' });
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'sum') v.phase === 'ended' ? showFinal(v) : showRound(v);
});
function showRound(v) {
  const r = v.res; if (!r) return;
  const tag = t => t === 'win' ? 'KHUI đúng · 0 điểm' : t === 'fail' ? 'KHUI hụt · +10 phạt' : t === 'kami' ? 'Kamikaze · 0 điểm' : t === 'hit' ? 'dính Kamikaze · +50' : '';
  const rows = [...r.list].sort((a, b) => a.pts - b.pts);
  ui.openModal(`<h2>🏁 Kết quả vòng ${r.round}</h2><ul class="sum">${rows.map((x, i) => { const p = v.players.find(p => p.id === x.id);
    return `<li class="${i === 0 ? 'win' : ''}">${avatar(p.name)}<span class="nm">${i + 1}. ${esc(cleanName(p.name))}<small>Tổng bài ${x.sum} · ${x.pts} điểm${tag(x.tag) ? ' · ' + tag(x.tag) : ''}${x.reset ? ' · đúng mốc ' + v.opts.goal + ' → tụt về ' + v.opts.goal / 2 : ''} · bài: ${p.slots.map(s => s.v).join(' ')}</small></span><span class="chip-d ${x.pts > 0 ? 'neg' : 'pos'}">tổng ${x.tot}</span></li>`; }).join('')}</ul>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin:8px 0 0">Điểm chỉ để tính thắng thua trong ván, không phải tiền thật.</p>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-next">▶ Vòng tiếp</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-next')) $('#m-next').onclick = () => { ui.closeModal(); ui.act({ type: 'next' }); };
}
function showFinal(v) {
  const rows = [...v.players].sort((a, b) => a.score - b.score), w = v.winner || [rows[0].id];
  const head = w.includes(ui.myId) ? '🥇 Bạn thắng!' : `🥇 ${nameOf(v, w[0])} thắng!`;
  ui.openModal(`<h2>${head}</h2><ul class="sum">${rows.map((p, i) => `<li class="${w.includes(p.id) ? 'win' : ''}">${avatar(p.name)}<span class="nm">${i + 1}. ${esc(cleanName(p.name))}<small>${p.rs.map((x, k) => `V${k + 1}: ${x}`).join(' · ')}</small></span><span class="chip-d">${p.score} điểm</span></li>`).join('')}</ul>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin:8px 0 0">Điểm chỉ để tính thắng thua trong ván, không phải tiền thật.</p>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván mới</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Úp Mở (Cabo)</h2>
    <p><b>Mục tiêu:</b> tổng 4 lá của bạn càng <b>thấp</b> càng tốt. Lá 0 là tốt nhất, lá 13 là tệ nhất.</p>
    <h3>Đầu vòng</h3><ul><li>Mỗi người được chia <b>4 lá úp</b>. Bạn được <b>xem trộm 2 lá</b> của mình – nhớ kỹ số của chúng, vì sau đó chúng lại úp xuống!</li></ul>
    <h3>Mỗi lượt</h3><ul><li><b>Bốc</b> 1 lá từ nọc: <b>đổi</b> vào 1 lá của bạn (lá cũ ra chồng bỏ), hoặc <b>đổi nhiều lá cùng số</b> một lúc để bớt lá – đoán sai thì các lá đó bị lật ngửa! Hoặc <b>bỏ</b> lá vừa bốc đi.</li><li><b>Lấy lá trên cùng chồng bỏ:</b> ai cũng thấy số – nhưng <b>bắt buộc phải đổi</b> vào bài.</li><li><b>Bỏ lá có chiêu:</b> lá <b>7–8</b> xem 1 lá của mình, lá <b>9–10</b> dòm 1 lá của đối thủ, lá <b>11–12</b> đổi mù 1 lá với đối thủ.</li></ul>
    <h3>Hô KHUI!</h3><ul><li>Khi tin tổng mình thấp nhất, hô <b>KHUI!</b> – mọi người còn lại đi thêm đúng 1 lượt rồi lật bài.</li><li>Người hô thấp nhất (hoặc bằng thấp nhất) được <b>0 điểm</b>. Hô hụt thì bị <b>tổng + 10 phạt</b>.</li><li><b>Kamikaze:</b> đúng hai lá 12 + hai lá 13 thì được 0 điểm, mọi người khác +50.</li></ul>
    <h3>Hết ván</h3><ul><li>Cộng điểm sau mỗi vòng. Ai <b>đúng mốc</b> (50/100) thì tụt về một nửa (mỗi người 1 lần). Có người <b>vượt mốc</b> thì hết ván – <b>ít điểm nhất thắng</b>.</li></ul>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('upmo-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'upmo', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { sel = []; selOpp = null; endShown = null; revealShown = null; } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
