// 🤖 Bot Trại Mùa Đông — thuần logic, chơi được cả trên server
// (Node) lẫn trình duyệt. Bot CHỈ đọc bài trên tay + mục tiêu +
// thân phận của CHÍNH NÓ và thông tin công khai (tinh thần, kho,
// hàng rào, áp lực, số lá người khác, thống kê công khai). Không
// bao giờ đọc bài/mục tiêu/thân phận người khác — đổi các thứ đó
// trong state thì quyết định của bot không đổi (có test kiểm chứng).
// Bot thường: góp đúng loại khủng hoảng, chống zombie khi áp lực
// cao, xây rào, lục đồ khi thiếu lá, chia sẻ khi kho cạn, và đuổi
// theo mục tiêu bí mật của mình. Bot phản bội: phá hoại kín đáo —
// góp lá sai loại khi có cơ hội, giữ lá tốt, ít chống đỡ lúc trại
// nguy, bỏ phiếu đổ tội cho người ôm nhiều bài.
import { HAND_MAX, OBJECTIVES } from './engine.js?v=1';

export const BOT_NAMES = ['Tuyết', 'Lửa Trại', 'Sương', 'Gỗ Thông', 'Băng', 'Khói', 'Đêm Đông', 'Củi Khô'];
const isHard = (s, pid, level) => {
  const lv = typeof level === 'string' ? level : level && level.level;
  if (lv) return lv === 'hard';
  const p = s.players.find(x => x.id === pid);
  return !p || p.level !== 'easy';
};
/* ngẫu nhiên ổn định theo tình huống công khai + bài của chính bot */
function rngFor(s, pid) {
  const me = s.prog[pid];
  const key = [s.gid, s.round, s.seq, pid, me ? me.hand.join(',') : '', me ? me.dice.join(',') : ''].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
export function botDelay(s, pid) {
  if (s.phase === 'report') return 6000 + Math.random() * 2000; /* để người kịp đọc báo cáo vòng */
  if (s.phase === 'vote') return 1500 + Math.random() * 2000;
  return isHard(s, pid) ? 800 + Math.random() * 700 : 1200 + Math.random() * 1000;
}
export function botAction(s, pid, level) {
  if (!s || s.phase === 'ended') return null;
  const me = s.prog[pid];
  if (!me || me.exiled || me.resigned) return null;
  const hard = isHard(s, pid, level);
  const rnd = rngFor(s, pid);

  if (s.phase === 'report') return { type: 'next' };
  if (s.phase === 'vote') {
    if (pid in s.votes) return null;
    /* chỉ dùng thông tin công khai: số lá trên tay + thống kê góp/chia sẻ */
    const others = s.players.filter(p => p.id !== pid && !s.prog[p.id].exiled && !s.prog[p.id].resigned);
    if (!others.length) return { type: 'vote', target: null };
    if (me.isTraitor) {
      /* đổ tội kín đáo: nhắm người ôm nhiều bài nhất, nhưng không phải lúc nào cũng bầu */
      if (rnd() < 0.45) return { type: 'vote', target: null };
      const target = others.slice().sort((a, b) => s.prog[b.id].hand.length - s.prog[a.id].hand.length)[0];
      return { type: 'vote', target: target.id };
    }
    /* nghi người ít đóng góp mà ôm nhiều bài, đã qua vài vòng mới dám bầu */
    const suspect = others
      .map(p => ({ p, score: s.prog[p.id].hand.length + (s.round - s.prog[p.id].stats.contribRounds) * 0.8 - (s.prog[p.id].stats.kills + s.prog[p.id].stats.builds) * 0.35 - s.prog[p.id].stats.shares * 0.5 }))
      .sort((a, b) => b.score - a.score)[0];
    const threshold = hard ? 3.2 : 4.2;
    if (s.round >= 2 && suspect && suspect.score >= threshold && rnd() < (hard ? 0.8 : 0.5)) {
      return { type: 'vote', target: suspect.p.id };
    }
    return { type: 'vote', target: null };
  }
  if (s.phase !== 'action' || s.turn !== pid) return null;

  const need = s.crisis ? s.crisis.need : null;
  /* 1) đóng góp khủng hoảng trước (miễn phí, 1 lá/vòng) */
  if (!me.contributed && me.hand.length) {
    const goodIdx = me.hand.indexOf(need);
    if (me.isTraitor) {
      /* phá hoại kín: có lá sai thì góp lá sai (giữ vẻ ngoài nhiệt tình),
         không có lá sai thì thường bỏ mặc, thỉnh thoảng góp đúng để che mắt */
      const badIdx = me.hand.findIndex(c => c !== need);
      if (badIdx >= 0 && rnd() < (hard ? 0.7 : 0.5)) return { type: 'contribute', card: badIdx };
      if (goodIdx >= 0 && rnd() < 0.25) return { type: 'contribute', card: goodIdx };
      /* không góp — đi làm việc khác, cuối lượt sẽ pass */
    } else if (goodIdx >= 0) {
      /* giữ lại nếu mục tiêu tích trữ và sắp cuối ván? vẫn góp: trại sống mới thắng */
      return { type: 'contribute', card: goodIdx };
    }
  }
  if (!me.dice.length) return { type: 'pass' };
  /* dùng xúc xắc cao cho việc cần số cao, thấp cho việc thường */
  const dice = me.dice.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
  const hi = dice[0], lo = dice[dice.length - 1];
  const defense = s.barricade + s.killsThisRound;
  const danger = s.pressure - defense; /* >0 là zombie sẽ lọt */
  const obj = me.isTraitor ? null : me.objective;
  const objGoal = obj ? OBJECTIVES[obj].goal : 0;
  const objProg = obj === 'builder' ? me.stats.builds
    : obj === 'hunter' ? me.stats.kills
    : obj === 'sharer' ? me.stats.shares
    : obj === 'scavenger' ? me.stats.scavenges
    : obj === 'stockpile' ? me.hand.length
    : obj === 'contributor' ? me.stats.goodContrib : 0;
  const wantObj = obj && objProg < objGoal;

  /* 2) trại nguy: chống đỡ / xây rào (kẻ phản bội hay "bận lục đồ") */
  if (!me.isTraitor && danger > 0) {
    if (hi.v >= 5 || danger >= 2) return { type: 'defend', die: hi.i };
    return { type: 'build', die: hi.i };
  }
  /* 3) kho cạn / tinh thần thấp: chia sẻ lá phù hợp */
  if (!me.isTraitor) {
    const foodIdx = me.hand.indexOf('food');
    if (s.food <= 1 && foodIdx >= 0) return { type: 'share', die: lo.i, card: foodIdx };
    const medIdx = me.hand.indexOf('medicine');
    if (s.morale <= 3 && medIdx >= 0 && need !== 'medicine') return { type: 'share', die: lo.i, card: medIdx };
  }
  /* 4) đuổi mục tiêu bí mật của mình */
  if (wantObj && rnd() < (hard ? 0.85 : 0.6)) {
    if (obj === 'builder') return { type: 'build', die: hi.i };
    if (obj === 'hunter') return { type: 'defend', die: hi.i };
    if (obj === 'scavenger' || obj === 'stockpile') {
      if (me.hand.length < HAND_MAX) return { type: 'scavenge', die: hi.i };
    }
    if (obj === 'sharer') {
      const idx = me.hand.findIndex(c => c !== need);
      if (idx >= 0) return { type: 'share', die: lo.i, card: idx };
      return { type: 'share', die: hi.i };
    }
  }
  /* 5) việc thường: thiếu lá thì lục, thừa lá thì giúp trại */
  if (me.hand.length <= 2 && rnd() < 0.8) return { type: 'scavenge', die: hi.i };
  if (me.isTraitor) {
    /* giữ lá, lục thêm, tránh giúp trại lúc quyết định */
    if (me.hand.length < HAND_MAX && rnd() < 0.75) return { type: 'scavenge', die: hi.i };
    return { type: 'pass' };
  }
  if (danger > -2) return { type: rnd() < 0.5 ? 'defend' : 'build', die: hi.i };
  if (me.hand.length < HAND_MAX) return { type: 'scavenge', die: hi.i };
  return { type: 'share', die: hi.i };
}
