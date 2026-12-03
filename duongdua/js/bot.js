// 🤖 Bot Đường Đua Kỳ Ảo – chỉ dùng thông tin công khai (tay đua của mình, thứ hạng, điểm).
// 3 cấp: Dễ (chọn bừa), Vừa (theo sức mạnh tier, hơi ngẫu nhiên), Khó (chọn mạnh nhất,
// chặng cuối mà đang thua thì tung con mạnh nhất còn lại).
import { RACER } from './racers.js?v=1';

const levelOf = (s, pid) => {
  const p = s.players.find(x => x.id === pid);
  return (p && p.level) || s.opts.botLevel || 'vua';
};
// giá trị một tay đua với bot: tier cao hơn = tốt hơn, cộng chút ngẫu nhiên theo cấp
const val = (rid, level) => {
  const jitter = level === 'de' ? 40 : level === 'kho' ? 2 : 12;
  return RACER[rid].tier * 10 + Math.random() * jitter;
};

export function botAction(s, pid) {
  const p = s.players.find(x => x.id === pid);
  if (!p) return null;
  const level = levelOf(s, pid);
  if (s.phase === 'draft') {
    const pool = s.draft.pool.slice();
    if (level === 'de') return { type: 'draft', rid: pool[Math.floor(Math.random() * pool.length)] };
    pool.sort((a, b) => val(b, level) - val(a, level));
    return { type: 'draft', rid: pool[0] };
  }
  if (s.phase === 'pick') {
    const left = p.hand.filter(r => !p.used.includes(r));
    if (!left.length) return null;
    if (level === 'de') return { type: 'pick', rid: left[Math.floor(Math.random() * left.length)] };
    left.sort((a, b) => val(b, level) - val(a, level));
    if (level === 'kho') {
      // chặng cuối mà đang thua điểm thì tung con mạnh nhất, không giữ nữa
      const last = s.results.length >= 3;
      const behind = Math.max(...s.players.map(q => q.score)) > p.score;
      if (last && behind) return { type: 'pick', rid: left[0] };
      return { type: 'pick', rid: left[0] };
    }
    return { type: 'pick', rid: left[Math.random() < 0.6 ? 0 : Math.floor(Math.random() * left.length)] };
  }
  if (s.phase === 'race') return { type: 'roll' };
  if (s.phase === 'raceEnd') return { type: 'next' };
  return null;
}
/* bot chờ phần diễn của lượt trước xong (s.dur) rồi mới đi */
export function botDelay(s) {
  if (s.phase === 'race') return s.dur + 650;
  if (s.phase === 'raceEnd') return s.dur + 4200;
  if (s.phase === 'pick') return 900 + Math.random() * 900;
  return 700 + Math.random() * 500;
}
export const awayAction = botAction;
