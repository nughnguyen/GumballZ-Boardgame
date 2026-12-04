// 🎲 Phố Xúc Xắc – giao diện. Luật + máy ở engine.js / bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { actTxt, EMOJI } from './cards.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
const { EST, LM, ORDER } = E;
let sound = ls.get('phoxucxac-sound') !== '0', ac = null, endShown = '', cdT = null, tmoKey = '', lastFx = -1, modal = null, trade = null, autoKey = '';
$('#hero').innerHTML = ['banhmi', 'congvien', 'thanhlong', 'svd', 'mo'].map(k => `<span class="hero-card t-${(EST[k] || {}).c || 'lm'}"><i>${EMOJI[k]}</i><b>${(EST[k] || LM[k]).name}</b></span>`).join('');
const icon = k => EMOJI[k] || '🏙️';
const coin = n => `<span class="coin">🪙${n}</span>`;
const nameOf = k => (EST[k] || LM[k]).name;
const DIE = n => `<span class="die">${[[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n - 1].map(i => `<i style="grid-area:${1 + (i / 3 | 0)}/${1 + i % 3}"></i>`).join('')}</span>`;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const N = { tap: [[760, 0, .04, 'triangle']], dice: [[180, 0, .05, 'square'], [240, .07, .05, 'square'], [200, .15, .05, 'square'], [300, .24, .06, 'square']],
      coin: [[988, 0, .06, 'square'], [1319, .06, .12, 'square']], build: [[523, 0, .08, 'triangle'], [659, .07, .08, 'triangle'], [784, .14, .16, 'triangle']],
      lm: [[523, 0, .1, 'triangle'], [659, .1, .1, 'triangle'], [784, .2, .1, 'triangle'], [1047, .3, .35, 'triangle']],
      turn: [[659, 0, .1, 'sine'], [880, .08, .14, 'sine']],
      win: [[392, 0, .15, 'triangle'], [494, .15, .15, 'triangle'], [587, .3, .15, 'triangle'], [784, .45, .5, 'triangle']],
      lose: [[330, 0, .2, 'sine'], [262, .2, .2, 'sine'], [196, .4, .5, 'sine']] }[kind] || [];
    for (const [f, at, len, ty] of N) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.05, t + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/5 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 5 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>` : '';
  $('#opts').innerHTML = `<div class="otop"><b>⏱️ Giờ mỗi bước</b>${seg('time', [[30, '30s'], [45, '45s'], [90, '90s'], [0, 'Không']])}</div>
    <div class="otop"><b>🤖 Sức máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}</div>
    <div class="otop"><b>🎁 Địa danh khuyến mãi</b>${seg('promo', [[0, 'Tắt'], [1, 'Thêm 3 lá']])}<small>Toà thị chính, Câu lạc bộ riêng, Công ty sửa nhà</small></div>
    <p class="note">Mỗi người 5 xu, xây 3 công trình đầu ván rồi mới đổ xúc xắc. Ai có 3 địa danh trước thắng.</p>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2; $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();
// ---------- lá ----------
const pl = (v, id) => v.players.find(p => p.id === id);
const nm = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((pl(v, id) || {}).name || ''));
function card(k, me, { can = false, no = false, cnt = 0 } = {}) {
  if (LM[k]) {
    const d = LM[k], i = me ? Math.min(2, me.lm.length) : -1;
    return `<button type="button" class="mk t-lm${can ? ' can' : ''}${no ? ' no' : ''}" data-k="${k}"><span class="ac">Địa danh</span><span class="ic">${icon(k)}</span><b>${d.name}</b><i class="fx">${d.txt}</i><span class="lc">${d.cost.map((c, j) => `<span class="${j === i ? 'on' : ''}">${c}</span>`).join('')}</span></button>`;
  }
  const d = EST[k];
  return `<button type="button" class="mk t-${d.c}${can ? ' can' : ''}${no ? ' no' : ''}" data-k="${k}"><span class="ac">${actTxt(k)}</span><span class="co">🪙${d.cost}</span>${cnt ? `<span class="ct">×${cnt}</span>` : ''}<span class="ic">${icon(k)}</span><b>${d.name}</b><i class="fx">${d.txt}</i></button>`;
}
const chip = (k, n, { pick = false, attr = '' } = {}) => `<button type="button" class="es t-${EST[k].c}${pick ? ' pick' : ''}" data-es="${k}" ${attr} aria-label="${EST[k].name}, số ${actTxt(k)}, có ${n}"><span class="eic">${icon(k)}</span><span class="n">${actTxt(k)}</span>${n > 1 ? `<span class="x">×${n}</span>` : ''}</button>`;
const lmSlots = p => `<span class="lms">${[0, 1, 2].map(i => p.lm[i] ? `<span class="lmx on" title="${LM[p.lm[i]].name}">${icon(p.lm[i])}</span>` : '<span class="lmx"></span>').join('')}</span>`;
const estsOf = (p, opt = () => ({})) => { const ks = ORDER.filter(k => p.est[k]); return ks.length ? ks.map(k => chip(k, p.est[k], opt(k))).join('') : '<small>Chưa có công trình</small>'; };
// ---------- nhật ký lượt ----------
function line(v, e) {
  switch (e.t) {
    case 'get': return e.k === 'bank' ? `<span>${nm(v, e.id)} hết xu → ngân hàng cho <b class="pl">+1</b></span>` : `<span>${icon(e.k)} ${nm(v, e.id)} <b class="pl">+${e.n}</b> <small>${nameOf(e.k)}</small></span>`;
    case 'pay': return `<span>${icon(e.k)} ${nm(v, e.to)} lấy <b class="mi">${e.n} xu</b> của ${nm(v, e.from)} <small>${nameOf(e.k)}</small></span>`;
    case 'build': return `<span>${icon(e.k)} ${nm(v, e.id)} xây <b>${nameOf(e.k)}</b></span>`;
    case 'trade': return `<span>🔁 ${nm(v, e.id)} đổi ${nameOf(e.give)} lấy <b>${nameOf(e.take)}</b> của ${nm(v, e.to)}</span>`;
    case 'notrade': return `<span>🔁 ${nm(v, e.id)} không đổi</span>`;
    case 'move': return `<span>🚚 ${nm(v, e.id)} phải cho ${nm(v, e.to)} <b>${nameOf(e.k)}</b></span>`;
    case 'park': return `<span>🌳 Chia đều: mỗi người còn <b>${e.n} xu</b></span>`;
    case 'pass': return `<span>${nm(v, e.id)} giữ xu, không xây</span>`;
  }
  return '';
}
const logHTML = (v, log) => log && log.length ? `<div class="lg">${log.map(e => line(v, e)).join('')}</div>` : '';
// ---------- vẽ ván ----------
function render(v, prev) {
  const me = pl(v, ui.myId), ended = v.phase === 'ended', mine = v.turn === ui.myId && !ended, curP = pl(v, v.turn);
  const fresh = !prev || prev.gid !== v.gid || lastFx < 0 ? [] : v.fx.filter(f => f.id > lastFx); lastFx = v.fx.length ? v.fx[v.fx.length - 1].id : 0;
  const rolledNow = fresh.some(f => f.t === 'roll');
  if (rolledNow) beep('dice');
  $('#round').textContent = ended ? '🏁 Hết ván' : v.phase === 'setup' ? `Xây đầu ván ${v.setup}/3` : mine ? 'Lượt của bạn' : `Lượt của ${curP ? cleanName(curP.name) : '…'}`;
  // đối thủ
  $('#opps').innerHTML = v.players.filter(p => p.id !== ui.myId).map(p => `<button type="button" class="op${v.turn === p.id && !ended ? ' now' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}" data-op="${p.id}">
    ${avatar(p.name, 30)}<span class="onm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : ''}</span>${lmSlots(p)}<span class="oco" data-coins="${p.id}">🪙${p.coins}</span><small>${Object.keys(p.est).length ? ORDER.filter(k => p.est[k]).length + ' loại · ' + Object.values(p.est).reduce((a, b) => a + b, 0) + ' lá' : 'Chưa có công trình'}</small></button>`).join('');
  // xúc xắc + nhật ký
  $('#dice').innerHTML = v.roll ? v.roll.d.map(DIE).join('') + `<b>${v.roll.sum}</b>${v.roll.dbl ? '<i class="dbl">Đôi!</i>' : ''}` : '<span class="dn">🎲</span>';
  const log = (v.log && v.log.length ? v.log : v.last && v.last.log) || [];
  $('#msg').innerHTML = (v.roll && v.last !== null && !v.log.length && v.phase !== 'roll' ? '' : '') + logHTML(v, log);
  // nút hành động
  let acts = '';
  if (ended) {
    const w = v.winner[0], wp = pl(v, w);
    acts = `<div class="end"><h3>🏆 ${esc(cleanName(wp.name))} thắng!</h3><p>${w === ui.myId ? 'Bạn xây đủ 3 địa danh trước – phố này là của bạn! 🎉' : 'Chúc mừng ' + esc(cleanName(wp.name)) + '!'}</p>
      <div class="btns">${ui.isHost ? `<button class="btn big pri" data-a="again">🔄 Chơi ván mới</button><button class="btn" data-a="lobby">← Về phòng chờ</button>` : '<span class="wait">Đang chờ chủ phòng mở ván mới…</span>'}</div></div>`;
  } else if (mine && v.phase === 'setup') {
    acts = `<p class="hint">Vòng ${v.setup}/3: chọn 1 công trình trong chợ để xây (hoặc giữ xu).</p><button class="btn" data-a="pass">Giữ xu</button>`;
  } else if (mine && v.phase === 'roll') {
    acts = `<button class="btn big pri" data-a="roll1">🎲 Đổ 1 xúc xắc</button><button class="btn big" data-a="roll2">🎲🎲 Đổ 2 xúc xắc</button>`;
  } else if (mine && v.phase === 'pend') {
    acts = `<button class="btn big pri" data-a="pend">${v.pend.k === 'trade' ? '🔁 Chọn lá để đổi' : '🚚 Chọn lá để cho'}</button>`;
  } else if (mine && v.phase === 'build') {
    acts = `<p class="hint">Chọn 1 lá trong chợ để xây, hoặc giữ xu hết lượt.</p><button class="btn big" data-a="pass">Giữ xu, hết lượt</button>`;
  } else if (!mine) {
    acts = `<span class="wait">⏳ Đang chờ ${curP ? esc(cleanName(curP.name)) : '…'}…</span>`;
  }
  $('#acts').innerHTML = acts;
  // phố của mình
  if (me) {
    $('#mine').innerHTML = `<div class="mhead"><b>Phố của bạn</b><span class="oco" data-coins="${me.id}">🪙${me.coins}</span>${lmSlots(me)}</div><div class="ests">${estsOf(me)}</div>`;
  }
  // chợ
  const S = { phase: v.phase, market: v.market, players: v.players };
  const row = (r, title) => `<div class="mrow"><h4>${title} <small>· còn ${v.left[r]} lá</small></h4><div class="mks">${Object.keys(v.market[r]).map(k => card(k, me, { can: mine && (v.phase === 'build' || v.phase === 'setup') && E.canBuild(S, me, k), cnt: v.market[r][k] })).join('') || '<small>Hết hàng</small>'}</div></div>`;
  $('#market').innerHTML = row('lo', '🏪 Công trình số 1–6') + row('hi', '🏭 Công trình số 7–12') + row('lm', '🏛️ Địa danh');
  // hiệu ứng xu bay + tiếng
  if (fresh.length) {
    const logs = rolledNow || fresh.some(f => f.t === 'build') ? (v.log && v.log.length ? v.log : v.last && v.last.log) || [] : [];
    pops(v, logs);
  }
  for (const f of fresh) {
    if (f.t === 'build') beep(LM[f.k] ? 'lm' : 'build');
    if (f.t === 'turn' && f.pid === ui.myId) { beep('turn'); const st = $('#stage'); if (st) { const r = st.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight - 80) st.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  }
  if (fresh.some(f => f.t === 'roll') && (v.log || []).some(e => (e.t === 'get' && e.id === ui.myId) || (e.t === 'pay' && e.to === ui.myId))) setTimeout(() => beep('coin'), 650);
  // việc phải chọn: tự mở hộp
  if (mine && v.phase === 'pend') { const k = v.gid + v.n + v.pend.k + v.log.length; if (autoKey !== k) { autoKey = k; openPend(v); } }
  else if (modal === 'pend') { ui.closeModal(); modal = null; }
  // đồng hồ
  clearInterval(cdT); cdT = null; $('#cd').textContent = '';
  if (!ended && v.dl >= 0) {
    const end = Date.now() + v.dl, k = v.gid + v.seq;
    const tick = () => { const l = Math.max(0, end - Date.now()); $('#cd').textContent = Math.ceil(l / 1000) + 's'; $('#cd').classList.toggle('low', l < 8000);
      if (l <= 0 && tmoKey !== k && ui.view === v) { tmoKey = k; clearInterval(cdT); cdT = null; ui.act({ type: 'timeout' }); } };
    tick(); cdT = setInterval(tick, 400);
  }
  if (ended && endShown !== v.gid) { endShown = v.gid; setTimeout(() => beep(v.winner.includes(ui.myId) ? 'win' : 'lose'), 300); }
}
function pops(v, logs) {
  const box = $('#pops');
  const at = id => { const el = document.querySelector(`[data-coins="${id}"]`); if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? r : null; };
  let k = 0;
  const add = (id, txt, m) => { const r = at(id); if (!r) return; const d = document.createElement('span'); d.className = 'pop' + (m ? ' m' : ''); d.textContent = txt;
    d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = r.top + 'px'; d.style.animationDelay = (.55 + k++ * .12) + 's'; box.appendChild(d); setTimeout(() => d.remove(), 2600 + k * 120); };
  for (const e of logs) { if (e.t === 'get') add(e.id, '+' + e.n); if (e.t === 'pay') { add(e.to, '+' + e.n); add(e.from, '−' + e.n, 1); } }
}
// ---------- hộp chi tiết / xây / đổi ----------
function openCard(v, k) {
  const me = pl(v, ui.myId), mine = me && v.turn === ui.myId && (v.phase === 'build' || v.phase === 'setup');
  const S = { phase: v.phase, market: v.market, players: v.players };
  const inMk = !!(v.market.lo[k] || v.market.hi[k] || v.market.lm[k]);
  const ok = mine && inMk && E.canBuild(S, me, k);
  const d = EST[k];
  const why = d ? { blue: 'Xanh dương: ai đổ ra số này bạn cũng nhận xu.', green: 'Xanh lá: chỉ khi chính bạn đổ ra số này.', red: 'Đỏ (quán ăn): người khác đổ ra số này thì lấy xu của họ.', purple: 'Tím: chỉ khi chính bạn đổ ra số này.' }[d.c]
    : { all: 'Xây xong thì tác dụng cho MỌI người chơi.', own: 'Chỉ tác dụng cho người xây.', build: 'Tác dụng một lần ngay lúc xây.', cond: 'Địa danh giá rẻ cho người đang bị bỏ lại.' }[LM[k].on];
  const cost = d ? d.cost : me ? E.lmCost(me, k, S) : LM[k].cost[0];
  modal = 'card';
  ui.openModal(`<div class="det">${card(k, me, {})}<p>${why}</p>${!d ? `<p>Giá: ${LM[k].cost.join(' · ')} xu (địa danh thứ 1 · 2 · 3 của bạn)</p>` : ''}
    ${mine && inMk && v.phase === 'setup' && !d ? '<p>Vòng đầu chỉ xây công trình.</p>' : ''}
    <div class="btns">${ok ? `<button class="btn pri" data-build="${k}">🏗️ Xây – ${cost} xu</button>` : ''}<button class="btn" id="m-close">${ok ? 'Thôi' : 'Đóng'}</button></div></div>`);
  $('#m-close').onclick = () => { ui.closeModal(); modal = null; };
}
function openCity(v, id) {
  const p = pl(v, id); modal = 'city';
  ui.openModal(`<div class="tr"><h3>${avatar(p.name, 26)} ${esc(cleanName(p.name))} · 🪙${p.coins}</h3><div class="who">Địa danh</div><div class="ests">${p.lm.length ? p.lm.map(k => `<span class="es t-lm">${icon(k)}<span>${LM[k].name}</span></span>`).join('') : '<small>Chưa có</small>'}</div>
    <div class="who">Công trình</div><div class="ests">${estsOf(p)}</div><div class="btns"><button class="btn" id="m-close">Đóng</button></div></div>`);
  $('#m-close').onclick = () => { ui.closeModal(); modal = null; };
}
function openPend(v) {
  const me = pl(v, ui.myId); if (!me || !v.pend) return; modal = 'pend';
  if (v.pend.k === 'move') {
    const i = v.players.findIndex(p => p.id === v.turn), to = v.players[(i - 1 + v.players.length) % v.players.length];
    ui.openModal(`<div class="tr"><h3>🚚 Cho ${nm(v, to.id)} 1 công trình</h3><p>Đổ ra đôi khi có Công ty chuyển nhà: bắt buộc cho người bên phải 1 công trình.</p><div class="ests">${estsOf(me, k => ({ attr: `data-give="${k}"` }))}</div></div>`, 'lock');
    return;
  }
  trade = trade && trade.key === v.gid + v.n ? trade : { key: v.gid + v.n, give: null, pid: null, take: null };
  const draw = () => {
    ui.openModal(`<div class="tr"><h3>🔁 Sàn giao dịch</h3><div class="who">1. Đưa đi 1 công trình của bạn</div><div class="ests">${estsOf(me, k => ({ pick: trade.give === k, attr: `data-tg="${k}"` }))}</div>
      ${v.players.filter(p => p.id !== ui.myId && E.nEst(p)).map(p => `<div class="who">2. Lấy của ${esc(cleanName(p.name))}</div><div class="ests">${estsOf(p, k => ({ pick: trade.pid === p.id && trade.take === k, attr: `data-tt="${k}" data-tp="${p.id}"` }))}</div>`).join('')}
      <div class="btns"><button class="btn pri" id="m-trade" ${trade.give && trade.take ? '' : 'disabled'}>🔁 Đổi</button><button class="btn" id="m-skip">Không đổi</button></div></div>`, 'lock');
    $('#m-trade').onclick = () => { ui.closeModal(); modal = null; ui.act({ type: 'trade', give: trade.give, pid: trade.pid, take: trade.take }); };
    $('#m-skip').onclick = () => { ui.closeModal(); modal = null; ui.act({ type: 'skip' }); };
  };
  trade.draw = draw; draw();
}
$('#modal').addEventListener('click', e => {
  const v = ui.view; if (!v) return; const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.build) { ui.closeModal(); modal = null; beep('tap'); return ui.act({ type: 'build', k: b.dataset.build }); }
  if (b.dataset.give) { ui.closeModal(); modal = null; return ui.act({ type: 'give', k: b.dataset.give }); }
  if (b.dataset.tg && trade) { trade.give = b.dataset.tg; beep('tap'); return trade.draw(); }
  if (b.dataset.tt && trade) { trade.take = b.dataset.tt; trade.pid = b.dataset.tp; beep('tap'); return trade.draw(); }
  if (b.dataset.es && modal === 'city') { return openCard(v, b.dataset.es); }
});
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return; const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start(); if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'roll1' || a === 'roll2') { beep('tap'); return ui.act({ type: 'roll', n: a === 'roll2' ? 2 : 1 }); }
  if (a === 'pass') return ui.act({ type: 'pass' });
  if (a === 'pend') return openPend(v);
  if (b.dataset.k) { beep('tap'); return openCard(v, b.dataset.k); }
  if (b.dataset.es) return openCard(v, b.dataset.es);
  if (b.dataset.op) return openCity(v, b.dataset.op);
});
function openGuide() {
  const kinds = [['blue', 'Xanh dương', 'ai đổ ra số đó bạn cũng nhận'], ['green', 'Xanh lá', 'chỉ lượt bạn đổ'], ['red', 'Đỏ', 'lấy xu người đổ'], ['purple', 'Tím', 'lượt bạn, tác động người khác'], ['lm', 'Cam', 'địa danh']];
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Phố Xúc Xắc</h2>
    <p>Mỗi người <b>5 xu</b>. Chợ bày 3 hàng: <b>công trình số 1–6</b>, <b>công trình số 7–12</b> và <b>địa danh</b> – mỗi hàng 5 loại. Đầu ván có <b>3 vòng xây</b>: mỗi vòng ai cũng được xây 1 công trình (hoặc giữ xu).</p>
    <ul><li>Tới lượt: <b>đổ 1 hoặc 2 xúc xắc</b>. Số ra trùng số trên công trình nào thì công trình đó chạy, theo thứ tự: đỏ → xanh dương / xanh lá → tím → địa danh.</li>
    <li><div class="kinds">${kinds.map(([c, n, t]) => `<span style="background:var(--${c})">${n}: ${t}</span>`).join('')}</div></li>
    <li>Rồi được <b>xây 1 công trình hoặc 1 địa danh</b> (không bắt buộc). Hết sạch xu lúc xây thì ngân hàng cho 1 xu.</li>
    <li>Địa danh chỉ có 1 lá mỗi loại – ai xây trước là của người đó. Giá tăng theo số địa danh <b>mình đã có</b> (cái thứ 1 · 2 · 3). Nhiều địa danh có tác dụng cho <b>cả bàn</b>!</li>
    <li>Ai xây đủ <b>3 địa danh</b> trước thì thắng ngay (🚀 Bệ phóng tên lửa: xây là thắng).</li>
    <li>Không đủ xu để trả quán ăn thì trả hết số đang có, phần thiếu bỏ qua.</li></ul>
    <p><small>Dựa trên luật Machi Koro 2 (Masao Suganuma – Pandasaurus Games). Số liệu lá theo bản gốc ở những lá đã đối chiếu được; tên tiếng Việt do GumballZ tự đặt.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = () => openGuide();
$('#btn-guide-home').onclick = () => openGuide();
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('phoxucxac-sound', sound ? '1' : '0'); drawSound(); beep('tap'); };
const ui = gameKit({ game: 'phoxucxac', net: NET, onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); }, onState: (v, prev) => { if (v) render(v, prev); else { endShown = ''; lastFx = -1; trade = null; autoKey = ''; clearInterval(cdT); } }, offline: h => { h.addBot(); h.addBot(); } });
