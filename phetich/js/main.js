// 🏺 Phế Tích Bí Ẩn – giao diện. Luật ở engine.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF), RI = E.RES_ICON, TV = E.TRAVEL;
let sound = ls.get('phetich-sound') !== '0', sel = null, endShown = '';
let ac = null;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = {
      dig: [[196, 0, .09], [147, .07, .12]], disc: [[392, 0, .1], [523, .1, .1], [784, .2, .3]],
      buy: [[523, 0, .08], [784, .07, .14]], card: [[880, 0, .06]],
      res: [[330, 0, .08], [440, .07, .08], [659, .14, .2]],
      fight: [[110, 0, .15], [165, .12, .15], [330, .26, .25]],
      turn: [[659, 0, .1], [988, .08, .16]],
      end: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]],
    }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = kind === 'fight' ? 'sawtooth' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.07, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}

/* ---------- bản đồ đảo ---------- */
const POS = { b0: [12, 83], b1: [31, 89], b2: [50, 84], b3: [69, 89], b4: [88, 82], u0: [12, 62], u1: [31, 66], u2: [50, 61], u3: [69, 66], u4: [88, 60], v0: [24, 35], v1: [50, 27], v2: [76, 35] };
const PCOL = ['#e0503a', '#2f7fe0', '#e6b422', '#8a5ad8', '#2b2238'];
const pIdx = (v, pid) => pid === 'rv' ? 4 : Math.max(0, v.players.findIndex(p => p.id === pid));
const fmt = g => Object.entries(g || {}).filter(([k]) => RI[k]).map(([k, n]) => `<span class="rs r-${k}">${n > 1 ? `<b>${n}</b>` : ''}${RI[k]}</span>`).join('');
const tvIc = tc => tc.map(t => `<span class="tv tv-${t}" title="${E.TRAVEL_NAME[t]}">${TV[t]}</span>`).join('');
const GUARD_IC = { q0: '🐆', q1: '🐍', q2: '🦍', q3: '🐊', q4: '🦅', q5: '🕷️', q6: '👻', q7: '🐂', q8: '🐉', q9: '🐸', q0b: '🐆', q2b: '🦍', q4b: '🔥', q7b: '🐃', q8b: '🐉' };
const ISLAND = `<svg class="isle" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <defs><radialGradient id="pt-sea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#3fb6c4"/><stop offset="1" stop-color="#1b6f8e"/></radialGradient>
  <linearGradient id="pt-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e6b3c"/><stop offset=".55" stop-color="#4f9a4c"/><stop offset="1" stop-color="#7fb85a"/></linearGradient></defs>
  <rect width="100" height="100" fill="url(#pt-sea)"/>
  <path d="M6 92 C2 78 7 64 5 50 C3 34 12 20 24 13 C36 6 52 3 66 8 C80 12 92 20 95 36 C98 52 93 64 96 78 C98 90 88 98 74 97 C56 99 40 96 26 98 C14 99 8 97 6 92Z" fill="#f2d79a"/>
  <path d="M9 88 C6 76 11 63 9 50 C8 35 16 23 27 17 C38 10 53 8 65 12 C78 16 88 23 91 37 C93 51 88 63 91 76 C92 85 84 92 72 91 C56 92 40 90 27 92 C17 93 11 92 9 88Z" fill="url(#pt-land)"/>
  <path d="M30 12 L36 4 L41 11 L46 6 L52 13Z" fill="#7d7a72"/><path d="M34 7 L36 4 L38 7Z" fill="#eee"/>
  <path d="M55 96 C54 86 60 80 56 72 C52 64 58 56 54 48 C51 40 56 33 52 24" fill="none" stroke="#5cc3d4" stroke-width="2.2" stroke-linecap="round"/>
  <g fill="none" stroke="#f8e6b8" stroke-width=".7" stroke-dasharray="1.6 1.4" opacity=".85">
    <path d="M12 83 L12 62 L24 35"/><path d="M31 89 L31 66"/><path d="M50 84 L50 61 L50 27"/><path d="M69 89 L69 66"/><path d="M88 82 L88 60 L76 35"/>
    <path d="M12 62 L31 66 L50 61 L69 66 L88 60"/><path d="M24 35 L50 27 L76 35"/></g>
  <g fill="#1f4f2c" opacity=".55">${[[8, 70], [12, 48], [28, 52], [48, 50], [70, 48], [88, 52], [34, 40], [74, 22], [16, 28], [90, 68], [26, 76], [76, 74], [44, 76], [58, 16]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/><circle cx="${x + 2.4}" cy="${y + 1}" r="2.4"/>`).join('')}</g>
  <g transform="translate(46 2)"><path d="M0 9 L4 0 L8 9Z" fill="#c9a24e" stroke="#8a6a2a" stroke-width=".4"/><path d="M2 9 L4 4 L6 9Z" fill="#8a6a2a"/></g>
</svg>`;
$('#hero').innerHTML = `<div class="hero-isle">${ISLAND}<span class="hero-pin">🏺</span></div>`;

/* ---------- lá bài ---------- */
function effMini(e) {
  if (!e) return '<small>−1 điểm</small>';
  const t = [];
  if (e.x) t.push(`${fmt(e.x[0])}➜${fmt(e.x[1])}`);
  if (e.g) t.push(fmt(e.g));
  if (e.f) t.push('<span class="fx">🔥😱</span>');
  if (e.d) t.push(`<span class="fx">+${e.d}🂠</span>`);
  if (e.r) t.push(`<span class="fx">−${e.r}${RI.t}📓</span>`);
  if (e.plane) t.push('<span class="fx">✈️</span>');
  if (e.disc) t.push(`<span class="fx">−${e.disc.n}${RI[e.disc.r]}🛒</span>`);
  return t.join(' ');
}
function card(id, cls = '', extra = '') {
  const c = E.cardOf(id);
  const em = c.k === 'art' ? '🏺' : c.k === 'fear' ? '😱' : c.k === 'start' ? '🎒' : '🛠️';
  return `<div class="pc k-${c.k} ${cls}" data-cid="${id}" title="${esc(c.n)} – ${esc(E.effText(c.e))}" ${extra}>
    <div class="ph">${c.cost != null ? `<span class="cost">${c.cost}${c.k === 'art' ? RI.o : RI.c}</span>` : '<span></span>'}${c.p ? `<span class="vp">${c.p > 0 ? '+' : ''}${c.p}</span>` : ''}</div>
    <div class="gl">${em}</div>${c.z ? '<span class="zz" title="Hành động phụ: không mất lượt">⚡</span>' : ''}${c.k === 'art' ? '<span class="tx" title="Dùng từ trên tay: trả 1 bảng đá">🪨</span>' : ''}<div class="nm">${esc(c.n)}</div><div class="ef">${effMini(c.e)}</div><div class="tvc">${TV[c.tv]}</div></div>`;
}
const guardTag = (gid, cls = '') => { const G = E.guardOf(gid); return `<div class="gd ${cls}" title="${esc(G.n)}: hạ bằng ${Object.entries(G.cost).map(([k, n]) => n + ' ' + E.RES_NAME[k]).join(', ')} → +${E.GUARD_PTS} điểm + ân huệ"><span class="ge">${GUARD_IC[gid] || '👹'}</span><span class="gc">${fmt(G.cost)}</span></div>`; };

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/4 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 4 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🤖 Sức máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}</div>
    ${n === 1 ? `<div class="opt"><b>🌑 Đối thủ ảo</b>${seg('rival', [[1, 'Có'], [0, 'Không']])}</div>` : ''}
    <p class="note">${n === 1 ? (o.rival ? '🌑 Chơi một mình với Đối thủ Bóng Đêm: nó chiếm chỗ đào, giành lá ở chợ, đua nghiên cứu. Sức đối thủ theo Sức máy.' : '🧭 Chơi một mình: thử phá kỷ lục điểm của bạn.') : '5 vòng · nhiều điểm nhất thắng.'}</p>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 1; $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

/* ---------- ván chơi ---------- */
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
function lastText(v) {
  const L = v.last; if (!L || !L.by) return ''; const who = nmOf(v, L.by), st = L.site && v.sites.find(s => s.id === L.site);
  const paid = L.used ? `${L.used.map(id => TV[E.cardOf(id).tv]).join('')}${L.coins ? ` + ${L.coins}${RI.c}` : ''}` : '';
  switch (L.t) {
    case 'dig': return `⛏️ ${who} đào ở <b>${esc(E.siteName(st))}</b> ${fmt(L.g)}${paid ? ` <small>(đi lại: ${paid})</small>` : ''}`;
    case 'discover': return `🧭 ${who} khám phá <b>${esc(E.tileOf(L.tile).n)}</b> ${fmt(E.tileOf(L.tile).g)} + 🗿${L.guard ? ` · ${GUARD_IC[L.guard]} <b>${esc(E.guardOf(L.guard).n)}</b> thức giấc!` : ''}`;
    case 'fight': return `⚔️ ${who} hạ <b>${esc(E.guardOf(L.guard).n)}</b> ${GUARD_IC[L.guard]} (+${E.GUARD_PTS})`;
    case 'buy': return `🛒 ${who} mua <b>${esc(E.cardOf(L.id).n)}</b>`;
    case 'play': return `🃏 ${who} dùng <b>${esc(E.cardOf(L.id).n)}</b>`;
    case 'research': return `${L.w === 'g' ? '🔍' : '📓'} ${who} nghiên cứu lên bậc ${L.lv}`;
    case 'idol': return `🗿 ${who} đặt tượng thần ${fmt(L.g)}`;
    case 'boon': return `✨ ${who} dùng ân huệ ${GUARD_IC[L.id]}`;
    case 'help': return `🧑‍🔬 ${who} nhờ trợ lý <b>${esc(E.asOf(L.id).n)}</b>`;
    case 'asst': return `🧑‍🔬 ${who} thuê trợ lý <b>${esc(E.asOf(L.id).n)}</b>`;
    case 'temple': return `⛩️ ${who} lấy ô đền thờ <b>${L.k} điểm</b>`;
    case 'pass': return `💤 ${who} nghỉ vòng này`;
  }
  return '';
}
function siteBtn(v, st, me, myTurn) {
  const [x, y] = POS[st.id], mine = st.occ.includes(ui.myId), full = st.occ.length >= st.sp;
  let can = false;
  if (myTurn && me && !full && me.workers.length < E.WORKERS) {
    const plan = E.travelPlan(me.hand, me.r.c, me.planes, st.tc);
    can = !!plan && (st.open || (me.r.o >= E.DISC_COST[st.lv] && (st.lv === 1 ? v.tiles1 : v.tiles2)));
  }
  const fightable = myTurn && st.guard && mine;
  const isSel = sel && sel.site === st.id;
  return `<button type="button" class="site lv${st.lv}${st.open ? ' open' : ' shut'}${can || fightable ? ' can' : ''}${isSel ? ' sel' : ''}" style="left:${x}%;top:${y}%" data-site="${st.id}">
    <span class="sn">${st.open ? esc(E.siteName(st)) : st.lv === 1 ? '🌿 Rừng rậm' : '🌋 Vùng sâu'}</span>
    <span class="sg">${st.open ? fmt(st.g) : `<span class="dc">${E.DISC_COST[st.lv]}${RI.o}</span><span class="q">?</span>${st.idols ? `<span class="ido" title="${st.idols} tượng thần">🗿${st.idols > 1 ? '×' + st.idols : ''}</span>` : ''}`}</span>
    <span class="stv">${tvIc(st.tc)}</span>
    ${st.guard ? guardTag(st.guard, 'on') : ''}
    <span class="wkr">${st.occ.map(w => `<i class="wk" style="--pc:${PCOL[pIdx(v, w)]}" title="Thợ của ${esc(nmOf(v, w))}"></i>`).join('')}${st.lv === 0 && st.sp < 2 && v.players.length > 1 ? '<i class="wk blk" title="Chỗ thứ hai bị chặn (ít người chơi)"></i>' : ''}</span>
  </button>`;
}
function researchHTML(v, me, myTurn) {
  const R = E.RESEARCH, cells = [];
  for (let lv = 0; lv <= E.TOP; lv++) {
    const r = R[lv];
    const gl = v.players.filter(p => p.gl === lv).concat(v.rival && v.rival.gl === lv ? [{ id: 'rv' }] : []);
    const nb = v.players.filter(p => p.nb === lv);
    const bonus = lv >= 1 && lv < E.TOP && v.rb[lv] != null ? E.RES_BONUS[v.rb[lv]] : null;
    const isNext = me && myTurn && ((me.gl + 1 === lv) || (me.nb + 1 === lv && lv <= me.gl && lv < E.TOP));
    cells.push(`<div class="rlv${lv === E.TOP ? ' top' : ''}${isNext ? ' nxt' : ''}" data-lv="${lv}">
      <b>${lv === E.TOP ? '⛩️ Đền' : 'Bậc ' + lv}</b>
      <span class="rc">${lv === 0 ? '—' : `🔍 ${fmt(r.g)} · 📓 ${fmt(r.n)}`}</span>
      <span class="rr">${lv === 0 ? '' : (r.rg && r.rg.lost ? '🏆 Đền Thất Lạc' : `${r.rg ? '🔍 ' + (r.rg.idol ? '🗿' : r.rg.asst ? '🧑‍🔬' : r.rg.up ? '⬆️🧑‍🔬' : fmt(r.rg) + (r.rg.d ? ` +${r.rg.d}🂠` : '')) : ''} · ${r.rn ? '📓 ' + (r.rn.asst ? '🧑‍🔬' : r.rn.up ? '⬆️🧑‍🔬' : fmt(r.rn) + (r.rn.d ? ` +${r.rn.d}🂠` : '')) : ''}`)}</span>
      <span class="rp">${lv === E.TOP ? '' : `🔍${r.pg} 📓${r.pn}`}</span>
      <span class="mk">${gl.map(p => `<i class="mkg" style="--pc:${PCOL[pIdx(v, p.id)]}">🔍</i>`).join('')}${nb.map(p => `<i class="mkn" style="--pc:${PCOL[pIdx(v, p.id)]}">📓</i>`).join('')}</span>
      ${bonus ? `<span class="rb" title="Thẻ thưởng: ai tới bậc này trước thì lấy">🎁 ${fmt(bonus)}${bonus.d ? ` +${bonus.d}🂠` : ''}${bonus.f ? ' 🔥' : ''}${bonus.plane ? ' ✈️' : ''}</span>` : ''}
    </div>`);
  }
  const tt = `<div class="ttl">${E.T_STACKS.map(st => { const c = E.tCost(st), ok = me && myTurn && me.gl >= E.TOP && v.stacks[st.k] && Object.entries(c).every(([q, n]) => me.r[q] >= n);
    return `<button type="button" class="tt${ok ? ' can' : ''}" data-tt="${st.k}" ${ok ? '' : 'disabled'}>⛩️ <b>${st.p}đ</b> <small>${fmt(c)}</small> <i>×${v.stacks[st.k]}</i></button>`; }).join('')}</div>`;
  return `<h3>🔍 Đường nghiên cứu <small>kính lúp 🔍 / sổ tay 📓 – sổ tay không vượt kính lúp</small></h3><div class="rgrid">${cells.join('')}</div>${tt}`;
}
const asCard = (h, cls = '', btn = '') => { const A = E.asOf(h.id || h), gold = h.gold; return `<div class="asc${gold ? ' gold' : ''}${h.used ? ' used' : ''} ${cls}" title="${esc(A.n)} – bạc: ${esc(E.effText(A.s))} · vàng: ${esc(E.effText(A.gd))}"><b>${esc(A.n)}${gold ? ' ★' : ''}</b><small>${effMini(gold ? A.gd : A.s)}</small>${btn}</div>`; };

function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), myTurn = !!me && v.cur === ui.myId && v.phase === 'play', ended = v.phase === 'ended';
  if (prev && prev.gid !== v.gid) { sel = null; endShown = ''; }
  // đối thủ + người chơi
  $('#opps').innerHTML = v.players.filter(p => p.id !== ui.myId).map(p => `<div class="opp${p.passed ? ' pas' : ''}${ended && (v.winner || []).includes(p.id) ? ' won' : ''}" style="--pc:${PCOL[pIdx(v, p.id)]}">
      ${avatar(p.name, 24)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}</span>
      <span class="pt">${ended && p.score ? p.score.total : ''}⭐</span>
      <small>🃏${p.handN} · 🔍${p.gl} 📓${p.nb} · 🗿${p.idols + p.slots} · ⚔️${p.guards.length}${p.passed ? ' · 💤 nghỉ' : ''}</small></div>`).join('')
    + (v.rival ? `<div class="opp rv${v.rival.passed ? ' pas' : ''}${ended && !(v.winner || []).length ? ' won' : ''}" style="--pc:${PCOL[4]}">
      <span class="rv-ic">🌑</span><span class="nm">${E.RIVAL_NAME}</span><span class="pt">${ended && v.rival.total != null ? v.rival.total : v.rival.pts}⭐</span>
      <small>🔍${v.rival.gl} · còn ${v.rival.left} thẻ${v.rival.last ? ' · ' + esc(v.rival.last.did) : ''}</small></div>` : '');
  // bản đồ
  $('#map').innerHTML = ISLAND + v.sites.map(st => siteBtn(v, st, me, myTurn)).join('');
  // nghiên cứu + chợ
  $('#research').innerHTML = researchHTML(v, me, myTurn);
  const buyable = (k, id) => { if (!myTurn || !me) return false; const r = k === 'art' ? 'o' : 'c', dh = me.as.find(h => !h.used && E.asEff(h).disc && E.asEff(h).disc.r === r); return me.r[r] >= E.cardOf(id).cost - (dh ? E.asEff(dh).disc.n : 0); };
  $('#market').innerHTML = `<h3>🛒 Chợ <small>gậy mặt trăng 🌙 ở lá đầu mỗi hàng – cuối vòng 2 lá sát gậy bị loại</small></h3>
    <div class="mrow"><span class="mlab">🛠️ Đồ vật <small>(${v.itemsN} còn)</small></span>${v.mItems.map((id, i) => card(id, `mk${buyable('item', id) ? ' can' : ''}${sel && sel.buy === id ? ' sel' : ''}`, `data-buy="item" data-i="${i}"`)).join('') || '<small>Hết đồ vật.</small>'}</div>
    <div class="mrow"><span class="mlab">🏺 Cổ vật <small>(${v.artsN} còn)</small></span>${v.mArts.map((id, i) => card(id, `mk${buyable('art', id) ? ' can' : ''}${sel && sel.buy === id ? ' sel' : ''}`, `data-buy="art" data-i="${i}"`)).join('') || '<small>Hết cổ vật.</small>'}</div>
    <div class="mrow as"><span class="mlab">🧑‍🔬 Trợ lý</span>${v.aOffer.map((id, i) => id ? asCard({ id, gold: false, used: false }, 'offer', `<small>${v.asstN[i]} lá</small>`) : `<div class="asc empty"><small>Hết chồng ${i + 1}</small></div>`).join('')}</div>`;
  // khu của mình
  if (me) {
    const sc = ended ? me.score : null;
    $('#me').innerHTML = `<div class="me-res">${Object.entries(me.r).map(([k, n]) => `<span class="rs r-${k}">${RI[k]}<b>${n}</b></span>`).join('')}<span class="rs">✈️<b>${me.planes}</b></span><span class="rs">🗿<b>${me.idols}</b> <small>đã đặt ${me.slots}/4</small></span><span class="rs">⚔️<b>${me.guards.length}</b></span><span class="rs">😱<b>${me.fearN}</b></span><span class="rs">🂠<b>${me.deckN}</b></span>${sc ? `<span class="rs tot">⭐<b>${sc.total}</b></span>` : ''}</div>
      <div class="me-hand">${me.hand.map((id, i) => card(id, `hd${sel && sel.hand === i ? ' sel' : ''}`, `data-hand="${i}"`)).join('') || '<small>Chưa có lá nào trên tay.</small>'}</div>
      <div class="me-sub">${me.as.map(h => asCard(h, 'mine', myTurn && !h.used && !E.asEff(h).disc ? `<button class="btn sm" data-use-as="${h.id}">Nhờ</button>` : '')).join('')}
      ${me.boons.map(id => `<button class="btn sm boon" data-boon="${id}" title="Ân huệ ${esc(E.guardOf(id).n)}: ${esc(E.effText(E.guardOf(id).b))}">✨ ${GUARD_IC[id]} ${esc(E.guardOf(id).n)}</button>`).join('')}
      ${me.play.length ? `<span class="played"><small>Đã dùng vòng này:</small> ${me.play.map(id => `<span title="${esc(E.cardOf(id).n)}">${E.cardOf(id).k === 'fear' ? '😱' : '🃏'}</span>`).join('')}</span>` : ''}</div>`;
  } else $('#me').innerHTML = '<small>👀 Bạn đang xem.</small>';
  // tin nhắn + nút
  const cur = v.players.find(p => p.id === v.cur);
  $('#round').textContent = ended ? '🏁 Hết ván' : `🏺 Vòng ${v.round}/5 · ${myTurn ? '🎯 Lượt của bạn' : '⏳ ' + (cur ? cleanName(cur.name) : '')}${v.rival ? ' · 🌑 Bóng Đêm' : ''}`;
  let msg = '', acts = '';
  if (ended) {
    const won = (v.winner || []).includes(ui.myId);
    msg = won ? `🎉 Bạn thắng!` : (v.winner || []).length ? `🏆 ${(v.winner || []).map(id => nmOf(v, id)).join(', ')} thắng!` : `🌑 ${E.RIVAL_NAME} thắng!`;
    if (me && me.score) msg += ` Bạn được ${me.score.total} điểm.`;
    acts = `<button class="btn" data-a="result">📊 Bảng điểm</button>` + (ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '');
  } else if (v.spec) msg = '<small>👀 Bạn đang xem.</small>';
  else if (v.pend && v.pend.pid === ui.myId) { msg = '🧑‍🔬 Chọn 1 trợ lý để thuê (mặt trên mỗi chồng):'; acts = ''; }
  else if (!myTurn) msg = `<small>Chờ ${cur ? esc(cleanName(cur.name)) : ''}…</small>`;
  else {
    msg = me.passed ? '<small>Bạn đã nghỉ vòng này.</small>' : 'Chạm <b>địa điểm</b> trên đảo, <b>lá ở chợ</b>, <b>lá trên tay</b> hoặc <b>bậc nghiên cứu</b> để làm việc — mỗi lượt 1 việc chính.';
    acts = `<button class="btn" data-a="idol" ${me.idols && me.slots < 4 && !me.idolTurn ? '' : 'disabled'}>🗿 Đặt tượng (${me.idols})</button><button class="btn" data-a="pass" ${me.passed ? 'disabled' : ''}>💤 Nghỉ vòng này</button>`;
  }
  if (!ended && v.log.length) msg += `<br><small>${esc(v.log[v.log.length - 1])}</small>`;
  const lt = lastText(v); if (lt && !ended) msg += `<br><small>${lt}</small>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  renderDetail(v, me, myTurn);
  if (v.pend && v.pend.pid === ui.myId) openAsst(v);
  if (ended && endShown !== v.gid) { endShown = v.gid; beep('end'); openResult(v); }
  if (!ended) endShown = '';
}
function renderDetail(v, me, myTurn) {
  const el = $('#detail');
  if (!me || !myTurn || v.phase !== 'play') { el.innerHTML = ''; return; }
  if (!sel) { el.innerHTML = '<small>👆 Chạm một địa điểm, lá chợ, lá tay hoặc bậc nghiên cứu để xem việc làm được.</small>'; return; }
  if (sel.site) {
    const st = v.sites.find(s => s.id === sel.site); if (!st) { el.innerHTML = ''; return; }
    const plan = E.travelPlan(me.hand, me.r.c, me.planes, st.tc);
    const payT = plan ? [plan.cards.map(i => `<b>${esc(E.cardOf(me.hand[i]).n)}</b>`).join(', '), plan.planes ? `${plan.planes} vé ✈️` : '', plan.coins ? `${plan.coins}${RI.c} (✈️)` : ''].filter(Boolean).join(' + ') : '';
    const mine = st.occ.includes(ui.myId), full = st.occ.length >= st.sp, hasWorker = me.workers.length < E.WORKERS;
    if (st.guard && mine) {
      const G = E.guardOf(st.guard), ok = Object.entries(G.cost).every(([k, n]) => me.r[k] >= n);
      el.innerHTML = `<div class="dt"><b>${GUARD_IC[st.guard]} ${esc(G.n)}</b> <small>quái giữ đền ở ${esc(E.siteName(st))}</small><div>Hạ bằng ${fmt(G.cost)} → +${E.GUARD_PTS} điểm + ân huệ: ${esc(E.effText(G.b))}</div>
        <div class="btns"><button class="btn pri" data-a="fight" ${ok ? '' : 'disabled'}>⚔️ Hạ quái</button><button class="btn" data-a="clear">Đóng</button></div></div>`;
    } else if (!st.open) {
      const c = E.DISC_COST[st.lv], ok = me.r.o >= c && (st.lv === 1 ? v.tiles1 : v.tiles2) && hasWorker && !!plan;
      el.innerHTML = `<div class="dt"><b>🧭 Khám phá ${st.lv === 1 ? 'vùng rừng rậm' : 'vùng sâu'}</b><div>Trả ${c}${RI.o} + phí đi lại ${tvIc(st.tc)}${payT ? ` (sẽ trả: ${payT})` : ''} → mở 1 địa điểm mới, nhận tài nguyên + 🗿×${st.idols} tượng${st.lv === 2 ? ' (1 tượng ngửa có thưởng)' : ''}.</div>
        <div class="btns"><button class="btn pri" data-a="discover" ${ok ? '' : 'disabled'}>🧭 Khám phá (${c}${RI.o})</button><button class="btn" data-a="clear">Đóng</button></div>
        ${!plan ? '<small>Không đủ lá / tiền trả phí đi lại.</small>' : ''}${!hasWorker ? '<small>Hết thợ trong vòng này.</small>' : ''}</div>`;
    } else {
      const ok = !full && hasWorker && !!plan;
      el.innerHTML = `<div class="dt"><b>⛏️ ${esc(E.siteName(st))}</b> <small>${fmt(st.g)} · phí đi lại ${tvIc(st.tc)}${payT ? ` (sẽ trả: ${payT})` : ''}</small>
        <div>Thợ đang ở đây: ${st.occ.map(w => nmOf(v, w)).join(', ') || 'chưa có ai'}${st.sp < 2 ? ' (chỉ 1 chỗ)' : ''}${st.guard ? ` · 👹 ${esc(E.guardOf(st.guard).n)} đang giữ` : ''}</div>
        <div class="btns"><button class="btn pri" data-a="dig" ${ok ? '' : 'disabled'}>⛏️ Đào lấy ${fmt(st.g)}</button><button class="btn" data-a="clear">Đóng</button></div>
        ${full ? '<small>Hết chỗ ở đó.</small>' : ''}${!plan ? '<small>Không đủ lá / tiền trả phí đi lại.</small>' : ''}${!hasWorker ? '<small>Hết thợ trong vòng này.</small>' : ''}</div>`;
    }
    return;
  }
  if (sel.buy) {
    const c = E.cardOf(sel.buy), k = c.k === 'art' ? 'o' : 'c';
    const dh = me.as.find(h => !h.used && E.asEff(h).disc && E.asEff(h).disc.r === k);
    const dcost = dh ? Math.max(0, c.cost - E.asEff(dh).disc.n) : null;
    const ok = me.r[k] >= (dcost ?? c.cost);
    el.innerHTML = `<div class="dt"><b>${c.k === 'art' ? '🏺' : '🛠️'} ${esc(c.n)}</b> <small>giá ${c.cost}${RI[k]} · ${c.p} điểm · đi lại ${TV[c.tv]}${c.k === 'art' ? ' · dùng ngay khi mua, hiệu ứng: ' + esc(E.effText(c.e)) : ' · vào đầu chồng bài'}</small>
      <div>${esc(E.effText(c.e))}</div>
      <div class="btns"><button class="btn pri" data-a="buy" ${ok ? '' : 'disabled'}>🛒 Mua (${c.cost}${RI[k]})</button>
      ${dh ? `<button class="btn" data-a="buyh" data-h="${dh.id}">🧑‍🔬 Nhờ ${esc(E.asOf(dh.id).n)} mua (${dcost}${RI[k]})</button>` : ''}
      <button class="btn" data-a="clear">Đóng</button></div></div>`;
    return;
  }
  if (sel.hand != null) {
    const id = me.hand[sel.hand], c = E.cardOf(id);
    const tax = c.k === 'art' ? 1 : 0;
    const ok = c.e && me.r.t >= tax && (!c.e.x || Object.entries(c.e.x[0]).every(([k, n]) => me.r[k] >= n + (k === 't' ? tax : 0)));
    el.innerHTML = `<div class="dt"><b>🃏 ${esc(c.n)}</b> <small>${c.p} điểm · đi lại ${TV[c.tv]}${c.z ? ' · ⚡ hành động phụ (không mất lượt)' : ''}${tax ? ' · dùng từ tay trả 1 🪨' : ''}</small>
      <div>${esc(E.effText(c.e))}</div>
      <div class="btns"><button class="btn pri" data-a="play" ${ok ? '' : 'disabled'}>🃏 Dùng lá</button><button class="btn" data-a="clear">Đóng</button></div></div>`;
    return;
  }
  if (sel.lv != null) {
    const lv = sel.lv;
    const isNextG = lv === me.gl + 1, isNextN = lv === me.nb + 1 && lv <= me.gl && lv < E.TOP;
    if (!isNextG && !isNextN) { el.innerHTML = `<div class="dt"><b>🔍 Nghiên cứu bậc ${lv}</b><div>Chỉ nghiên cứu được bậc tiếp theo (kính lúp bậc ${me.gl + 1}${me.nb + 1 <= me.gl ? `, sổ tay bậc ${me.nb + 1}` : ''}).</div><div class="btns"><button class="btn" data-a="clear">Đóng</button></div></div>`; return; }
    const row = (w, label, ic) => { const c = E.resCost(me, w); if (!c) return `<div>${ic} ${label}: ${w === 'n' ? 'sổ tay không vượt kính lúp.' : 'đã ở Đền Thất Lạc.'}</div>`;
      const ok = Object.entries(c).every(([k, n]) => k[0] === '_' || me.r[k] >= n);
      const R = E.RESEARCH[lv], rw = R[w === 'g' ? 'rg' : 'rn'];
      return `<div>${ic} <b>${label} lên bậc ${lv}</b>: trả ${fmt(c)} → ${rw.lost ? '🏆 tới Đền Thất Lạc!' : `+${w === 'g' ? R.pg : R.pn} điểm, thưởng ${rw.idol ? '🗿 tượng' : rw.asst ? '🧑‍🔬 thuê trợ lý' : rw.up ? '⬆️ nâng trợ lý' : E.effText({ g: rw, d: rw.d, f: rw.f })}`}${v.rb[lv] != null && lv < E.TOP ? ` + 🎁 thẻ thưởng` : ''}
      <button class="btn pri sm" data-a="research" data-w="${w}" ${ok ? '' : 'disabled'}>Nghiên cứu ${ic}</button></div>`; };
    el.innerHTML = `<div class="dt"><b>🔍 Nghiên cứu bậc ${lv}</b>${isNextG ? row('g', 'Kính lúp', '🔍') : ''}${isNextN ? row('n', 'Sổ tay', '📓') : ''}<div class="btns"><button class="btn" data-a="clear">Đóng</button></div></div>`;
    return;
  }
  if (sel.tt) {
    const st = E.T_STACKS.find(t => t.k === sel.tt), c = E.tCost(st);
    const ok = me.gl >= E.TOP && v.stacks[st.k] && Object.entries(c).every(([k, n]) => me.r[k] >= n);
    el.innerHTML = `<div class="dt"><b>⛩️ Ô đền thờ ${st.p} điểm</b> <small>trả ${fmt(c)} · còn ${v.stacks[st.k]} ô</small>
      <div class="btns"><button class="btn pri" data-a="temple" ${ok ? '' : 'disabled'}>⛩️ Lấy ô ${st.p} điểm</button><button class="btn" data-a="clear">Đóng</button></div></div>`;
    return;
  }
  el.innerHTML = '';
}
function openAsst(v) {
  ui.openModal(`<h2>🧑‍🔬 Thuê trợ lý</h2><p class="center">Chọn 1 trợ lý (mặt trên mỗi chồng):</p><div class="pick">${v.aOffer.map(id => id ? `<button class="btn" data-as="${id}">${asCard({ id, gold: false, used: false })}</button>` : '').join('')}</div>`);
  document.querySelectorAll('[data-as]').forEach(b => { b.onclick = () => { ui.closeModal(); ui.act({ type: 'asst', id: b.dataset.as }); }; });
}
function openIdol(v) {
  const me = v.players.find(p => p.id === ui.myId);
  ui.openModal(`<h2>🗿 Đặt tượng thần</h2><p class="center">Đặt 1 tượng vào ô trái nhất còn trống (còn ${me.idols} tượng, đã đặt ${me.slots}/4). Chọn thưởng:</p>
    <div class="pick">${E.IDOL_GAIN.map((g, i) => `<button class="btn" data-k="${i}">🗿 ${E.effText({ g, d: g.d, f: g.f })}</button>`).join('')}</div>
    <div class="btns"><button class="btn" id="m-close">Thôi</button></div>`);
  $('#m-close').onclick = ui.closeModal;
  document.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { ui.closeModal(); ui.act({ type: 'idol', k: +b.dataset.k }); }; });
}
function openResult(v) {
  const rows = [...v.players].sort((a, b) => (b.score?.total || 0) - (a.score?.total || 0));
  const row = p => { const s = p.score; return `<tr class="${(v.winner || []).includes(p.id) ? 'win' : ''}"><td>${nmOf(v, p.id)}</td><td>${s.research}</td><td>${s.notebook}</td><td>${s.temple}</td><td>${s.idols}</td><td>${s.guards}</td><td>${s.cards}</td><td>${s.fear}</td><td><b>${s.total}</b></td></tr>`; };
  ui.openModal(`<h2>📊 Bảng điểm</h2><div style="overflow-x:auto"><table class="res"><tr><th>Người chơi</th><th>🔍</th><th>📓</th><th>⛩️</th><th>🗿</th><th>⚔️</th><th>🃏</th><th>😱</th><th>Tổng</th></tr>
    ${rows.map(row).join('')}
    ${v.rival ? `<tr class="${!(v.winner || []).length ? 'win' : ''}"><td>🌑 ${E.RIVAL_NAME}</td><td colspan="7"><small>nghiên cứu + điểm hành động</small></td><td><b>${v.rival.total}</b></td></tr>` : ''}</table></div>
    <p class="hint center">🔍 kính lúp · 📓 sổ tay · ⛩️ ô đền thờ · 🗿 tượng thần · ⚔️ quái đã hạ · 🃏 điểm lá bài · 😱 Sợ hãi (−1/lá)</p>
    <div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
}
function renderOld(v, prev) { render(v, prev); }
function onRender(v, prev) {
  if (v && prev && prev.gid === v.gid && prev.seq !== v.seq && v.last && JSON.stringify(v.last) !== JSON.stringify(prev.last)) {
    const t = v.last.t; beep(t === 'discover' ? 'disc' : t === 'fight' ? 'fight' : t === 'buy' ? 'buy' : t === 'research' ? 'res' : t === 'dig' ? 'dig' : 'card');
    if (v.last.by !== ui.myId && t === 'dig') toast(lastText(v).replace(/<[^>]+>/g, ''));
  }
  if (v) render(v, prev);
}
// ---------- tương tác ----------
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return;
  const site = e.target.closest('.site');
  if (site) { sel = sel && sel.site === site.dataset.site ? null : { site: site.dataset.site }; render(v, null); return; }
  const mk = e.target.closest('[data-buy]');
  if (mk) { const id = (mk.dataset.buy === 'art' ? v.mArts : v.mItems)[+mk.dataset.i]; sel = sel && sel.buy === id ? null : { buy: id }; render(v, null); return; }
  const hd = e.target.closest('[data-hand]');
  if (hd) { const i = +hd.dataset.hand; sel = sel && sel.hand === i ? null : { hand: i }; render(v, null); return; }
  const lv = e.target.closest('.rlv');
  if (lv) { const n = +lv.dataset.lv; sel = sel && sel.lv === n ? null : { lv: n }; render(v, null); return; }
  const tt = e.target.closest('[data-tt]');
  if (tt) { sel = sel && sel.tt === tt.dataset.tt ? null : { tt: tt.dataset.tt }; render(v, null); return; }
  const ua = e.target.closest('[data-use-as]');
  if (ua) { ui.act({ type: 'help', id: ua.dataset.useAs }); return; }
  const bn = e.target.closest('[data-boon]');
  if (bn) { ui.act({ type: 'boon', id: bn.dataset.boon }); return; }
  const b = e.target.closest('button'); if (!b || b.disabled) return; const a = b.dataset.a;
  const me = v.players.find(p => p.id === ui.myId);
  if (a === 'clear') { sel = null; render(v, null); }
  else if (a === 'dig') ui.act({ type: 'dig', site: sel.site });
  else if (a === 'discover') ui.act({ type: 'discover', site: sel.site });
  else if (a === 'fight') ui.act({ type: 'fight', site: sel.site });
  else if (a === 'buy') ui.act({ type: 'buy', k: E.cardOf(sel.buy).k === 'art' ? 'art' : 'item', id: sel.buy });
  else if (a === 'buyh') ui.act({ type: 'buy', k: E.cardOf(sel.buy).k === 'art' ? 'art' : 'item', id: sel.buy, h: b.dataset.h });
  else if (a === 'play') ui.act({ type: 'play', id: me.hand[sel.hand] });
  else if (a === 'research') ui.act({ type: 'research', w: b.dataset.w });
  else if (a === 'temple') ui.act({ type: 'temple', k: sel.tt });
  else if (a === 'idol') openIdol(v);
  else if (a === 'pass') ui.act({ type: 'pass' });
  else if (a === 'result') openResult(v);
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
  if (['dig', 'discover', 'fight', 'buy', 'buyh', 'play', 'research', 'temple', 'pass'].includes(a)) sel = null;
});
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Phế Tích Bí Ẩn</h2>
    <p><b>Mục tiêu:</b> sau 5 vòng, ai nhiều điểm nhất thắng. Điểm tới từ nghiên cứu, đền thờ, tượng thần, quái đã hạ và lá bài – trừ 1 điểm mỗi lá Sợ hãi còn lại.</p>
    <h3>Mỗi lượt – 1 việc chính</h3><ul>
    <li><b>⛏️ Đào</b>: cử 1 trong 2 thợ tới địa điểm đã mở, trả phí đi lại bằng lá trên tay (✈️ trả mọi loại, 🚙/⛵ trả được 👣, hoặc 2🪙 = 1✈️) rồi nhận tài nguyên ghi trên đó. Mỗi địa điểm chỉ 1 thợ (trại có sẵn 2 chỗ, ít người thì chặn bớt).</li>
    <li><b>🧭 Khám phá</b>: trả 3🧭 (vùng I) hoặc 6🧭 (vùng II) + phí đi lại để mở địa điểm mới, nhận tài nguyên + tượng thần (vùng I ×1, vùng II ×2) – có thể có quái giữ đền thức giấc.</li>
    <li><b>⚔️ Hạ quái</b>: thợ của bạn đang ở địa điểm có quái thì trả phí ghi trên quái → +5 điểm và 1 ân huệ dùng 1 lần (việc phụ).</li>
    <li><b>🛒 Mua lá</b>: đồ vật trả 🪙, cổ vật trả 🧭. Đồ vật vào đầu chồng bài; cổ vật dùng ngay hiệu ứng. Gậy mặt trăng 🌙: cuối vòng 2 lá sát gậy bị loại khỏi chợ.</li>
    <li><b>🃏 Đánh 1 lá</b> trên tay lấy hiệu ứng. Lá có ⚡ là hành động phụ, không mất lượt. Dùng cổ vật từ tay trả thêm 1🪨.</li>
    <li><b>🔍 Nghiên cứu</b>: đẩy kính lúp hoặc sổ tay lên 1 bậc (sổ tay không vượt kính lúp). Bậc 7 là Đền Thất Lạc (16/13/10/8 điểm theo thứ tự tới). Ai tới bậc nào trước lấy thẻ thưởng bậc đó.</li>
    <li><b>⛩️ Ô đền thờ</b>: đã tới Đền Thất Lạc thì đổi 🪨/🏹/💎 lấy ô 11/6/2 điểm.</li>
    <li><b>💤 Nghỉ</b>: ra khỏi vòng này; khi mọi người đều nghỉ thì sang vòng mới.</li></ul>
    <h3>Việc phụ – không mất lượt</h3><ul>
    <li><b>🗿 Đặt tượng thần</b>: 1 lần/lượt, chọn 1 trong 5 thưởng. Mỗi tượng 3 điểm cuối ván; ô tượng còn trống cuối ván cũng cho điểm in trên ô.</li>
    <li><b>✨ Ân huệ</b> quái đã hạ và <b>🧑‍🔬 trợ lý</b> (tối đa 2 người, mỗi vòng nhờ 1 lần; trợ lý giảm giá chỉ dùng khi mua lá).</li></ul>
    <h3>Sợ hãi 😱</h3><ul><li>Thợ rời khỏi địa điểm còn quái cuối vòng thì +1 lá Sợ hãi. Lá Sợ hãi −1 điểm, đốt được bằng vài hiệu ứng (🔥). Lá trên tay cuối vòng tự bỏ xuống, xào lại cùng khu đã dùng.</li></ul>
    <h3>Chơi một mình 🌑</h3><ul><li>Đối thủ Bóng Đêm lật 1 thẻ hành động sau mỗi lượt của bạn: chiếm chỗ đào, giành lá ở chợ, đua nghiên cứu, khám phá, hạ quái. Thắng nó mới là thắng ván.</li></ul>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('phetich-sound', sound ? '1' : '0'); drawSound(); beep('buy'); };
const ui = gameKit({ game: 'phetich', net: NET, onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); }, onState: (v, prev) => { if (v) onRender(v, prev); else { endShown = null; sel = null; } }, offline: () => {} });
