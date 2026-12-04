// 💰 Bài Tỷ Phú (Monopoly Deal) – giao diện. Luật ở engine.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
const C = E.C;
const HEX = { br: '#8a5a34', lb: '#7cc8ef', pk: '#e85aa8', or: '#f08a2a', rd: '#e0363c', ye: '#f2c400', gr: '#2fa95a', db: '#2a4ab8', rr: '#2a2a2a', ut: '#9ab0a0' };
const EMO = { go: '🏁', sly: '🫳', force: '🔁', brk: '💥', debt: '📜', bday: '🎂', no: '🛑', dbl: '✖️2', house: '🏠', hotel: '🏨' };
let sound = ls.get('baityphu-sound') !== '0';
let ac = null;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { turn: [[660, 0, .09], [880, .09, .13]], play: [[420, 0, .05], [300, .04, .07]], no: [[520, 0, .08], [760, .08, .1]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]], lose: [[330, 0, .2], [262, .2, .2], [196, .4, .5]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.12, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}

/* ---- vẽ 1 lá bài ---- */
function card(id, cls = '') {
  const d = C(id); if (!d) return '';
  if (d.t === 'm') return `<div class="mc money ${cls}"><b>${d.v}M</b><i>💵</i><small>Tiền</small></div>`;
  if (d.t === 'p') return `<div class="mc prop ${cls}" style="--c:${HEX[d.cols[0]]}"><s></s><b>${esc(d.nm)}</b><small>${E.COL_NAME[d.cols[0]]}</small><em>${d.v}M</em></div>`;
  if (d.t === 'w') return d.all
    ? `<div class="mc wild all ${cls}"><s></s><b>Đất đa sắc</b><small>mọi màu</small><em>0M</em></div>`
    : `<div class="mc wild ${cls}" style="--c:${HEX[d.cols[0]]};--c2:${HEX[d.cols[1]]}"><s></s><b>Đất đổi màu</b><small>${E.COL_NAME[d.cols[0]]} / ${E.COL_NAME[d.cols[1]]}</small><em>${d.v}M</em></div>`;
  if (d.t === 'r') return d.all
    ? `<div class="mc rent all ${cls}"><i>🌈</i><b>Thu thuê đa sắc</b><small>1 người · mọi màu</small><em>${d.v}M</em></div>`
    : `<div class="mc rent ${cls}" style="--c:${HEX[d.cols[0]]};--c2:${HEX[d.cols[1]]}"><i>💰</i><b>Thu tiền thuê</b><small>${E.COL_NAME[d.cols[0]]} / ${E.COL_NAME[d.cols[1]]}</small><em>${d.v}M</em></div>`;
  return `<div class="mc act ${cls}"><i>${EMO[d.k] || '🃏'}</i><b>${E.ACT_NAME[d.k]}</b><small>${E.ACT_TXT[d.k]}</small><em>${d.v}M</em></div>`;
}
const bankVal = p => p.bank.reduce((a, c) => a + C(c).v, 0);
const setsOf = p => E.sets({ props: p.props, bld: p.bld });
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
$('#hero').innerHTML = [0, 28, 60].map((c, i) => card(c, 'h' + i)).join('');

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${info.max} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < info.max ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🤖 Độ khó bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Chỉ áp dụng cho bot trong phòng.</small></div>
    <div class="opt"><b>🏆 Cách thắng</b><small>Ai đủ <b>3 bộ đất khác màu</b> trước thì thắng ngay. Mỗi lượt rút 2 lá, đánh tối đa 3 lá.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
let flow = null;      // { c, stage, col, tgt, pc, mine, dbl[] } – bước con khi dùng 1 lá
let paySel = [], discSel = [], endShown = null, seenFx = 0;
const resetFlow = () => { flow = null; paySel = []; discSel = []; };
const isMyTurn = v => v.phase === 'play' && !v.pend && v.cur === ui.myId;

function logTxt(e, v) {
  const who = nmOf(v, e.by), to = e.to ? nmOf(v, e.to) : '';
  switch (e.t) {
    case 'bank': return `${who} nạp ${C(e.c).v}M vào ngân hàng.`;
    case 'prop': return `${who} hạ đất ${esc(C(e.c).nm || 'đổi màu')} (${E.COL_NAME[e.col]}).`;
    case 'go': return `${who} dùng Qua Ô Xuất Phát, rút thêm 2 lá.`;
    case 'rent': return `${who} thu tiền thuê ${E.COL_NAME[e.col]}: ${e.amt}M${e.n ? ` (gấp ${2 ** e.n} lần)` : ''}.`;
    case 'debt': return `${who} đòi nợ ${to} 5M.`;
    case 'bday': return `${who} mừng sinh nhật – mọi người trả 2M.`;
    case 'sly': return `${who} mượn đất của ${to}.`;
    case 'force': return `${who} đổi đất với ${to}.`;
    case 'brk': return `${who} phá kèo, cướp trọn bộ ${E.COL_NAME[e.col]} của ${to}!`;
    case 'house': return `${who} xây Nhà vào bộ ${E.COL_NAME[e.col]}.`;
    case 'hotel': return `${who} xây Khách Sạn vào bộ ${E.COL_NAME[e.col]}.`;
    case 'no': return `${who} hô “Không Đời Nào!” 🛑`;
    case 'blocked': return `Hành động nhắm vào ${who} bị chặn!`;
    case 'pay': return `${who} trả ${e.amt}M cho ${to}.`;
    case 'broke': return `${who} trắng tay, khỏi trả.`;
    case 'win': return `🏆 ${who} đủ 3 bộ đất – thắng!`;
    default: return '';
  }
}
function propsHTML(v, p, pick) {
  // nhóm đất theo màu, mỗi nhóm hiện tiền thuê hiện tại + nhà/khách sạn
  const byCol = {};
  for (const x of p.props) (byCol[x.col] = byCol[x.col] || []).push(x);
  const fake = { props: p.props, bld: p.bld };
  return Object.keys(byCol).map(col => {
    const g = byCol[col], isFull = E.full(fake, col), b = p.bld[col] || {};
    const rent = E.rentOf(fake, col);
    return `<div class="set${isFull ? ' full' : ''}" data-col="${col}" data-own="${p.id}" style="--c:${HEX[col]}">
      <div class="set-h"><span class="dot"></span><b>${E.COL_NAME[col]}</b><span class="rn">${g.length}/${E.NEED[col]} · thuê ${rent}M</span>${b.house != null ? '<span class="bd">🏠</span>' : ''}${b.hotel != null ? '<span class="bd">🏨</span>' : ''}${isFull ? '<span class="tag">ĐỦ BỘ</span>' : ''}</div>
      <div class="set-c">${g.map(x => `<button type="button" class="pc${pick ? ' pick' : ''}" data-pc="${x.c}" data-own="${p.id}" data-col="${col}" ${pick ? '' : 'tabindex="-1"'}>${card(x.c, 'sm')}</button>`).join('')}</div>
    </div>`;
  }).join('') || '<div class="empty">Chưa có đất</div>';
}
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended';
  const myTurn = !!me && isMyTurn(v);
  const pend = v.pend, iRespond = pend && pend.who === ui.myId;
  if (!myTurn && !iRespond) resetFlow();
  $('#round').textContent = ended ? '🏁 Hết ván' : `💰 Lượt ${v.cur === ui.myId ? 'của bạn' : nmOf(v, v.cur)} · đã đánh ${v.plays}/3 lá · 🂠 ${v.deck} lá`;
  /* đối thủ */
  $('#opps').innerHTML = v.players.filter(p => p.id !== ui.myId).map(p => {
    const picking = flow && (flow.stage === 'tgt' || flow.stage === 'pc') && flow.c != null;
    const isTgt = flow && flow.tgt === p.id;
    return `<div class="pp${v.cur === p.id ? ' on' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}${isTgt ? ' tgt' : ''}" data-pid="${p.id}">
      <div class="ph">${avatar(p.name, 22)}<b class="nm">${esc(cleanName(p.name))}</b><span class="sc">🏆 ${setsOf(p).length}/3 bộ</span><span class="hc-n">💰 ${bankVal(p)}M</span><span class="hc-n">🂠 ${p.n}</span>${v.cur === p.id && !ended ? '<span class="tag">đang đi…</span>' : ''}${flow && flow.stage === 'tgt' ? `<button class="btn mini" data-pick-tgt="${p.id}">Chọn người này</button>` : ''}</div>
      <div class="sets">${propsHTML(v, p, picking && flow.stage === 'pc' && flow.tgt === p.id)}</div></div>`;
  }).join('');
  /* bàn của mình */
  if (me) {
    const paying = pend && pend.step === 'pay' && iRespond;
    const payTotal = paySel.reduce((a, c) => a + C(c).v, 0);
    $('#my-bank').innerHTML = `<div class="ph"><b>💰 Ngân hàng của bạn: ${bankVal(me)}M</b><span class="sc">🏆 ${setsOf(me).length}/3 bộ</span>${paying ? `<span class="tag">đang trả ${payTotal}M / cần ${pend.act.amt}M</span>` : ''}</div>
      <div class="bank-c">${me.bank.map(c => `<button type="button" class="pc${paying ? ' pick' : ''}${paySel.includes(c) ? ' sel' : ''}" data-bank="${c}" ${paying ? '' : 'tabindex="-1"'}>${card(c, 'sm')}</button>`).join('') || '<div class="empty">Chưa có tiền – nạp lá tiền/hành động vào đây</div>'}</div>`;
    const pickingMine = flow && flow.stage === 'mine';
    const recolor = myTurn && !flow;
    $('#my-props').innerHTML = `<div class="ph"><b>🏘️ Đất của bạn</b>${recolor ? '<small>· bấm 1 lá đất đổi màu để đổi màu (miễn phí)</small>' : ''}</div>
      <div class="sets">${propsHTML(v, me, paying || pickingMine || recolor)}</div>`;
    const used = flow ? [flow.c] : [];
    $('#hand').innerHTML = me.hand.filter(c => !used.includes(c)).map(c => `<button type="button" class="hc${flow && flow.c === c ? ' sel' : ''}${v.phase === 'discard' && discSel.includes(c) ? ' sel-disc' : ''}" data-hc="${c}">${card(c)}</button>`).join('') || '<div class="empty">Hết bài trên tay</div>';
  } else { $('#my-bank').innerHTML = ''; $('#my-props').innerHTML = ''; $('#hand').innerHTML = ''; }
  $('#hand').hidden = ended || !me;
  /* nhật ký */
  $('#log').innerHTML = v.log.slice(-4).map(e => `<div>${logTxt(e, v)}</div>`).join('');
  /* thông báo + nút */
  let msg = '', acts = '';
  if (ended) {
    const won = v.winner.includes(ui.myId);
    msg = `${!me ? '🏆' : won ? '🎉 Bạn thắng!' : '😵 Thua rồi!'} <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> đủ 3 bộ đất khác màu.`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button><button class="btn" data-a="sum">🏅 Kết quả</button>' : '<button class="btn" data-a="sum">🏅 Kết quả</button>';
  } else if (pend && iRespond && pend.step === 'pay') {
    const err = E.payOk({ bank: me.bank, props: me.props }, paySel, pend.act.amt);
    msg = `💸 <b>${nmOf(v, pend.by)}</b> thu bạn <b>${pend.act.amt}M</b> – bấm lá tiền/đất trên bàn để trả (không thối tiền). Đã chọn ${paySel.reduce((a, c) => a + C(c).v, 0)}M.${err && paySel.length ? ` <span class="err">${err}</span>` : ''}`;
    acts = `<button class="btn pri" data-a="pay" ${!err && paySel.length ? '' : 'disabled'}>✅ Trả ${paySel.reduce((a, c) => a + C(c).v, 0)}M</button>`;
  } else if (pend && iRespond) {
    const a = pend.act, who = pend.chain % 2 ? 'bạn' : nmOf(v, pend.tgt);
    const noCard = me.hand.find(c => C(c).k === 'no');
    const desc = a.amt ? `${nmOf(v, pend.by)} thu bạn ${a.amt}M (${a.kind === 'rent' ? 'tiền thuê ' + E.COL_NAME[a.col] : a.kind === 'debt' ? 'đòi nợ' : 'sinh nhật'})`
      : a.kind === 'sly' ? `${nmOf(v, pend.by)} muốn mượn 1 lô đất của bạn`
      : a.kind === 'force' ? `${nmOf(v, pend.by)} muốn đổi đất với bạn`
      : `${nmOf(v, pend.by)} muốn phá kèo, cướp bộ ${E.COL_NAME[a.col]} của bạn`;
    msg = pend.chain % 2
      ? `🛑 ${who} vừa hô “Không Đời Nào!” – bạn có chặn lại không?`
      : `⚠️ ${desc}. ${noCard != null ? 'Bạn có lá Không Đời Nào!.' : 'Bạn không có lá chặn.'}`;
    acts = `${noCard != null ? `<button class="btn pri" data-a="no" data-c="${noCard}">🛑 Không Đời Nào!</button>` : ''}<button class="btn" data-a="ok">Chấp nhận</button>`;
  } else if (pend) {
    msg = `<small>Chờ ${nmOf(v, pend.who)} trả lời hành động của ${nmOf(v, pend.by)}…</small>`;
  } else if (!me) msg = '<small>👀 Bạn đang xem – ván sau sẽ được chơi.</small>';
  else if (v.phase === 'discard') {
    const need = me.hand.length - 7;
    msg = `🗑️ Tay bạn còn ${me.hand.length} lá – bấm chọn ${need} lá để bỏ (còn 7 lá).`;
    acts = `<button class="btn pri" data-a="disc" ${discSel.length === need ? '' : 'disabled'}>✅ Bỏ ${discSel.length}/${need} lá</button>`;
  } else if (myTurn) {
    if (flow) acts = flowButtons(v, me);
    if (flow && flow.stage === 'col') msg = '🎨 Chọn màu cho lá đất này.';
    else if (flow && flow.stage === 'tgt') msg = '🎯 Chọn 1 người để nhắm tới.';
    else if (flow && flow.stage === 'pc') msg = '🏘️ Bấm 1 lô đất của người đó (không thuộc bộ đã đủ).';
    else if (flow && flow.stage === 'mine') msg = '🏘️ Bấm 1 lô đất của bạn để đổi (không thuộc bộ đã đủ).';
    else if (flow && flow.stage === 'set') msg = '💥 Bấm 1 bộ đất đã đủ của người đó để cướp.';
    else if (flow && flow.stage === 'rentcol') msg = '💰 Chọn màu muốn thu tiền thuê.';
    else if (flow && flow.stage === 'dbl') msg = '✖️2 Có dùng lá Gấp Đôi Tiền Thuê không? (cũng tốn 1 lượt đánh)';
    else if (!flow) msg = `Tới lượt bạn: bấm 1 lá trên tay để đánh (còn ${3 - v.plays} lượt). Bấm lá đất đổi màu trên bàn để đổi màu miễn phí.`;
    if (!flow) acts = `<button class="btn pri" data-a="end">✅ Hết lượt</button><span class="hint">Đã đánh ${v.plays}/3 lá · tay ${me.hand.length} lá</span>`;
  } else msg = `<small>Chờ ${nmOf(v, v.cur)}…</small>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  if (prev && prev.gid === v.gid) {
    if (v.seq !== prev.seq && v.last) beep('play');
    for (const f of v.fx) if (f.id > seenFx && f.t === 'no') beep('no');
    if (myTurn && prev.cur !== me.id) beep('turn');
  }
  seenFx = Math.max(seenFx, ...v.fx.map(f => f.id), 0);
  if (ended) { if (endShown !== v.gid) { endShown = v.gid; beep(v.winner.includes(ui.myId) ? 'win' : 'lose'); setTimeout(() => ui.view === v && showSummary(v), 800); } } else endShown = null;
}
function flowButtons(v, me) {
  const d = C(flow.c), k = d.k;
  if (flow.stage === 'start') {
    if (d.t === 'p' || d.t === 'w') return `<button class="btn pri" data-a="f-prop">🏘️ Hạ đất</button><button class="btn" data-a="f-bank" disabled>Đất không nạp được</button><button class="btn" data-a="f-cancel">✕ Hủy</button>`;
    if (d.t === 'm') return `<button class="btn pri" data-a="f-bank">💰 Nạp ${d.v}M vào ngân hàng</button><button class="btn" data-a="f-cancel">✕ Hủy</button>`;
    if (d.t === 'r') return `<button class="btn pri" data-a="f-rent">💰 Thu tiền thuê</button><button class="btn" data-a="f-bank">💰 Nạp ${d.v}M</button><button class="btn" data-a="f-cancel">✕ Hủy</button>`;
    if (k === 'no') return `<button class="btn pri" data-a="f-bank">💰 Nạp ${d.v}M vào ngân hàng</button><span class="hint">Không Đời Nào! chỉ dùng để chặn, hoặc nạp ngân hàng.</span><button class="btn" data-a="f-cancel">✕ Hủy</button>`;
    if (k === 'dbl') return `<button class="btn pri" data-a="f-bank">💰 Nạp ${d.v}M vào ngân hàng</button><span class="hint">Gấp Đôi chỉ đánh cùng lá thu tiền thuê.</span><button class="btn" data-a="f-cancel">✕ Hủy</button>`;
    return `<button class="btn pri" data-a="f-act">${EMO[k] || '🃏'} Dùng: ${E.ACT_NAME[k]}</button><button class="btn" data-a="f-bank">💰 Nạp ${d.v}M</button><button class="btn" data-a="f-cancel">✕ Hủy</button>`;
  }
  if (flow.stage === 'col') {
    const cols = d.all ? E.COL_IDS : d.cols;
    return cols.map(col => `<button class="btn" data-a="f-col" data-col="${col}" style="--c:${HEX[col]}">${E.COL_NAME[col]}</button>`).join('') + '<button class="btn" data-a="f-cancel">✕ Hủy</button>';
  }
  if (flow.stage === 'rentcol') {
    return E.COL_IDS.filter(col => d.cols.includes(col) && E.rentOf({ props: me.props, bld: me.bld }, col) > 0)
      .map(col => `<button class="btn" data-a="f-rentcol" data-col="${col}">${E.COL_NAME[col]} · thuê ${E.rentOf({ props: me.props, bld: me.bld }, col)}M</button>`).join('') + '<button class="btn" data-a="f-cancel">✕ Hủy</button>';
  }
  if (flow.stage === 'dbl') {
    const dbls = me.hand.filter(x => C(x).k === 'dbl');
    const canDbl = dbls.length && v.plays + 2 <= 3;
    return `${canDbl ? dbls.map(x => `<button class="btn pri" data-a="f-dbl" data-c="${x}">✖️2 Dùng 1 lá Gấp Đôi</button>`).join('') : '<span class="hint">Không có lá Gấp Đôi / không đủ lượt.</span>'}<button class="btn" data-a="f-dbl0">Thu bình thường</button><button class="btn" data-a="f-cancel">✕ Hủy</button>`;
  }
  if (flow.stage === 'housecol') {
    return setsOf(me).filter(col => col !== 'rr' && col !== 'ut').map(col => {
      const b = me.bld[col] || {};
      const okHouse = k === 'house' && b.house == null, okHotel = k === 'hotel' && b.house != null && b.hotel == null;
      return `<button class="btn" data-a="f-housecol" data-col="${col}" ${(okHouse || okHotel) ? '' : 'disabled'}>${E.COL_NAME[col]}${b.house != null ? ' 🏠' : ''}${b.hotel != null ? ' 🏨' : ''}</button>`;
    }).join('') + '<button class="btn" data-a="f-cancel">✕ Hủy</button>';
  }
  return `<button class="btn" data-a="f-cancel">✕ Hủy</button>`;
}
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return; const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'sum') return showSummary(v);
  const me = v.players.find(p => p.id === ui.myId);
  /* trả lời hành động */
  if (v.pend && v.pend.who === ui.myId) {
    if (a === 'ok') { resetFlow(); return ui.act({ type: 'ok' }); }
    if (a === 'no') { resetFlow(); beep('no'); return ui.act({ type: 'no', c: +b.dataset.c }); }
    if (a === 'pay') { const cards = paySel.slice(); resetFlow(); return ui.act({ type: 'pay', cards }); }
    if (b.dataset.bank != null) {
      const c = +b.dataset.bank;
      paySel = paySel.includes(c) ? paySel.filter(x => x !== c) : [...paySel, c];
      return render(v, null);
    }
    if (b.dataset.pc != null && b.dataset.own === ui.myId) {
      const c = +b.dataset.pc;
      paySel = paySel.includes(c) ? paySel.filter(x => x !== c) : [...paySel, c];
      return render(v, null);
    }
    return;
  }
  if (v.phase === 'discard' && v.cur === ui.myId) {
    if (a === 'disc') { const cards = discSel.slice(); resetFlow(); return ui.act({ type: 'disc', cards }); }
    if (b.dataset.hc != null) {
      const c = +b.dataset.hc;
      discSel = discSel.includes(c) ? discSel.filter(x => x !== c) : [...discSel, c];
      return render(v, null);
    }
    return;
  }
  if (!isMyTurn(v) || !me) return;
  /* đổi màu lá đất đổi màu trên bàn (miễn phí) */
  if (b.dataset.pc != null && b.dataset.own === ui.myId && !flow) {
    const c = +b.dataset.pc, d = C(c);
    if (d.t === 'w' && !d.all && d.cols.length === 2) {
      const cur = me.props.find(x => x.c === c);
      if (cur) return ui.act({ type: 'move', c, col: d.cols.find(x => x !== cur.col) });
    }
    if (d.t === 'w' && d.all) { flow = { c, stage: 'col' }; return render(v, null); }
    return;
  }
  /* chọn mục tiêu */
  if (b.dataset.pickTgt) {
    flow.tgt = b.dataset.pickTgt;
    const k = C(flow.c).k;
    flow.stage = k === 'brk' ? 'set' : (k === 'sly' || k === 'force') ? 'pc' : 'done';
    if (flow.stage === 'done') { const f = flow; resetFlow(); return ui.act({ type: 'act', c: f.c, tgt: f.tgt, col: f.col, dbl: f.dbl || [] }); }
    return render(v, null);
  }
  /* bấm lô đất của đối thủ (sly/force/brk) */
  if (b.dataset.pc != null && b.dataset.own !== ui.myId && flow) {
    const c = +b.dataset.pc;
    if (flow.stage === 'pc') { flow.pc = c; flow.stage = C(flow.c).k === 'force' ? 'mine' : 'done'; }
    else if (flow.stage === 'set') { flow.col = b.dataset.col; flow.stage = 'done'; }
    if (flow.stage === 'done') { const f = flow; resetFlow(); return ui.act({ type: 'act', c: f.c, tgt: f.tgt, pc: f.pc, mine: f.mine, col: f.col }); }
    return render(v, null);
  }
  /* bấm lô đất của mình để đổi (force) */
  if (b.dataset.pc != null && b.dataset.own === ui.myId && flow && flow.stage === 'mine') {
    flow.mine = +b.dataset.pc;
    const f = flow; resetFlow();
    return ui.act({ type: 'act', c: f.c, tgt: f.tgt, pc: f.pc, mine: f.mine, col: f.col });
  }
  /* bấm lá trên tay */
  if (b.dataset.hc != null) {
    const c = +b.dataset.hc;
    if (flow && flow.c === c) { resetFlow(); return render(v, null); }
    flow = { c, stage: 'start', dbl: [] };
    return render(v, null);
  }
  /* các nút của flow */
  if (!flow) {
    if (a === 'end') { resetFlow(); return ui.act({ type: 'end' }); }
    return;
  }
  const d = C(flow.c), k = d.k;
  if (a === 'f-cancel') { resetFlow(); return render(v, null); }
  if (a === 'f-bank') { const c = flow.c; resetFlow(); return ui.act({ type: 'bank', c }); }
  if (a === 'f-prop') {
    if (d.cols.length === 1) { const c = flow.c; flow.col = d.cols[0]; const f = flow; resetFlow(); return ui.act({ type: 'prop', c: f.c, col: f.col }); }
    flow.stage = 'col'; return render(v, null);
  }
  if (a === 'f-col') { flow.col = b.dataset.col; const f = flow; resetFlow(); return ui.act({ type: 'prop', c: f.c, col: f.col }); }
  if (a === 'f-rent') { flow.stage = 'rentcol'; return render(v, null); }
  if (a === 'f-rentcol') { flow.col = b.dataset.col; flow.stage = 'dbl'; return render(v, null); }
  if (a === 'f-dbl') {
    flow.dbl = [+b.dataset.c];
    if (d.all) { flow.stage = 'tgt'; return render(v, null); } // thuê đa sắc: chọn 1 người
    const f = flow; resetFlow();
    return ui.act({ type: 'act', c: f.c, col: f.col, tgt: f.tgt, dbl: f.dbl });
  }
  if (a === 'f-dbl0') {
    if (d.all) { flow.stage = 'tgt'; return render(v, null); } // thuê đa sắc: chọn 1 người
    const f = flow; resetFlow();
    return ui.act({ type: 'act', c: f.c, col: f.col, dbl: [] });
  }
  if (a === 'f-act') {
    if (k === 'go') { const c = flow.c; resetFlow(); return ui.act({ type: 'act', c }); }
    if (k === 'bday') { const c = flow.c; resetFlow(); return ui.act({ type: 'act', c }); }
    if (k === 'house' || k === 'hotel') { flow.stage = 'housecol'; return render(v, null); }
    flow.stage = 'tgt'; return render(v, null); // sly / force / brk / debt: chọn người
  }
  if (a === 'f-housecol') { const f = flow; f.col = b.dataset.col; resetFlow(); return ui.act({ type: 'act', c: f.c, col: f.col }); }
});
function showSummary(v) {
  const me = ui.myId, won = v.winner.includes(me);
  const order = [...v.players].sort((a, b) => setsOf(b).length - setsOf(a).length || bankVal(b) - bankVal(a));
  ui.openModal(`<h2>${won ? '🎉 Bạn thắng!' : `🏆 ${nmOf(v, v.winner[0])} thắng`}</h2>
    <p style="text-align:center;color:var(--muted);margin:4px 0 0">Ai đủ 3 bộ đất khác màu trước thì thắng</p>
    <ul class="sum">${order.map(p => `<li class="${v.winner.includes(p.id) ? 'win' : ''}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.id === me ? ' (bạn)' : ''}<small>${setsOf(p).length}/3 bộ · ngân hàng ${bankVal(p)}M · ${p.props.length} lô đất</small></span><span class="chip-d">🏆 ${setsOf(p).length}/3</span></li>`).join('')}</ul>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin:8px 0 0">Tiền trong game chỉ là xu ảo, không phải tiền thật.</p>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Bài Tỷ Phú</h2>
    <p><b>Mục tiêu:</b> ai đủ <b>3 bộ đất khác màu</b> trước thì thắng ngay. Bộ bài 106 lá: đất, tiền, lá hành động và lá thu tiền thuê.</p>
    <h3>Lượt của bạn</h3><ul><li>Đầu lượt rút <b>2 lá</b> (tay trống thì rút 5).</li><li>Đánh tối đa <b>3 lá</b>: <b>nạp tiền</b> vào ngân hàng, <b>hạ đất</b> trước mặt, hoặc <b>dùng lá hành động</b>.</li><li>Hết lượt mà tay còn hơn 7 lá thì <b>bỏ bớt còn 7 lá</b>.</li><li>Bấm 1 lá <b>đất đổi màu</b> trên bàn để đổi màu – miễn phí, không tốn lượt.</li></ul>
    <h3>Các bộ đất &amp; tiền thuê</h3><ul>${E.COLS.map(c => `<li><span class="cdot" style="background:${HEX[c.id]}"></span><b>${c.name}</b> (${c.need} lô): thuê ${c.rent.join('M · ')}M</li>`).join('')}</ul>
    <p>Lá <b>Thu tiền thuê</b> bắt mọi người (hoặc 1 người với lá đa sắc) trả theo số lô bạn có. <b>Nhà</b> +3M, <b>Khách sạn</b> +4M tiền thuê – chỉ đặt vào bộ đã đủ (trừ Nhà ga, Tiện ích).</p>
    <h3>Lá hành động</h3><ul>${Object.keys(E.ACT_NAME).map(k => `<li><b>${E.ACT_NAME[k]}</b>: ${E.ACT_TXT[k]}</li>`).join('')}</ul>
    <h3>Trả nợ &amp; chặn</h3><ul><li>Trả nợ chỉ bằng <b>tiền và đất trên bàn</b>, không thối tiền – không đủ thì trả hết.</li><li><b>Không Đời Nào!</b> huỷ 1 hành động nhắm vào bạn; người tấn công có thể chặn lại bằng 1 lá Không Đời Nào! khác, cứ thế chặn qua chặn lại.</li><li>Đất đa sắc (trị giá 0M) <b>không dùng trả nợ</b> được, và một mình nó không thành bộ.</li></ul>
    <p><small>Dựa trên luật Monopoly Deal (Hasbro). Tên đất Việt Nam và hình lá do GumballZ tự làm.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('baityphu-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'baityphu', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { resetFlow(); endShown = null; } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
