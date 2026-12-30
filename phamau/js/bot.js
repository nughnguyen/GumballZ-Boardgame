// 🤖 Bot Pha Màu — thuần logic, chơi được cả trên server (Node)
// lẫn trình duyệt. Bot pha theo một "kế hoạch giọt" suy ra từ
// công thức mẫu cộng nhiễu theo độ khó và chế độ: Khó gần đúng
// tỉ lệ, Dễ lệch nhiều; các chế độ Nghe tên/Nhớ màu/Pha mù bot
// cũng mờ hơn như người (nhiễu lớn hơn). Người gợi ý (chế độ
// Gợi ý) thì bot nghĩ một gợi ý 1–3 chữ không chứa tên màu.
import { totalDrops, MAX_DROPS, BLIND_TRIES } from './engine.js?v=1';

export const BOT_NAMES = ['Màu Mè', 'Cọ Nhỏ', 'Bảng Màu', 'Giọt Nắng', 'Mực Tím', 'Phấn Hồng', 'Sơn Dầu', 'Màu Nước', 'Cầu Vồng', 'Bút Chì', 'Mực Xanh', 'Tô Màu'];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
/* ngẫu nhiên ổn định theo ván/vòng/ghế/lần thử */
function rngFor(s, pid, salt) {
  const key = [s.gid, s.round, pid, salt].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
const HINT_IDEAS = ['trời chiều', 'lá non', 'biển sớm', 'mật ong', 'hoa giấy', 'đất ướt', 'sương mai', 'quả chín', 'nắng gắt', 'bóng râm', 'kẹo ngọt', 'vỏ cây'];
export function botDelay(s, pid) {
  /* lật kết quả: chờ 4 giây cho người kịp xem rồi mới sang vòng */
  if (s.phase === 'reveal') return 4000 + Math.random() * 1500;
  /* nhịp nhỏ một giọt: Khó nhanh tay, Dễ thong thả */
  return isHard(s, pid) ? 500 + Math.random() * 700 : 1100 + Math.random() * 1300;
}
/* kế hoạch giọt của bot vòng này */
export function botPlan(s, pid, level) {
  const pr = s.prog[pid];
  const rnd = rngFor(s, pid, pr ? pr.tries.length : 0);
  const hard = isHard(s, pid, level);
  const modeNoise = { look: 0, hint: 0.6, memory: 0.8, name: 1.2, blind: 1.4 }[s.opts.mode] || 0;
  const noise = (hard ? 0.35 : 1.15) + modeNoise * (hard ? 0.5 : 1);
  const plan = s.recipe.map(v => {
    let x = v + (rnd() * 2 - 1) * noise;
    if (v === 0 && rnd() < (hard ? 0.05 : 0.22)) x = rnd() * 1.6; /* thỉnh thoảng thêm màu lạ */
    return Math.max(0, Math.round(x));
  });
  if (!totalDrops(plan)) plan[Math.floor(rnd() * 3)] = 2;
  while (totalDrops(plan) > MAX_DROPS) {
    const i = plan.findIndex(v => v > 1);
    if (i < 0) break;
    plan[i]--;
  }
  return plan;
}
export function botAction(s, pid, level) {
  if (!s) return null;
  if (s.phase === 'reveal') return { type: 'next' };
  if (s.phase !== 'mixing') return null;
  const pr = s.prog[pid];
  if (!pr || pr.resigned || pr.locked) return null;
  if (pid === s.hinterId) {
    if (s.hintText) return null;
    const rnd = rngFor(s, pid, 'hint');
    return { type: 'hint', text: HINT_IDEAS[Math.floor(rnd() * HINT_IDEAS.length)] };
  }
  const plan = botPlan(s, pid, level);
  /* còn thiếu giọt nào theo kế hoạch thì nhỏ tiếp */
  for (let i = 0; i < 5; i++) {
    if (pr.bowl[i] < plan[i]) return { type: 'drop', paint: i, delta: 1 };
  }
  for (let i = 0; i < 5; i++) {
    if (pr.bowl[i] > plan[i]) return { type: 'drop', paint: i, delta: -1 };
  }
  return { type: 'lock' };
}
export { BLIND_TRIES };
