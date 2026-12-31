// 🤖 Bot Gấp Giấy — thuần logic, chơi được cả trên server (Node)
// lẫn trình duyệt. Bot gấp theo đề chung (hình + bước ai cũng
// thấy) cộng nhiễu theo độ khó: Khó lệch ít, gấp nhanh; Dễ lệch
// nhiều, thong thả. Bot không đọc giấy/điểm của người khác.
import { shapeOf } from './engine.js?v=1';

export const BOT_NAMES = ['Hạc Nhỏ', 'Thuyền Giấy', 'Mèo Giấy', 'Tay Khéo', 'Nếp Gấp', 'Hoa Giấy', 'Máy Bay', 'Thỏ Giấy', 'Bướm Giấy', 'Chó Giấy'];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
/* ngẫu nhiên ổn định theo ván/vòng/ghế/bước */
function rngFor(s, pid, salt) {
  const key = [s.gid, s.round, pid, salt].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
export function botDelay(s, pid) {
  /* lật kết quả: chờ 4 giây cho người kịp xem giấy mọi người */
  if (s.phase === 'reveal') return 4000 + Math.random() * 1500;
  /* nhịp gấp một bước: Khó nhanh tay, Dễ thong thả */
  return isHard(s, pid) ? 800 + Math.random() * 900 : 1700 + Math.random() * 1600;
}
export function botAction(s, pid, level) {
  if (!s) return null;
  if (s.phase === 'reveal') return { type: 'next' };
  if (s.phase !== 'folding') return null;
  const pr = s.prog[pid];
  if (!pr || pr.resigned || pr.finished) return null;
  const sh = shapeOf(s.shapeId);
  if (pr.step >= sh.steps.length) return { type: 'finish' };
  const hard = isHard(s, pid, level);
  const rnd = rngFor(s, pid, pr.step);
  /* nhiễu quanh điểm đích: Khó ±5,5, Dễ ±20 (đơn vị giấy) */
  const spread = hard ? 5.5 : 20;
  const to = sh.steps[pr.step].to;
  const x = Math.max(0, Math.min(100, to[0] + (rnd() * 2 - 1) * spread));
  const y = Math.max(0, Math.min(100, to[1] + (rnd() * 2 - 1) * spread));
  return { type: 'fold', step: pr.step, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}
