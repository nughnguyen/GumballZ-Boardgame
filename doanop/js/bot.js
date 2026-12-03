// 🤖 Máy chơi Đoán One Piece: chỉ nhìn view của chính nó (đề, màu ô các lần đoán của nó) – không đọc đáp án.
// Cổ điển: giữ lại mọi nhân vật khớp hết các hàng màu đã thấy (so theo mốc truyện của phòng) rồi chọn (nghiêng về người nổi tiếng).
// 🍎 Trái ác quỷ: đề là tên trái (công khai) – máy Khó hay "nhớ" ra người ăn trái, máy Dễ đoán bừa trong nhóm người có trái.
// 💰 Truy nã / 😀 Emoji: không có phản hồi thuộc tính → đoán ngẫu nhiên trong nhóm người có truy nã / bộ emoji, nghiêng về người nổi tiếng.
import { CH, FR, EMO, compare, fbKey, MAX_TRY, viewFor, wpPool, MK_NEW } from './engine.js?v=1';
/* trọng số theo độ nổi tiếng CH[1] (1 = nổi tiếng nhất … 4 = ít người biết) */
const TW = { 1: 8, 2: 3, 3: 1, 4: 0.5 };
const pickW = a => { let t = 0; for (const c of a) t += TW[CH[c][1]] || 1; let r = Math.random() * t; for (const c of a) { r -= TW[CH[c][1]] || 1; if (r <= 0) return c; } return a[a.length - 1]; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const SLOP = { 1: 0.45, 2: 0.15, 3: 0 }; /* Dễ: hay chọn bừa trong nhóm rộng hơn */
/* 🍎 xác suất mỗi lượt máy "nhớ" đúng người ăn trái (theo mức) */
const KNOW = { 1: 0.08, 2: 0.18, 3: 0.32 };
export function botMove(v, lv = 2) {
  const me = v.me; if (!me || me.done || v.phase !== 'q' || !v.q) return null;
  if (me.g.length >= MAX_TRY) return { type: 'give' };
  const mode = v.opts.mode, mk = v.opts.mk || MK_NEW, tried = new Set(me.g);
  const all = []; for (let i = 0; i < CH.length; i++) if (!tried.has(i)) all.push(i);
  if (!all.length) return { type: 'give' };
  if (mode === 'cl') {
    const want = me.g.map((g, k) => [g, fbKey(me.fb[k])]);
    const strict = all.filter(c => want.every(([g, f]) => fbKey(compare(g, c, mk)) === f));
    const loose = want.length ? all.filter(c => fbKey(compare(want[want.length - 1][0], c, mk)) === want[want.length - 1][1]) : all;
    const cand = strict.length ? (Math.random() < SLOP[lv] && loose.length ? loose : strict) : loose.length ? loose : all;
    return { type: 'guess', c: Math.random() >= SLOP[lv] ? pickW(cand) : pick(cand) };
  }
  if (mode === 'df') {
    const eat = all.filter(c => FR[c]), hit = eat.filter(c => FR[c][1] === v.q.fr);
    if (hit.length && Math.random() < (KNOW[lv] || KNOW[2])) return { type: 'guess', c: pick(hit) };
    const c2 = eat.length ? eat : all; return { type: 'guess', c: Math.random() < SLOP[lv] ? pick(c2) : pickW(c2) };
  }
  const wp = mode === 'wp' ? new Set(wpPool()) : null;
  let c2 = all.filter(c => mode === 'wp' ? wp.has(c) : mode === 'emo' ? !!EMO[c] : true);
  if (!c2.length) c2 = all;
  return { type: 'guess', c: Math.random() < SLOP[lv] ? pick(c2) : pickW(c2) };
}
export function botAction(s, pid) { return botMove(viewFor(s, pid), (s.players.find(p => p.id === pid) || {}).level || s.opts.bot || 2); }
