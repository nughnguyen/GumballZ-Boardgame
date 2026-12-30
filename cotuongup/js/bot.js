// 🤖 Bot Cờ Úp — thuần logic, chơi được cả trên server (Node)
// lẫn trình duyệt. Bot KHÔNG nhìn trộm nắp: nó chỉ nhận viewFor
// (thông tin công khai + quân úp nó tự ăn được) rồi định giá quân
// úp bằng giá trị kỳ vọng theo bể quân còn chưa lộ, giống người
// chơi đếm quân. Tìm kiếm alpha-beta trên bàn "kỳ vọng": quân úp
// đi theo ô đang đứng; khi mô phỏng lật quân, mặt thật được gán
// là loại quân khả thi nhất trong bể còn lại với giá trị kỳ vọng
// (xấp xỉ — ghi rõ, không dùng mặt thật).
import { viewFor, legalMoves, applyToPieces, inCheck, positionKey, effType, FULL_SET } from './engine.js?v=1';

export const BOT_NAMES = ['Kỳ Thủ Úp', 'Nắp Bí Ẩn', 'Chiếu Tướng', 'Sông Ngân', 'Cung Cấm', 'Pháo Đầu', 'Mã Què', 'Xe Pháo'];
export const VAL = { K: 100000, R: 600, C: 300, N: 270, B: 120, A: 120, P: 60 };
const pawnVal = p => (p.side === 0 ? p.y <= 4 : p.y >= 5) ? 120 : 60;
const levelOf = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv;
  const p = s.players.find(x => x.id === pid);
  return (p && p.level) || 'medium';
};
function rngFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
/* bàn kỳ vọng từ view: quân úp có val = kỳ vọng, type gán khi lật = loại khả thi nhất */
function abstractBoard(v) {
  const pools = v.remaining.map(pool => ({ ...pool }));
  const expected = side => {
    const pool = pools[side];
    let tot = 0, sum = 0, best = 'P', bestN = -1;
    for (const [t, c] of Object.entries(pool)) {
      if (c <= 0) continue;
      tot += c; sum += c * (t === 'P' ? 90 : VAL[t]);
      if (c > bestN) { bestN = c; best = t; }
    }
    return { val: tot ? sum / tot : 60, likely: best };
  };
  const exp = [expected(0), expected(1)];
  return v.pieces.map(p => ({
    id: p.id, side: p.side, sq: p.sq, x: p.x, y: p.y, faceUp: p.faceUp,
    type: p.faceUp ? p.type : exp[p.side].likely,
    val: p.faceUp ? (p.type === 'P' ? pawnVal(p) : VAL[p.type]) : exp[p.side].val,
  }));
}
function evaluate(pieces, side) {
  let score = 0;
  const kings = [0, 1].map(sd => pieces.find(p => p.side === sd && p.faceUp && p.type === 'K'));
  for (const p of pieces) {
    let v = p.faceUp && p.type === 'P' ? pawnVal(p) : p.val;
    const foeK = kings[1 - p.side];
    if (foeK && p.faceUp) {
      const t = p.type;
      if ((t === 'R' || t === 'C') && p.x === foeK.x) v += 25; /* chĩa vào cột Tướng */
      if (t === 'N' || t === 'C' || t === 'R') v += Math.max(0, 30 - 6 * (Math.abs(p.x - foeK.x) + Math.abs(p.y - foeK.y)));
      if (t === 'P' && (p.side === 0 ? p.y <= 4 : p.y >= 5)) v += 30;
    }
    score += p.side === side ? v : -v;
  }
  return score;
}
function ordered(pieces, side) {
  return legalMoves(pieces, side)
    .map(m => {
      const target = m.capture ? pieces.find(p => p.id === m.capture) : null;
      const mover = pieces.find(p => p.id === m.pieceId);
      return { m, s: (target ? target.val : 0) + (mover && !mover.faceUp ? 15 : 0) };
    })
    .sort((a, b) => b.s - a.s)
    .map(x => x.m);
}
function search(pieces, side, depth, alpha, beta, rootSide) {
  const moves = ordered(pieces, side);
  if (!moves.length) return side === rootSide ? -100000 - depth : 100000 + depth;
  if (depth === 0) return evaluate(pieces, rootSide);
  if (side === rootSide) {
    let best = -Infinity;
    for (const m of moves) {
      const { pieces: next } = applyToPieces(pieces, m.pieceId, m.to);
      best = Math.max(best, search(next, 1 - side, depth - 1, alpha, beta, rootSide));
      alpha = Math.max(alpha, best);
      if (alpha >= beta) break;
    }
    return best;
  }
  let best = Infinity;
  for (const m of moves) {
    const { pieces: next } = applyToPieces(pieces, m.pieceId, m.to);
    best = Math.min(best, search(next, 1 - side, depth - 1, alpha, beta, rootSide));
    beta = Math.min(beta, best);
    if (alpha >= beta) break;
  }
  return best;
}
export function botMove(s, pid, level) {
  const v = viewFor(s, pid);
  if (v.phase !== 'playing' || v.mySide == null || v.turn !== v.mySide) return null;
  const side = v.mySide;
  const pieces = abstractBoard(v);
  const moves = ordered(pieces, side);
  if (!moves.length) return null;
  const lv = levelOf(s, pid, level);
  const depth = lv === 'easy' ? 1 : lv === 'hard' ? 3 : 2;
  const noise = lv === 'easy' ? 70 : lv === 'hard' ? 8 : 25;
  const rnd = rngFrom(v.gid + '|' + v.moveNo + '|' + pid + '|' +
    v.pieces.map(p => `${p.side}${p.faceUp ? p.type : '?'}${p.x},${p.y}`).join(';'));
  let best = null, bestScore = -Infinity;
  for (const m of moves) {
    const { pieces: next, flipped } = applyToPieces(pieces, m.pieceId, m.to);
    let sc = search(next, 1 - side, depth - 1, -Infinity, Infinity, side);
    if (flipped) sc += 30; /* lật quân lấy thông tin */
    if ((m.capture || flipped) && v.quietPlies > 40) sc += v.quietPlies; /* tránh hoà 60 nước */
    const repeats = (v.historyKeys || []).filter(k => k === positionKey(next, 1 - side)).length;
    sc -= repeats >= 2 ? 600 : repeats * 120; /* tránh lặp thế hoà / chiếu lặp thua */
    if (inCheck(next, 1 - side)) sc += 25;
    sc += rnd() * noise;
    if (sc > bestScore) { bestScore = sc; best = m; }
  }
  return best ? { type: 'move', pieceId: best.pieceId, from: best.from, to: best.to } : null;
}
export function botDelay(s, pid) {
  const lv = levelOf(s, pid);
  return lv === 'hard' ? 700 + Math.random() * 900 : lv === 'easy' ? 500 + Math.random() * 700 : 600 + Math.random() * 800;
}
export function botAction(s, pid, level) {
  if (!s || s.phase !== 'playing') return null;
  return botMove(s, pid, level);
}
export { FULL_SET, effType };
