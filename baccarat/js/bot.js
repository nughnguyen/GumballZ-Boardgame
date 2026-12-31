// 🤖 Bot Baccarat — thuần logic, chơi được cả trên server (Node)
// lẫn trình duyệt. Bot KHÔNG nhìn hộp bài: chỉ đặt theo thói quen
// + bảng cầu công khai. Khó: chủ yếu cửa Cái/Con với mức vừa phải
// theo số xu, thỉnh thoảng mới lót Hoà/Đôi nhỏ. Dễ: đặt lung tung,
// hay ham cửa Hoà/Đôi và đặt to khi đang thua.
import { totalBet } from './engine.js?v=2';

export const BOT_NAMES = ['Cầu Thủ', 'Chốt Đơn', 'Xu Vàng', 'Bàn Xanh', 'Lật Bài', 'Đôi Thông', 'Cái Bang', 'Con Cưng'];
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
const roundChip = x => Math.max(10, Math.round(x / 10) * 10);
/* kế hoạch cược của bot lượt này: {spot: xu} */
export function botPlan(s, pid, level) {
  const pr = s.prog[pid];
  const rnd = rngFor(s, pid, 'bet');
  const hard = isHard(s, pid, level);
  const xu = pr.xu;
  if (xu < 10) return {};
  const plan = {};
  /* cửa chính: Khó nghiêng Cái (tỉ lệ thắng nhỉnh hơn), Dễ theo cầu/linh cảm */
  const last = s.road[s.road.length - 1];
  let main;
  const roll = rnd();
  if (hard) main = roll < 0.58 ? 'cai' : 'con';
  else if (last && roll < 0.45) main = last === 'hoa' ? (rnd() < 0.5 ? 'con' : 'cai') : last; /* theo cầu */
  else main = roll < 0.5 ? 'con' : 'cai';
  const frac = hard ? 0.05 + rnd() * 0.1 : 0.08 + rnd() * 0.25;
  plan[main] = Math.min(xu, roundChip(xu * frac));
  /* cửa phụ nhỏ */
  const sideP = hard ? 0.1 : 0.3;
  if (rnd() < sideP) plan.hoa = Math.min(xu - totalBet(plan), roundChip(xu * 0.02)) || 0;
  if (rnd() < sideP) plan[rnd() < 0.5 ? 'doiCon' : 'doiCai'] = Math.min(xu - totalBet(plan), roundChip(xu * 0.02)) || 0;
  for (const k of Object.keys(plan)) if (!plan[k] || plan[k] < 10) delete plan[k];
  if (!Object.keys(plan).length) plan[main] = Math.min(xu, 10);
  return plan;
}
export function botDelay(s, pid) {
  if (s.phase === 'reveal') return 4000 + Math.random() * 1500;
  return isHard(s, pid) ? 600 + Math.random() * 900 : 1000 + Math.random() * 1400;
}
export function botAction(s, pid, level) {
  if (!s) return null;
  if (s.phase === 'reveal') return { type: 'next' };
  if (s.phase !== 'betting') return null;
  const pr = s.prog[pid];
  if (!pr || pr.resigned || pr.locked) return null;
  const plan = botPlan(s, pid, level);
  for (const spot of Object.keys(plan)) {
    if ((pr.bets[spot] || 0) < plan[spot]) {
      return { type: 'bet', spot, amount: plan[spot] - (pr.bets[spot] || 0) };
    }
  }
  if (!totalBet(pr.bets)) return null; /* không đủ xu đặt: chờ hết giờ tự chia */
  return { type: 'lock' };
}
