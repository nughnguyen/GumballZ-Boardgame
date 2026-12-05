// 🌳 Rừng Loạn – luật chơi (thuần logic, chạy ở máy giữ phòng).
// Bốn phe không giống nhau tranh khu rừng 12 khoảnh. Ai đạt đủ điểm trước thì thắng.
//   Lửng Thợ Xây: 3 hành động / lượt (Đánh, Đi, Tuyển, Xây) – xây công trình ghi điểm.
//   Quạ Hội Đồng: thêm 1–2 lá vào Pháp Lệnh rồi bắt buộc làm hết theo chất khoảnh; không làm nổi → Loạn.
//   Ếch Nổi Dậy: gieo mầm (ghi điểm), huy động người ủng hộ, nổi dậy; sĩ quan làm việc quân sự.
//   Nhím Lang Thang: dùng đồ (ủng, kiếm, đèn…) để đi, khám tàn tích, làm nhiệm vụ, giúp phe khác.
// Đánh nhau: tung 2 xúc xắc 0–3, bên đánh lấy số lớn, bên thủ lấy số nhỏ; số trúng không quá số lính mình có.
import { CL, ADJ, RUINS, FACS, FAC, CARDS, BLD, B_COST, B_VP, B_MAX, ROOST_VP, ROOST_MAX, DECREE, MAM_COST, MAM_VP, MAM_MAX, ITEMS, RUIN_ITEMS, QUESTS, HAND_MAX, MAX_ROUNDS, WIN_VP } from './data.js?v=1';
import { botAction } from './bot.js?v=1';
export { CL, ADJ, RUINS, FACS, FAC, CARDS, BLD, B_COST, B_VP, ROOST_VP, DECREE, MAM_COST, MAM_VP, ITEMS, QUESTS, WIN_VP };
export { botAction } from './bot.js?v=1';

export const DEFAULT_OPTS = { vp: WIN_VP, time: 90, level: 2 };
export const CHOICES = { vp: [20, 25, 30], time: [60, 90, 0], level: [1, 2, 3] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
const now = () => Date.now();
const COLS = DECREE.map(d => d[0]); // ['R','M','B','X']

/* RNG gieo từ seed: cùng seed → cùng xào bài / xúc xắc, chơi lại được y hệt. */
export function mulberry32(seed) { let x = (Math.floor(seed) || 0) >>> 0; return () => { x = (x + 0x6D2B79F5) >>> 0; let t = x; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* số ngẫu nhiên của ván, giữ trong state để ván tiếp tục được sau khi lưu / máy chủ ngủ dậy */
function rand(s) { let x = (s.rndSeed = (s.rndSeed * 1103515245 + 12345) % 2147483648); return x / 2147483648; }
const d4 = s => Math.floor(rand(s) * 4);

// ---------- tra cứu bàn ----------
export const facOf = (s, pi) => (s.players[pi] && s.players[pi].fac) || null;
export const piOf = (s, fac) => s.players.findIndex(p => p.fac === fac);
export const war = (s, c, pi) => s.cl[c].w[pi] || 0;
export const slotsUsed = (s, c) => s.cl[c].b.length + (s.ruin[c] ? 1 : 0);
export const freeSlots = (s, c) => CL[c].k - slotsUsed(s, c);
export const blds = (s, c, pi) => s.cl[c].b.filter(b => b.o === pi);
export const toks = (s, c, pi) => s.cl[c].t.filter(t => t.o === pi);
export const count = (s, pi, t) => { let n = 0; for (let c = 0; c < 12; c++) n += s.cl[c].b.filter(b => b.o === pi && b.t === t).length + s.cl[c].t.filter(x => x.o === pi && x.t === t).length; return n; };
export const onMap = (s, pi) => { let n = 0; for (let c = 0; c < 12; c++) n += war(s, c, pi); return n; };
export const supply = (s, pi) => FAC[facOf(s, pi)].war - onMap(s, pi);
export const hasMam = (s, c) => s.cl[c].t.some(t => t.t === 'MAM');
/* cai quản: nhiều lính + công trình nhất (không tính mã thông báo, Nhím không cai quản) */
export function ruler(s, c) {
  let best = -1, bv = 0, tie = false;
  s.players.forEach((p, pi) => { if (p.fac === 'h' || !p.fac) return; const v = war(s, c, pi) + blds(s, c, pi).length; if (v > bv) { bv = v; best = pi; tie = false; } else if (v === bv && v > 0) tie = true; });
  return tie ? -1 : best;
}
export const rules = (s, c, pi) => ruler(s, c) === pi;
/* những phe có mặt ở khoảnh c (lính, công trình, mã thông báo – hoặc Nhím đang đứng đó) */
export function present(s, c) {
  const out = [];
  s.players.forEach((p, pi) => {
    if (p.fac === 'h') { if (s.F.h && s.F.h.at === c) out.push(pi); }
    else if (war(s, c, pi) || blds(s, c, pi).length || toks(s, c, pi).length) out.push(pi);
  });
  return out;
}
const suitOk = (cardS, need) => cardS === 'W' || cardS === need;
const isAmb = id => !!CARDS[id].amb;
export const cur = s => (s.phase === 'play' ? s.order[s.ti] : s.phase === 'pick' ? s.pickI : -1);
const nm = (s, pi) => (FAC[facOf(s, pi)] ? FAC[facOf(s, pi)].sh : s.players[pi].name);

// ---------- tạo ván ----------
export function createGame(players, opts = {}, rnd = Math.random) {
  if (players.length < 2) throw new Error('Cần ít nhất 2 phe.');
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS, ...opts };
  if (!CHOICES.vp.includes(o.vp)) o.vp = WIN_VP;
  if (!CHOICES.time.includes(o.time)) o.time = 90;
  if (!CHOICES.level.includes(o.level)) o.level = 2;
  const seed = Number.isFinite(+o.seed) ? Math.floor(+o.seed) : Math.floor(Math.random() * 1e9);
  rnd = mulberry32(seed);
  const ps = players.slice(0, 4);
  const s = {
    gid: Math.random().toString(36).slice(2, 9), seq: 0, phase: 'pick', opts: o, seed,
    players: ps.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, fac: null, vp: 0, hand: [] })),
    pickI: 0, order: [], ti: 0, round: 1, turnN: 0,
    cl: CL.map(() => ({ w: {}, b: [], t: [] })), ruin: {}, deck: shuffle(CARDS.map(c => c.id), rnd), disc: [],
    F: {}, evs: [], evN: 0, log: [], deadline: 0, winner: null, final: null, lastBattle: null,
    rndSeed: Math.floor(rnd() * 1e9),
  };
  log(s, '🌳 Chọn phe: mỗi người lần lượt chọn một phe.');
  return s;
}
function ev(s, e) { e.id = ++s.evN; s.evs.push(e); if (s.evs.length > 40) s.evs.shift(); }
function log(s, t) { s.log.push(t); if (s.log.length > 60) s.log.shift(); }
function draw(s, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { s.deck = shuffle(s.disc, () => rand(s)); s.disc = []; }
    if (!s.deck.length) break;
    out.push(s.deck.pop());
  }
  return out;
}
function giveCards(s, pi, n) { s.players[pi].hand.push(...draw(s, n)); }
function score(s, pi, n, c, why) {
  if (!n) return;
  const p = s.players[pi];
  p.vp = Math.max(0, p.vp + n);
  ev(s, { k: 'vp', pi, n, c: c ?? null, why });
}

/* bày bàn sau khi mọi người đã chọn phe xong */
function setup(s) {
  const P = fac => piOf(s, fac);
  const r2 = mulberry32(s.seed ^ 0x9e3779b9); // xào tàn tích + nhiệm vụ bằng seed của ván
  { const items = shuffle(RUIN_ITEMS.slice(), r2); RUINS.forEach((c, i) => { s.ruin[c] = items[i]; }); }
  const b = P('b'), c = P('c'), f = P('f'), h = P('h');
  if (b >= 0) {
    s.F.b = { wood: 0, built: { TG: 1, HL: 1, XU: 1 }, act: 0, extra: 0, rec: false };
    s.cl[0].w[b] = 2; s.cl[1].w[b] = 1; s.cl[4].w[b] = 1; s.cl[5].w[b] = 1;
    s.cl[0].b.push({ o: b, t: 'TG' }); s.cl[4].b.push({ o: b, t: 'HL' }); s.cl[1].b.push({ o: b, t: 'XU' });
  }
  if (c >= 0) {
    s.F.c = { dec: { R: [{ v: 1, s: 'W' }], M: [{ v: 1, s: 'W' }], B: [], X: [] }, step: 'add', added: 0, wild: 0, ptr: null };
    s.cl[11].b.push({ o: c, t: 'ROOST' }); s.cl[11].w[c] = 6;
  }
  if (f >= 0) s.F.f = { sup: draw(s, 3), off: 1, used: 0, placed: 0, train: false, mob: 0 };
  if (h >= 0) {
    const q = shuffle(QUESTS.map((_, i) => i), r2);
    s.F.h = { at: 5, items: ['B', 'B', 'S', 'T', 'H'].map(t => ({ t, ex: 0, dm: 0 })), quests: q.splice(0, 3), qdeck: q, done: { N: 0, H: 0, L: 0 } };
  }
  s.players.forEach((p, pi) => { p.hand = draw(s, 3); });
  s.order = FACS.map(P).filter(x => x >= 0);
  s.phase = 'play'; s.ti = 0; s.round = 1;
  log(s, '🍂 Ván bắt đầu! Thứ tự lượt: ' + s.order.map(pi => FAC[facOf(s, pi)].sh).join(' → '));
  ev(s, { k: 'start' });
  startTurn(s);
}

// ---------- lượt ----------
function startTurn(s) {
  const pi = cur(s), fac = facOf(s, pi), F = s.F[fac];
  s.turnN++;
  if (fac === 'b') { F.wood += count(s, pi, 'TG'); F.act = 3; F.extra = 0; F.rec = false; }
  if (fac === 'c') {
    F.step = 'add'; F.added = 0; F.wild = 0; F.ptr = null;
    if (!count(s, pi, 'ROOST')) { // mất hết tổ: dựng lại tổ + tối đa 3 lính ở khoảnh vắng nhất còn chỗ
      let best = -1, bv = 1e9;
      for (let c = 0; c < 12; c++) {
        if (freeSlots(s, c) < 1) continue;
        let v = 0; s.players.forEach((_, q) => { v += war(s, c, q); });
        v += s.cl[c].b.length * 2 + s.cl[c].t.length;
        if (v < bv) { bv = v; best = c; }
      }
      if (best >= 0) {
        s.cl[best].b.push({ o: pi, t: 'ROOST' });
        s.cl[best].w[pi] = war(s, best, pi) + Math.min(3, supply(s, pi));
        ev(s, { k: 'build', pi, c: best, t: 'ROOST' });
        log(s, `🪺 Quạ dựng lại tổ ở ${CL[best].nm}.`);
      }
    }
  }
  if (fac === 'f') { F.used = 0; F.train = false; F.mob = 0; }
  if (fac === 'h') { // hồi đồ: 3 + 2 mỗi ấm trà lành, ưu tiên hồi đèn → ủng → kiếm → búa → xu → ấm
    let n = 3 + 2 * F.items.filter(i => i.t === 'C' && !i.dm).length;
    for (const k of ['T', 'B', 'S', 'H', 'X', 'C']) for (const it of F.items) if (n > 0 && it.ex && !it.dm && it.t === k) { it.ex = 0; n--; }
  }
  ev(s, { k: 'turn', pi });
}
function endTurn(s) {
  const pi = cur(s), fac = facOf(s, pi), p = s.players[pi];
  let n = 1;
  if (fac === 'b') n += (count(s, pi, 'XU') >= 3 ? 1 : 0) + (count(s, pi, 'XU') >= 5 ? 1 : 0);
  if (fac === 'c') {
    const r = count(s, pi, 'ROOST');
    score(s, pi, ROOST_VP[r], null, 'tổ');
    if (ROOST_VP[r]) log(s, `🪺 Quạ có ${r} tổ: +${ROOST_VP[r]} điểm.`);
    n += (r >= 3 ? 1 : 0) + (r >= 6 ? 1 : 0);
  }
  if (fac === 'f') n += ['N', 'H', 'L'].filter(x => s.cl.some(c => c.b.some(b => b.o === pi && b.t === 'BASE' + x))).length;
  giveCards(s, pi, n);
  while (p.hand.length > HAND_MAX) { // bỏ bớt: ưu tiên bỏ lá thường, giữ Phục Kích
    const x = p.hand.findIndex(id => !isAmb(id));
    s.disc.push(p.hand.splice(x >= 0 ? x : 0, 1)[0]);
  }
  if (checkWin(s)) return;
  s.ti++;
  if (s.ti >= s.order.length) {
    s.ti = 0; s.round++;
    if (s.round > MAX_ROUNDS) { finish(s); return; }
  }
  startTurn(s);
}
function checkWin(s) {
  const goal = s.opts.vp;
  const hit = s.players.map((p, pi) => [p.vp, pi]).filter(([v]) => v >= goal);
  if (!hit.length) return false;
  finish(s, hit.sort((a, b) => b[0] - a[0])[0][1]);
  return true;
}
function finish(s, win) {
  if (win == null) { let bv = -1; s.players.forEach((p, pi) => { if (p.vp > bv) { bv = p.vp; win = pi; } }); }
  s.phase = 'ended'; s.winner = [s.players[win].id]; s.deadline = 0;
  s.final = s.players.map((p, pi) => ({ id: p.id, pi, fac: p.fac, vp: p.vp })).sort((a, b) => b.vp - a.vp);
  ev(s, { k: 'end', pi: win });
  log(s, `🏆 ${FAC[facOf(s, win)].n} thắng với ${s.players[win].vp} điểm!`);
}

// ---------- những việc dùng chung ----------
/* phẫn nộ: ai lấy mầm của Ếch hoặc dẫn lính vào khoảnh có mầm phải nộp 1 lá cùng chất cho Ếch (không có thì Ếch tự rút 1 lá) */
function outrage(s, pi, c) {
  const fp = piOf(s, 'f');
  if (fp < 0 || fp === pi || !s.F.f) return;
  const h = s.players[pi].hand;
  const k = h.findIndex(id => suitOk(CARDS[id].s, CL[c].s) && !isAmb(id));
  const F = s.F.f;
  if (k >= 0) F.sup.push(h.splice(k, 1)[0]); else F.sup.push(...draw(s, 1));
  const cap = supCap(s);
  while (F.sup.length > cap) s.disc.push(F.sup.shift());
  ev(s, { k: 'outrage', pi, c, paid: k >= 0 });
}
export const supCap = s => {
  const fp = piOf(s, 'f');
  return fp >= 0 && ['N', 'H', 'L'].some(x => s.cl.some(c => c.b.some(b => b.o === fp && b.t === 'BASE' + x))) ? 12 : 5;
};
function canMove(s, pi, from, to, n) {
  if (!ADJ[from].includes(to) || !(n >= 1) || war(s, from, pi) < n) return false;
  return rules(s, from, pi) || rules(s, to, pi);
}
export { canMove };
function doMove(s, pi, from, to, n) {
  s.cl[from].w[pi] -= n;
  s.cl[to].w[pi] = war(s, to, pi) + n;
  ev(s, { k: 'move', pi, from, to, n });
  if (hasMam(s, to)) outrage(s, pi, to);
}
/* loại bỏ quân khi trúng đòn: lính trước, rồi công trình / mã thông báo (mỗi cái bị phá: bên đánh +1 điểm) */
function takeHits(s, c, def, hits, att, out) {
  if (hits <= 0) return;
  if (facOf(s, def) === 'h') { // Nhím: mỗi đòn làm hỏng 1 đồ (ưu tiên đồ đã dùng rồi, rồi đồ ít quan trọng)
    const items = s.F.h.items;
    const prio = it => (it.dm ? 99 : 0) + (it.ex ? 0 : 10) + 'XCHTBS'.indexOf(it.t);
    for (let k = 0; k < hits; k++) {
      const it = items.filter(i => !i.dm).sort((a, b) => prio(a) - prio(b))[0];
      if (!it) break;
      it.dm = 1;
      out.push({ pi: def, t: 'item', it: it.t });
    }
    return;
  }
  const w = Math.min(hits, war(s, c, def));
  if (w) { s.cl[c].w[def] -= w; out.push({ pi: def, t: 'war', n: w }); hits -= w; }
  while (hits > 0) {
    const tk = s.cl[c].t.findIndex(t => t.o === def);
    const bk = s.cl[c].b.findIndex(b => b.o === def);
    if (tk >= 0) {
      const t = s.cl[c].t.splice(tk, 1)[0];
      out.push({ pi: def, t: t.t });
      if (att != null) score(s, att, 1, c, 'phá');
      if (t.t === 'MAM' && att != null) outrage(s, att, c);
    } else if (bk >= 0) {
      const b = s.cl[c].b.splice(bk, 1)[0];
      out.push({ pi: def, t: b.t });
      if (att != null) score(s, att, 1, c, 'phá');
      if (b.t.startsWith('BASE')) loseBase(s, b.t.slice(4));
    } else break;
    hits--;
  }
}
function loseBase(s, suit) {
  const F = s.F.f;
  if (!F) return;
  const keep = F.sup.filter(id => CARDS[id].s !== suit && CARDS[id].s !== 'W');
  s.disc.push(...F.sup.filter(id => !keep.includes(id)));
  F.sup = keep;
  F.off = Math.max(1, F.off - 1);
}
/* sức đánh: số lính (Nhím: số kiếm còn lành) */
const strength = (s, c, pi) => (facOf(s, pi) === 'h' ? s.F.h.items.filter(i => i.t === 'S' && !i.dm).length : war(s, c, pi));
export function canBattle(s, pi, c, tgt) {
  if (tgt === pi || !present(s, c).includes(tgt)) return false;
  if (facOf(s, pi) === 'h') return s.F.h.at === c && s.F.h.items.some(i => i.t === 'S' && !i.ex && !i.dm);
  return war(s, c, pi) > 0;
}
function battle(s, att, c, def) {
  const out = [], aout = [];
  const B = { c, a: att, d: def, amb: false, r: null, ah: 0, dh: 0 };
  // phục kích: bên thủ có lá Phục Kích hợp chất → 2 đòn vào bên đánh trước khi tung xúc xắc
  const dh = s.players[def].hand;
  const ak = dh.findIndex(id => isAmb(id) && suitOk(CARDS[id].s, CL[c].s));
  if (ak >= 0) { s.disc.push(dh.splice(ak, 1)[0]); B.amb = true; takeHits(s, c, att, 2, null, aout); }
  if (strength(s, c, att) > 0) {
    const r = [d4(s), d4(s)];
    B.r = r;
    const hi = Math.max(...r), lo = Math.min(...r);
    const defBare = facOf(s, def) !== 'h' ? war(s, c, def) === 0 : strength(s, c, def) === 0; // không lính canh: dính thêm 1 đòn
    B.ah = Math.min(hi, strength(s, c, att)) + (defBare ? 1 : 0);
    B.dh = Math.min(lo, strength(s, c, def));
    takeHits(s, c, def, B.ah, att, out);
    takeHits(s, c, att, B.dh, def, aout);
  }
  B.out = out; B.aout = aout; B.id = s.evN + 1;
  s.lastBattle = B;
  ev(s, { k: 'battle', ...B });
  log(s, `⚔️ ${nm(s, att)} đánh ${nm(s, def)} ở ${CL[c].nm}${B.amb ? ' (dính phục kích!)' : ''}${B.r ? ` – xúc xắc ${B.r[0]}·${B.r[1]}` : ''}.`);
}

// ---------- kiểm tra từng việc (dùng cho giao diện + máy) ----------
/* Lửng */
export const bNext = (s, t) => s.F.b.built[t];
export const bCanBuild = (s, pi, c, t) => {
  const F = s.F.b;
  return F && bNext(s, t) < B_MAX && F.wood >= B_COST[bNext(s, t)] && freeSlots(s, c) > 0 && rules(s, c, pi);
};
/* Quạ: việc hiện tại của Pháp Lệnh */
export function cItem(s) {
  const F = s.F.c;
  if (!F || !F.ptr) return null;
  const col = COLS[F.ptr.col];
  return { col, card: F.dec[col][F.ptr.i] };
}
export function cOptions(s, pi, col, suit) {
  const ok = c => suitOk(suit, CL[c].s), out = [];
  for (let c = 0; c < 12; c++) {
    if (!ok(c)) continue;
    if (col === 'R' && blds(s, c, pi).some(b => b.t === 'ROOST')) out.push({ c }); // hết lính trong kho vẫn tính là làm được
    if (col === 'M' && war(s, c, pi) > 0) for (const to of ADJ[c]) if (canMove(s, pi, c, to, 1)) out.push({ c, to });
    if (col === 'B') for (const t of present(s, c)) if (canBattle(s, pi, c, t)) out.push({ c, tgt: t });
    if (col === 'X' && rules(s, c, pi) && freeSlots(s, c) > 0 && !blds(s, c, pi).some(b => b.t === 'ROOST') && count(s, pi, 'ROOST') < ROOST_MAX) out.push({ c });
  }
  return out;
}
/* Ếch */
export function fSpreadCost(s, pi, c) {
  const F = s.F.f;
  if (!F || F.placed >= MAM_MAX || hasMam(s, c)) return -1;
  const anyMam = s.cl.some(x => x.t.some(t => t.t === 'MAM'));
  if (anyMam && !ADJ[c].some(a => hasMam(s, a))) return -1;
  let cost = MAM_COST[F.placed];
  if (s.players.some((p, q) => q !== pi && war(s, c, q) >= 3)) cost++; // thiết quân luật
  return cost;
}
const supOf = (s, suit) => s.F.f.sup.filter(id => suitOk(CARDS[id].s, suit));
export const fCanSpread = (s, pi, c) => { const k = fSpreadCost(s, pi, c); return k > 0 && supOf(s, CL[c].s).length >= k; };
export const fHasBase = (s, pi, suit) => s.cl.some(c => c.b.some(b => b.o === pi && b.t === 'BASE' + suit));
export const fCanRevolt = (s, pi, c) => hasMam(s, c) && !fHasBase(s, pi, CL[c].s) && supOf(s, CL[c].s).length >= 2 && !s.cl[c].b.some(b => b.o === pi);
export const fOffLeft = s => s.F.f.off - s.F.f.used;
function paySup(s, suit, n) {
  const F = s.F.f;
  for (let k = 0; k < n; k++) {
    let i = F.sup.findIndex(id => CARDS[id].s === suit);
    if (i < 0) i = F.sup.findIndex(id => CARDS[id].s === 'W');
    s.disc.push(F.sup.splice(i, 1)[0]);
  }
}
/* Nhím */
export const hFresh = (s, t) => s.F.h.items.find(i => i.t === t && !i.ex && !i.dm);
export function hQuestOk(s, qi) {
  const F = s.F.h, q = QUESTS[qi];
  if (!F.quests.includes(qi) || CL[F.at].s !== q.s) return false;
  const used = new Set();
  return q.need.every(t => { const it = F.items.find(i => i.t === t && !i.ex && !i.dm && !used.has(i)); if (it) used.add(it); return !!it; });
}
const hAidItem = s => {
  const F = s.F.h;
  for (const t of ['X', 'C', 'H', 'S', 'B', 'T']) { const it = F.items.find(i => i.t === t && !i.ex && !i.dm); if (it) return it; }
  return null;
};

// ---------- áp dụng hành động ----------
export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  if (a.type === 'timeout') {
    if (!s.deadline || now() < s.deadline - 300) return { ok: false, reason: 'Chưa hết giờ.' };
    const who = actors(s)[0];
    const pi0 = s.players.findIndex(p => p.id === who);
    let n = 0;
    for (let k = 0; k < 40 && s.phase !== 'ended' && cur(s) === pi0; k++) {
      const b = botAction(s, who, 1);
      if (!b || !applyOne(s, pi0, b).ok) applyOne(s, pi0, { type: 'end' });
      n++;
      if (s.phase === 'pick') break;
    }
    if (!n) return { ok: false };
    s.seq++;
    arm(s);
    return { ok: true };
  }
  const pi = s.players.findIndex(p => p.id === pid);
  if (pi < 0) return { ok: false, reason: 'Bạn đang xem.' };
  if (pi !== cur(s)) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  const turnBefore = s.turnN;
  const r = applyOne(s, pi, a);
  if (!r.ok) return r;
  s.seq++;
  if (s.turnN !== turnBefore || s.phase !== 'play') arm(s);
  return r;
}
function arm(s) { s.deadline = s.phase !== 'ended' && s.opts.time ? now() + s.opts.time * 1000 : 0; }
const NO = reason => ({ ok: false, reason });

function applyOne(s, pi, a) {
  if (s.phase === 'pick') {
    if (a.type !== 'pick' || !FAC[a.fac] || s.players.some(p => p.fac === a.fac)) return NO('Phe này có người chọn rồi.');
    s.players[pi].fac = a.fac;
    log(s, `${s.players[pi].name.replace(' 🤖', '')} chọn ${FAC[a.fac].n}.`);
    ev(s, { k: 'pick', pi, fac: a.fac });
    s.pickI++;
    if (s.pickI >= s.players.length) setup(s);
    return { ok: true };
  }
  const fac = facOf(s, pi), F = s.F[fac];
  if (a.type === 'end') {
    if (fac === 'c' && F.step === 'add') return NO('Thêm ít nhất 1 lá vào Pháp Lệnh trước đã.');
    if (fac === 'c') { turmoil(s, pi); return { ok: true }; } // bỏ dở Pháp Lệnh = loạn
    endTurn(s);
    return { ok: true };
  }
  if (fac === 'b') return actB(s, pi, F, a);
  if (fac === 'c') return actC(s, pi, F, a);
  if (fac === 'f') return actF(s, pi, F, a);
  if (fac === 'h') return actH(s, pi, F, a);
  return NO('Không làm được.');
}

/* ----- Lửng: 3 hành động / lượt ----- */
function actB(s, pi, F, a) {
  if (a.type === 'extra') { // bỏ 1 lá: thêm 1 hành động (tối đa 2 lần / lượt)
    const h = s.players[pi].hand, k = h.indexOf(a.card);
    if (k < 0 || F.extra >= 2) return NO('Không đổi được nữa.');
    s.disc.push(h.splice(k, 1)[0]);
    F.extra++; F.act++;
    ev(s, { k: 'extra', pi });
    return { ok: true };
  }
  if (F.act <= 0) return NO('Hết hành động – bấm Xong lượt.');
  if (a.type === 'move') {
    if (!canMove(s, pi, a.from, a.to, a.n)) return NO('Không đi được: phải đi theo đường mòn và cai quản nơi đi hoặc nơi đến.');
    doMove(s, pi, a.from, a.to, a.n);
  } else if (a.type === 'battle') {
    if (!canBattle(s, pi, a.c, a.tgt)) return NO('Không đánh được ở đây.');
    battle(s, pi, a.c, a.tgt);
  } else if (a.type === 'recruit') {
    if (F.rec) return NO('Mỗi lượt chỉ tuyển quân 1 lần.');
    let n = 0;
    for (let c = 0; c < 12; c++) for (const b of blds(s, c, pi)) if (b.t === 'HL' && supply(s, pi) > 0) { s.cl[c].w[pi] = war(s, c, pi) + 1; n++; ev(s, { k: 'place', pi, c, n: 1 }); }
    if (!n) return NO('Không còn lính hoặc chưa có hang lính.');
    F.rec = true;
    log(s, `🪖 Lửng tuyển ${n} lính.`);
  } else if (a.type === 'build') {
    if (!BLD[a.t] || !bCanBuild(s, pi, a.c, a.t)) return NO('Không xây được: cần cai quản khoảnh, còn ô trống và đủ gỗ.');
    const i = bNext(s, a.t);
    F.wood -= B_COST[i]; F.built[a.t]++;
    s.cl[a.c].b.push({ o: pi, t: a.t });
    ev(s, { k: 'build', pi, c: a.c, t: a.t });
    score(s, pi, B_VP[i], a.c, 'xây');
    log(s, `🔨 Lửng xây ${BLD[a.t].n} ở ${CL[a.c].nm} (+${B_VP[i]}).`);
  } else return NO('Không làm được.');
  F.act--;
  checkWin(s);
  return { ok: true };
}

/* ----- Quạ: Pháp Lệnh ----- */
function turmoil(s, pi) {
  const F = s.F.c;
  const wild = COLS.reduce((n, k) => n + F.dec[k].filter(x => !x.v && x.s === 'W').length, 0);
  const lose = Math.max(1, wild);
  for (const k of COLS) for (const x of F.dec[k]) if (!x.v) s.disc.push(x.id);
  F.dec = { R: [{ v: 1, s: 'W' }], M: [{ v: 1, s: 'W' }], B: [], X: [] };
  score(s, pi, -lose, null, 'loạn');
  ev(s, { k: 'turmoil', pi, lose });
  log(s, `🌀 Hội Đồng Quạ rối loạn! Mất ${lose} điểm, Pháp Lệnh làm lại từ đầu.`);
  F.step = 'done';
  endTurn(s);
}
function advance(s, pi) { // sang việc kế của Pháp Lệnh; hết → hết lượt; việc nào không làm nổi → loạn
  const F = s.F.c;
  let { col, i } = F.ptr;
  i++;
  while (col < 4 && i >= F.dec[COLS[col]].length) { col++; i = 0; }
  if (col >= 4) { F.step = 'done'; F.ptr = null; endTurn(s); return; }
  F.ptr = { col, i };
  checkDoable(s, pi);
}
function checkDoable(s, pi) {
  const it = cItem(s);
  if (!cOptions(s, pi, it.col, it.card.s).length) turmoil(s, pi);
}
function actC(s, pi, F, a) {
  if (F.step === 'add') {
    if (a.type === 'add') {
      const h = s.players[pi].hand, k = h.indexOf(a.card);
      if (k < 0 || !COLS.includes(a.col)) return NO('Lá không hợp lệ.');
      if (F.added >= 2) return NO('Mỗi lượt thêm tối đa 2 lá.');
      if (CARDS[a.card].s === 'W' && F.wild >= 1) return NO('Mỗi lượt chỉ thêm 1 lá Đom Đóm.');
      h.splice(k, 1);
      F.dec[a.col].push({ id: a.card, s: CARDS[a.card].s });
      F.added++;
      if (CARDS[a.card].s === 'W') F.wild++;
      ev(s, { k: 'decree', pi, col: a.col, s: CARDS[a.card].s });
      return { ok: true };
    }
    if (a.type === 'go') {
      if (!F.added && s.players[pi].hand.length) return NO('Thêm ít nhất 1 lá vào Pháp Lệnh trước đã.');
      F.step = 'do'; F.ptr = { col: 0, i: -1 };
      advance(s, pi);
      return { ok: true };
    }
    return NO('Đang thêm lá vào Pháp Lệnh.');
  }
  if (F.step !== 'do' || a.type !== 'do') return NO('Không làm được.');
  const it = cItem(s);
  const opt = cOptions(s, pi, it.col, it.card.s);
  if (it.col === 'R') {
    if (!opt.some(o => o.c === a.c)) return NO('Chọn khoảnh có tổ, đúng chất.');
    if (supply(s, pi) > 0) { s.cl[a.c].w[pi] = war(s, a.c, pi) + 1; ev(s, { k: 'place', pi, c: a.c, n: 1 }); }
  } else if (it.col === 'M') {
    if (!opt.some(o => o.c === a.from && o.to === a.to) || !canMove(s, pi, a.from, a.to, a.n)) return NO('Không bay được đường này.');
    doMove(s, pi, a.from, a.to, a.n);
  } else if (it.col === 'B') {
    if (!opt.some(o => o.c === a.c && o.tgt === a.tgt)) return NO('Không đánh được ở đây.');
    battle(s, pi, a.c, a.tgt);
  } else if (it.col === 'X') {
    if (!opt.some(o => o.c === a.c)) return NO('Không xây tổ được ở đây.');
    s.cl[a.c].b.push({ o: pi, t: 'ROOST' });
    ev(s, { k: 'build', pi, c: a.c, t: 'ROOST' });
    log(s, `🪺 Quạ xây tổ ở ${CL[a.c].nm}.`);
  }
  if (!checkWin(s)) advance(s, pi);
  return { ok: true };
}

/* ----- Ếch: gieo mầm, huy động, nổi dậy ----- */
function actF(s, pi, F, a) {
  if (a.type === 'spread') {
    if (!fCanSpread(s, pi, a.c)) return NO('Không gieo được: cần khoảnh kề mầm cũ và đủ lá ủng hộ cùng chất.');
    paySup(s, CL[a.c].s, fSpreadCost(s, pi, a.c));
    s.cl[a.c].t.push({ o: pi, t: 'MAM' });
    const v = MAM_VP[F.placed];
    F.placed++;
    ev(s, { k: 'build', pi, c: a.c, t: 'MAM' });
    score(s, pi, v, a.c, 'mầm');
    log(s, `🌱 Ếch gieo mầm ở ${CL[a.c].nm}${v ? ` (+${v})` : ''}.`);
  } else if (a.type === 'mob') {
    const h = s.players[pi].hand, k = h.indexOf(a.card);
    if (k < 0) return NO('Lá không có trên tay.');
    if (F.mob >= 2) return NO('Mỗi lượt huy động tối đa 2 lá.');
    if (F.sup.length >= supCap(s)) return NO(`Người ủng hộ đã đủ ${supCap(s)} (lập căn cứ để chứa thêm).`);
    F.sup.push(h.splice(k, 1)[0]);
    F.mob++;
    ev(s, { k: 'mob', pi });
  } else if (a.type === 'train') {
    const h = s.players[pi].hand, k = h.indexOf(a.card);
    if (k < 0 || F.train) return NO('Mỗi lượt chỉ huấn luyện 1 lần.');
    if (!['N', 'H', 'L'].some(x => fHasBase(s, pi, x) && suitOk(CARDS[a.card].s, x))) return NO('Cần lá cùng chất với một căn cứ.');
    s.disc.push(h.splice(k, 1)[0]);
    F.off++; F.train = true;
    ev(s, { k: 'train', pi });
    log(s, '🎖️ Ếch có thêm 1 sĩ quan.');
  } else if (a.type === 'revolt') {
    if (!fCanRevolt(s, pi, a.c)) return NO('Không nổi dậy được: cần mầm ở đây, chưa có căn cứ chất này và 2 lá ủng hộ cùng chất.');
    const suit = CL[a.c].s;
    paySup(s, suit, 2);
    const out = [];
    for (const q of present(s, a.c)) if (q !== pi && facOf(s, q) !== 'h') takeHits(s, a.c, q, 99, pi, out);
    s.cl[a.c].b.push({ o: pi, t: 'BASE' + suit });
    let n = 0;
    for (let c = 0; c < 12; c++) if (CL[c].s === suit && hasMam(s, c)) n++;
    n = Math.min(n, supply(s, pi));
    s.cl[a.c].w[pi] = war(s, a.c, pi) + n;
    F.off++;
    ev(s, { k: 'revolt', pi, c: a.c, out, n });
    log(s, `🔥 Ếch nổi dậy ở ${CL[a.c].nm}! Lập căn cứ, ${n} lính xuất hiện.`);
  } else if (['battle', 'move', 'recruit', 'org'].includes(a.type)) {
    if (fOffLeft(s) <= 0) return NO('Hết lượt sĩ quan.');
    if (a.type === 'battle') {
      if (!canBattle(s, pi, a.c, a.tgt)) return NO('Không đánh được ở đây.');
      battle(s, pi, a.c, a.tgt);
    }
    if (a.type === 'move') {
      if (!canMove(s, pi, a.from, a.to, a.n)) return NO('Không đi được.');
      doMove(s, pi, a.from, a.to, a.n);
    }
    if (a.type === 'recruit') {
      if (!s.cl[a.c].b.some(b => b.o === pi && b.t.startsWith('BASE')) || supply(s, pi) < 1) return NO('Chỉ tuyển ở khoảnh có căn cứ.');
      s.cl[a.c].w[pi] = war(s, a.c, pi) + 1;
      ev(s, { k: 'place', pi, c: a.c, n: 1 });
    }
    if (a.type === 'org') {
      if (war(s, a.c, pi) < 1 || hasMam(s, a.c) || F.placed >= MAM_MAX) return NO('Cần 1 lính Ếch ở khoảnh chưa có mầm.');
      s.cl[a.c].w[pi]--;
      s.cl[a.c].t.push({ o: pi, t: 'MAM' });
      const v = MAM_VP[F.placed];
      F.placed++;
      ev(s, { k: 'build', pi, c: a.c, t: 'MAM' });
      score(s, pi, v, a.c, 'mầm');
      log(s, `🌱 Lính Ếch tổ chức mầm ở ${CL[a.c].nm}${v ? ` (+${v})` : ''}.`);
    }
    F.used++;
  } else return NO('Không làm được.');
  checkWin(s);
  return { ok: true };
}

/* ----- Nhím: đồ dùng, nhiệm vụ ----- */
function actH(s, pi, F, a) {
  const at = F.at;
  if (a.type === 'hmove') {
    const b = hFresh(s, 'B');
    if (!b || !ADJ[at].includes(a.to)) return NO('Cần 1 ủng còn dùng được và khoảnh kề.');
    b.ex = 1; F.at = a.to;
    ev(s, { k: 'hmove', pi, from: at, to: a.to });
  } else if (a.type === 'explore') {
    const t = hFresh(s, 'T');
    if (!t || !s.ruin[at]) return NO('Cần đèn lồng và tàn tích ở đây.');
    t.ex = 1;
    const got = s.ruin[at];
    delete s.ruin[at];
    F.items.push({ t: got, ex: 0, dm: 0 });
    ev(s, { k: 'explore', pi, c: at, it: got });
    score(s, pi, 2, at, 'khám');
    log(s, `🏮 Nhím khám tàn tích ở ${CL[at].nm}, nhặt được ${ITEMS[got].e} ${ITEMS[got].n} (+2).`);
  } else if (a.type === 'hbattle') {
    const sw = hFresh(s, 'S');
    if (!sw || !canBattle(s, pi, at, a.tgt)) return NO('Cần kiếm và đối thủ ở đây.');
    sw.ex = 1;
    battle(s, pi, at, a.tgt);
  } else if (a.type === 'aid') {
    const h = s.players[pi].hand, k = h.indexOf(a.card), it = hAidItem(s);
    if (k < 0 || !suitOk(CARDS[a.card].s, CL[at].s) || !it || a.tgt === pi || !present(s, at).includes(a.tgt)) return NO('Giúp: cần 1 lá cùng chất khoảnh, 1 đồ còn dùng được và phe đó có mặt ở đây.');
    it.ex = 1;
    s.players[a.tgt].hand.push(h.splice(k, 1)[0]);
    ev(s, { k: 'aid', pi, tgt: a.tgt, c: at });
    score(s, pi, 1, at, 'giúp');
    log(s, `🤝 Nhím giúp ${nm(s, a.tgt)} 1 lá (+1).`);
  } else if (a.type === 'quest') {
    if (!hQuestOk(s, a.q)) return NO('Chưa đủ đồ hoặc sai chất khoảnh.');
    const q = QUESTS[a.q], used = new Set();
    for (const t of q.need) { const it = F.items.find(i => i.t === t && !i.ex && !i.dm && !used.has(i)); used.add(it); it.ex = 1; }
    const v = 2 + F.done[q.s];
    F.done[q.s]++;
    F.quests = F.quests.filter(x => x !== a.q);
    if (F.qdeck.length) F.quests.push(F.qdeck.shift());
    ev(s, { k: 'quest', pi, c: at, q: a.q });
    score(s, pi, v, at, 'nhiệm vụ');
    log(s, `📜 Nhím xong nhiệm vụ “${q.n}” (+${v}).`);
  } else if (a.type === 'repair') {
    const hm = hFresh(s, 'H');
    const bad = F.items.filter(i => i.dm).sort((x, y) => 'SBTHCX'.indexOf(x.t) - 'SBTHCX'.indexOf(y.t))[0];
    if (!hm || !bad) return NO('Cần búa còn dùng được và 1 đồ hỏng.');
    hm.ex = 1; bad.dm = 0; bad.ex = 1;
    ev(s, { k: 'repair', pi, it: bad.t });
  } else return NO('Không làm được.');
  checkWin(s);
  return { ok: true };
}

// ---------- ai đang phải đi + góc nhìn ----------
export function actors(s) {
  const pi = cur(s);
  return pi >= 0 && s.players[pi] ? [s.players[pi].id] : [];
}
export function viewFor(s, pid) {
  const me = s.players.findIndex(p => p.id === pid), end = s.phase === 'ended';
  const F = JSON.parse(JSON.stringify(s.F));
  if (F.f) {
    F.f.supN = F.f.sup.length;
    F.f.supS = { N: 0, H: 0, L: 0, W: 0 };
    for (const id of s.F.f.sup) F.f.supS[CARDS[id].s]++;
    if (facOf(s, me) !== 'f' && !end) F.f.sup = null; // giấu lá ủng hộ của Ếch
  }
  if (F.h) delete F.h.qdeck; // giấu chồng nhiệm vụ còn lại của Nhím
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, seed: s.seed != null ? s.seed : null, solo: s.players.filter(p => !p.isBot).length <= 1,
    round: s.round, turnN: s.turnN, order: s.order, ti: s.ti, cur: cur(s), pickI: s.pickI,
    cl: s.cl, ruin: s.ruin, F, deckN: s.deck.length, evs: s.evs, evN: s.evN, log: s.log.slice(-20),
    me: me >= 0 ? me : null, acts: actors(s),
    left: s.deadline ? Math.max(0, s.deadline - now()) : -1,
    winner: s.winner, final: s.final, last: s.lastBattle,
    players: s.players.map((p, i) => ({ id: p.id, name: p.name, isBot: p.isBot, fac: p.fac, vp: p.vp, handN: p.hand.length, hand: i === me || end ? p.hand : null })),
  };
}
export const botDelay = s => (s.phase === 'pick' ? 700 + Math.random() * 600 : 750 + Math.random() * 500);
