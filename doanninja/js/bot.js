// 🤖 Máy chơi Đoán Naruto: chỉ nhìn view của chính nó (đề, gợi ý đã lộ, màu ô các lần đoán của nó) – không đọc đáp án.
// Cổ điển: giữ lại mọi nhân vật khớp hết các hàng màu đã thấy rồi chọn ngẫu nhiên.
// Nhẫn thuật: lọc theo gợi ý đã lộ (hệ) + "trí nhớ" kiểu người hâm mộ: đôi khi nhớ ra nhân vật có nhẫn thuật đó trong danh sách chiêu của họ.
// Emoji / Câu nói / Con mắt: không có phản hồi thuộc tính → đoán ngẫu nhiên trong nhóm người có bộ emoji / câu nói / ảnh, nghiêng về nhân vật nổi tiếng
// (không "đọc" emoji – máy không so emoji với đáp án);
// Câu nói lộ "Naruto chương N" thì bỏ người ra mắt sau chương N.
import { CH, QU, PIC, FACE, EYE, EMO, compare, fbKey, MAX_TRY, viewFor } from './engine.js?v=1';
const SPEAK = new Set(QU.map(q => q[0])); /* ai có câu nói trong kho */
/* chọn có trọng số theo độ nổi tiếng CH[1] (1 = nổi tiếng nhất … 4 = ít người biết): đoán mò thì nghĩ tới người nổi tiếng trước */
const TW = { 1: 8, 2: 3, 3: 1, 4: 0.5 };
const pickW = a => { let t = 0; for (const c of a) t += TW[CH[c][1]] || 1; let r = Math.random() * t; for (const c of a) { r -= TW[CH[c][1]] || 1; if (r <= 0) return c; } return a[a.length - 1]; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const SLOP = { 1: 0.45, 2: 0.15, 3: 0 }; /* Dễ: hay chọn bừa trong nhóm rộng hơn */
const RECALL = { 1: 0.05, 2: 0.12, 3: 0.22 };
export function botMove(v, lv = 2) {
  const me = v.me; if (!me || me.done || v.phase !== 'q' || !v.q) return null;
  if (me.g.length >= MAX_TRY) return { type: 'give' };
  const mode = v.opts.mode, tried = new Set(me.g);
  const all = []; for (let i = 0; i < CH.length; i++) if (!tried.has(i)) all.push(i);
  if (!all.length) return { type: 'give' };
  let cand = all;
  if (mode === 'cl') {
    const want = me.g.map((g, k) => [g, fbKey(me.fb[k])]);
    const strict = all.filter(c => want.every(([g, f]) => fbKey(compare(g, c)) === f));
    const loose = want.length ? all.filter(c => fbKey(compare(want[want.length - 1][0], c)) === want[want.length - 1][1]) : all;
    cand = strict.length ? (Math.random() < SLOP[lv] && loose.length ? loose : strict) : loose.length ? loose : all;
  } else if (mode === 'qu' || mode === 'eye' || mode === 'emo') {
    const okC = c => mode === 'qu' ? SPEAK.has(c) : mode === 'emo' ? !!EMO[c] : !!(PIC[c] && FACE[c] && EYE[c]);
    let c2 = all.filter(okC);
    const src = mode === 'qu' && Object.fromEntries(v.q.hints || [])['Nguồn'], m = src && /chương (\d+)/.exec(src);
    if (m) { const f = c2.filter(c => CH[c][11] <= +m[1]); if (f.length) c2 = f; }
    if (!c2.length) c2 = all;
    return { type: 'guess', c: Math.random() < SLOP[lv] ? pick(c2) : pickW(c2) };
  } else {
    const H = Object.fromEntries(v.q.hints || []), wrong = me.g.length;
    let c2 = all;
    /* "Hệ" của nhẫn thuật có thể là hệ chakra (CH[5]) hoặc huyết kế (CH[6], vd. Mộc độn); người wiki không ghi hệ nào (Tenten dùng quạt Bashōsen) thì vẫn giữ */
    if (H['Hệ'] && H['Hệ'] !== 'Không có') { const el = H['Hệ'].split(', '); const f = c2.filter(c => (!CH[c][5].length && !CH[c][6].length) || CH[c][5].some(x => el.includes(x)) || CH[c][6].some(x => el.includes(x))); if (f.length) c2 = f; }
    /* không lọc theo "Ra mắt": người dùng hay ra mắt SAU nhẫn thuật (vd. Tsunade dùng Biến hình) – lọc thì máy không bao giờ đoán ra */
    if (Math.random() < RECALL[lv] + 0.015 * wrong) { const k = c2.filter(c => CH[c][14].includes(v.q.ju)); if (k.length) return { type: 'guess', c: pick(k) }; }
    /* nhân vật nổi tiếng hay dùng nhiều nhẫn thuật hơn → nghiêng về bậc thấp */
    const w = c2.filter(c => CH[c][1] <= Math.max(1, Math.min(4, 1 + Math.floor(wrong / 4))));
    cand = w.length && Math.random() < 0.7 ? w : c2;
  }
  /* 🧩 trong nhóm còn khớp: vẫn nghiêng về người nổi tiếng (Dễ hay chọn bừa hơn) */
  return { type: 'guess', c: mode === 'cl' && Math.random() >= SLOP[lv] ? pickW(cand) : pick(cand) };
}
export function botAction(s, pid) { return botMove(viewFor(s, pid), s.opts.bot); }
