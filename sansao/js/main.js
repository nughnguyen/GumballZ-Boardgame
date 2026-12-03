// ⭐ Săn Sao – giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { confirmBox } from '../../shared/ui/dialog.js?v=3';

const NET = makeNet(DEF);
let sound = ls.get('sansao-sound') !== '0', ac = null, endShown = '', tmo = null, seenFx = 0;
let pick = null /* {i, n} cụm đang chọn */, hold = null /* {end, flip, sns} lá đang săn */, oFlip = false, snsArm = false;
const HUE = [0, 4, 24, 44, 90, 150, 185, 210, 250, 285, 325]; /* màu lá theo số trên */
const card = (x, cls = '') => { const t = E.topOf(x), b = E.botOf(x); return `<div class="dc ${cls}" style="--h:${HUE[t]};--h2:${HUE[b]}"><b>${t}</b><i>${b}</i></div>`; };
$('#hero').innerHTML = [{ c: 8, f: 1 }, { c: 17, f: 1 }, { c: 25, f: 1 }].map((x, i) => card(x, 'h' + i)).join('');
function beep(k) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const N = { show: [[523, 0, .07, 'triangle'], [659, .05, .07, 'triangle'], [784, .1, .1, 'triangle']],
      scout: [[440, 0, .08, 'sine'], [660, .06, .1, 'sine']], take: [[392, 0, .1, 'square'], [523, .08, .14, 'square']],
      turn: [[659, 0, .1, 'sine'], [880, .08, .14, 'sine']],
      end: [[392, 0, .15, 'triangle'], [494, .15, .15, 'triangle'], [587, .3, .15, 'triangle'], [784, .45, .5, 'triangle']],
      lose: [[330, 0, .2, 'sine'], [262, .2, .2, 'sine'], [196, .4, .5, 'sine']] }[k] || [];
    for (const [f, at, len, ty] of N) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.07, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/5 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 5 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `<div class="otop"><b>🏆 Độ dài</b>${seg('len', [[1, 'Luật gốc'], [2, 'Giải đấu (gấp đôi vòng)'], [0, 'Nhanh (1 vòng)']])}</div>
    <div class="otop"><b>🤖 Sức bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}</div>
    <p class="note2">Số vòng = số người (2 người: 2 vòng – mỗi người 3 thẻ Săn, săn xong vẫn giữ lượt).</p>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2; $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();
// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
const kindTxt = vals => vals.length === 1 ? 'lá lẻ' : E.kindOf(vals) === 'set' ? `Bộ ${vals.length}` : `Dãy ${vals.length}`;
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended', myTurn = !!me && v.cur === ui.myId && v.phase === 'play';
  if (!myTurn || (prev && prev.seq !== v.seq)) { pick = null; hold = null; snsArm = false; }
  if (v.phase !== 'orient') oFlip = false;
  $('#round').textContent = ended ? '🏁 Hết ván' : `⭐ Vòng ${v.round}/${v.rounds}`;
  $('#opps').innerHTML = v.players.map(p => `<div class="opp${v.cur === p.id ? ' on' : ''}${p.id === ui.myId ? ' mine' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}" data-bgvn-pid="${p.id}">
    ${avatar(p.name, 22)}<b class="nm">${p.id === ui.myId ? 'Bạn' : esc(cleanName(p.name))}</b><span class="sco">${v.phase === 'orient' ? (p.rdy ? '<i class="rdy ok" title="Đã giữ tay">✔</i>' : '<i class="rdy" title="Đang xem tay">…</i>') : ''}${p.score}</span>
    <span class="st" title="lá trên tay · lá đã ăn · thẻ Săn"><span>✋${p.n}</span><span>🃏${p.cap}</span><span>🎟️${p.chips}</span>${!v.duo && p.sns ? '<span>🎪</span>' : ''}</span></div>`).join('');
  /* cụm trên bàn */
  const A = v.active, canScout = myTurn && !hold && v.must !== ui.myId && A && A.cards.length && (!v.duo || me.chips > 0);
  $('#stage').innerHTML = A ? `<div class="own">Cụm của <b>${nmOf(v, A.pid)}</b> · ${kindTxt(A.cards.map(E.topOf))}</div><div class="set">
      ${canScout ? '<button type="button" class="sc-b" data-scout="l">⤺<small>Săn</small></button>' : ''}<div class="cards">${A.cards.map((x, i) => card(x, 'tb' + (hold && ((hold.end === 'l' && i === 0) || (hold.end === 'r' && i === A.cards.length - 1)) ? ' gone' : ''))).join('')}</div>${canScout ? '<button type="button" class="sc-b" data-scout="r">⤻<small>Săn</small></button>' : ''}</div>`
    : `<div class="own">Bàn trống – ${v.phase === 'play' ? `${nmOf(v, v.cur)} diễn cụm bất kỳ` : 'chờ bắt đầu'}</div>`;
  /* tay bài */
  let hand = me && me.hand ? me.hand.slice() : null;
  if (hand && v.phase === 'orient' && oFlip) hand = hand.reverse().map(x => ({ c: x.c, f: 1 - x.f }));
  const segOk = pick && hand ? (() => { const vals = hand.slice(pick.i, pick.i + pick.n).map(E.topOf); return E.kindOf(vals) ? (E.canBeat(A, vals) ? 'ok' : 'weak') : 'bad'; })() : null;
  if (hand) {
    const hx = hold && A ? (() => { const c = hold.end === 'r' ? A.cards[A.cards.length - 1] : A.cards[0]; return { c: c.c, f: hold.flip ? 1 - c.f : c.f }; })() : null;
    const slot = i => hx ? `<button type="button" class="ins" data-at="${i}" aria-label="Chèn vào đây">＋</button>` : '';
    $('#hand').innerHTML = (hx ? `<div class="holding">Đang cầm: ${card(hx, 'sm')} <button class="chip" data-a="flipHold">🔄 Xoay lá</button> <button class="chip" data-a="unhold">Thôi</button><small>Chạm ＋ để chèn vào tay.</small></div>` : '')
      + `<div class="row${hx ? ' hold' : ''}">${hand.map((x, i) => `${slot(i)}<button type="button" class="hc${pick && i >= pick.i && i < pick.i + pick.n ? ' sel ' + segOk : ''}" data-hc="${i}" ${myTurn && !hx ? '' : 'tabindex="-1"'}>${card(x)}</button>`).join('')}${slot(hand.length)}</div>`;
  } else $('#hand').innerHTML = '';
  $('#hand').hidden = !me || v.phase === 'scored' || ended;
  /* thông báo + nút */
  let msg = '', acts = '';
  if (ended) {
    const won = v.winner.includes(ui.myId), sc = [...v.players].sort((a, b) => b.score - a.score);
    msg = `${!me ? '🏆' : won ? '🎉 Bạn là ngôi sao của gánh!' : '😵 Thua rồi!'} <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> nhiều điểm nhất.<br><small>${sc.map(p => `${nmOf(v, p.id)} ${p.score}`).join(' · ')}</small>`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '<small>Chờ chủ phòng mở ván mới…</small>';
  } else if (v.phase === 'scored') {
    msg = `📜 Hết vòng ${v.res.round} – ${v.res.why === 'empty' ? `<b>${nmOf(v, v.res.ender)}</b> đánh hết bài` : v.res.why === 'circle' ? `cụm của <b>${nmOf(v, v.res.ender)}</b> đi trọn một vòng không ai vượt` : `không ai diễn được nữa`}`;
    acts = me && !v.ready.includes(ui.myId) ? `<button class="btn pri" data-a="next">▶ Vòng tiếp <small id="cd"></small></button>` : `<small>Chờ mọi người… <span id="cd"></span></small>`;
  } else if (v.phase === 'orient') {
    if (me && !me.rdy) { msg = `🔄 Đầu vòng: <b>không được xếp lại bài</b>, nhưng được xoay cả tay 180° (số dưới thành số trên, thứ tự đảo ngược).`; acts = `<button class="btn" data-a="oflip">🔄 ${oFlip ? 'Xoay lại như cũ' : 'Xem khi xoay'}</button><button class="btn pri" data-a="okori">✅ Giữ tay ${oFlip ? 'đã xoay' : 'này'}</button>`; }
    else msg = `Chờ mọi người chọn hướng tay bài…`;
  } else if (myTurn) {
    if (hold) msg = `⤵️ Xoay lá nếu cần rồi chạm <b>＋</b> để chèn vào tay.${hold.sns ? ' <b>(Săn & Diễn: chèn xong phải Diễn ngay)</b>' : ''}`;
    else if (v.must === ui.myId) msg = `🎪 Săn & Diễn: giờ <b>Diễn</b> một cụm mạnh hơn cụm trên bàn.`;
    else msg = `Tới lượt bạn: <b>Diễn</b> (chạm lá liền nhau – cùng số hoặc số liên tiếp, mạnh hơn cụm trên bàn) hoặc <b>Săn</b> 1 lá ở đầu cụm trên bàn.`;
    if (pick && !hold) { const vals = hand.slice(pick.i, pick.i + pick.n).map(E.topOf); msg += `<div class="pk">${segOk === 'bad' ? '❌ Không phải Bộ / Dãy' : `${kindTxt(vals)}: ${vals.join('-')} ${segOk === 'ok' ? '✅ đủ mạnh' : '❌ yếu hơn cụm trên bàn'}`}</div>`; }
    const B = [];
    if (pick && !hold) B.push(`<button class="btn pri" data-a="show" ${segOk === 'ok' ? '' : 'disabled'}>🎤 Diễn ${pick.n} lá${A ? ` · ăn ${A.cards.length}` : ''}</button>`, `<button class="btn ghost" data-a="unpick">Bỏ chọn</button>`);
    if (!hold && canScout && !v.duo && me.sns) B.push(`<button class="btn${snsArm ? ' pri' : ''}" data-a="sns" aria-pressed="${snsArm}">🎪 Săn & Diễn ${snsArm ? '– chọn ⤺ / ⤻' : '(1 lần/vòng)'}</button>`);
    if (v.must === ui.myId && !E.canShowAny(v, me)) B.push(`<button class="btn" data-a="skip">Không diễn được – qua lượt</button>`);
    if (v.duo && me.chips <= 0 && !E.canShowAny(v, me)) B.push(`<button class="btn" data-a="stuck">Hết nước – kết thúc vòng</button>`);
    acts = B.join('');
  } else msg = `<small>Chờ ${nmOf(v, v.cur)}…</small>`;
  const L = v.last; if (L && !myTurn && v.phase === 'play') msg += `<div class="lastm"><small>${nmOf(v, L.by)} ${L.t === 'show' ? `diễn ${kindTxt(L.vals)} ${L.vals.join('-')}${L.took ? ` – ăn ${L.took} lá` : ''}` : `săn lá ${L.v} của ${nmOf(v, L.from)}${L.sns ? ' (Săn & Diễn)' : ''}`}</small></div>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  $('#score').innerHTML = (v.phase === 'scored' || ended) && v.res ? `<table><tr><th></th><th>Ăn</th><th>Săn</th><th>Tay</th><th>Vòng</th><th>Tổng</th></tr>${v.res.rows.map(r => { const p = v.players.find(x => x.id === r.id); return `<tr><td>${nmOf(v, r.id)}${r.id === v.res.ender ? ' ⭐' : ''}</td><td>+${r.cap}</td><td>+${r.chips}</td><td>${r.minus ? '−' + r.minus : '0'}</td><td><b>${r.gain > 0 ? '+' : ''}${r.gain}</b></td><td><b>${p.score}</b></td></tr>`; }).join('')}</table>` : '';
  clearInterval(tmo); tmo = null;
  if (v.phase === 'scored') { const end = Date.now() + v.left, tick = () => { const l = Math.max(0, end - Date.now()), el = $('#cd'); if (el) el.textContent = Math.ceil(l / 1000) + 's'; if (l <= 0) { clearInterval(tmo); tmo = null; ui.act({ type: 'timeout' }); } }; tick(); tmo = setInterval(tick, 500); }
  if (prev && prev.gid === v.gid) for (const f of v.fx) if (f.id > seenFx) beep(f.t === 'show' ? (f.took ? 'take' : 'show') : f.t === 'scout' ? 'scout' : f.t === 'end' ? 'end' : 'show');
  seenFx = Math.max(seenFx, ...v.fx.map(f => f.id), 0);
  if (myTurn && prev && prev.cur !== ui.myId) beep('turn');
  if (ended && endShown !== v.gid) { endShown = v.gid; setTimeout(() => beep(v.winner.includes(ui.myId) ? 'end' : 'lose'), 300); }
}
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return; const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a, me = v.players.find(p => p.id === ui.myId);
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'next') return ui.act({ type: 'next' });
  if (a === 'oflip') { oFlip = !oFlip; return render(v, null); }
  if (a === 'okori') { const f = oFlip; oFlip = false; return ui.act({ type: 'orient', flip: f }); }
  if (v.cur !== ui.myId || v.phase !== 'play') return;
  if (b.dataset.hc != null) { const i = +b.dataset.hc;
    if (!pick) pick = { i, n: 1 };
    else if (i === pick.i - 1) pick = { i, n: pick.n + 1 };
    else if (i === pick.i + pick.n) pick = { i: pick.i, n: pick.n + 1 };
    else if (pick.n > 1 && i === pick.i) pick = { i: i + 1, n: pick.n - 1 };
    else if (pick.n > 1 && i === pick.i + pick.n - 1) pick = { i: pick.i, n: pick.n - 1 };
    else if (pick.n === 1 && i === pick.i) pick = null;
    else pick = { i, n: 1 };
    return render(v, null); }
  if (b.dataset.scout) { hold = { end: b.dataset.scout, flip: false, sns: snsArm }; snsArm = false; pick = null; return render(v, null); }
  if (b.dataset.at != null && hold) { const h = hold; hold = null; return ui.act({ type: 'scout', end: h.end, flip: h.flip, at: +b.dataset.at, sns: h.sns }); }
  if (a === 'flipHold') hold.flip = !hold.flip;
  else if (a === 'unhold') hold = null;
  else if (a === 'unpick') pick = null;
  else if (a === 'sns') { snsArm = !snsArm; pick = null; }
  else if (a === 'show' && pick) { const p = pick; pick = null; return ui.act({ type: 'show', i: p.i, n: p.n }); }
  else if (a === 'skip') return ui.act({ type: 'skip' });
  else if (a === 'stuck') return confirmBox('Không diễn được và hết thẻ Săn – kết thúc vòng?').then(y => y && ui.act({ type: 'stuck' }));
  render(v, null);
});
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Săn Sao</h2>
    <p>45 lá, mỗi lá có <b>2 số</b> (mọi cặp từ 1 tới 10). Chỉ <b>số ở trên</b> được tính. Tay bài <b>không được xếp lại</b> – đầu vòng chỉ được chọn giữ nguyên hoặc xoay cả tay 180° (mọi lá đổi số, thứ tự đảo ngược).</p>
    <p><b>Lượt của bạn</b> – chọn 1:</p>
    <ul><li>🎤 <b>Diễn</b>: đánh 1 cụm lá <b>liền nhau trên tay</b> – cùng số (<b>Bộ</b>) hoặc số liên tiếp (<b>Dãy</b>, xuôi hay ngược) – mạnh hơn cụm trên bàn. Bạn ăn cụm cũ (+1 điểm/lá).</li>
    <li>⤺ <b>Săn</b>: lấy 1 lá ở đầu trái hoặc phải của cụm trên bàn, xoay tuỳ ý, chèn vào bất kỳ chỗ nào trên tay. Chủ cụm được +1 thẻ Săn (+1 điểm).</li>
    <li>🎪 <b>Săn &amp; Diễn</b> (1 lần mỗi vòng): Săn xong Diễn luôn.</li></ul>
    <p><b>So cụm:</b> nhiều lá hơn thắng → cùng số lá thì Bộ thắng Dãy → cùng loại thì số nhỏ nhất lớn hơn thắng.</p>
    <p><b>Hết vòng</b> khi có người đánh hết bài, hoặc cụm trên bàn đi trọn một vòng không ai vượt. Điểm vòng = lá đã ăn + thẻ Săn − lá còn trên tay (người kết thúc vòng không bị trừ). Số vòng = số người.</p>
    <p><b>2 người</b>: 2 vòng, mỗi người 3 thẻ Săn/vòng – Săn thì trả 1 thẻ và <b>vẫn giữ lượt</b>; không có Săn &amp; Diễn; thẻ còn lại cuối vòng +1 điểm/thẻ.</p>
    <p><small>Dựa trên luật SCOUT (Kei Kajino – Oink Games). Tên và hình do GumballZ tự làm.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('sansao-sound', sound ? '1' : '0'); drawSound(); beep('show'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'sansao', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { pick = null; hold = null; endShown = ''; clearInterval(tmo); } },
  offline: h => { h.addBot(); h.addBot(); },
});
