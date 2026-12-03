// 🤖 Bot Né Trâu – chỉ dùng bài của chính nó + lá đã lật công khai (rows, seen) + số lá của người khác.
import { suggestCard, rowBulls } from './engine.js?v=1';
export function botAction(s, pid) {
  const lv = s.opts.level || 2;
  if (s.phase === 'show') return { type: 'ok' };
  if (s.phase === 'row') { /* ăn hàng ít trâu nhất; mức Khó ưu tiên thêm hàng có lá cuối thấp (đỡ cho lá thấp còn trong tay) */
    let best = 0, bs = Infinity;
    s.rows.forEach((r, i) => { const sc = rowBulls(r) + (lv === 3 ? r[r.length - 1] * 0.01 : 0); if (sc < bs) { bs = sc; best = i; } });
    return { type: 'row', r: best };
  }
  if (s.phase !== 'pick') return { type: 'ok' };
  const hand = s.hands[pid];
  if (lv === 1 && Math.random() < 0.5) return { type: 'play', c: hand[Math.floor(Math.random() * hand.length)] };
  return { type: 'play', c: suggestCard(s, pid, lv) };
}
