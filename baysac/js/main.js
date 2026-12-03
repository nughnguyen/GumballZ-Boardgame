// 🌈 Bảy Sắc (Red7) – giao diện. Luật ở engine.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
const GLY = ['●', '▲', '★', '◆', '■', '⬟', '✿'];
const card = (c, cls = '') => `<div class="rc c-${E.COLORS[E.col(c)]} ${cls}"><b>${E.num(c)}</b><i>${GLY[E.col(c)]}</i><small>${E.COLOR_NAME[E.col(c)]}</small></div>`;
let sound = ls.get('baysac-sound') !== '0';
let ac = null;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { turn: [[660, 0, .09], [880, .09, .13]], play: [[420, 0, .05], [300, .04, .07]], fold: [[300, 0, .14], [220, .1, .2]], out: [[392, 0, .12], [262, .12, .2]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]], lose: [[330, 0, .2], [262, .2, .2], [196, .4, .5]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.12, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
$('#hero').innerHTML = [41, 24, 6].map((c, i) => card(c, 'h' + i)).join('');

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${info.max} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < info.max ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🤖 Độ khó bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Chỉ áp dụng cho bot trong phòng.</small></div>
    <div class="opt"><b>📏 Luật nâng cao</b>${seg('adv', [[1, 'Có'], [0, 'Không']])}<small>Đổi luật bằng lá có số lớn hơn số lá trên bảng màu mình → được rút thêm 1 lá.</small></div>
    <div class="opt"><b>🎓 Hành động chuyên gia</b>${seg('exp', [[0, 'Không'], [1, 'Có']])}<small>Đặt lá số lẻ vào bảng màu thì được dùng thêm 1 hành động của số đó (7 chuyển lá, 5 đặt thêm, 3 rút bài, 1 lấy lá đối thủ).</small></div>
    <div class="opt"><b>🏁 Đích điểm</b>${seg('goal', [[0, 'Ván nhanh'], [1, 'Thường'], [2, 'Ván dài']])}<small>Thường: 2 người 40 điểm · 3 người 35 · 4 người 30. Ván nhanh một nửa, ván dài gấp rưỡi.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
let sel = { play: null, canvas: null, act: null }, picking = null, endShown = null, tmo = null, seenFx = 0;
const resetSel = () => { sel = { play: null, canvas: null, act: null }; picking = null; };
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
const preview = v => (sel.play != null || sel.canvas != null) ? E.tryMove(v, ui.myId, sel, !!v.opts.exp) : null;

function palHTML(v, p, rule, lead, canPick) {
  const q = new Set(E.qualify(p.pal, rule));
  return p.pal.map(c => `<button type="button" class="pc${q.has(c) ? ' q' : ''}${canPick ? ' pick' : ''}" data-pal="${c}" data-own="${p.id}" ${canPick ? '' : 'tabindex="-1"'}>${card(c, 'sm')}</button>`).join('');
}
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended', scored = v.phase === 'scored';
  const myTurn = !!me && v.cur === ui.myId && !me.out && v.phase === 'play';
  if (!myTurn) resetSel();
  const pv = myTurn ? preview(v) : null;
  const show = pv && pv.players ? { players: v.players.map(p => ({ ...p, pal: pv.players.find(q => q.id === p.id).pal })), canvas: pv.canvas, rule: pv.rule, lead: pv.win } : { players: v.players, canvas: v.canvas, rule: v.rule, lead: v.lead };
  $('#round').textContent = ended ? '🏁 Hết ván' : `🌈 Vòng ${v.round} · Đích ${v.goal} điểm`;
  const topRule = show.canvas.length ? show.canvas[show.canvas.length - 1] : null;
  $('#canvas-box').innerHTML = `<div class="rule-card">${topRule != null ? card(topRule) : '<div class="rc c-r ghost"><b>?</b><i>●</i><small>Chưa có</small></div>'}</div>
    <div class="rule-txt"><b>Luật: ${E.COLOR_NAME[show.rule]} – ${E.RULE_TXT[show.rule]}</b><small>${show.canvas.length ? `Chồng luật: ${show.canvas.length} lá` : 'Chưa ai đổi luật – đang dùng luật Đỏ'} · 🂠 Chồng bài: ${v.deck} lá · 🗑️ Đã loại: ${v.gone} lá</small></div>`;
  /* người chơi khác (hoặc tất cả nếu đang xem) */
  $('#opps').innerHTML = show.players.filter(p => p.id !== ui.myId).map(p => {
    const isLead = show.lead === p.id && !p.out;
    const canPick = picking === 'oppPal' && myTurn && !p.out;
    return `<div class="pp${v.cur === p.id ? ' on' : ''}${p.out ? ' out' : ''}${isLead ? ' lead' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}" data-pid="${p.id}">
      <div class="ph">${avatar(p.name, 22)}<b class="nm">${esc(cleanName(p.name))}</b><span class="sc">⭐ ${p.score}</span><span class="hc-n">🂠 ${p.n}</span>${isLead ? '<span class="tag lead-t">👑 dẫn đầu</span>' : ''}${p.out ? '<span class="tag out-t">💀 bị loại</span>' : ''}${v.cur === p.id && !ended ? '<span class="tag">đang đi…</span>' : ''}</div>
      <div class="pal">${palHTML(v, p, show.rule, show.lead, canPick)}</div></div>`;
  }).join('');
  /* bảng màu + tay bài của mình */
  if (me) {
    const myPick = picking === 'ownPal' && myTurn;
    $('#my-pal').innerHTML = `<div class="ph"><b>Bảng màu của bạn</b><span class="sc">⭐ ${me.score} điểm</span>${show.lead === me.id && !me.out ? '<span class="tag lead-t">👑 bạn đang dẫn đầu</span>' : ''}${me.out ? '<span class="tag out-t">💀 bạn đã bị loại khỏi vòng này</span>' : ''}</div><div class="pal">${palHTML(v, me, show.rule, show.lead, myPick)}</div>`;
    const used = [sel.play, sel.canvas, sel.act && sel.act.c2].filter(c => c != null);
    $('#hand').innerHTML = me.hand.filter(c => !used.includes(c)).map(c => `<button type="button" class="hc${sel.play === c ? ' sel-play' : ''}${sel.canvas === c ? ' sel-rule' : ''}${picking === 'hand2' ? ' pick' : ''}" data-hc="${c}">${card(c)}</button>`).join('') || '<div class="empty">Hết bài trên tay</div>';
  } else { $('#my-pal').innerHTML = ''; $('#hand').innerHTML = ''; }
  $('#hand').hidden = ended || !me;
  $('#my-pal').hidden = !me;
  /* thông báo + nút */
  let msg = '', acts = '';
  const ruleLine = `<small>Luật hiện tại: <b>${E.COLOR_NAME[show.rule]}</b> – ${E.RULE_TXT[show.rule].toLowerCase()}</small>`;
  if (ended) {
    const won = v.winner.includes(ui.myId);
    msg = `${!me ? '🏆' : won ? '🎉 Bạn thắng cả ván!' : '😵 Thua rồi!'} <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> về đích ${v.goal} điểm.<br><small>${[...v.players].sort((a, b) => b.score - a.score).map(p => `${nmOf(v, p.id)} ${p.score}`).join(' · ')}</small>`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button><button class="btn" data-a="sum">🏅 Kết quả</button>' : '<button class="btn" data-a="sum">🏅 Kết quả</button>';
  } else if (scored) {
    const r = v.res;
    msg = `🏆 <b>${nmOf(v, r.win)}</b> trụ lại cuối cùng – luật <b>${E.COLOR_NAME[r.rule]}</b> (${E.RULE_TXT[r.rule].toLowerCase()}): +${r.pts} điểm<div class="rw">${r.cards.map(c => card(c, 'sm')).join('')}</div><small>Những lá này được cất khỏi ván.</small>`;
    const rdy = v.ready.includes(ui.myId);
    acts = me && !rdy ? '<button class="btn pri" data-a="next">▶ Vòng tiếp <small id="cd"></small></button>' : '<small>Chờ mọi người… <span id="cd"></span></small>';
  } else if (!me) msg = '<small>👀 Bạn đang xem – ván sau sẽ được chơi.</small>';
  else if (me.out) msg = `<small>💀 Bạn đã bị loại khỏi vòng này – chờ vòng sau. ${ruleLine}</small>`;
  else if (myTurn) {
    if (picking === 'ownPal') msg = '🎓 Chọn 1 lá trên <b>bảng màu của bạn</b> để chuyển đi.';
    else if (picking === 'hand2') msg = '🎓 Chọn 1 lá nữa trên <b>tay bài</b> để đặt thêm vào bảng màu.';
    else if (picking === 'oppPal') msg = '🎓 Chọn 1 lá trên <b>bảng màu của đối thủ</b> để lấy.';
    else if (pv) msg = pv.ok ? `✅ Lượt này bạn <b>đang dẫn đầu</b> theo luật ${E.COLOR_NAME[pv.rule]} – bấm <b>Kết thúc lượt</b> để đi.` : `❌ ${pv.reason} Thử đặt lá khác hoặc đổi luật.`;
    else msg = `Tới lượt bạn: bấm 1 lá để <b>đặt vào bảng màu</b>, bấm lá thứ hai để <b>đổi luật</b>. Cuối lượt phải đang dẫn đầu, không thì bị loại! ${ruleLine}`;
    const noWin = !E.winningMoves(v, me.id).length;
    acts = `${noWin ? '<span class="nowin">Không còn lượt nào thắng được – chỉ còn cách bỏ vòng.</span>' : ''}<button class="btn pri" data-a="commit" ${pv && pv.ok ? '' : 'disabled'}>✅ Kết thúc lượt</button><button class="btn" data-a="clear">↩ Xóa chọn</button><button class="btn" data-a="fold">🏳️ Bỏ vòng</button>`;
    if (sel.play != null && v.opts.exp && E.num(sel.play) % 2 === 1 && !sel.act) {
      const k = E.num(sel.play);
      const expBtns = k === 7 ? '<button class="btn exp" data-a="exp7c">7 → đổi luật</button><button class="btn exp" data-a="exp7d">7 → lên chồng bài</button>'
        : k === 5 ? '<button class="btn exp" data-a="exp5">5 → đặt thêm 1 lá</button>'
        : k === 3 ? '<button class="btn exp" data-a="exp3">3 → rút 1 lá</button>'
        : '<button class="btn exp" data-a="exp1">1 → lấy lá đối thủ</button>';
      acts += `<div class="exp-row"><span>🎓 Lá ${k} lẻ – hành động chuyên gia:</span>${expBtns}</div>`;
    }
    if (sel.act) acts += `<div class="exp-row"><span>🎓 Đang dùng: ${actTxt(sel.act)}</span><button class="btn" data-a="exp-clear">✕ Bỏ hành động</button></div>`;
  } else msg = `<small>Chờ ${nmOf(v, v.cur)}… ${ruleLine}</small>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  clearInterval(tmo); tmo = null;
  if (scored && !ended) {
    const end = Date.now() + v.left;
    const tick = () => { const l = Math.max(0, end - Date.now()), el = $('#cd'); if (el) el.textContent = Math.ceil(l / 1000) + 's'; if (l <= 0) { clearInterval(tmo); tmo = null; ui.act({ type: 'timeout' }); } };
    tick(); tmo = setInterval(tick, 500);
  }
  if (prev && prev.gid === v.gid) {
    if (v.seq !== prev.seq && v.last) beep(v.last.t === 'fold' ? 'fold' : 'play');
    for (const f of v.fx) if (f.id > seenFx && f.t === 'out') beep('out');
    if (myTurn && prev.cur !== me.id) beep('turn');
  }
  seenFx = Math.max(seenFx, ...v.fx.map(f => f.id), 0);
  if (ended) { if (endShown !== v.gid) { endShown = v.gid; beep(v.winner.includes(ui.myId) ? 'win' : 'lose'); setTimeout(() => ui.view === v && showSummary(v), 800); } } else endShown = null;
}
function actTxt(a) {
  if (!a) return '';
  if (a.k === 7) return `7: chuyển lá ${a.pc != null ? E.num(a.pc) + ' ' + E.COLOR_NAME[E.col(a.pc)] : '…'} ${a.to === 'canvas' ? 'ra giữa đổi luật' : 'lên đầu chồng bài'}`;
  if (a.k === 5) return `5: đặt thêm lá ${a.c2 != null ? E.num(a.c2) + ' ' + E.COLOR_NAME[E.col(a.c2)] : '…'}`;
  if (a.k === 3) return '3: rút 1 lá';
  if (a.k === 1) return `1: lấy lá ${a.pc != null ? E.num(a.pc) + ' ' + E.COLOR_NAME[E.col(a.pc)] : '…'} của đối thủ`;
  return '';
}
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return; const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'sum') return showSummary(v);
  if (a === 'next') return ui.act({ type: 'next' });
  if (v.phase !== 'play' || v.cur !== ui.myId) return;
  if (a === 'commit') { const mv = { ...sel }; resetSel(); return ui.act({ type: 'move', play: mv.play, act: mv.act, canvas: mv.canvas }); }
  if (a === 'clear') { resetSel(); return render(v, null); }
  if (a === 'fold') {
    ui.openModal(`<h2>🏳️ Bỏ vòng này?</h2><p style="text-align:center">Bạn sẽ bị loại tới vòng sau.</p><div class="btns"><button class="btn pri" id="m-fold">Bỏ vòng</button><button class="btn" id="m-close">Ở lại</button></div>`);
    $('#m-close').onclick = ui.closeModal;
    $('#m-fold').onclick = () => { ui.closeModal(); resetSel(); ui.act({ type: 'fold' }); };
    return;
  }
  if (a === 'exp7c') { sel.act = { k: 7, to: 'canvas' }; picking = 'ownPal'; return render(v, null); }
  if (a === 'exp7d') { sel.act = { k: 7, to: 'deck' }; picking = 'ownPal'; return render(v, null); }
  if (a === 'exp5') { sel.act = { k: 5 }; picking = 'hand2'; return render(v, null); }
  if (a === 'exp3') { sel.act = { k: 3 }; picking = null; return render(v, null); }
  if (a === 'exp1') { sel.act = { k: 1 }; picking = 'oppPal'; return render(v, null); }
  if (a === 'exp-clear') { sel.act = null; picking = null; return render(v, null); }
  if (b.dataset.hc != null) {
    const c = +b.dataset.hc, me = v.players.find(p => p.id === ui.myId);
    if (!me || me.out) return;
    if (picking === 'hand2') { sel.act.c2 = c; picking = null; return render(v, null); }
    if (sel.play == null) { sel.play = c; }
    else if (c === sel.play) { sel.play = null; sel.act = null; picking = null; }
    else if (sel.canvas == null && c !== sel.play) { sel.canvas = c; }
    else if (c === sel.canvas) { sel.canvas = null; }
    else { sel.canvas = c; } /* đã chọn đủ 2 lá – bấm lá khác thì đổi lá đổi luật */
    return render(v, null);
  }
  if (b.dataset.pal != null) {
    const c = +b.dataset.pal, owner = b.dataset.own;
    if (picking === 'ownPal' && owner === ui.myId) { sel.act.pc = c; picking = null; return render(v, null); }
    if (picking === 'oppPal' && owner !== ui.myId) { sel.act.pc = c; sel.act.from = owner; picking = null; return render(v, null); }
  }
});
function showSummary(v) {
  const me = ui.myId, won = v.winner.includes(me);
  const order = [...v.players].sort((a, b) => b.score - a.score);
  ui.openModal(`<h2>${won ? '🎉 Bạn thắng cả ván!' : `🏆 ${nmOf(v, v.winner[0])} thắng`}</h2>
    <p style="text-align:center;color:var(--muted);margin:4px 0 0">Đích ${v.goal} điểm · ${v.round} vòng đã chơi</p>
    <ul class="sum">${order.map(p => `<li class="${v.winner.includes(p.id) ? 'win' : ''}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.id === me ? ' (bạn)' : ''}<small>${p.won.length} lá đã thắng · ${p.score} điểm</small></span><span class="chip-d">⭐ ${p.score}</span></li>`).join('')}</ul>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin:8px 0 0">Điểm chỉ để tính vui trong ván, không phải tiền thật.</p>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Bảy Sắc</h2>
    <p><b>Mục tiêu:</b> trụ lại cuối cùng trong vòng để ăn điểm, ai chạm đích điểm trước thì thắng cả ván. Bộ bài 49 lá: số 1–7, mỗi số đủ 7 màu cầu vồng. Màu mạnh dần: <b>Đỏ &gt; Cam &gt; Vàng &gt; Lục &gt; Lam &gt; Chàm &gt; Tím</b>.</p>
    <h3>7 luật màu</h3><ul>${E.COLORS.map((c, i) => `<li>${card(i, 'xs')} <b>${E.COLOR_NAME[i]}</b>: ${E.RULE_TXT[i].toLowerCase()}</li>`).join('')}</ul>
    <p>So dẫn đầu: <b>nhiều lá hợp luật hơn thì thắng</b>; hòa số lá thì so lá mạnh nhất trong nhóm hợp luật. Lúc đầu chưa ai đổi luật thì dùng luật <b>Đỏ</b> (lá cao nhất).</p>
    <h3>Lượt của bạn</h3><ul><li>Đầu vòng mỗi người có <b>7 lá trên tay</b> và <b>1 lá ngửa</b> trên bảng màu của mình.</li><li>Mỗi lượt, bạn được <b>đặt 1 lá vào bảng màu</b> và/hoặc <b>bỏ 1 lá ra giữa để đổi luật</b> (màu của lá đó thành luật mới). Có thể chỉ làm một trong hai.</li><li><b>Cuối lượt bạn PHẢI đang dẫn đầu</b> theo luật hiện tại – không thì <b>bị loại khỏi vòng</b> ngay.</li><li>Không còn lượt nào thắng được thì bấm <b>Bỏ vòng</b>.</li></ul>
    <h3>Tính điểm</h3><ul><li>Người trụ cuối thắng vòng, ăn điểm bằng <b>tổng số trên các lá hợp luật</b> của mình; các lá đó được cất khỏi ván (ván sau không còn chúng nữa).</li><li>Đích điểm: 2 người 40 · 3 người 35 · 4 người 30. Hết bài để chia thì ván cũng kết thúc, ai nhiều điểm nhất thắng.</li></ul>
    <h3>Luật nâng cao &amp; chuyên gia</h3><ul><li><b>Nâng cao:</b> đổi luật bằng lá có số lớn hơn số lá trên bảng màu mình → rút thêm 1 lá.</li><li><b>Chuyên gia:</b> đặt lá số lẻ vào bảng màu thì được dùng hành động của số đó – <b>7</b> chuyển 1 lá trên bảng màu mình ra giữa đổi luật hoặc lên đầu chồng bài · <b>5</b> đặt thêm 1 lá · <b>3</b> rút 1 lá · <b>1</b> lấy 1 lá trên bảng màu của người có bảng màu nhiều lá bằng hoặc hơn mình.</li></ul>
    <p><small>Dựa trên luật Red7 (Asmadi Games). Tên và hình lá do GumballZ tự làm.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('baysac-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'baysac', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { resetSel(); endShown = null; clearInterval(tmo); } },
  offline: h => { h.addBot(); h.addBot(); },
});
