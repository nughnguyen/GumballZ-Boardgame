// 🏛️ Bảy Kỳ Quan (7 Wonders, bản gốc) – thuần logic, 3–7 người.
// 3 kỷ × 6 lượt chọn cùng lúc: mỗi người chọn 1 lá trên tay để XÂY (trả tài nguyên / xu,
// mua thiếu từ 2 hàng xóm), XÂY TẦNG KỲ QUAN (úp lá) hoặc BÁN (+3 xu), rồi chuyền tay
// (kỷ I, III sang trái; kỷ II sang phải). Hết kỷ: so khiên với 2 hàng xóm (+1/+3/+5,
// thua −1). Hết ván: cộng điểm Kỳ quan, xu, quân sự, Xanh dương, Vàng, Tím, Khoa học.
// Pha: pick ⇄ dig → … → ended. ('dig' = xây miễn phí 1 lá từ chồng bỏ, Halicarnassus.)
import { ALL, WONDERS, RAW, MAN, deckFor } from './cards.js?v=1';
export { ALL, WONDERS, deckFor };
export const DEFAULT_OPTS = { level: 2, side: 'A' };
export const CHOICES = { level: [1, 2, 3], side: ['A', 'B', 'mix'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const Cd = id => ALL[id];
export const LEFT = (s, i) => (i + 1) % s.players.length, RIGHT = (s, i) => (i + s.players.length - 1) % s.players.length;
export const stagesOf = p => WONDERS[p.w][p.side];
const ALL7 = 'WSCOGPL';
export const has = (p, k) => p.built.some(id => Cd(id).k === k);
export const count = (p, col) => p.built.filter(id => Cd(id).col === col).length;
export const wins = p => p.mil.filter(x => x > 0).length;
const push = (s, t) => { s.log.push(t); if (s.log.length > 40) s.log.shift(); };
const note = (s, t) => push(s, t);

/* ---- sản xuất & mua tài nguyên ---- */
/* producers(p, forSale): nguồn tài nguyên của mình. forSale=true chỉ lấy nguồn bán được
   cho hàng xóm (tài nguyên khởi đầu + lá Nâu/Xám); 'any' (Trạm lữ hành…) chỉ dùng cho mình. */
function producers(p, forSale) {
  const out = [{ o: WONDERS[p.w].res, sale: true, base: true }];
  for (const id of p.built) { const c = Cd(id);
    if (c.eff.res) { const r = c.eff.res; if (r.includes('/')) out.push({ o: r.replace('/', ''), sale: true }); else for (const ch of r) out.push({ o: ch, sale: true }); }
    if (!forSale && c.eff.any) out.push({ o: c.eff.any === 'raw' ? RAW.join('') : MAN.join(''), sale: false });
  }
  if (!forSale) for (const [, e] of stagesOf(p).slice(0, p.stages)) if (e.any) out.push({ o: e.any === 'raw' ? RAW.join('') : MAN.join(''), sale: false });
  return forSale ? out.filter(x => x.sale) : out;
}
/* Giá 1 đơn vị r mua từ hàng xóm phía side ('L' | 'R'). */
export function price(s, i, side, r) {
  const p = s.players[i], raw = RAW.includes(r);
  if (raw) {
    if (side === 'L' && has(p, 'wtp')) return 1;
    if (side === 'R' && has(p, 'etp')) return 1;
    if (stagesOf(p).slice(0, p.stages).some(x => x[1].trade === 'raw2')) return 1;
  } else if (has(p, 'market')) return 1;
  return 2;
}
/* Kế hoạch rẻ nhất để có đủ tài nguyên `need` (chuỗi ký tự).
   Trả { ok, L, R, B, nL, nR } (xu trả hàng xóm trái / phải / ngân hàng, số đơn vị mua mỗi bên). */
export function plan(s, i, need, budget) {
  if (!need) return { ok: true, L: 0, R: 0, B: 0, nL: 0, nR: 0 };
  const p = s.players[i], own = producers(p, false), nl = producers(s.players[LEFT(s, i)], true), nr = producers(s.players[RIGHT(s, i)], true);
  const req = [...need];
  const usedO = new Array(own.length).fill(false), rest = [];
  for (const r of req) { const k = own.findIndex((x, j) => !usedO[j] && x.o === r); if (k >= 0) usedO[k] = true; else rest.push(r); }
  if (!rest.length) return { ok: true, L: 0, R: 0, B: 0, nL: 0, nR: 0 };
  let best = null;
  const uL = new Array(nl.length).fill(false), uR = new Array(nr.length).fill(false);
  const go = (k, L, R, cL, cR) => {
    const tot = L + R;
    if (best && tot >= best.L + best.R) return;
    if (tot > budget) return;
    if (k === rest.length) { best = { ok: true, L, R, B: 0, nL: cL, nR: cR }; return; }
    const r = rest[k];
    for (let j = 0; j < own.length; j++) if (!usedO[j] && own[j].o.includes(r)) {
      usedO[j] = true; go(k + 1, L, R, cL, cR); usedO[j] = false;
      if (own[j].o.length === 1) break;
    }
    const tryN = (arr, used, side) => {
      for (let j = 0; j < arr.length; j++) if (!used[j] && arr[j].o.includes(r)) {
        used[j] = true;
        const u = side === 'L' ? price(s, i, 'L', r) : price(s, i, 'R', r);
        if (side === 'L') go(k + 1, L + u, R, cL + 1, cR); else go(k + 1, L, R + u, cL, cR + 1);
        used[j] = false;
        if (arr[j].o.length === 1) break;
      }
    };
    if (price(s, i, 'L', r) <= price(s, i, 'R', r)) { tryN(nl, uL, 'L'); tryN(nr, uR, 'R'); }
    else { tryN(nr, uR, 'R'); tryN(nl, uL, 'L'); }
  };
  go(0, 0, 0, 0, 0);
  return best || { ok: false };
}
/* Giá in trên lá: '$2SC' = 2 xu + đá + gạch. */
export const costOf = c => { const m = /^\$(\d+)(.*)$/.exec(c || ''); return m ? { coins: +m[1], res: m[2] } : { coins: 0, res: c || '' }; };
/* Xây được không: { ok, why, free, coins, L, R, B }. how = build | wonder | sell | free. */
export function canBuild(s, i, id, how = 'build') {
  const p = s.players[i];
  if (how === 'sell') return { ok: true, coins: 0, L: 0, R: 0, B: 0 };
  if (how === 'wonder') {
    const st = stagesOf(p);
    if (p.stages >= st.length) return { ok: false, why: 'Kỳ quan đã xây xong.' };
    const pl = plan(s, i, st[p.stages][0], p.coins);
    return pl.ok ? { ok: true, coins: 0, L: pl.L, R: pl.R, B: 0, nL: pl.nL, nR: pl.nR } : { ok: false, why: 'Thiếu tài nguyên.' };
  }
  const c = Cd(id);
  if (!c) return { ok: false, why: 'Lá lạ.' };
  if (has(p, c.k)) return { ok: false, why: 'Đã có công trình cùng tên.' };
  if (how === 'free') {
    const hasFree = stagesOf(p).slice(0, p.stages).some(x => x[1].free);
    return hasFree && p.freeAge !== s.age ? { ok: true, free: true, coins: 0, L: 0, R: 0, B: 0 } : { ok: false, why: 'Không dùng được.' };
  }
  if (c.from.some(k => has(p, k))) return { ok: true, free: true, chain: true, coins: 0, L: 0, R: 0, B: 0 };
  const { coins, res } = costOf(c.cost);
  if (coins > p.coins) return { ok: false, why: 'Không đủ xu.' };
  const pl = plan(s, i, res, p.coins - coins);
  return pl.ok ? { ok: true, coins, L: pl.L, R: pl.R, B: 0, nL: pl.nL, nR: pl.nR } : { ok: false, why: 'Thiếu tài nguyên.' };
}
export const shields = p => [...p.built.map(id => Cd(id).eff), ...stagesOf(p).slice(0, p.stages).map(x => x[1])].reduce((a, e) => a + (e.sh || 0), 0);
const okIdx = (i, arr) => Number.isInteger(i) && i >= 0 && i < arr.length;

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const ws = shuffle(WONDERS.map((_, i) => i), rnd);
  const s = { gid: Math.floor(rnd() * 1e9), seq: 0, opts: o, age: 0, turn: 0, phase: 'pick', winner: null, scores: null, disc: [], log: [], dig: [], last: null,
    players: players.slice(0, 7).map((p, i) => ({ id: p.id, name: p.name, isBot: !!p.isBot, w: ws[i], side: o.side === 'mix' ? (rnd() < .5 ? 'A' : 'B') : o.side, coins: 3, built: [], stages: 0, tuck: [], mil: [], hand: [], pick: null, freeAge: 0 })) };
  newAge(s, rnd);
  return s;
}
function newAge(s, rnd = Math.random) {
  s.age++; s.turn = 1;
  const d = shuffle(deckFor(s.age, s.players.length, rnd), rnd);
  for (const p of s.players) { p.hand = d.splice(0, 7); p.pick = null; }
  s.phase = 'pick';
  note(s, `🏛️ Kỷ ${['', 'I', 'II', 'III'][s.age]} bắt đầu – chuyền tay sang ${s.age === 2 ? 'phải' : 'trái'}.`);
}
/* Xu nhận ngay sau khi xây 1 lá (không dùng được trong cùng lượt). */
function gain(s, i, id) {
  const p = s.players[i], c = Cd(id), e = c.eff, L = s.players[LEFT(s, i)], R = s.players[RIGHT(s, i)];
  if (e.coin && !e.per) p.coins += e.coin;
  if (e.per && e.coin) {
    const n = e.per === 'wonder' ? p.stages
      : e.who === 'self' ? count(p, e.per)
      : e.who === 'nb' ? count(L, e.per) + count(R, e.per)
      : count(p, e.per) + count(L, e.per) + count(R, e.per);
    p.coins += e.coin * n;
  }
}
/* Hiệu ứng tầng Kỳ quan vừa xây (theo đúng tầng đã xây, kể cả khi xây 2 tầng 1 lượt). */
function stageGain(s, i, idx) {
  const p = s.players[i], e = stagesOf(p)[idx][1];
  if (e.coin) p.coins += e.coin;
  if (e.dig && s.disc.length) s.dig.push(p.id);
}
function resolvePick(s, i) {
  const p = s.players[i], k = p.pick; if (!k) return;
  p.hand.splice(p.hand.indexOf(k.id), 1);
  if (k.how === 'sell') { s.disc.push(k.id); p.coins += 3; note(s, `💰 ${p.name} bán 1 lá (+3 xu).`); }
  else {
    p.coins -= k.coins + k.L + k.R;
    s.players[LEFT(s, i)].coins += k.L; s.players[RIGHT(s, i)].coins += k.R;
    if (k.how === 'wonder') { p.tuck.push(k.id); p.stages++; (k.stagesBuilt = k.stagesBuilt || []).push(p.stages - 1); note(s, `🏛️ ${p.name} xây tầng ${p.stages} Kỳ quan ${WONDERS[p.w].n}.`); }
    else { p.built.push(k.id); if (k.how === 'free') p.freeAge = s.age; note(s, `🧱 ${p.name} xây ${Cd(k.id).n}${k.chain ? ' (miễn phí nhờ chuỗi)' : k.free ? ' (miễn phí)' : ''}.`); }
  }
  /* Babylon Đêm: chơi cả 2 lá ở lượt cuối kỷ. */
  if (k.id2 != null) {
    const k2 = k.pick2, id2 = k.id2;
    p.hand.splice(p.hand.indexOf(id2), 1);
    if (k2.how === 'sell') { s.disc.push(id2); p.coins += 3; }
    else {
      p.coins -= k2.coins + k2.L + k2.R;
      s.players[LEFT(s, i)].coins += k2.L; s.players[RIGHT(s, i)].coins += k2.R;
      if (k2.how === 'wonder') { p.tuck.push(id2); p.stages++; (k.stagesBuilt = k.stagesBuilt || []).push(p.stages - 1); }
      else { p.built.push(id2); if (k2.how === 'free') p.freeAge = s.age; }
    }
    note(s, `🌙 ${p.name} chơi thêm lá thứ hai ở lượt cuối (${Cd(id2).n}).`);
  }
}
function gainAfter(s, i) {
  const p = s.players[i], k = p.pick; if (!k) return;
  for (const idx of (k.stagesBuilt || [])) stageGain(s, i, idx);
  if (k.how !== 'wonder' && k.how !== 'sell') gain(s, i, k.id);
  if (k.id2 != null && k.pick2.how !== 'sell' && k.pick2.how !== 'wonder') gain(s, i, k.id2);
  p.pick = null;
}
function resolveAll(s) {
  s.players.forEach((_, i) => resolvePick(s, i));
  s.players.forEach((_, i) => gainAfter(s, i));
  s.seq++;
  proceed(s);
}
/* Sau mỗi lượt: xây từ chồng bỏ trước, rồi chuyền tay / hết kỷ. */
function proceed(s) {
  if (s.dig.length) { s.phase = 'dig'; return; }
  finishTurn(s);
}
function finishTurn(s) {
  if (s.turn >= 6) { /* lá cuối tay: bỏ vào chồng bỏ (trừ khi vừa chơi cả 2 lá thì tay đã rỗng) */
    for (const p of s.players) if (p.hand.length) { s.disc.push(...p.hand); p.hand = []; }
    return endAge(s);
  }
  /* Chuyền tay: kỷ I, III sang trái (nhận từ phải); kỷ II sang phải (nhận từ trái). */
  const hands = s.players.map(p => p.hand);
  s.players.forEach((p, i) => { p.hand = s.age === 2 ? hands[LEFT(s, i)] : hands[RIGHT(s, i)]; });
  s.turn++;
  s.phase = 'pick';
  s.last = { t: 'turn', turn: s.turn, age: s.age };
}
function endAge(s) {
  const W = [1, 3, 5][s.age - 1];
  for (let i = 0; i < s.players.length; i++) {
    const a = i, b = (i + 1) % s.players.length, sa = shields(s.players[a]), sb = shields(s.players[b]);
    if (sa === sb) continue;
    const [w, l] = sa > sb ? [a, b] : [b, a];
    s.players[w].mil.push(W); s.players[l].mil.push(-1);
  }
  note(s, `⚔️ Hết kỷ ${['', 'I', 'II', 'III'][s.age]}: giao tranh xong (thắng +${W}, thua −1).`);
  s.last = { t: 'war', age: s.age };
  if (s.age >= 3) return finish(s);
  newAge(s);
  s.seq++;
}
/* ---- điểm ---- */
export function sciScore(p, extra = 0) {
  const n = { c: 0, g: 0, t: 0 };
  let wild = extra;
  for (const id of p.built) { const e = Cd(id).eff; if (e.sci && e.sci !== '*') n[e.sci]++; }
  for (const [, e] of stagesOf(p).slice(0, p.stages)) if (e.sci === '*') wild++;
  if (has(p, 'g_sci')) wild++;
  const f = (a, b, c) => a * a + b * b + c * c + 7 * Math.min(a, b, c);
  let best = 0;
  const rec = (a, b, c, w) => {
    if (!w) { best = Math.max(best, f(a, b, c)); return; }
    rec(a + 1, b, c, w - 1); rec(a, b + 1, c, w - 1); rec(a, b, c + 1, w - 1);
  };
  rec(n.c, n.g, n.t, wild);
  return best;
}
function guildVp(s, i, key) {
  const p = s.players[i], L = s.players[LEFT(s, i)], R = s.players[RIGHT(s, i)];
  const g = ALL.find(c => c.k === key).eff.guild;
  if (g === 'br' || g === 'bl' || g === 'ye' || g === 'rd' || g === 'gn') return count(L, g) + count(R, g);
  if (g === 'gy2') return 2 * (count(L, 'gy') + count(R, 'gy'));
  if (g === 'wonder') return p.stages + L.stages + R.stages;
  if (g === 'decor') return p.stages >= stagesOf(p).length ? 7 : 0;
  if (g === 'ship') return count(p, 'br') + count(p, 'gy') + count(p, 'pu');
  return 0; /* 'sci' tính riêng trong sciScore */
}
export function scoreOf(s, i) {
  const p = s.players[i];
  const wonder = stagesOf(p).slice(0, p.stages).reduce((a, x) => a + (x[1].vp || 0), 0);
  const coin = Math.floor(p.coins / 3), mil = p.mil.reduce((a, x) => a + x, 0);
  const blue = p.built.filter(id => Cd(id).col === 'bl').reduce((a, id) => a + (Cd(id).eff.vp || 0), 0);
  const yellow = p.built.filter(id => Cd(id).col === 'ye' && Cd(id).eff.per && Cd(id).eff.vp).reduce((a, id) => {
    const e = Cd(id).eff, L = s.players[LEFT(s, i)], R = s.players[RIGHT(s, i)];
    const n = e.per === 'wonder' ? p.stages : e.who === 'self' ? count(p, e.per) : e.who === 'nb' ? count(L, e.per) + count(R, e.per) : count(p, e.per) + count(L, e.per) + count(R, e.per);
    return a + e.vp * n;
  }, 0);
  let guild = p.built.filter(id => Cd(id).guild).reduce((a, id) => a + guildVp(s, i, Cd(id).k), 0);
  let sci = sciScore(p);
  if (stagesOf(p).slice(0, p.stages).some(x => x[1].copy)) { /* Olympia Đêm: chép 1 Hội của hàng xóm */
    const opts = [...s.players[LEFT(s, i)].built, ...s.players[RIGHT(s, i)].built].filter(id => Cd(id).guild && !has(p, Cd(id).k));
    let b = 0;
    for (const id of opts) { const k = Cd(id).k; const v = k === 'g_sci' ? sciScore(p, 1) - sci : guildVp(s, i, k); b = Math.max(b, v); }
    guild += b;
  }
  const tot = wonder + coin + mil + blue + yellow + guild + sci;
  return { wonder, coin, mil, blue, yellow, guild, sci, tot };
}
function finish(s) {
  s.phase = 'ended';
  s.scores = s.players.map((_, i) => scoreOf(s, i));
  const top = Math.max(...s.scores.map(x => x.tot));
  const cand = s.players.filter((_, i) => s.scores[i].tot === top);
  const mc = Math.max(...cand.map(p => p.coins));
  s.winner = cand.filter(p => p.coins === mc).map(p => p.id);
  const wnames = s.winner.map(id => s.players.find(p => p.id === id).name).join(', ');
  note(s, `🏆 ${wnames} thắng với ${top} điểm!`);
  s.seq++;
}
export function applyAction(s, pid, a, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (!a || typeof a !== 'object') return { ok: false, reason: 'Thao tác lạ.' };
  const i = s.players.findIndex(p => p.id === pid), me = s.players[i];
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const no = reason => ({ ok: false, reason }), yes = () => { s.seq++; return { ok: true }; };
  if (s.phase === 'dig') {
    if (s.dig[0] !== pid || a.type !== 'dig') return no('Chờ người xây từ chồng bỏ chọn lá.');
    if (a.id != null) {
      if (!s.disc.includes(a.id) || has(me, Cd(a.id).k)) return no('Chọn lá khác.');
      s.disc.splice(s.disc.indexOf(a.id), 1); me.built.push(a.id);
      gain(s, i, a.id);
      note(s, `⛏️ ${me.name} đào ${Cd(a.id).n} từ chồng bỏ (miễn phí).`);
    }
    s.dig.shift();
    if (s.dig.length) { s.seq++; return { ok: true }; }
    s.seq++; finishTurn(s); return { ok: true };
  }
  if (s.phase !== 'pick') return no('Chưa tới lúc chọn lá.');
  if (a.type === 'undo') { if (!me.pick) return no('Bạn chưa chọn gì.'); me.pick = null; return yes(); }
  if (a.type !== 'pick' || me.pick) return no('Bạn đã chọn rồi.');
  if (!okIdx(a.i, me.hand) || !['build', 'wonder', 'sell', 'free'].includes(a.how)) return no('Lựa chọn lạ.');
  const id = me.hand[a.i];
  const r = canBuild(s, i, id, a.how);
  if (!r.ok) return no(r.why);
  const pick = { id, how: a.how, ...r };
  /* Babylon Đêm tầng 2: ở lượt cuối kỷ (tay còn 2 lá) được chơi cả 2 lá. */
  if (a.i2 != null) {
    if (!(s.turn === 6 && me.hand.length === 2 && stagesOf(me).slice(0, me.stages).some(x => x[1].last))) return no('Chỉ chơi 2 lá ở lượt cuối khi đã xây Vườn treo Babylon (Đêm) tầng 2.');
    if (!okIdx(a.i2, me.hand) || a.i2 === a.i || !['build', 'wonder', 'sell', 'free'].includes(a.how2)) return no('Lá thứ hai lạ.');
    const id2 = me.hand[a.i2];
    if (Cd(id2).k === Cd(id).k) return no('Hai lá trùng tên nhau.');
    if (a.how === 'wonder' && a.how2 === 'wonder' && me.stages + 1 >= stagesOf(me).length) return no('Kỳ quan chỉ còn 1 tầng trống.');
    if (a.how === 'free' && a.how2 === 'free') return no('Mỗi kỷ chỉ xây miễn phí 1 lá.');
    me.coins -= (r.coins + r.L + r.R); /* lá thứ hai tính theo số xu còn lại sau lá thứ nhất */
    const r2 = canBuild(s, i, id2, a.how2);
    me.coins += (r.coins + r.L + r.R);
    if (!r2.ok) return no(r2.why);
    pick.id2 = id2; pick.pick2 = { how: a.how2, ...r2 };
  }
  me.pick = pick;
  s.seq++;
  if (s.players.every(p => p.pick)) resolveAll(s);
  return { ok: true };
}
/* Ai đang phải hành động (để máy biết lúc nào tới phiên). */
export function actors(s) {
  if (s.phase === 'ended') return [];
  if (s.phase === 'dig') return [s.dig[0]];
  if (s.phase === 'pick') return s.players.filter(p => !p.pick).map(p => p.id);
  return [];
}
/* Mỗi người chỉ thấy tay bài của mình; tay người khác chỉ thấy số lá. */
export function viewFor(s, pid) {
  const i = s.players.findIndex(p => p.id === pid), me = s.players[i], ended = s.phase === 'ended';
  const hopts = me && s.phase === 'pick' && !me.pick
    ? me.hand.map(id => ({ id, build: canBuild(s, i, id, 'build'), wonder: canBuild(s, i, id, 'wonder'), free: canBuild(s, i, id, 'free') }))
    : null;
  const canDouble = !!(me && s.phase === 'pick' && !me.pick && s.turn === 6 && me.hand.length === 2 && stagesOf(me).slice(0, me.stages).some(x => x[1].last));
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, age: s.age, turn: s.turn, turns: 6, solo: s.players.filter(p => !p.isBot).length <= 1, winner: s.winner, scores: s.scores || null, log: s.log.slice(-10), me: me ? pid : null, idx: i,
    disc: s.phase === 'dig' && s.dig[0] === pid ? s.disc.filter(id => !has(me, Cd(id).k)) : null, discN: s.disc.length, dig: s.phase === 'dig' ? s.dig[0] : null,
    hand: me ? me.hand : null, picked: me && me.pick ? { id: me.pick.id, how: me.pick.how, id2: me.pick.id2 || null } : null, hopts, canDouble,
    players: s.players.map((p, j) => ({ id: p.id, name: p.name, isBot: p.isBot, w: p.w, side: p.side, coins: p.coins, built: p.built, stages: p.stages, mil: p.mil, sh: shields(p), n: p.hand.length, ready: s.phase === 'pick' ? !!p.pick : false,
      prod: producers(p, false).map(x => x.o), live: ended ? null : scoreOf(s, j).tot })),
    last: s.last, spec: !me };
}
