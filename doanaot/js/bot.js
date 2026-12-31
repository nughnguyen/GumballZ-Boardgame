// 🤖 Bot Đoán Thợ Săn Khổng Lồ — thuần logic, chơi công bằng: CHỈ đọc phản hồi
// từ lượt đoán của chính nó rồi loại trừ ứng viên không khớp,
// không bao giờ đọc đáp án hay lượt đoán của người khác.
// Khó: chọn ứng viên chia nhỏ tập còn lại tốt nhất (tối thiểu hoá
// tổng bình phương kích thước các nhóm phản hồi). Dễ: chọn ngẫu
// nhiên trong ứng viên còn khớp, thỉnh thoảng đoán bừa ngoài tập.
import { ROSTER, compareGuess, consistentCandidates, findEntry } from './engine.js?v=1';

export const BOT_NAMES = ["Gác Thành", "Săn Đêm", "Vượt Tường", "Kiếm Sĩ", "Cung Thủ", "Trinh Sát", "Hậu Cần", "Thợ Rèn", "Đội Trưởng", "Tân Binh", "Lính Cũ", "Bóng Ma", "Tia Chớp", "Lá Chắn", "Mũi Giáo", "Hồi Kèn"];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
function rngFor(s, pid, salt) {
  const key = [s.gid, s.round, pid, salt].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
export function botDelay(s, pid) {
  if (s.phase === 'reveal') return 4000 + Math.random() * 1500;
  return isHard(s, pid) ? 3600 + Math.random() * 2600 : 5200 + Math.random() * 3200; /* nhịp đoán chậm để người đua kịp */
}
/* điểm chia tập: càng nhỏ càng thu hẹp nhanh */
function splitScore(cand, pool) {
  const groups = new Map();
  for (const hypo of pool) {
    if (hypo.name === cand.name) continue;
    const key = compareGuess(cand, hypo).map(f => f.result + (f.close ? '~' : '')).join(',');
    groups.set(key, (groups.get(key) || 0) + 1);
  }
  let sum = 0;
  for (const v of groups.values()) sum += v * v;
  return sum;
}
export function botAction(s, pid, level) {
  if (!s) return null;
  if (s.phase === 'reveal') return { type: 'next' };
  if (s.phase !== 'guessing') return null;
  const pr = s.prog[pid];
  if (!pr || pr.done) return null;
  const guessed = new Set(pr.guesses.map(g => g.name));
  const pool = consistentCandidates(pr.guesses).filter(c => !guessed.has(c.name));
  const rnd = rngFor(s, pid, pr.guesses.length);
  if (!pool.length) {
    const rest = ROSTER.filter(c => !guessed.has(c.name));
    return rest.length ? { type: 'guess', name: rest[Math.floor(rnd() * rest.length)].name } : { type: 'giveup' };
  }
  if (!isHard(s, pid, level)) {
    if (rnd() < 0.15) {
      const rest = ROSTER.filter(c => !guessed.has(c.name));
      return { type: 'guess', name: rest[Math.floor(rnd() * rest.length)].name };
    }
    return { type: 'guess', name: pool[Math.floor(rnd() * pool.length)].name };
  }
  if (pool.length <= 2) return { type: 'guess', name: pool[0].name };
  let best = null, bestScore = Infinity;
  for (const cand of pool) {
    const sc = splitScore(cand, pool) + rnd() * 0.001;
    if (sc < bestScore) { bestScore = sc; best = cand; }
  }
  return { type: 'guess', name: best.name };
}
export { findEntry };
