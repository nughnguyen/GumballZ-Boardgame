// 🤖 Máy chơi Đoán Dragon Ball: chỉ nhìn view của chính nó (đề, màu ô các lần đoán của nó) – không đọc đáp án.
// Cổ điển: giữ lại mọi nhân vật khớp hết các hàng màu đã thấy rồi chọn (nghiêng về người nổi tiếng).
// Bóng đen / Emoji: không có phản hồi thuộc tính → đoán ngẫu nhiên trong nhóm người có ảnh tách nền / bộ emoji (dữ liệu công khai), nghiêng về người nổi tiếng
// (máy không "nhìn" bóng hay emoji – không so với đáp án).
import { CH, SH, EMO, compare, fbKey, MAX_TRY, viewFor } from './engine.js?v=1';
/* trọng số theo độ nổi tiếng CH[1] (1 = nổi tiếng nhất … 4 = ít người biết) */
const TW = { 1: 8, 2: 3, 3: 1, 4: 0.5 };
const pickW = a => { let t = 0; for (const c of a) t += TW[CH[c][1]] || 1; let r = Math.random() * t; for (const c of a) { r -= TW[CH[c][1]] || 1; if (r <= 0) return c; } return a[a.length - 1]; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const SLOP = { 1: 0.45, 2: 0.15, 3: 0 }; /* Dễ: hay chọn bừa trong nhóm rộng hơn */
export function botMove(v, lv = 2) {
  const me = v.me; if (!me || me.done || v.phase !== 'q' || !v.q) return null;
  if (me.g.length >= MAX_TRY) return { type: 'give' };
  const mode = v.opts.mode, tried = new Set(me.g);
  const all = []; for (let i = 0; i < CH.length; i++) if (!tried.has(i)) all.push(i);
  if (!all.length) return { type: 'give' };
  if (mode === 'cl') {
    const want = me.g.map((g, k) => [g, fbKey(me.fb[k])]);
    const strict = all.filter(c => want.every(([g, f]) => fbKey(compare(g, c)) === f));
    const loose = want.length ? all.filter(c => fbKey(compare(want[want.length - 1][0], c)) === want[want.length - 1][1]) : all;
    const cand = strict.length ? (Math.random() < SLOP[lv] && loose.length ? loose : strict) : loose.length ? loose : all;
    return { type: 'guess', c: Math.random() >= SLOP[lv] ? pickW(cand) : pick(cand) };
  }
  let c2 = all.filter(c => mode === 'sh' ? !!SH[c] : mode === 'emo' ? !!EMO[c] : true);
  if (!c2.length) c2 = all;
  return { type: 'guess', c: Math.random() < SLOP[lv] ? pick(c2) : pickW(c2) };
}
export function botAction(s, pid) { return botMove(viewFor(s, pid), s.opts.bot); }
