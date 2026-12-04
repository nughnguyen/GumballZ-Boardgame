// ⚔️ Loạn Đấu Hầm Ngục – giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
let sound = ls.get('loandau-sound') !== '0';
let ac = null, endShown = '', seenFx = 0;
let selCard = null; /* lá đang chọn trên tay */
let selSh = null; /* khiên đang chọn (khi lá đánh cần phá/cướp khiên) */
let selT = null; /* đối thủ đang chọn làm mục tiêu */

const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || '?'));
const charOf = p => (p.ch ? E.CHARS[p.ch] : null);

function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { turn: [[660, 0, .09], [880, .09, .13]], play: [[420, 0, .05], [300, .04, .07]], hit: [[220, 0, .1], [180, .08, .14]], ko: [[330, 0, .2], [262, .2, .2], [196, .4, .5]], end: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.12, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}

/* ---------- lá bài ---------- */
const symLine = c => [c.d ? `⚔️${c.d}` : '', c.s ? `🛡️${c.s}` : '', c.h ? `❤️${c.h}` : '', c.c ? `🃏${c.c}` : '', c.x ? `➕${c.x}` : ''].filter(Boolean).join(' ');
function cardHTML(id, cls = '', attrs = '', tag = 'button') {
  const c = E.CARD[id];
  if (!c) return '';
  const ch = E.CHARS[c.ch];
  const mp = c.mp ? `<span class="mp" title="${esc(E.MP_TEXT[c.mp])}">★ ${esc(E.MP_TEXT[c.mp])}</span>` : '';
  const syms = symLine(c) || '✦';
  return `<${tag} type="button" class="lc ${cls}" style="--cc:${ch.col}" ${attrs}><i class="ce">${ch.emoji}</i><b>${esc(c.name)}</b><span class="sy">${syms}</span>${mp}</${tag}>`;
}
const shieldHTML = (sh, can, pid) => {
  const c = E.CARD[sh.id];
  return `<button type="button" class="sh${can ? ' can' : ''}" data-sh="${sh.id}" data-pid="${pid}" title="${esc(c ? c.name : 'Khiên')} – còn ${sh.left} điểm">🛡️ ${sh.left}</button>`;
};
const hpBar = p => {
  const pct = Math.max(0, p.hp / E.MAXHP * 100);
  return `<span class="hp"><i style="width:${pct}%"></i><b>❤️ ${p.hp}/${E.MAXHP}</b></span>`;
};

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/4 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 4 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `<div class="otop"><b>🤖 Độ khó bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Bot Dễ đánh gần như ngẫu nhiên, Khó biết nhắm người yếu máu và giữ bài hồi máu.</small></div>
    <div class="otop"><b>🦸 Chọn nhân vật</b>${seg('pick', [[1, 'Tự chọn'], [0, 'Ngẫu nhiên']])}<small>Mỗi người một nhân vật, bộ bài riêng 28 lá – không ai trùng nhau.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

/* ---------- chọn nhân vật ---------- */
function renderPick(v) {
  const me = v.players.find(p => p.id === ui.myId);
  const taken = new Set(v.players.filter(p => p.ch).map(p => p.ch));
  const secs = v.tleft >= 0 ? Math.ceil(v.tleft / 1000) : 0;
  $('#pick').hidden = false;
  $('#pick').innerHTML = `<h2>🦸 Chọn nhân vật của bạn</h2>
    <p class="pick-sub">${me && me.ch ? 'Đã chọn – chờ mọi người…' : `Mỗi người một nhân vật, bộ bài riêng 28 lá. Còn ${secs}s – hết giờ sẽ chọn ngẫu nhiên.`}</p>
    <div class="chars">${E.CH_KEYS.map(k => {
      const c = E.CHARS[k], owner = v.players.find(p => p.ch === k);
      const mine = me && me.ch === k;
      return `<button type="button" class="char${mine ? ' mine' : ''}${owner && !mine ? ' taken' : ''}" data-ch="${k}" ${owner && !mine ? 'disabled' : ''} style="--cc:${c.col}">
        <span class="ce">${c.emoji}</span><b>${c.name}</b><small>${c.cls}</small><span class="tip">${c.tip}</span>
        ${mine ? '<span class="tag">✔ Bạn</span>' : owner ? `<span class="tag">${esc(cleanName(owner.name))}</span>` : ''}</button>`;
    }).join('')}</div>`;
}
$('#pick').addEventListener('click', e => {
  const b = e.target.closest('[data-ch]');
  if (!b || !ui.view || ui.view.phase !== 'pick') return;
  ui.act({ type: 'char', ch: b.dataset.ch });
});

/* ---------- ván chơi ---------- */
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended';
  const myTurn = !!me && v.cur === ui.myId && v.phase === 'play';
  const pendStolen = v.pend && v.pend.k === 'stolen' && myTurn;
  if (v.phase === 'pick') { renderPick(v); $('#board').style.display = 'none'; }
  else { $('#pick').hidden = true; $('#pick').innerHTML = ''; $('#board').style.display = ''; }
  if (v.phase === 'pick') {
    $('#round').textContent = '🦸 Đang chọn nhân vật…';
    $('#msg').innerHTML = '<small>Chọn nhân vật rồi chờ mọi người cùng chọn xong.</small>';
    $('#acts').innerHTML = '';
    return;
  }
  selCard = (selCard && me && me.hand && me.hand.includes(selCard)) || (pendStolen && selCard === v.pend.id) ? selCard : null;
  if (pendStolen) selCard = v.pend.id;
  const need = selCard ? E.needs(selCard) : {};
  const T = selCard && me ? E.targets(v, ui.myId, selCard) : {};
  $('#round').textContent = ended ? '🏁 Hết ván' : myTurn ? `⚔️ Lượt bạn · còn ${v.left} lần đánh` : `⏳ ${nmOf(v, v.cur)} đang đánh…`;

  /* đối thủ */
  $('#opps').innerHTML = v.players.filter(p => p.id !== ui.myId).map(p => {
    const ch = charOf(p);
    const canT = myTurn && selCard && need.t && T.t && T.t.includes(p.id);
    const canSh = myTurn && selCard && need.sh && T.sh && p.shields.some(x => T.sh.includes(x.id));
    return `<div class="pp${v.cur === p.id ? ' on' : ''}${!p.alive ? ' dead' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}${canT ? ' tgt' : ''}${selT === p.id ? ' sel-t' : ''}" data-pid="${p.id}">
      <div class="ph">${avatar(p.name, 24)}<b class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}</b>${ch ? `<span class="ch-tag" style="--cc:${ch.col}">${ch.emoji} ${ch.name}</span>` : ''}</div>
      ${hpBar(p)}
      <div class="shields">${p.shields.map(x => shieldHTML(x, canSh, p.id)).join('') || '<small class="muted">không có khiên</small>'}</div>
      <div class="counts"><span>🃏 ${p.n} lá</span><span>📚 ${p.deckN}</span><span>🗑️ ${p.discN}</span>${p.immune ? '<span class="tag">😶‍🌫️ cải trang</span>' : ''}${!p.alive ? '<span class="tag">💀 bị loại</span>' : ''}</div>
      ${canT ? '<button type="button" class="hit-btn" data-t="' + p.id + '">🎯 Nhắm người này</button>' : ''}
    </div>`;
  }).join('');

  /* giữa bàn: lá vừa đánh + nhật ký */
  const last = v.last ? E.CARD[v.last.id] : null;
  $('#mid').innerHTML = `<div class="last">${last ? `<span class="lbl">Lá vừa đánh · ${nmOf(v, v.last.by)}</span>${cardHTML(v.last.id, 'sm', 'tabindex="-1"', 'div')}` : '<span class="lbl">Chưa ai đánh lá nào</span>'}</div>
    <div class="log">${(v.fx || []).slice(-6).reverse().map(f => `<div>${fxText(v, f)}</div>`).join('')}</div>`;

  /* mình */
  if (me) {
    const ch = charOf(me);
    $('#mine').innerHTML = `<div class="pp mine${v.cur === ui.myId ? ' on' : ''}${!me.alive ? ' dead' : ''}${ended && v.winner.includes(ui.myId) ? ' won' : ''}">
      <div class="ph">${avatar(me.name, 24)}<b class="nm">Bạn</b>${ch ? `<span class="ch-tag" style="--cc:${ch.col}">${ch.emoji} ${ch.name} · ${ch.cls}</span>` : ''}</div>
      ${hpBar(me)}
      <div class="shields">${me.shields.map(x => shieldHTML(x, myTurn && selCard && need.sh && T.sh && T.sh.includes(x.id), ui.myId)).join('') || '<small class="muted">không có khiên</small>'}</div>
      <div class="counts"><span>📚 Bộ bài: ${me.deckN} lá</span><span>🗑️ Chồng bỏ: ${me.discN} lá</span>${me.immune ? '<span class="tag">😶‍🌫️ cải trang – đối thủ không chạm được vào bạn tới lượt sau</span>' : ''}</div>
      ${need.disc && T.disc && T.disc.length ? `<div class="disc-pick"><span>Chọn 1 lá trong chồng bỏ:</span><div class="discs">${T.disc.map(id => `<button type="button" class="disc${selSh === id ? ' sel' : ''}" data-cid="${id}">${esc(E.CARD[id].name)}</button>`).join('')}</div></div>` : ''}
    </div>`;
  } else $('#mine').innerHTML = '';

  /* tay mình */
  const handEl = $('#hand');
  if (me && me.hand) {
    handEl.innerHTML = me.hand.map(id => {
      const dis = !myTurn || (pendStolen && id !== v.pend.id) || !me.alive;
      return cardHTML(id, (selCard === id ? 'sel' : '') + (dis ? ' dis' : ''), `data-c="${id}"${dis ? ' disabled' : ''}`);
    }).join('') || '<div class="empty">Hết bài trên tay</div>';
  } else handEl.innerHTML = '';

  /* thông báo + nút */
  let msg = '', acts = '';
  if (ended) {
    const won = v.winner.includes(ui.myId);
    msg = v.tie ? '🤝 <b>Hoà!</b> Mọi người ngã xuống cùng lúc.' : won ? '🎉 <b>Bạn là người đứng cuối cùng – thắng!</b>' : `🏆 <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> là người đứng cuối cùng.`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button><button class="btn" data-a="sum">🏅 Kết quả</button>' : '<button class="btn" data-a="sum">🏅 Kết quả</button>';
  } else if (!me) {
    msg = '<small>👀 Bạn đang xem – ván sau sẽ được chơi.</small>';
  } else if (!me.alive) {
    msg = '<small>💀 Bạn đã bị loại – xem mọi người đánh tiếp nhé.</small>';
  } else if (myTurn) {
    if (pendStolen) {
      const from = v.players.find(p => p.id === v.pend.from);
      msg = `🖐️ Bạn vừa <b>móc được lá ${esc(E.CARD[v.pend.id].name)}</b> từ ${from ? esc(cleanName(from.name)) : 'đối thủ'} – <b>đánh nó ngay!</b>`;
    } else if (selCard) {
      const c = E.CARD[selCard];
      if (need.t) msg = `🎯 <b>${esc(c.name)}</b> – bấm vào người muốn nhắm.`;
      else if (need.sh) msg = `🛡️ <b>${esc(c.name)}</b> – bấm vào lá khiên muốn phá/cướp.`;
      else if (need.disc) msg = `🗑️ <b>${esc(c.name)}</b> – chọn 1 lá trong chồng bỏ của bạn.`;
      else msg = `Đã chọn <b>${esc(c.name)}</b> – bấm Đánh để dùng.`;
      acts = `<button class="btn pri" data-a="play" ${canPlayNow(v, me) ? '' : 'disabled'}>⚔️ Đánh lá này</button><button class="btn" data-a="cancel">Huỷ chọn</button>`;
    } else {
      msg = v.left > 0 ? 'Tới lượt bạn: <b>chọn 1 lá trên tay</b> để đánh.' : 'Hết lần đánh – bấm Kết thúc lượt.';
    }
    if (v.played >= 1 && !pendStolen) acts += `<button class="btn" data-a="end">⏭️ Kết thúc lượt</button>`;
  } else {
    msg = `<small>Chờ ${nmOf(v, v.cur)} đánh…</small>`;
  }
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;

  if (prev && prev.gid === v.gid) {
    for (const f of v.fx || []) if (f.id > seenFx && f.t === 'ko') beep('ko');
    if (v.seq !== prev.seq && v.last && v.last.by !== ui.myId) beep('play');
    if (myTurn && prev.cur !== ui.myId) beep('turn');
  }
  seenFx = Math.max(seenFx, ...(v.fx || []).map(f => f.id), 0);
  if (ended && endShown !== v.gid) { endShown = v.gid; beep('end'); setTimeout(() => ui.view === v && showSummary(v), 800); }
  else if (!ended) endShown = '';
}
function canPlayNow(v, me) {
  if (!selCard) return false;
  const need = E.needs(selCard), T = E.targets(v, ui.myId, selCard);
  if (need.t && T.t && T.t.length && !selT && T.t.length > 1) return false;
  if (need.sh && T.sh && T.sh.length && !selSh) return false;
  if (need.disc && T.disc && T.disc.length && !selSh) return false;
  return true;
}
function fxText(v, f) {
  const n = id => nmOf(v, id);
  switch (f.t) {
    case 'turn': return `▶️ Tới lượt <b>${n(f.pid)}</b>`;
    case 'char': return `🦸 ${n(f.pid)} chọn <b>${E.CHARS[f.ch].name}</b>`;
    case 'play': return `🃏 ${n(f.pid)} đánh <b>${esc(E.CARD[f.card].name)}</b>${f.to ? ` → ${n(f.to)}` : ''}`;
    case 'hit': return `💥 ${n(f.pid)} mất ${f.n} máu${f.broke ? `, vỡ ${f.broke} khiên` : ''}`;
    case 'heal': return `❤️ ${n(f.pid)} hồi ${f.n} máu`;
    case 'ko': return `💀 <b>${n(f.pid)}</b> bị loại!`;
    case 'break': return `🛡️ Khiên của ${n(f.pid)} bị phá${f.all ? ' hết' : ''}`;
    case 'swap': return `🔄 ${n(f.pid)} đổi máu với ${n(f.to)}`;
    case 'charm': return `😍 ${n(f.pid)} cướp khiên của ${n(f.from)}`;
    case 'roar': return `🦁 ${n(f.pid)} gầm – mọi người bỏ bài, rút lại 3 lá`;
    case 'steal': return `🖐️ ${n(f.pid)} móc được 1 lá của ${n(f.from)}`;
    case 'insp': return `✨ ${n(f.pid)} lấy lại 1 lá từ chồng bỏ`;
    case 'disg': return `😶‍🌫️ ${n(f.pid)} cải trang – đối thủ không chạm được tới lượt sau`;
    case 'shuffle': return `🔀 ${n(f.pid)} xào lại chồng bỏ thành bộ bài`;
    default: return '';
  }
}

/* ---------- tương tác ---------- */
$('#hand').addEventListener('click', e => {
  const b = e.target.closest('[data-c]'), v = ui.view;
  if (!b || !v || v.phase !== 'play' || v.cur !== ui.myId) return;
  const id = b.dataset.c;
  if (v.pend && v.pend.k === 'stolen') { selCard = id; render(v, null); return; }
  if (selCard === id) { selCard = null; selSh = null; selT = null; render(v, null); return; }
  selCard = id; selSh = null; selT = null;
  const need = E.needs(id), T = E.targets(v, ui.myId, id);
  if (!need.t && !need.sh && !need.disc) { playSelected(v); return; }
  render(v, null);
});
$('#board').addEventListener('click', e => {
  const v = ui.view;
  if (!v || v.phase !== 'play' || v.cur !== ui.myId) return;
  const shBtn = e.target.closest('[data-sh]');
  if (shBtn && selCard) {
    const need = E.needs(selCard), T = E.targets(v, ui.myId, selCard);
    if (need.sh && T.sh && T.sh.includes(shBtn.dataset.sh)) { selSh = shBtn.dataset.sh; playSelected(v); }
    return;
  }
  const hitBtn = e.target.closest('[data-t]');
  if (hitBtn && selCard) {
    const need = E.needs(selCard), T = E.targets(v, ui.myId, selCard);
    if (need.t && T.t && T.t.includes(hitBtn.dataset.t)) { selT = hitBtn.dataset.t; playSelected(v, { t: hitBtn.dataset.t }); }
    return;
  }
  const pp = e.target.closest('.pp[data-pid]');
  if (pp && selCard) {
    const need = E.needs(selCard), T = E.targets(v, ui.myId, selCard);
    if (need.t && T.t && T.t.includes(pp.dataset.pid)) { selT = pp.dataset.pid; render(v, null); }
    return;
  }
  const discBtn = e.target.closest('[data-cid]');
  if (discBtn && selCard) { selSh = discBtn.dataset.cid; playSelected(v); return; }
});
function playSelected(v, extra = {}) {
  if (!selCard) return;
  const a = { type: 'play', id: selCard, ...extra };
  const need = E.needs(selCard), T = E.targets(v, ui.myId, selCard);
  if (need.t && !a.t && selT && T.t.includes(selT)) a.t = selT;
  if (need.sh && selSh && T.sh.includes(selSh)) a.sh = selSh;
  if (need.disc && selSh && T.disc.includes(selSh)) a.cid = selSh;
  /* lá sát thương không cần chọn khiên cụ thể thì cứ đánh thẳng vào người */
  if (need.t && !a.t && T.t && T.t.length === 1) a.t = T.t[0];
  const ok = selCard;
  selCard = null; selSh = null; selT = null;
  ui.act(a);
  if (a.id === ok && v.pend && v.pend.k === 'stolen') render(v, null);
}
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('button'), v = ui.view;
  if (!b || !v) return;
  const a = b.dataset.a;
  if (a === 'play') playSelected(v);
  else if (a === 'cancel') { selCard = null; selSh = null; selT = null; render(v, null); }
  else if (a === 'end') ui.act({ type: 'end' });
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
  else if (a === 'sum') showSummary(v);
});
function showSummary(v) {
  const me = ui.myId, won = v.winner.includes(me);
  const order = [...v.players].sort((a, b) => (b.alive - a.alive) || (b.hp - a.hp));
  ui.openModal(`<h2>${v.tie ? '🤝 Hoà!' : won ? '🎉 Bạn thắng!' : `🏆 ${nmOf(v, v.winner[0])} thắng`}</h2>
    <p style="text-align:center;color:var(--muted);margin:4px 0 0">${v.tie ? 'Mọi người ngã xuống cùng lúc.' : 'Người còn đứng cuối cùng trong hầm ngục.'}</p>
    <ul class="sum">${order.map(p => { const ch = charOf(p); return `<li class="${v.winner.includes(p.id) ? 'win' : ''}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.id === me ? ' (bạn)' : ''}<small>${ch ? ch.emoji + ' ' + ch.name + ' · ' : ''}${p.alive ? `còn ${p.hp} máu` : 'đã bị loại'}</small></span><span class="chip-d">${p.alive ? '❤️ ' + p.hp : '💀'}</span></li>`; }).join('')}</ul>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Loạn Đấu Hầm Ngục</h2>
    <p><b>Mục tiêu:</b> đánh tới khi chỉ còn <b>1 người đứng</b>. Mỗi người <b>10 máu</b>, một nhân vật với bộ bài riêng <b>28 lá</b> – không ai trùng nhân vật.</p>
    <h3>Lượt của bạn</h3><ul><li>Đầu lượt <b>rút 1 lá</b>, rồi <b>đánh ít nhất 1 lá</b>. Lá có ➕ cho bạn đánh thêm lá.</li>
    <li>Đánh xong 1 lá mà hết lần đánh (hoặc hết bài) thì tới lượt người kế. Hết bài trên tay thì rút thêm 2 lá.</li>
    <li>Đánh ít nhất 1 lá rồi có thể bấm <b>Kết thúc lượt</b> để giữ bài.</li></ul>
    <h3>Ký hiệu trên lá</h3><ul><li><b>⚔️</b> sát thương vào 1 đối thủ bạn chọn · <b>🛡️</b> khiên ở lại trước mặt, đỡ từng điểm sát thương tới khi vỡ · <b>❤️</b> hồi máu (tối đa 10) · <b>🃏</b> rút bài · <b>➕</b> đánh thêm lá · <b>★</b> sức mạnh riêng, đọc kỹ chữ trên lá.</li></ul>
    <h3>Bốn nhân vật</h3><ul><li>🐯 <b>Hổ Rống</b> (Chiến binh) – đánh đau nhất, có lá 4 sát thương và quét cả bàn.</li>
    <li>🦉 <b>Cú Phù Thuỷ</b> (Pháp sư) – cầu lửa cả bàn, đổi máu, cướp khiên.</li>
    <li>🐑 <b>Cừu Công Lý</b> (Hiệp sĩ thánh) – vừa đánh vừa hồi máu, khó hạ gục.</li>
    <li>🐱 <b>Mèo Mướp</b> (Đạo chích) – đánh liền nhiều lá, móc túi, cải trang né đòn.</li></ul>
    <p><b>Hết bộ bài:</b> xào lại chồng bỏ thành bộ bài mới. <b>Hoà:</b> một lá hạ hết mọi người còn lại cùng lúc.</p>
    <p><small>Dựa trên luật Dungeon Mayhem. Tên lá và hình nhân vật do GumballZ tự làm.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('loandau-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'loandau', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { selCard = null; selSh = null; selT = null; endShown = ''; seenFx = 0; } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
