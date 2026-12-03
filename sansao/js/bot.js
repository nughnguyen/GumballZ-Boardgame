// 🤖 Bot Săn Sao – chỉ dùng tay bài của chính nó + cụm trên bàn (thông tin công khai).
// Không đọc bài người khác, không phân biệt người thật với bot.
import { kindOf, power, canBeat, segments, canShowAny, topOf } from './engine.js?v=1';
/* giá trị tay bài: cụm dài và nhiều chỗ ghép được thì tốt; cộng sức cụm mạnh nhất */
export function handVal(hand) {
  let v = 0, best = 0;
  for (const g of segments(hand)) if (g.n > 1) { v += g.n - 1; best = Math.max(best, power(g.vals)); }
  return v + best / 600;
}
export function botAction(s, pid) {
  const v = viewOf(s, pid); if (!v) return null; return botView(v, s.opts.level || 2);
}
function viewOf(s, pid) {
  const me = s.players.find(p => p.id === pid); if (!me) return null;
  return { phase: s.phase, duo: s.duo, cur: s.phase === 'play' ? s.players[s.turn].id : null, active: s.active, must: s.must,
    me: pid, hand: me.hand, chips: me.chips, sns: me.sns, rdy: !!me.ready };
}
export function botView(v, lv = 2) {
  const rnd = Math.random;
  if (v.phase === 'scored') return { type: 'next' };
  if (v.phase === 'orient') {
    if (v.rdy) return null;
    const flipped = v.hand.slice().reverse().map(x => ({ c: x.c, f: 1 - x.f }));
    return { type: 'orient', flip: lv === 1 ? rnd() < .5 : handVal(flipped) > handVal(v.hand) };
  }
  if (v.phase !== 'play' || v.cur !== v.me) return null;
  const beats = segments(v.hand).filter(g => canBeat(v.active, g.vals));
  const took = v.active ? v.active.cards.length : 0;
  /* diễn: ăn được nhiều lá + cụm dài + tay còn lại vẫn ghép được + hết bài thì hết sức tốt */
  const showScore = g => { const rest = [...v.hand.slice(0, g.i), ...v.hand.slice(g.i + g.n)];
    return took * 1.6 + g.n * 1.1 + handVal(rest) * .5 - (power(g.vals) % 1000) / 40 + (rest.length === 0 ? 50 : 0); };
  const bestShow = beats.length ? beats.reduce((b, g) => (showScore(g) > showScore(b) ? g : b)) : null;
  if (v.must === v.me) return bestShow ? { type: 'show', i: bestShow.i, n: bestShow.n } : { type: 'skip' };
  /* thử mọi nước săn: đầu trái/phải × xoay/không × mọi chỗ chèn – giữ nước làm tay mạnh nhất */
  const scouts = [];
  if (v.active && v.active.cards.length && (!v.duo || v.chips > 0)) for (const end of ['l', 'r']) {
    const card = end === 'r' ? v.active.cards[v.active.cards.length - 1] : v.active.cards[0];
    for (const flip of [false, true]) { const x = { c: card.c, f: flip ? 1 - card.f : card.f };
      for (let at = 0; at <= v.hand.length; at++) { const h = [...v.hand.slice(0, at), x, ...v.hand.slice(at)]; scouts.push({ end, flip, at, h, val: handVal(h) }); } }
  }
  const bestScout = scouts.length ? scouts.reduce((b, x) => (x.val > b.val ? x : b)) : null;
  if (lv === 1 && rnd() < .35) {
    if (bestShow && (rnd() < .6 || !bestScout)) return { type: 'show', i: bestShow.i, n: bestShow.n };
    if (bestScout) return { type: 'scout', end: bestScout.end, flip: bestScout.flip, at: bestScout.at };
  }
  if (bestShow) {
    const gain = showScore(bestShow), cur = handVal(v.hand);
    if (!bestScout || took >= 2 || bestShow.n >= 2 || gain > 2.2 || (bestScout.val - cur) < 1 || v.duo) return { type: 'show', i: bestShow.i, n: bestShow.n };
  }
  /* Săn & Diễn (lv ≥ 2, không phải 2 người): săn xong diễn được cụm ăn ≥ 2 lá, cụm mới có ≥ 2 lá */
  if (!v.duo && v.sns && lv >= 2 && v.active && v.active.cards.length >= 2) {
    for (const sc of scouts.slice().sort((a, b) => b.val - a.val).slice(0, 30)) {
      const rest = { cards: v.active.cards.slice(sc.end === 'r' ? 0 : 1, sc.end === 'r' ? -1 : undefined) };
      if (!rest.cards.length) continue;
      const g = segments(sc.h).filter(g => canBeat(rest, g.vals));
      if (g.length && rest.cards.length >= 2 && g.some(x => x.n >= 2)) return { type: 'scout', end: sc.end, flip: sc.flip, at: sc.at, sns: true };
    }
  }
  if (bestScout) return { type: 'scout', end: bestScout.end, flip: bestScout.flip, at: bestScout.at };
  if (bestShow) return { type: 'show', i: bestShow.i, n: bestShow.n };
  return { type: 'stuck' };
}
export const botDelay = s => (s.phase === 'scored' ? 2000 : s.phase === 'orient' ? 900 : 1000 + Math.random() * 1000);
