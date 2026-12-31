// 🤖 Bot Sói Đồng Cỏ — thuần logic, chơi được cả trên server (Node)
// lẫn trình duyệt. Bot CHỈ nhìn lá trên trán của người khác (đúng
// luật): nó tính phân phối tổng điểm có thể xảy ra bằng cách thử
// mọi lá mình có thể đang cầm, theo số lá còn lại trong bộ bài sau
// khi trừ các lá đang thấy. Không bao giờ đọc lá của chính mình —
// đổi lá của bot trong state thì quyết định của bot không đổi.
// Máy Khó: hô/bắt theo xác suất gần tối ưu. Máy Dễ: ước lượng lệch,
// thỉnh thoảng hô lố hoặc bắt nhầm.
import { buildDeck, resolveTotal, alive } from './engine.js?v=1';

export const BOT_NAMES = ['Sói Con', 'Trăng', 'Cỏ May', 'Bờm', 'Gió', 'Sương', 'Đồi', 'Mây', 'Suối', 'Lửa'];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
/* ngẫu nhiên ổn định theo tình huống nhìn thấy được (không dùng lá
   của chính bot) để test kiểm chứng bot không nhìn trộm */
function rngFor(s, pid) {
  const seen = alive(s).filter(p => p.id !== pid).map(p => p.card).join(',');
  const key = [s.round, s.seq, pid, seen, s.bid ? s.bid.value : '-'].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
/* phân phối tổng điểm: [{total, w}] theo lá mình có thể đang cầm */
export function totalDistribution(s, pid) {
  const others = alive(s).filter(p => p.id !== pid);
  const remaining = {};
  for (const c of buildDeck()) remaining[c] = (remaining[c] || 0) + 1;
  for (const p of others) if (p.card != null) remaining[p.card]--;
  /* lá của người bị loại/xin thua không còn trên bàn nhưng cũng đã
     ra khỏi bộ bài vòng này nếu họ vừa rời ván giữa vòng */
  for (const p of s.players) if ((p.out || p.lives <= 0) && p.card != null) remaining[p.card]--;
  const baseCards = {};
  for (const p of others) baseCards[p.id] = p.card;
  const out = [];
  for (const [card, count] of Object.entries(remaining)) {
    if (count <= 0) continue;
    const deckLeft = [];
    for (const [c, k] of Object.entries(remaining)) {
      const n = k - (c === card ? 1 : 0);
      for (let i = 0; i < n; i++) deckLeft.push(c);
    }
    const r = resolveTotal({ ...baseCards, [pid]: card }, deckLeft);
    out.push({ total: r.total, w: count });
  }
  return out;
}
const probAtLeast = (dist, v) => {
  const tot = dist.reduce((a, d) => a + d.w, 0) || 1;
  return dist.filter(d => d.total >= v).reduce((a, d) => a + d.w, 0) / tot;
};
/* số hô lớn nhất mà xác suất tổng >= số đó vẫn còn >= q */
function quantileBid(dist, q) {
  const totals = [...new Set(dist.map(d => d.total))].sort((a, b) => a - b);
  let best = totals.length ? totals[0] : 0;
  for (const t of totals) if (probAtLeast(dist, t) >= q) best = t;
  return best;
}
export function botDelay(s, pid) {
  if (s.phase === 'reveal') return 4000; /* để người kịp đọc kết quả lật bài */
  return isHard(s, pid) ? 700 + Math.random() * 700 : 900 + Math.random() * 900;
}
export function botAction(s, pid, level) {
  if (!s || s.phase === 'ended') return null;
  const me = s.players.find(p => p.id === pid);
  if (!me || me.out || me.lives <= 0) return null;
  if (s.phase === 'reveal') return { type: 'next' };
  if (s.phase !== 'bidding' || s.turn !== pid) return null;
  const hard = isHard(s, pid, level);
  const rnd = rngFor(s, pid);
  const dist = totalDistribution(s, pid);
  if (!s.bid) {
    /* hô mở đầu: Khó hô ở mức ~65% khả năng tổng đạt được, Dễ lệch hơn */
    const q = hard ? 0.65 : 0.45 + rnd() * 0.45;
    return { type: 'bid', value: quantileBid(dist, q) };
  }
  const cur = s.bid.value;
  const pHold = probAtLeast(dist, cur); /* khả năng số đã hô không lố */
  /* bắt SÓI khi khả năng người trước hô lố đủ cao */
  /* chỉ bắt khi khả năng hô lố (tổng < số hô) vượt hẳn khả năng
     số hô đúng (tổng >= số hô, kể cả bằng đúng) — tránh bắt oan
     những số hô nhiều khả năng là thật/bằng tổng thật */
  const pBelow = 1 - pHold;
  const margin = hard ? 0.16 : -0.1 + rnd() * 0.3;
  if (pBelow > pHold + margin) return { type: 'challenge' };
  /* hô cao hơn: Khó nâng tới mức còn ~55% khả năng giữ được,
     Dễ hay nâng lố tay */
  const q = hard ? 0.55 : 0.3 + rnd() * 0.4;
  let v = Math.max(cur + 1, quantileBid(dist, q));
  if (!hard && rnd() < 0.15) v += 2 + Math.floor(rnd() * 4); /* hô lố */
  return { type: 'bid', value: v };
}
