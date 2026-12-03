// 🤥 Bài Nói Dối – giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
let sound = ls.get('noidoi-sound') !== '0';
let ac = null, sel = [], claimR = null, endShown = '', seenFx = 0, cdT = null, tmoKey = '';

const SU = ['♠', '♥', '♦', '♣'];
const RED = s => s === 1 || s === 2;
const JOKER = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M6 30 9 12l7 9 4-13 4 13 7-9 3 18z" fill="#e0453f" stroke="#2a1a10" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="11" r="3" fill="#ffd23a" stroke="#2a1a10" stroke-width="1.5"/><circle cx="20" cy="7" r="3" fill="#3fb3a6" stroke="#2a1a10" stroke-width="1.5"/><circle cx="31" cy="11" r="3" fill="#ffd23a" stroke="#2a1a10" stroke-width="1.5"/><rect x="6" y="30" width="28" height="5" rx="2" fill="#2a1a10"/></svg>';
function card(c, cls = '', attr = '') {
  if (!c.r) return `<span class="cd jk ${cls}" ${attr}>${JOKER}<b>JOKER</b></span>`;
  const r = E.rname(c.r), s = SU[c.s];
  return `<span class="cd${RED(c.s) ? ' rd' : ''} ${cls}" ${attr}><i>${r}<br>${s}</i><b>${r}</b><u>${s}</u></span>`;
}
const backs = (n, cls = '') => `<span class="bk ${cls}">${Array.from({ length: Math.min(n, 12) }, () => '<i></i>').join('')}</span>`;
/* ổ quay: ngăn đã bóp = tối, viên đạn chỉ lộ khi ván xong hoặc người đó bị loại */
function gun(p, gunN, pull) {
  const R = 14, out = [];
  for (let i = 0; i < gunN; i++) {
    const a = -Math.PI / 2 + i / gunN * Math.PI * 2, x = (20 + Math.cos(a) * R).toFixed(1), y = (20 + Math.sin(a) * R).toFixed(1);
    const used = i < p.pulls, bul = p.bullet && i === p.bullet - 1;
    out.push(`<circle cx="${x}" cy="${y}" r="5" class="${bul ? 'bul' : used ? 'used' : 'ch'}${pull && i === p.pulls - 1 ? ' now' : ''}"/>`);
  }
  return `<svg class="gun${p.alive ? '' : ' dead'}" viewBox="0 0 40 40" aria-label="đã bóp ${p.pulls}/${gunN}"><circle cx="20" cy="20" r="19" class="drum"/>${out.join('')}<circle cx="20" cy="20" r="4" class="hub"/></svg>`;
}
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    if (kind === 'bang' || kind === 'click') {
      const len = kind === 'bang' ? .55 : .06, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, kind === 'bang' ? 3 : 8);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = b; f.type = kind === 'bang' ? 'lowpass' : 'highpass'; f.frequency.value = kind === 'bang' ? 900 : 2500; g.gain.value = kind === 'bang' ? .5 : .25;
      src.connect(f).connect(g).connect(ac.destination); src.start(t); return;
    }
    const notes = { tap: [[700, 0, .04, 'triangle']], put: [[220, 0, .06, 'triangle'], [180, .05, .06, 'triangle']], call: [[392, 0, .12, 'square'], [311, .12, .2, 'square']], turn: [[587, 0, .1, 'sine'], [880, .08, .14, 'sine']], win: [[523, 0, .15, 'triangle'], [659, .15, .15, 'triangle'], [784, .3, .15, 'triangle'], [1047, .45, .5, 'triangle']], lose: [[330, 0, .2, 'sine'], [262, .2, .2, 'sine'], [196, .4, .5, 'sine']] }[kind] || [];
    for (const [f, at, len, ty] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.06, t + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}

$('#hero').innerHTML = [{ r: 12, s: 1 }, { r: 0, s: 0 }, { r: 14, s: 0 }].map((c, i) => card(c, 'h' + i)).join('');

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${E.MAXP} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < E.MAXP ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  const bar = o.mode === 'bar';
  $('#opts').innerHTML = `<div class="opt"><b>🎲 Kiểu chơi</b>${seg('mode', [['bar', '🔫 Quán bar (Q K A)'], ['co', '🃏 Cổ điển (52 lá)']])}
    <small>${bar ? 'Mỗi vòng chia 5 lá, có 1 <b>lá chủ</b>. Úp 1–3 lá nhận là lá chủ. Bị bắt mà nói dối – hoặc bắt oan – thì phải <b>bóp cò</b>. Người cuối còn trụ thắng.' : 'Chia đều cả bộ. Người mở vòng chọn hạng, mọi người úp 1–4 lá nhận là hạng đó, hoặc bỏ lượt. Bị bắt mà nói dối – hoặc bắt oan – thì <b>ôm cả chồng</b>. Ai hết bài trước thắng.'} Joker luôn là lá thật.</small></div>
    ${bar ? `<div class="opt"><b>🔫 Số ngăn ổ quay</b>${seg('gun', [[3, '3 (gắt)'], [4, '4'], [5, '5'], [6, '6 (gốc)']])}<small>Càng ít ngăn càng dễ trúng đạn.</small></div>` : ''}
    <div class="opt"><b>⏱️ Giờ mỗi lượt</b>${seg('time', [[0, 'Không'], [20, '20s'], [30, '30s'], [45, '45s']])}</div>
    <div class="opt"><b>🤖 Sức bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Bot Khó ước lượng xác suất rồi mới bắt; bot Dễ hay bắt bừa và bịp ẩu.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot();
  else if (b.dataset.opt) { const k = b.dataset.opt, v = b.dataset.v; h.setOpt(k, k === 'mode' ? v : +v); }
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
function line(v, L) {
  if (!L) return '';
  if (L.t === 'play') return `${nmOf(v, L.by)} úp <b>${L.n}</b> lá “${E.rname(L.r)}”`;
  if (L.t === 'pass') return `${nmOf(v, L.by)} bỏ lượt`;
  if (L.t === 'clear') return `Cả bàn bỏ – dẹp chồng, ${nmOf(v, L.by)} mở vòng mới`;
  if (L.t === 'call') return `${nmOf(v, L.by)} bắt ${nmOf(v, L.target)} – ${L.lie ? 'nói dối thật!' : 'nói thật!'} ${v.opts.mode === 'bar' ? `${nmOf(v, L.loser)} bóp cò${L.hit ? ' 💥' : ' … tạch'}` : `${nmOf(v, L.loser)} ôm ${L.took} lá`}`;
  return '';
}
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), bar = v.opts.mode === 'bar', ended = v.phase === 'ended', myTurn = !!me && v.cur === ui.myId;
  if (!myTurn) sel = [];
  sel = sel.filter(id => v.hand.some(c => c.id === id));
  if (v.claim != null || !myTurn) claimR = null;
  const R = bar ? v.table : v.claim, rv = v.reveal;
  $('#round').innerHTML = ended ? '🏁 Hết ván' : `Vòng ${v.round}${R != null ? ` · lá ${E.rname(R)}` : ''}`;
  /* ghế người khác */
  const order = v.players.filter(p => p.id !== ui.myId);
  $('#seats').innerHTML = order.map(p => {
    const tag = !p.alive ? '<span class="tg x">bị loại</span>' : v.cur === p.id ? '<span class="tg on">đang đi</span>' : p.out ? '<span class="tg">bỏ lượt</span>' : v.last && v.last.by === p.id ? `<span class="tg l">vừa úp ${v.last.n} lá</span>` : '';
    return `<div class="seat${v.cur === p.id ? ' on' : ''}${p.alive ? '' : ' dead'}${rv && rv.loser === p.id ? ' lose' : ''}">
      <div class="sh">${avatar(p.name, 24)}<span class="nm">${esc(cleanName(p.name))}</span></div>
      <div class="sb">${bar ? gun(p, v.opts.gun, rv && rv.loser === p.id) : ''}${backs(p.n)}<small>${p.n} lá</small></div>${tag}</div>`;
  }).join('');
  /* giữa bàn */
  let mid = '';
  if (rv && (v.phase === 'show' || ended)) {
    mid = `<div class="rev ${rv.lie ? 'lie' : 'tru'}"><div class="rh">${nmOf(v, rv.by)} bắt ${nmOf(v, rv.target)} → <b>${rv.lie ? 'NÓI DỐI!' : 'NÓI THẬT!'}</b></div>
      <div class="rc">${rv.cards.map((c, i) => card(c, (c.r === 0 || c.r === rv.r ? 'ok' : 'no') + ' fl', `style="--d:${i * 120}ms"`)).join('')}</div>
      <div class="rr">${bar ? `${nmOf(v, rv.loser)} bóp cò ${rv.pulls}/${v.opts.gun}… <b class="${rv.hit ? 'bang' : 'safe'}">${rv.hit ? '💥 ĐOÀNG! Bị loại' : '🔘 tạch – sống sót'}</b>` : `${nmOf(v, rv.loser)} ôm <b>${rv.took}</b> lá`}</div></div>`;
  } else {
    const lp = v.last ? v.players.find(p => p.id === v.last.by) : null;
    mid = `<div class="tbl">${bar ? `<div class="chief"><small>Lá chủ</small>${card({ r: v.table, s: 1 }, 'big')}</div>` : `<div class="chief"><small>${v.claim != null ? 'Đang nhận' : 'Chưa có hạng'}</small><span class="rk">${v.claim != null ? E.rname(v.claim) : '?'}</span></div>`}
      <div class="pile"><small>Chồng bài · ${v.pileN} lá</small><div class="pl">${v.pileN ? backs(Math.min(v.pileN, 8), 'big') : '<em>trống</em>'}</div>${lp ? `<div class="lp">${nmOf(v, lp.id)} vừa úp <b>${v.last.n}</b> lá “${E.rname(R)}”</div>` : ''}</div></div>`;
  }
  $('#mid').innerHTML = mid;
  /* tay mình */
  const can = myTurn && v.phase === 'play' && !v.must;
  $('#mine').innerHTML = me ? `<div class="mh"><b>Bài của bạn</b><small>${!me.alive ? 'bạn đã bị loại – xem tiếp nhé' : can ? `chạm chọn 1–${E.maxPlay(v)} lá để úp` : `${v.hand.length} lá`}</small>${bar ? gun(me, v.opts.gun, rv && rv.loser === me.id) : ''}</div>
    <div class="hd${v.hand.length > 8 ? ' many' : ''}">${v.hand.map(c => card(c, (sel.includes(c.id) ? 'sel' : '') + (R != null && (c.r === 0 || c.r === R) ? ' tru' : ''), can ? `data-c="${c.id}" role="button" tabindex="0"` : '')).join('')}</div>` : '';
  /* lời nhắn + nút */
  let msg = '', acts = '';
  const lastL = v.log[v.log.length - 1];
  const dupL = !!(lastL && lastL.t === 'play' && v.last && lastL.by === v.last.by && v.phase === 'play');
  const last = lastL && !dupL ? `<small class="lastm">${line(v, lastL)}</small>` : '';
  if (ended) {
    const won = v.winner.includes(ui.myId);
    msg = `${won ? '🎉 Bạn thắng – nói dối như thật!' : '🏁 Hết ván!'} <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> ${won ? '' : 'thắng.'}`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '<small>Chờ chủ phòng chia ván mới…</small>';
  } else if (v.phase === 'show') {
    msg = last || '…';
    acts = '<button class="btn" data-a="ok">Tiếp tục →</button>';
  } else if (myTurn) {
    if (v.must) {
      msg = `${last}Chỉ còn bạn có bài – <b>phải bắt</b> ${nmOf(v, v.last.by)}!`;
      acts = '<button class="btn pri red" data-a="call">🤥 Nói dối!</button>';
    } else {
      const lead = !bar && v.claim == null;
      if (lead) {
        msg = `${last}Bạn mở vòng: chọn lá rồi chọn <b>hạng để nhận</b>.`;
        acts = sel.length ? `<div class="ranks">${E.CO_RANKS.map(r => `<button class="btn rkb${claimR === r ? ' on' : ''}" data-r="${r}">${E.rname(r)}</button>`).join('')}</div><button class="btn pri" data-a="play" ${claimR == null ? 'disabled' : ''}>Úp ${sel.length} lá${claimR != null ? ` “${E.rname(claimR)}”` : ''}</button>` : '';
      } else {
        msg = `${last}${v.last ? `Tin hay bắt? <small>${nmOf(v, v.last.by)} nhận <b>${v.last.n}</b> lá “${E.rname(R)}”</small>` : `Bạn đi đầu – úp 1–${E.maxPlay(v)} lá “${E.rname(R)}”.`}`;
        acts = `${sel.length ? `<button class="btn pri" data-a="play">Úp ${sel.length} lá “${E.rname(R)}”</button>` : ''}${v.last ? '<button class="btn red" data-a="call">🤥 Nói dối!</button>' : ''}${!bar && v.claim != null ? '<button class="btn ghost" data-a="pass">Bỏ lượt</button>' : ''}`;
      }
    }
  } else msg = `${last}<small>${nmOf(v, v.cur)} đang nghĩ…</small>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  /* đồng hồ lượt */
  clearInterval(cdT); cdT = null; $('#cd').textContent = '';
  if (!ended && v.left >= 0) {
    const end = Date.now() + v.left, k = v.gid + v.seq + v.phase;
    const tick = () => {
      const l = Math.max(0, end - Date.now());
      if (v.phase === 'play') $('#cd').textContent = Math.ceil(l / 1000) + 's';
      $('#cd').classList.toggle('low', l < 6000 && v.phase === 'play');
      if (l <= 0 && tmoKey !== k && ui.view === v) { tmoKey = k; clearInterval(cdT); cdT = null; ui.act({ type: 'timeout' }); }
    };
    tick(); cdT = setInterval(tick, 400);
  }
  if (prev && prev.gid === v.gid) for (const f of v.fx) if (f.id > seenFx) {
    if (f.t === 'play') beep('put');
    else if (f.t === 'call') { beep('call'); if (bar) { setTimeout(() => beep('click'), 900); setTimeout(() => beep(f.hit ? 'bang' : 'click'), 1500); } }
  }
  seenFx = Math.max(seenFx, 0, ...v.fx.map(f => f.id));
  if (myTurn && v.phase === 'play' && prev && prev.cur !== ui.myId) beep('turn');
  if (ended && endShown !== v.gid) { endShown = v.gid; setTimeout(() => beep(v.winner.includes(ui.myId) ? 'win' : 'lose'), 1600); }
}
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return;
  const el = e.target.closest('[data-c],[data-a],[data-r]'); if (!el) return;
  const a = el.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'ok') return ui.act({ type: 'ok' });
  if (v.cur !== ui.myId || v.phase !== 'play') return;
  if (el.dataset.c) {
    const id = +el.dataset.c;
    if (sel.includes(id)) sel = sel.filter(x => x !== id);
    else if (sel.length < E.maxPlay(v)) sel = [...sel, id];
    else return ui.toast(`Tối đa ${E.maxPlay(v)} lá`);
    beep('tap'); return render(v, null);
  }
  if (el.dataset.r) { claimR = +el.dataset.r; beep('tap'); return render(v, null); }
  if (a === 'call') return ui.act({ type: 'call' });
  if (a === 'pass') return ui.act({ type: 'pass' });
  if (a === 'play' && sel.length) { const ids = sel, claim = claimR; sel = []; claimR = null; return ui.act(v.opts.mode === 'co' && v.claim == null ? { type: 'play', ids, claim } : { type: 'play', ids }); }
});
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Bài Nói Dối</h2>
    <p>Úp bài xuống và <b>nhận</b> đó là một loại lá – thật hay bịp tuỳ bạn. Người kế tiếp tin thì đánh tiếp, nghi thì bấm <b>🤥 Nói dối!</b> để lật lên. <b>Joker</b> luôn tính là lá thật.</p>
    <h3>🔫 Kiểu quán bar</h3>
    <ul><li>Bộ bài chỉ có Q, K, A và 2 Joker. Mỗi vòng ai cũng được chia 5 lá, máy chọn 1 <b>lá chủ</b>.</li>
    <li>Tới lượt: úp 1–3 lá, nhận hết là lá chủ. Hết bài thì được bỏ qua; chỉ còn mình có bài thì buộc phải bắt.</li>
    <li>Bắt trúng (có lá không phải lá chủ / Joker) → người nói dối bóp cò. Bắt oan → người bắt bóp cò.</li>
    <li>Mỗi người có 1 khẩu ổ quay, 1 viên đạn nằm ở ngăn bí mật. Trúng là bị loại. Sau mỗi lần bắt thì chia bài vòng mới. Người cuối còn trụ thắng.</li></ul>
    <h3>🃏 Kiểu cổ điển</h3>
    <ul><li>52 lá + 2 Joker chia đều. Người mở vòng chọn 1 hạng (3 → 2) và úp 1–4 lá.</li>
    <li>Người sau: úp tiếp 1–4 lá cùng hạng đó, <b>bỏ lượt</b> (ra khỏi vòng), hoặc bắt người vừa úp.</li>
    <li>Bắt trúng → người nói dối ôm cả chồng, người bắt mở vòng mới. Bắt oan → người bắt ôm cả chồng.</li>
    <li>Cả bàn bỏ lượt → dẹp chồng bài, người úp cuối mở vòng mới. Ai hết bài mà không bị bắt trúng là thắng.</li></ul>
    <p><small>Kiểu quán bar dựa trên trò “Liar's Deck” của Liar's Bar; kiểu cổ điển là trò bài dân gian (Cheat / I Doubt It). Lá bài, ổ quay do GumballZ tự vẽ.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('noidoi-sound', sound ? '1' : '0'); drawSound(); beep('tap'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'noidoi', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { sel = []; claimR = null; endShown = ''; clearInterval(cdT); } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
