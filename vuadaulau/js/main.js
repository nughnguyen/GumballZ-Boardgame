// 💀 Vua Đầu Lâu – giao diện. Luật ở engine.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
let sound = ls.get('vuadaulau-sound') !== '0';
let ac = null;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { turn: [[660, 0, .09], [880, .09, .13]], play: [[420, 0, .05], [300, .04, .07]], bid: [[523, 0, .08], [659, .08, .1]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]], lose: [[330, 0, .2], [262, .2, .2], [196, .4, .5]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.12, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
// Lá bài vẽ bằng CSS: lá số có số + chất, lá đặc biệt có emoji + tên.
const SP_TXT = { P: ['🏴‍☠️', 'Hải tặc'], T: ['🐯', 'Nữ Hổ'], S: ['💀', 'Vua Đầu Lâu'], M: ['🧜‍♀️', 'Tiên cá'], E: ['🏳️', 'Cờ trắng'], L: ['💰', 'Chiến lợi phẩm'], K: ['🐙', 'Thuỷ quái'], W: ['🐋', 'Cá voi trắng'] };
function card(c, cls = '', as) {
  const k = E.kindOf(c);
  if (k === 'n') return `<div class="sk s-${E.suitOf(c)} ${cls}"><b>${E.rankOf(c)}</b><i>${E.SUIT_EMOJI[E.suitOf(c)]}</i><small>${E.SUIT_NAME[E.suitOf(c)]}</small></div>`;
  const [em, nm] = SP_TXT[k], name = k === 'P' ? E.PIRATES[c - 56].n : k === 'T' ? E.cardName(c, as) : nm;
  return `<div class="sk sp-${k.toLowerCase()} ${cls}"><b>${em}</b><i>${name}</i><small>${k === 'P' ? 'Hải tặc' : nm}</small></div>`;
}
$('#hero').innerHTML = [62, 59, 13].map((c, i) => card(c, 'h' + i)).join('');

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${info.max} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < info.max ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🌊 Số vòng</b>${seg('rounds', [[10, '10 vòng (luật gốc)'], [5, '5 vòng (nhanh)']])}<small>Vòng r chia r lá mỗi người, nhiều điểm nhất sau vòng cuối thắng.</small></div>
    <div class="opt"><b>🃏 Lá nâng cao</b>${seg('adv', [[1, 'Có'], [0, 'Không']])}<small>Có: thêm Chiến lợi phẩm, Thuỷ quái, Cá voi trắng (74 lá). Không: chỉ 70 lá cơ bản.</small></div>
    <div class="opt"><b>🏴‍☠️ Năng lực hải tặc</b>${seg('abil', [[1, 'Có'], [0, 'Không']])}<small>Mỗi hải tặc thắng ván đều có một năng lực riêng (xem trong Cách chơi).</small></div>
    <div class="opt"><b>🤖 Độ khó bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Chỉ áp dụng cho bot trong phòng.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
let tigSel = null, dropSel = new Set(), endShown = null, roundShown = 0, tmo = null;
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
const bidTxt = p => p.bid == null ? '…' : p.bid < 0 ? 'đã cược' : p.bid;
function playsHTML(v) {
  const plays = v.plays, lt = v.lastTrick, live = plays.length > 0;
  if (!live && lt) {
    const w = lt.win ? nmOf(v, lt.win) : null;
    return `<div class="trick-done">${lt.kraken ? `🐙 <b>Thuỷ quái</b> nuốt cả ván – không ai ăn!` : lt.whale ? `🐋 <b>Cá voi trắng</b> nuốt hết lá đặc biệt!` : `🏆 <b>${w}</b> ăn ván ${lt.trick + 1}`}<span class="mini-plays">${lt.plays.map(pl => card(pl.c, 'xs', pl.as)).join('')}</span></div>`;
  }
  if (!live) return `<div class="empty">${v.phase === 'bid' ? `Vòng ${v.round}: mỗi người ${v.cards} lá – cược trước đã!` : 'Bàn trống – người dẫn đánh lá đầu tiên.'}</div>`;
  return plays.map((pl, i) => `<div class="pl${lt && lt.win === pl.pid ? ' win' : ''}${i === plays.length - 1 ? ' new' : ''}">${card(pl.c, 'tb', pl.as)}<span>${nmOf(v, pl.pid)}</span></div>`).join('');
}
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended', scored = v.phase === 'scored';
  const myTurn = !!me && v.cur === ui.myId && v.phase === 'play' && !v.step;
  const myAbil = !!me && v.step && v.step.pid === ui.myId && v.phase === 'play';
  if (!myTurn && !myAbil) { tigSel = null; dropSel = new Set(); }
  $('#round').textContent = ended ? '🏁 Hết ván' : `💀 Vòng ${v.round}/${v.opts.rounds} · Ván ${v.trick + 1}/${v.cards}`;
  $('#seats').innerHTML = v.players.map(p => `<div class="seat${p.id === v.cur ? ' turn' : ''}${p.id === ui.myId ? ' me' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}">
    <div class="who">${avatar(p.name, 26)}<b>${esc(cleanName(p.name))}</b><small>⭐ ${p.score}</small></div>
    <div class="row"><span>🎯 cược <b>${bidTxt(p)}</b></span><span>🏆 ăn <b>${p.won}</b></span><span>🂠 ${p.n}</span>${p.wager ? `<span class="tag">🎲 +${p.wager}</span>` : ''}${v.cur === p.id && !ended ? '<span class="tag">đang đi…</span>' : ''}</div>
    <div class="row hist">${(p.hist || []).map(h => `<i class="${h >= 0 ? 'pos' : 'neg'}">${h > 0 ? '+' : ''}${h}</i>`).join('')}</div></div>`).join('');
  $('#tbl').innerHTML = playsHTML(v);
  $('#trick-note').textContent = v.plays.length ? `Ván ${v.trick + 1}/${v.cards} · ` + (v.leadSuit ? `Chất dẫn: ${E.SUIT_EMOJI[v.leadSuit]} ${E.SUIT_NAME[v.leadSuit]}` : 'chưa có chất dẫn – lá đặc biệt dẫn đầu') : '';
  const handEl = $('#hand');
  if (me) {
    const legal = c => !myTurn || E.canPlay(me.hand, v.plays, c);
    handEl.innerHTML = me.hand.map(c => `<button type="button" class="hc${legal(c) ? ' ok' : myTurn ? ' no' : ''}${tigSel === c || dropSel.has(c) ? ' sel' : ''}" data-hc="${c}" ${myTurn || myAbil ? '' : 'tabindex="-1"'}>${card(c)}</button>`).join('') || '<div class="empty">Hết bài</div>';
  } else handEl.innerHTML = '<div class="empty">Bạn đang xem</div>';
  let msg = '', acts = '';
  if (ended) {
    const won = v.winner.includes(ui.myId);
    msg = `${!me ? '🏆' : won ? '🎉 Bạn là Vua Đầu Lâu!' : '🏴‍☠️ Thua rồi!'} <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> nhiều điểm nhất.<br><small>${[...v.players].sort((a, b) => b.score - a.score).map(p => `${nmOf(v, p.id)} ${p.score}`).join(' · ')}</small>`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button><button class="btn" data-a="sum">🏅 Kết quả</button>' : '<button class="btn" data-a="sum">🏅 Kết quả</button>';
  } else if (scored) {
    const r = v.res;
    msg = `📜 Hết vòng ${r.round} – ai cược đúng mới có điểm!<div class="rw">${r.rows.map(row => `<span class="${row.ok ? 'pos' : 'neg'}">${nmOf(v, row.id)}: cược ${row.bid} · ăn ${row.won} → ${row.pts + row.bonus > 0 ? '+' : ''}${row.pts + row.bonus}</span>`).join('')}</div>`;
    acts = me && !v.ready.includes(ui.myId) ? '<button class="btn pri" data-a="next">▶ Vòng tiếp <small id="cd"></small></button>' : '<small>Chờ mọi người… <span id="cd"></span></small>';
  } else if (!me) msg = '<small>👀 Bạn đang xem – ván sau sẽ được chơi.</small>';
  else if (v.phase === 'bid') {
    if (me.bid == null) { msg = `🎯 Bạn đoán sẽ ăn mấy ván trong vòng này? <small>(cả bàn cược cùng lúc, vòng này mỗi người ${v.cards} lá)</small>`; acts = Array.from({ length: v.cards + 1 }, (_, i) => `<button class="btn bidb" data-bid="${i}">${i}</button>`).join(''); }
    else msg = `<small>Bạn đã cược <b>${me.bid}</b> – chờ ${v.players.filter(p => p.bid == null).map(p => nmOf(v, p.id)).join(', ') || 'mọi người'}…</small>`;
  } else if (myAbil) {
    const st = v.step, nm = E.PIRATES[st.k].n;
    if (st.k === 0) { msg = `🏴‍☠️ <b>${nm}</b>: chọn ai dẫn ván sau?`; acts = v.players.map(p => `<button class="btn" data-to="${p.id}">${p.id === ui.myId ? 'Mình dẫn' : nmOf(v, p.id)}</button>`).join(''); }
    else if (st.k === 1 && !st.drawn) { msg = `🏴‍☠️ <b>${nm}</b>: rút 2 lá từ chồng bài thừa rồi bỏ 2 lá.`; acts = '<button class="btn pri" data-a="draw2">🃏 Rút 2 lá</button>'; }
    else if (st.k === 1) { msg = `🏴‍☠️ <b>${nm}</b>: chọn 2 lá trên tay để bỏ (${dropSel.size}/2).`; acts = `<button class="btn pri" data-a="drop2" ${dropSel.size === 2 ? '' : 'disabled'}>🗑️ Bỏ 2 lá đã chọn</button>`; }
    else if (st.k === 2) { msg = `🎲 <b>${nm}</b>: cược thêm? Cuối vòng đúng số cược thì được, sai thì mất.`; acts = [0, 10, 20].map(x => `<button class="btn" data-w="${x}">${x ? '+' + x : 'Không cược'}</button>`).join(''); }
    else if (st.k === 4) { msg = `🏴‍☠️ <b>${nm}</b>: sửa số cược của bạn (đang cược ${me.bid}, đã ăn ${me.won}).`; acts = [-1, 0, 1].map(x => `<button class="btn" data-w="${x}">${x > 0 ? 'Cược +1' : x < 0 ? 'Cược −1' : 'Giữ nguyên'}</button>`).join(''); }
  } else if (myTurn) {
    if (tigSel != null) { msg = '🐯 <b>Nữ Hổ</b> đánh như lá nào?'; acts = `<button class="btn pri" data-a="tig-p">🏴‍☠️ Hải tặc – ăn được lá số</button><button class="btn" data-a="tig-e">🏳️ Cờ trắng – luôn thua ván</button><button class="btn" data-a="tig-x">✕ Hủy</button>`; }
    else { msg = v.plays.length ? (v.leadSuit ? `Tới lượt bạn – phải theo chất <b>${E.SUIT_EMOJI[v.leadSuit]} ${E.SUIT_NAME[v.leadSuit]}</b> nếu có, lá đặc biệt đánh lúc nào cũng được.` : 'Tới lượt bạn – chưa có chất dẫn, đánh lá nào cũng được.') : 'Bạn dẫn ván này – đánh lá nào cũng được.'; }
  } else msg = `<small>Chờ ${v.step ? nmOf(v, v.step.pid) + ' dùng năng lực hải tặc…' : nmOf(v, v.cur) + '…'}${v.leadSuit ? ` · Chất dẫn: ${E.SUIT_EMOJI[v.leadSuit]} ${E.SUIT_NAME[v.leadSuit]}` : ''}</small>`;
  if (v.peek && !ended && v.phase === 'play') msg += `<div class="peek">🔮 Chồng bài thừa: ${v.peek.length ? v.peek.map(c => card(c, 'xs')).join('') : 'trống'}</div>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  clearInterval(tmo); tmo = null;
  if (scored && !ended) {
    const end = Date.now() + v.left;
    const tick = () => { const l = Math.max(0, end - Date.now()), el = $('#cd'); if (el) el.textContent = Math.ceil(l / 1000) + 's'; if (l <= 0) { clearInterval(tmo); tmo = null; ui.act({ type: 'timeout' }); } };
    tick(); tmo = setInterval(tick, 500);
  }
  if (prev && prev.gid === v.gid) {
    if (v.seq !== prev.seq) { if (v.phase === 'bid') beep('bid'); else beep('play'); }
    if (myTurn && prev.cur !== me.id) beep('turn');
  }
  if (ended) { if (endShown !== v.gid) { endShown = v.gid; beep(v.winner.includes(ui.myId) ? 'win' : 'lose'); setTimeout(() => ui.view === v && showSummary(v, true), 800); } } else endShown = null;
  if (scored && !ended && roundShown !== v.gid + ':' + v.res.round) { roundShown = v.gid + ':' + v.res.round; setTimeout(() => ui.view === v && v.phase === 'scored' && showSummary(v, false), 600); }
}
$('#hand').addEventListener('click', e => {
  const b = e.target.closest('[data-hc]'), v = ui.view; if (!b || !v) return; const c = +b.dataset.hc;
  if (v.step && v.step.pid === ui.myId && v.step.k === 1 && v.step.drawn) {
    dropSel.has(c) ? dropSel.delete(c) : dropSel.size < 2 && dropSel.add(c);
    render(v, null); return;
  }
  if (v.phase !== 'play' || v.cur !== ui.myId || v.step) return;
  if (E.kindOf(c) === 'T') { tigSel = tigSel === c ? null : c; render(v, null); return; }
  if (E.canPlay(v.players.find(p => p.id === ui.myId).hand, v.plays, c)) { tigSel = null; ui.act({ type: 'play', c }); }
  else ui.toast('Phải đánh theo chất đang dẫn (lá đặc biệt thì lúc nào cũng được).');
});
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('button'), v = ui.view; if (!b || !v) return; const a = b.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'sum') return showSummary(v, v.phase === 'ended');
  if (a === 'next') return ui.act({ type: 'next' });
  if (b.dataset.bid != null) return ui.act({ type: 'bid', n: +b.dataset.bid });
  if (b.dataset.to) { const to = b.dataset.to; return ui.act({ type: 'abil', to }); }
  if (b.dataset.w != null) return ui.act({ type: 'abil', v: +b.dataset.w });
  if (a === 'draw2') return ui.act({ type: 'abil' });
  if (a === 'drop2') { const d = [...dropSel]; dropSel = new Set(); return ui.act({ type: 'abil', drop: d }); }
  if (a === 'tig-p' || a === 'tig-e') { const c = tigSel; tigSel = null; return ui.act({ type: 'play', c, as: a === 'tig-p' ? 'pirate' : 'escape' }); }
  if (a === 'tig-x') { tigSel = null; return render(v, null); }
});
function showSummary(v, fin) {
  const me = ui.myId;
  const rows = fin ? [...v.players].sort((a, b) => b.score - a.score)
    : v.res.rows.map(r => ({ ...v.players.find(p => p.id === r.id), delta: r.pts + r.bonus, ok: r.ok })).sort((a, b) => b.delta - a.delta);
  ui.openModal(`<h2>${fin ? (v.winner.includes(me) ? '🎉 Bạn là Vua Đầu Lâu!' : `🏆 ${nmOf(v, v.winner[0])} thắng`) : `📜 Hết vòng ${v.res.round}`}</h2>
    <p style="text-align:center;color:var(--muted);margin:4px 0 0">${fin ? `${v.round} vòng · nhiều điểm nhất thắng` : 'Cược đúng mới có điểm – xem ai đoán trúng'}</p>
    <ul class="sum">${rows.map(p => fin
      ? `<li class="${v.winner.includes(p.id) ? 'win' : ''}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.id === me ? ' (bạn)' : ''}<small>${(p.hist || []).map(h => (h > 0 ? '+' : '') + h).join(' · ')}</small></span><span class="chip-d">⭐ ${p.score}</span></li>`
      : `<li class="${p.ok ? 'win' : ''}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}<small>cược ${p.bid} · ăn ${p.won}${p.bonus ? ` · thưởng ${p.bonus}` : ''}</small></span><span class="chip-d ${p.delta >= 0 ? 'pos' : 'neg'}">${p.delta > 0 ? '+' : ''}${p.delta}</span></li>`).join('')}</ul>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin:8px 0 0">Điểm chỉ để tính vui trong ván, không phải tiền thật.</p>
    <div class="btns">${fin && ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}${!fin ? '<button class="btn pri" id="m-next">▶ Vòng tiếp</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
  if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  if ($('#m-next')) $('#m-next').onclick = () => { ui.closeModal(); ui.act({ type: 'next' }); };
}
function openGuide() {
  const sp = (c, t) => `<li>${card(c, 'xs')} ${t}</li>`;
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Vua Đầu Lâu</h2>
    <p><b>Mục tiêu:</b> sau 10 vòng (hoặc 5 vòng nhanh), ai nhiều điểm nhất thì làm <b>Vua Đầu Lâu</b>. Vòng 1 chia 1 lá, vòng 2 chia 2 lá… vòng 10 chia 10 lá.</p>
    <h3>Cược trước, đánh sau</h3><p>Đầu mỗi vòng, <b>cả bàn cùng đoán</b> mình sẽ ăn mấy ván trong vòng đó. Đoán trúng mới có điểm – đoán sai bị trừ!</p>
    <h3>Bài &amp; chất dẫn</h3><ul>
      <li>4 chất số 1–14: <b>🦜 Vẹt</b> · <b>🗺️ Bản đồ</b> · <b>💰 Rương báu</b> · <b>🏴 Cờ đen</b> (chất chủ, mạnh nhất).</li>
      <li>Đánh theo <b>chất dẫn</b> nếu có trên tay; không có thì đánh lá nào cũng được. Lá đặc biệt đánh lúc nào cũng được.</li>
      <li>Trong một chất, số lớn ăn số nhỏ; <b>Cờ đen</b> ăn mọi chất khác.</li></ul>
    <h3>Lá đặc biệt</h3><ul>
      ${sp(56, '<b>Hải tặc</b> (5 lá): ăn mọi lá số, chỉ thua Vua Đầu Lâu và Tiên cá. Mỗi hải tặc có một năng lực riêng:')}
      <li style="list-style:none"><ul>${E.PIRATES.map(p => `<li><b>${p.n}</b>: ${p.t}</li>`).join('')}</ul></li>
      ${sp(61, '<b>Nữ Hổ</b>: lúc đánh, chọn đánh như <b>hải tặc</b> hoặc như <b>cờ trắng</b>.')}
      ${sp(62, '<b>Vua Đầu Lâu</b>: ăn mọi hải tặc, chỉ thua Tiên cá.')}
      ${sp(63, '<b>Tiên cá</b> (2 lá): ăn hải tặc và Vua Đầu Lâu.')}
      ${sp(65, '<b>Cờ trắng</b> (5 lá): luôn thua ván – dùng để "né" khi không muốn ăn.')}
      ${sp(70, '<b>Chiến lợi phẩm</b> (bàn nâng cao): như cờ trắng, nhưng kết đồng minh với người ăn ván – cuối vòng cả hai cùng cược đúng thì mỗi người +20.')}
      ${sp(72, '<b>Thuỷ quái</b> (bàn nâng cao): huỷ cả ván, không ai ăn; người lẽ ra ăn sẽ dẫn ván sau.')}
      ${sp(73, '<b>Cá voi trắng</b> (bàn nâng cao): nuốt hết lá đặc biệt – chỉ lá số cao nhất ăn ván (bất kể chất).')}
    </ul>
    <h3>Tính điểm cuối vòng</h3><ul>
      <li>Cược 1+ mà <b>trúng</b>: +20 điểm mỗi ván đã cược. Cược <b>0 trúng</b>: +10 × số lá của vòng.</li>
      <li>Cược <b>sai</b>: −10 điểm mỗi ván lệch (cược 0 sai: −10 × số lá).</li>
      <li><b>Thưởng</b> (chỉ khi cược đúng): mỗi lá 14 ăn được +10 (14 Cờ đen +20); Tiên cá bắt Vua +40; Vua bắt mỗi hải tặc +30; hải tặc bắt mỗi Tiên cá +20.</li>
    </ul>
    <p><small>Dựa trên luật Skull King. Tên hải tặc và hình lá do GumballZ tự làm.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('vuadaulau-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'vuadaulau', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { tigSel = null; dropSel = new Set(); endShown = null; roundShown = 0; clearInterval(tmo); } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
