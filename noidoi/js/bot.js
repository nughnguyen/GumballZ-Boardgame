// 🤖 Bot Bài Nói Dối – chỉ dùng bài của chính nó + thông tin công khai
// (số lá mỗi người, số lá chồng bài, ai vừa úp bao nhiêu lá, lá chủ / hạng đang nhận).
// Độ khó lấy từ s.opts.level: 1 Dễ (hay bắt bừa, hay bịp ẩu), 2 Vừa, 3 Khó (ước lượng xác suất).
import { barCopies, isTrueCard, mustCall } from './engine.js?v=1';

const rnd = Math.random;
/* hệ số siêu bội: xác suất rút được ít nhất k lá "thật" khi bốc n lá từ N lá chưa thấy có K lá thật */
const lnFact = n => { let s = 0; for (let i = 2; i <= n; i++) s += Math.log(i); return s; };
const comb = (n, k) => (k < 0 || k > n ? 0 : Math.exp(lnFact(n) - lnFact(k) - lnFact(n - k)));
function hyperAtLeast(N, K, n, k) {
  N = Math.round(N); K = Math.round(K); n = Math.min(Math.round(n), N);
  const d = comb(N, n); if (!d) return 1;
  let t = 0;
  for (let x = k; x <= Math.min(n, K); x++) t += comb(K, x) * comb(N - K, n - x);
  return t / d;
}

export function botAction(s, pid) {
  if (s.phase === 'show') return { type: 'ok' };
  const me = s.players.find(p => p.id === pid);
  if (!me || s.phase !== 'play' || s.players[s.turn].id !== pid) return null;
  if (mustCall(s, me)) return { type: 'call' };
  const lv = s.opts.level || 2, hand = me.hand;
  if (lv === 1 && s.last && rnd() < 0.3) return { type: 'call' }; /* máy Dễ: thỉnh thoảng bắt bừa */
  if (s.last && lv === 3) {
    const call = hardShouldCall(s, me);
    if (call) return { type: 'call' };
  }
  return s.opts.mode === 'bar' ? botBar(s, me, lv) : botClassic(s, me, lv);
}

/* máy Khó: ước lượng khả năng người vừa úp nói thật rồi mới quyết định bắt */
function hardShouldCall(s, me) {
  const bar = s.opts.mode === 'bar';
  const L = s.players.find(p => p.id === s.last.by), k = s.last.n;
  const target = bar ? s.table : s.claim;
  const myTrue = me.hand.filter(c => c.r === 0 || c.r === target).length;
  const alive = s.players.filter(p => p.alive).length;
  /* tổng số lá "thật" có trong bộ, trừ lá mình đang cầm */
  const totalTrue = bar ? barCopies(alive) + 2 : 6; /* cổ điển: 4 lá cùng hạng + 2 Joker */
  let K = Math.max(0, totalTrue - myTrue);
  /* những lá đã úp trước đó trong chồng phần nhiều là thật → trừ bớt */
  const prior = Math.max(0, s.pile.length - k);
  K = Math.max(0, K - prior * (bar ? 0.5 : 0.55));
  /* tổng lá chưa thấy = cả bộ trừ bài mình và chồng bài */
  const deckSize = bar ? barCopies(alive) * 3 + 2 : 54 - (s.burn || 0);
  const N = Math.max(1, deckSize - me.hand.length - prior);
  const heldBefore = L.hand.length + k; /* số lá người đó cầm trước khi úp */
  if (k > K + 0.5) return true;
  const honest = hyperAtLeast(N, K, heldBefore, k);
  let need = bar ? (myTrue ? 0.42 : 0.6) : 0.4;
  if (!L.hand.length) need += 0.25; /* họ vừa úp hết bài: bắt oan là thua ngay nên dè chừng hơn */
  if (!bar && s.pile.length > 10) need -= 0.1;
  return honest < need;
}

function botBar(s, me, lv) {
  const T = s.table, hand = me.hand;
  const mine = hand.filter(c => c.r === 0 || c.r === T);
  const alive = s.players.filter(p => p.alive).length;
  if (s.last) {
    const k = s.last.n, L = s.players.find(p => p.id === s.last.by);
    const totalTrue = barCopies(alive) + 2;
    if (k > totalTrue - mine.length) return { type: 'call' }; /* không thể nào thật được */
    let p = 0.1 + 0.16 * (k - 1) + 0.35 * k / Math.max(1, totalTrue - mine.length) + (mine.length ? 0 : 0.2) + (L.hand.length === 0 ? 0.18 : 0);
    p *= lv === 1 ? 1.4 : lv === 3 ? 0.7 : 1; /* Dễ bắt nhiều hơn, Khó bắt chắc tay hơn */
    if (rnd() < Math.min(0.88, p)) return { type: 'call' };
  }
  /* đánh lá thật trước, để Joker dành sau */
  const real = mine.filter(c => c.r !== 0).concat(mine.filter(c => c.r === 0));
  if (real.length) {
    const roll = rnd();
    let k = Math.min(real.length, roll < 0.5 ? 1 : roll < 0.8 ? 2 : 3);
    const ids = real.slice(0, k).map(c => c.id);
    const junk = hand.filter(c => c.r !== 0 && c.r !== T);
    if (junk.length && ids.length < 3 && rnd() < (lv === 1 ? 0.3 : 0.12)) ids.push(junk[0].id); /* nhét thêm 1 lá bịp */
    return { type: 'play', ids };
  }
  /* không còn lá thật: bịp bằng lá rác */
  const junk = hand.slice().sort(() => rnd() - 0.5);
  return { type: 'play', ids: junk.slice(0, rnd() < 0.75 ? 1 : 2).map(c => c.id) };
}

function botClassic(s, me, lv) {
  const hand = me.hand;
  const count = {}; for (const c of hand) if (c.r) count[c.r] = (count[c.r] || 0) + 1;
  const jokers = hand.filter(c => !c.r);
  if (s.claim == null) {
    /* mở vòng: chọn hạng mình có nhiều lá nhất */
    const r = +Object.keys(count).sort((a, b) => count[b] - count[a] || a - b)[0] || 3;
    const ids = hand.filter(c => c.r === r).slice(0, 4).map(c => c.id);
    if (ids.length < 4 && jokers.length && (hand.length - ids.length <= jokers.length || rnd() < 0.2)) ids.push(jokers[0].id);
    if (!ids.length) ids.push(hand[0].id);
    return { type: 'play', ids, claim: r };
  }
  const R = s.claim, mine = count[R] || 0, k = s.last.n;
  const L = s.players.find(p => p.id === s.last.by);
  if (k + mine > 6) return { type: 'call' }; /* tối đa 4 lá hạng + 2 Joker: hơn là nói dối chắc */
  let p = (k + mine > 4 ? 0.55 : 0.07 + 0.09 * (k - 1)) + (L.hand.length === 0 ? 0.8 : L.hand.length <= 2 ? 0.18 : 0) - (s.pile.length > 10 ? 0.1 : 0);
  p *= lv === 1 ? 1.5 : lv === 3 ? 0.7 : 1;
  if (rnd() < Math.min(0.92, p)) return { type: 'call' };
  if (mine) return { type: 'play', ids: hand.filter(c => c.r === R).slice(0, 4).map(c => c.id) };
  if (jokers.length && hand.length <= 3) return { type: 'play', ids: [jokers[0].id] };
  /* bịp: bỏ lá lẻ khó ghép; không bịp thì bỏ lượt */
  const bluffP = hand.length <= 4 ? 0.75 : 0.45;
  if (rnd() < bluffP * (lv === 1 ? 1.2 : lv === 3 ? 0.6 : 1)) {
    const lone = Object.keys(count).filter(r => count[r] === 1).map(Number);
    const c = hand.find(x => lone.includes(x.r)) || hand.find(x => x.r) || hand[0];
    return { type: 'play', ids: [c.id] };
  }
  return { type: 'pass' };
}
