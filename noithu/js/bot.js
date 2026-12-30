// 🤖 Bot Nối Thú — thuần logic, chơi được cả trên server (Node) lẫn
// trình duyệt. Bot chỉ nhìn bàn của chính mình (bản sao bố cục chung),
// tìm một cặp nối được rồi nối; handicap nằm ở TỐC ĐỘ (botDelay):
// Máy Dễ nối chậm và thỉnh thoảng "ngắm" hụt một lượt, Máy Khó nối
// nhanh đều tay. Bot không đọc bàn/tiến độ chi tiết của người khác —
// đổi bàn của người khác trong state thì quyết định của bot không đổi.
import { findMove, tilesLeft } from './engine.js?v=1';

export const BOT_NAMES = ['Miu', 'Cún', 'Bơ', 'Mochi', 'Pudding', 'Sữa', 'Gấu', 'Thỏ'];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
/* ngẫu nhiên ổn định theo bàn của chính bot (để test bot không nhìn
   trộm bàn người khác) */
function rngFor(s, pid) {
  const pr = s.prog[pid];
  const key = [pid, pr ? pr.cleared : 0, pr ? pr.board.join(',') : ''].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
export function botDelay(s, pid) {
  /* nhịp nối 1 cặp: Khó ~2–3,5 giây, Dễ ~5–9 giây (bàn càng khó
     càng nhiều cặp nên máy vẫn về đích trong giới hạn giờ) */
  return isHard(s, pid) ? 2000 + Math.random() * 1500 : 5000 + Math.random() * 4000;
}
export function botAction(s, pid, level) {
  if (!s || s.phase !== 'playing') return null;
  const pr = s.prog[pid];
  if (!pr || pr.failed || pr.finishedAt) return null;
  if (!tilesLeft(pr.board)) return null;
  const mv = findMove(pr.board, s.cols, s.rows);
  if (!mv) {
    /* hết đường nối (engine thường đã tự xáo): dùng lượt xáo nếu còn */
    return pr.shufflesLeft > 0 ? { type: 'shuffle' } : null;
  }
  /* Máy Dễ thỉnh thoảng ngắm hụt: bỏ qua một nhịp (không gửi action
     nối, simplenet sẽ hẹn lại) — thể hiện bằng action gợi ý vô hại
     khi còn gợi ý, không thì vẫn nối nhưng chậm nhờ botDelay. */
  if (!isHard(s, pid, level)) {
    const rnd = rngFor(s, pid);
    if (rnd() < 0.18 && pr.hintsLeft > 0) return { type: 'hint' };
  }
  return { type: 'match', a: mv.a, b: mv.b };
}
