// 🤖 Máy chơi Nảy Số: chỉ biết thẻ đang lật + danh sách đáp án hay gặp của thẻ đó (không xem ai viết gì).
// Mức 1 lấy bừa trong 6 đáp án đầu, hay viết lạc đề · mức 2 hay lấy đáp án phổ biến ·
// mức 3 tránh đáp án số 1 khi bàn đông (dễ bị trùng 3 người chỉ được 1 điểm).
import { CUES } from './cues.js?v=1';
const WILD = ['ngon', 'đẹp', 'to', 'nhỏ', 'hay', 'lạ', 'vui', 'mới'];
export function botAction(s, pid, _p, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (s.phase !== 'write' || s.ans[pid]) return null;
  const list = CUES[s.card].ans, lv = s.opts.level || 2, n = s.players.length;
  if (rnd() < (lv === 1 ? 0.16 : lv === 2 ? 0.08 : 0.04)) return { type: 'say', text: WILD[Math.floor(rnd() * WILD.length)] };
  let i;
  if (lv === 1) i = Math.floor(rnd() * Math.min(6, list.length));
  else if (lv === 2) i = Math.floor(Math.pow(rnd(), 2.2) * Math.min(5, list.length));
  else i = n >= 5 && list.length > 2 ? 1 + Math.floor(Math.pow(rnd(), 1.6) * Math.min(3, list.length - 1)) : Math.floor(Math.pow(rnd(), 2.5) * Math.min(4, list.length));
  return { type: 'say', text: list[Math.min(i, list.length - 1)] };
}
