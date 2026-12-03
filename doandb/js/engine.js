// 🐉 Đoán Dragon Ball (Dragonballdle) – luật chơi, thuần logic (máy chủ phòng, chơi với máy trên trình duyệt, chế độ Hôm nay / Unlimited).
// Bốn chế độ: 'cl' 🐉 Cổ điển (so thuộc tính) · 'sh' 🌑 Bóng đen (đoán qua bóng ảnh tách nền) · 'spd' ⏱️ Tốc độ (gõ nhanh tên 10 nhân vật, chỉ chơi một mình)
// · 'emo' 😀 Emoji (lộ dần). Khung luật theo Đoán Nhạc (doannhac/js/engine.js) + phòng chơi chung của Đoán Naruto.
// Dữ liệu từ Dragon Ball Wiki (CC BY-SA 3.0) ở data.js; ảnh (chân dung, ảnh tách nền) + bộ emoji + biệt danh tiếng Việt ở media.js.
import { CH, PARTS } from './data.js?v=1';
import * as M from './media.js?v=1';
export { CH, PARTS };
/* media.js do sinh tự động – đọc qua namespace để bản thiếu mục nào vẫn nạp được */
export const IMG_BASE = M.IMG_BASE, PIC = M.PIC || [], FACE = M.FACE || [], SH = M.SH || [], PF = M.PF || [], EMO = M.EMO || [], AKA = M.AKA || [];

export const MODES = { cl: '🐉 Cổ điển', sh: '🌑 Bóng đen', spd: '⏱️ Tốc độ', emo: '😀 Emoji' };
export const MODE_NAME = MODES;
/* phòng chơi chung: Tốc độ là chế độ đua giờ một mình nên không có trong phòng */
export const ROOM_MODES = ['cl', 'sh', 'emo'];
export const BOT_LV = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
export const DEFAULT_OPTS = { mode: 'cl', rounds: 5, time: 180, bot: 2 };
export const CHOICES = { mode: ROOM_MODES, rounds: [3, 5, 10], time: [90, 180, 0], bot: [1, 2, 3] };
/* 🌑 / 😀 khi chưa có ảnh tách nền / bộ emoji nào thì không nhận (createGame quay về Cổ điển) */
const HAS = { sh: () => SH.some(Boolean), emo: () => EMO.some(Boolean), spd: () => spdPool().length >= SPD_N };
export const hasMode = m => !HAS[m] || HAS[m]();
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v) && !(k === 'mode' && !hasMode(v));
export const INTRO_T = 3, REV_T = 12;
/* 15 lần đoán chưa ra = thua (giữ như Đoán Naruto) */
export const MAX_TRY = 15;
export const triesLeft = n => Math.max(0, MAX_TRY - (n | 0));
export const isLost = (mode, ans, g) => g.length >= MAX_TRY && !g.some(c => isRight(mode, ans, c));

/* mã băm FNV-1a của đường dẫn wiki / tên nhân vật = tên file ảnh trên web mình – tên file không lộ tên nhân vật */
export const hh = t => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };

// ---------- tìm tên không dấu ----------
/* bỏ dấu tiếng Việt (NFD tách dấu rồi xoá), đ → d, chữ thường, chỉ giữ chữ + số + khoảng trắng */
export const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const tight = s => fold(s).replace(/ /g, '');
/* khoá tìm: tên đủ (bỏ khoảng trắng), tên đảo 2 chữ, từng chữ. Biệt danh AKA (tên bản Việt "Songoku", "Cađíc", quan hệ "bố gohan") có khoá riêng + ghi chú */
function keyOf(n) {
  const w = fold(n).split(' ').filter(Boolean), names = new Set([w.join('')]);
  if (w.length === 2) names.add(w[1] + w[0]);
  return { names: [...names], words: [...new Set(w)] };
}
export const KEYS = CH.map((c, i) => ({ ...keyOf(c[0]), aka: (AKA[i] || []).map(([a, note]) => ({ ...keyOf(a), a, note: note || '' })) }));
const akaExact = t => { const out = []; KEYS.forEach((k, i) => { if (k.aka.some(x => x.names.includes(t))) out.push(i); }); return out; };
/* gõ đúng tên (bỏ dấu, không phân biệt hoa thường) → chỉ số nhân vật, không thấy → -1. Biệt danh chỉ nhận khi đúng MỘT người mang nó */
export function findChar(text) {
  const raw = String(text || '').trim().toLowerCase(), t = tight(text); if (!t) return -1;
  const e = CH.findIndex(c => c[0].toLowerCase() === raw); if (e >= 0) return e;
  const k = KEYS.findIndex(k => k.names.includes(t)); if (k >= 0) return k;
  const a = akaExact(t); return a.length === 1 ? a[0] : -1;
}
export const akaAmbiguous = text => { const t = tight(text); return !!t && findChar(text) < 0 && akaExact(t).length > 1; };
/* điểm khớp: 0 đúng hẳn · 1 đầu tên · 2 mọi chữ gõ là đầu một chữ · 3 (chỉ tên thật, ≥ 3 ký tự) nằm giữa tên; -1 không khớp */
function score(k, qs, qt, inner) {
  if (k.names.some(n => n === qt)) return 0;
  if (k.names.some(n => n.startsWith(qt))) return 1;
  if (qs.every(q1 => k.words.some(w => w.startsWith(q1)))) return 2;
  if (inner && qt.length >= 3 && k.names.some(n => n.includes(qt))) return 3;
  return -1;
}
/* gợi ý → [[chỉ số nhân vật, ghi chú biệt danh ('' nếu khớp tên thật)], …]; tên thật trước biệt danh cùng mức, nổi tiếng trước */
export function searchX(q, limit = 8, skip) {
  const f = fold(q); if (!f) return [];
  const qs = f.split(' '), qt = f.replace(/ /g, ''), out = [];
  KEYS.forEach((k, i) => {
    if (skip && skip.has(i)) return;
    let sc = score(k, qs, qt, true), note = '';
    if (sc !== 0) for (const x of k.aka) {
      const s2 = score(x, qs, qt, false); if (s2 < 0) continue;
      if (sc < 0 || s2 + 0.5 < sc) { sc = s2 + 0.5; note = fold(x.note).includes(fold(x.a)) ? x.note : x.note ? x.a + ' · ' + x.note : x.a; }
    }
    if (sc >= 0) out.push([sc, CH[i][1], CH[i][0].length, i, note]);
  });
  out.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  return out.slice(0, limit).map(x => [x[3], x[4]]);
}
export const search = (q, limit = 8, skip) => searchX(q, limit, skip).map(x => x[0]);

// ---------- 🐉 Cổ điển: so thuộc tính ----------
/* cột: [nhãn, chỉ số trong CH, kiểu] – 'eq' so bằng, 'arr' so mảng, 'deb' so thứ tự ra mắt (CH[7]) kèm mũi tên, nhãn hiện CH[6] */
export const COLS = [
  ['Nhân vật', 0, 'name'], ['Giới tính', 2, 'eq'], ['Màu tóc', 3, 'arr'], ['Hành tinh', 4, 'arr'], ['Chủng tộc', 5, 'arr'],
  ['Tập ra mắt', 7, 'deb'], ['Saga', 8, 'eq'], ['Ra mắt ở', 6, 'first'],
];
export const GENDER = { m: 'Nam', f: 'Nữ', o: 'Khác' };
function cmpArr(a, b) {
  if (!a.length && !b.length) return 'g';
  const B = new Set(b), hit = a.filter(x => B.has(x)).length;
  if (hit && hit === a.length && a.length === B.size) return 'g';
  return hit ? 'y' : 'r';
}
/* phản hồi một lần đoán: mảng mã theo COLS – 'g' xanh, 'y' vàng, 'r' đỏ; cột Tập ra mắt thêm 'u' (đáp án ra mắt sau) / 'd' (trước) */
/* lần xuất hiện đầu tiên thuộc bộ nào */
export const FIRST = { DB: 'Dragon Ball', Z: 'Dragon Ball Z', GT: 'Dragon Ball GT', Super: 'Dragon Ball Super', Phim: 'Phim điện ảnh' };
export const firstOf = c => CH[c][6].split(/[ :]/)[0];
/* con lai Saiyan – Trái Đất trùng một phần với Saiyan và Người Trái Đất; Cell là android sinh học: trùng một phần với Android */
const RX = { 'Người/Saiyan': ['Người/Saiyan', 'Saiyan', 'Người Trái Đất'], 'Android sinh học': ['Android sinh học', 'Android'] };
const rx = a => [...new Set(a.flatMap(x => RX[x] || [x]))];
export function compare(g, a) {
  const G = CH[g], A = CH[a];
  return COLS.map(([, k, t]) => {
    if (t === 'name') return g === a ? 'g' : 'r';
    if (t === 'eq') return G[k] === A[k] ? 'g' : 'r';
    if (t === 'first') return firstOf(g) === firstOf(a) ? 'g' : 'r';
    if (t === 'arr' && k === 5) { const c = cmpArr(G[k], A[k]); return c === 'r' && cmpArr(rx(G[k]), rx(A[k])) !== 'r' ? 'y' : c; }
    if (t === 'arr') return cmpArr(G[k], A[k]);
    return G[k] === A[k] ? 'g' : A[k] > G[k] ? 'ru' : 'rd';
  });
}
export const fbKey = fb => fb.join(',');

// ---------- 🌑 Bóng đen ----------
/* ảnh tách nền đổ đen hết (brightness 0). Sai 5 lần: lộ nét mờ bên trong bóng · sai 10 lần: hiện màu mờ · giải xong / hết vòng: đủ màu */
export const SH_HINT = [5, 10];
export const shLevel = (wrong, open) => open ? 3 : wrong >= SH_HINT[1] ? 2 : wrong >= SH_HINT[0] ? 1 : 0;

// ---------- 😀 Emoji ----------
export const EMO_N = 5;
export const emoShown = (c, wrong, rev) => (EMO[c] || []).slice(0, rev ? EMO_N : Math.max(1, Math.min(EMO_N, (wrong | 0) + 1)));

// ---------- ⏱️ Tốc độ (chỉ chơi một mình) ----------
/* 10 nhân vật nối nhau, gõ tên càng nhanh càng tốt; Bỏ qua = +10 giây. Kết quả = tổng số giây (máy chủ nhận 1…999) */
export const SPD_N = 10, SPD_SKIP = 10, SPD_MAXV = 999;
/* kho Tốc độ: người có ảnh (tách nền hoặc chân dung), Unlimited lấy bậc 1–2 (nổi tiếng – gõ nhanh mới vui), Hôm nay bậc 1 (daily.js) */
export const spdPool = (tier = 2) => CH.map((c, i) => i).filter(i => (SH[i] || PIC[i]) && CH[i][1] <= tier);
/* 10 người khác nhau ngẫu nhiên */
export function spdPick(rnd = Math.random, pool = spdPool()) {
  const L = pool.slice(), out = [];
  while (out.length < SPD_N && L.length) out.push(L.splice(Math.floor(rnd() * L.length), 1)[0]);
  return out;
}
/* tổng giây: thời gian chạy + 10 giây mỗi lần bỏ qua (1 chữ số thập phân) */
export const spdSecs = (ms, skips) => Math.round((Math.max(0, ms) / 1000 + (skips | 0) * SPD_SKIP) * 10) / 10;
/* giá trị gửi bảng điểm Hôm nay: số giây làm tròn, 1…999 */
export const spdV = secs => Math.max(1, Math.min(SPD_MAXV, Math.round(secs)));

// ---------- kho đề ----------
export const charPool = mode => CH.map((c, i) => i).filter(i => mode === 'emo' ? !!EMO[i] : mode === 'sh' ? !!SH[i] : true);
export const poolOf = mode => mode === 'spd' ? spdPool() : charPool(mode);
/* đáp án ngẫu nhiên trong cả kho; avoid = đề đã gặp: còn đề chưa gặp thì lấy trong đó, hết hẳn mới cho lặp */
export function randomAns(mode, rnd = Math.random, avoid) {
  const all = charPool(mode), L = avoid ? all.filter(i => !avoid.has(i)) : all, P = L.length ? L : all;
  if (!P.length) return -1;
  /* vẫn ra đủ mọi nhân vật nhưng nhân vật nổi tiếng hay gặp hơn: bậc 1 ×6, bậc 2 ×3, bậc 3 ×2, bậc 4 ×1 */
  const W = [0, 6, 3, 2, 1], tot = P.reduce((t, i) => t + (W[CH[i][1]] || 1), 0); let x = rnd() * tot;
  for (const i of P) { x -= W[CH[i][1]] || 1; if (x < 0) return i; }
  return P[P.length - 1];
}
export const ansChar = (mode, ans) => ans;
export const isRight = (mode, ans, c) => ans === c;
/* phản hồi gọn để lưu: Cổ điển = mảng mã cột, chế độ khác = 'g' / 'r' */
export const feedback = (mode, ans, c) => mode === 'cl' ? compare(c, ans) : isRight(mode, ans, c) ? 'g' : 'r';

// ---------- phòng chơi chung (simplenet) ----------
const ORDER_PTS = [50, 40, 32, 26, 21, 17, 14, 12, 10];
export const roundPts = (order, n) => (ORDER_PTS[order] ?? 8) + Math.max(0, 50 - 5 * (n - 1));
export function createGame(players, opts) {
  const o = { ...DEFAULT_OPTS, ...opts }; for (const k of Object.keys(CHOICES)) if (!optOk(k, o[k])) o[k] = DEFAULT_OPTS[k];
  if (!players.length) throw new Error('Cần ít nhất 1 người.');
  /* Hôm nay: main.js đã tính sẵn đáp án (dayAns) rồi gửi kèm – đề cả web chung một nhân vật, chỉ 1 vòng */
  const list = [], used = new Set();
  if (Number.isInteger(o.ans) && o.ans >= 0 && o.ans < CH.length) { list.push(o.ans); o.rounds = 1; }
  else for (let i = 0; i < o.rounds; i++) { const a = randomAns(o.mode, Math.random, used); if (a < 0) throw new Error('Chưa có đề cho chế độ này.'); used.add(a); list.push(a); }
  return { gid: Math.random().toString(36).slice(2, 9), seq: 0, phase: 'intro', opts: o, list, i: -1, st: {}, fin: 0,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, level: p.level, pts: 0, ok: 0, log: [] })), deadline: Date.now() + INTRO_T * 1000 };
}
export const P = (s, id) => s.players.find(p => p.id === id);
/* nhịp máy theo mức: Dễ 8–12 giây · Vừa 6–9 · Khó 4–6 */
export const GAP = { 1: [8000, 4000], 2: [6000, 3000], 3: [4000, 2000] };
export const gapOf = lv => { const g = GAP[lv] || GAP[2]; return g[0] + Math.random() * g[1]; };
function ask(s) {
  s.i++; s.st = {}; s.fin = 0; const now = Date.now();
  for (const p of s.players) s.st[p.id] = { g: [], fb: [], ok: 0, done: 0, ord: -1, next: now + gapOf(s.opts.bot) };
  s.phase = 'q'; s.deadline = s.opts.time ? now + s.opts.time * 1000 : null;
}
function reveal(s) {
  for (const p of s.players) { const m = s.st[p.id]; const pts = m.ok ? roundPts(m.ord, m.g.length) : 0; p.pts += pts; if (m.ok) p.ok++; p.log[s.i] = { ok: m.ok, n: m.g.length, p: pts }; }
  s.phase = 'rev'; s.deadline = Date.now() + (s.players.filter(p => !p.isBot).length <= 1 ? 300 : REV_T) * 1000;
}
function finish(s) { s.phase = 'ended'; s.deadline = null; const top = Math.max(...s.players.map(p => p.pts)); s.winners = top > 0 ? s.players.filter(p => p.pts === top).map(p => p.id) : []; }
export function applyAction(s, pid, a) {
  if (!a || s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const late = s.deadline && Date.now() >= s.deadline - 300;
  if (a.type === 'timeout' || (a.type === 'next' && pid === 'host' && (s.phase === 'rev' || (s.phase === 'q' && !s.deadline)))) {
    if (a.type === 'timeout' && !late) return { ok: false, reason: 'Chưa hết giờ.' };
    if (s.phase === 'intro') ask(s); else if (s.phase === 'q') reveal(s); else if (s.phase === 'rev') { if (s.i + 1 >= s.list.length) finish(s); else ask(s); }
    s.seq++; return { ok: true };
  }
  if (a.type === 'end') { if (pid !== 'host') return { ok: false, reason: 'Chỉ chủ phòng kết thúc được.' }; finish(s); s.seq++; return { ok: true }; }
  const me = P(s, pid), m = s.st[pid]; if (!me || !m) return { ok: false, reason: 'Bạn đang xem thôi.' };
  if (s.phase !== 'q') return { ok: false, reason: 'Chưa tới vòng đoán.' };
  if (m.done) return { ok: false, reason: 'Vòng này bạn xong rồi.' };
  if (a.type === 'give') m.done = 1;
  else if (a.type === 'guess') {
    const c = a.c != null ? a.c : findChar(a.text);
    if (!(Number.isInteger(c) && c >= 0 && c < CH.length)) return { ok: false, reason: 'Không có nhân vật này – chọn trong danh sách gợi ý nha.' };
    if (m.g.includes(c)) return { ok: false, reason: 'Bạn đoán nhân vật này rồi.' };
    const ans = s.list[s.i], fb = feedback(s.opts.mode, ans, c);
    m.g.push(c); m.fb.push(fb); m.next = Date.now() + gapOf(s.opts.bot);
    if (isRight(s.opts.mode, ans, c)) { m.ok = 1; m.done = 1; m.ord = s.fin++; }
    else if (m.g.length >= MAX_TRY) m.done = 1;
  } else return { ok: false };
  if (s.players.every(p => s.st[p.id].done)) reveal(s);
  s.seq++; return { ok: true };
}
export function actors(s) { return s.phase === 'q' ? s.players.filter(p => !s.st[p.id].done).map(p => p.id) : []; }
/* đề mà người này được thấy – không có tên / chỉ số đáp án. 🌑: chỉ gửi mã băm tên file ảnh (không lộ tên như đường dẫn wiki) + cỡ ảnh + mức gợi ý */
export function promptFor(mode, ans, wrong, rev) {
  if (mode === 'emo') return { emo: emoShown(ans, wrong, rev) };
  if (mode === 'sh') { const p = SH[ans] || ['', 1, 1]; return { sh: p[0] ? hh(p[0]) : '', w: p[1], h: p[2], lv: shLevel(wrong, rev) }; }
  return {};
}
export const ansView = (mode, a) => ({ c: a });
export function viewFor(s, pid) {
  const me = P(s, pid), m = s.st[pid], rev = s.phase === 'rev' || s.phase === 'ended', ans = s.i >= 0 ? s.list[s.i] : -1;
  const wrong = m ? m.g.length - (m.ok ? 1 : 0) : 0, open = rev || (m && m.ok);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, i: s.i, total: s.list.length, deadline: s.deadline, now: Date.now(), opts: s.opts,
    q: ans >= 0 && s.phase !== 'intro' ? promptFor(s.opts.mode, ans, wrong, open) : null,
    ans: ans >= 0 && open ? ansView(s.opts.mode, ans) : null,
    list: s.phase === 'ended' ? s.list.map(a => ansView(s.opts.mode, a)) : null,
    players: s.players.map(p => {
      const q = s.st[p.id] || { g: [], fb: [] }, mine = p.id === pid;
      return { id: p.id, name: p.name, pts: p.pts, ok: p.ok, done: !!q.done, solved: !!q.ok, n: q.g.length,
        fb: q.fb.slice(-12), g: mine || rev ? q.g.slice(-12) : null, last: rev ? p.log[s.i] || null : null };
    }),
    me: me && m ? { g: m.g, fb: m.fb, ok: !!m.ok, done: !!m.done } : null, spec: !me, winners: s.winners || [],
    solo: s.players.filter(p => !p.isBot).length <= 1,
  };
}
