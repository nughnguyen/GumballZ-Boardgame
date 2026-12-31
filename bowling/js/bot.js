// 🤖 Bot Bowling — thuần logic, chơi được cả trên server (Node)
// lẫn trình duyệt. Bot ngắm túi pin (bóng đầu) hoặc tâm cụm pin còn
// lại (bóng spare) cộng nhiễu theo độ khó: Khó lệch ít, lực đúng
// điểm ngọt; Dễ lệch nhiều, lực thất thường. Bot chỉ đọc pin còn
// đứng của lượt mình, không đọc điểm người khác.
import { PINS, standingCount } from './engine.js?v=1';

export const BOT_NAMES = ['Strike Nhỏ', 'Pin Vàng', 'Bóng Xoáy', 'Tay Pro', 'Rãnh Nhỏ', 'Spare', 'Turkey', 'Bóng Đỏ'];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
/* ngẫu nhiên ổn định theo ván/frame/ghế/số bóng đã ném */
function rngFor(s, pid, salt) {
  const key = [s.gid, s.frame, pid, salt].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
export function botDelay(s, pid) {
  /* vừa ném xong: chờ hoạt hình bóng lăn/pin đổ rồi mới qua lượt */
  if (s.phase === 'thrown') return 2200 + Math.random() * 600;
  return isHard(s, pid) ? 1100 + Math.random() * 800 : 1600 + Math.random() * 1200;
}
export function botAction(s, pid, level) {
  if (!s) return null;
  if (s.phase === 'thrown') return s.lastThrow && s.lastThrow.pid === pid ? { type: 'next' } : null;
  if (s.phase !== 'aiming') return null;
  if (!s.players[s.turnIdx] || s.players[s.turnIdx].id !== pid) return null;
  const pr = s.prog[pid];
  if (!pr || pr.resigned) return null;
  const hard = isHard(s, pid, level);
  const rnd = rngFor(s, pid, pr.rolls.length);
  const noise = spread => (rnd() * 2 - 1) * spread;
  const standingIdx = s.standing.map((v, i) => v ? i : -1).filter(i => i >= 0);
  let aim, power, spin;
  if (standingCount(s.standing) === 10) {
    /* bóng đầu: vào túi pin lệch tâm, lực điểm ngọt, xoáy vừa */
    aim = (hard ? 5 : 2) + noise(hard ? 6 : 20);
    power = (hard ? 86 : 72) + noise(hard ? 5 : 18);
    spin = (hard ? 16 : 8) + noise(hard ? 7 : 26);
  } else {
    /* spare: ngắm thẳng tâm cụm pin còn lại, ít xoáy cho chắc */
    const cx = standingIdx.reduce((n, i) => n + PINS[i].x, 0) / standingIdx.length;
    aim = cx * 28 + noise(hard ? 5 : 16);
    power = (hard ? 80 : 70) + noise(hard ? 6 : 16);
    spin = noise(hard ? 6 : 22);
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(v)));
  return { type: 'throw', aim: clamp(aim, -50, 50), power: clamp(power, 0, 100), spin: clamp(spin, -50, 50) };
}
