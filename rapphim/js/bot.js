// 🤖 Bot Rạp Phim — khán giả ambient: thỉnh thoảng thả reaction,
// nói câu mẫu, bỏ phiếu cho hàng chờ. Bot không tự bịa mã video
// (không đề xuất/chiếu video), không điều khiển trình chiếu thay
// chủ rạp. Mọi thông tin trong rạp đều công khai nên không có gì
// để nhìn trộm.
import { REACTIONS, PHRASES } from './engine.js?v=1';

export const BOT_NAMES = ['Bắp Rang', 'Khán Giả', 'Ghế Sau', 'Mọt Phim', 'Bỏng Ngô', 'Hàng Đầu', 'Suất Chiếu', 'Vé VIP'];
function rngFor(s, pid) {
  const key = [s.gid, s.seq, pid, s.feed.length].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
export function botDelay() {
  /* khán giả thong thả: 9–22 giây mới động đậy một lần */
  return 9000 + Math.random() * 13000;
}
export function botAction(s, pid) {
  if (!s || s.phase === 'ended') return null;
  if (!s.prog[pid]) return null;
  const rnd = rngFor(s, pid);
  const roll = rnd();
  /* chưa chiếu gì: chỉ thỉnh thoảng chào hỏi */
  if (!s.videoId) {
    if (roll < 0.35) return { type: 'say', phrase: 9 }; /* Chiếu tiếp đi chủ rạp ơi! */
    if (roll < 0.55) return { type: 'react', emoji: '🍿' };
    return null;
  }
  /* có hàng chờ chưa bỏ phiếu: đôi khi ủng hộ video đông phiếu nhất */
  const unvoted = s.queue.filter(x => !x.votes.includes(pid));
  if (unvoted.length && roll < 0.22) {
    const top = unvoted.slice().sort((a, b) => b.votes.length - a.votes.length)[0];
    return { type: 'vote', queueId: top.id };
  }
  if (!s.playing) {
    if (roll < 0.3) return { type: 'react', emoji: '👀' };
    return null;
  }
  if (roll < 0.62) {
    return { type: 'react', emoji: REACTIONS[Math.floor(rnd() * REACTIONS.length)] };
  }
  if (roll < 0.8) {
    return { type: 'say', phrase: Math.floor(rnd() * PHRASES.length) };
  }
  return null;
}
