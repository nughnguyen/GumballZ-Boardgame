// 🤖 Bot Chuông Trái Cây — thuần logic, chơi được cả trên server
// (Node) lẫn trình duyệt. Bot chỉ dùng thông tin công khai: các lá
// ngửa trên cùng và số lá của mọi người — không nhìn bài úp.
// Máy Khó: thấy đủ 5 là đập chuông ngay (phản xạ 350–700ms ở
// botDelay), không bao giờ đập sai. Máy Dễ: phản xạ chậm hơn
// (800–1600ms), 25% lần bỏ lỡ chuông, và thỉnh thoảng đập nhầm khi
// một loại đang có 4 hoặc 6 quả (nhìn gà hoá cuốc).
import { bellFruit, totals, FRUIT_IDS } from './engine.js?v=1';

export const BOT_NAMES = ['Mochi', 'Bơ', 'Pudding', 'Kẹo', 'Xôi', 'Đậu', 'Nấm', 'Sữa'];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
/* độ trễ trước khi bot hành động: chuông đủ 5 thì phản xạ theo độ
   khó, tới lượt lật bài thì lật chậm rãi để người kịp đập chuông */
export function botDelay(s, pid) {
  const hard = isHard(s, pid);
  if (bellFruit(s)) return hard ? 350 + Math.random() * 350 : 800 + Math.random() * 800;
  if (s.turn === pid) return 650 + Math.random() * 400;
  return 1200 + Math.random() * 600;
}
export function botAction(s, pid, level) {
  if (!s || s.phase !== 'playing') return null;
  const me = s.players.find(p => p.id === pid);
  if (!me || me.out) return null;
  const hard = isHard(s, pid, level);
  if (bellFruit(s)) {
    if (!hard && Math.random() < 0.25) return null; /* máy Dễ bỏ lỡ chuông */
    return { type: 'ring' };
  }
  if (!hard) {
    const t = totals(s);
    const near = FRUIT_IDS.some(f => t[f] === 4 || t[f] === 6);
    if (near && Math.random() < 0.08) return { type: 'ring' }; /* đập nhầm */
  }
  if (s.turn === pid && me.deck.length) return { type: 'flip' };
  return null;
}
