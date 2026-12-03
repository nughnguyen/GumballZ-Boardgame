// 🥷 Đoán Naruto (Narutodle) – luật chơi, thuần logic (máy chủ phòng, chơi với máy trên trình duyệt, chế độ Hôm nay / Unlimited / phòng).
// Năm chế độ: 'cl' 🧩 Cổ điển (so thuộc tính) · 'ju' 🌀 Nhẫn thuật (ai dùng nhẫn thuật này) · 'emo' 😀 Emoji (lộ dần)
// · 'qu' 💬 Câu nói (ai nói câu này) · 'eye' 👁️ Con mắt (ảnh phóng to quanh mắt, thu nhỏ dần).
// Dữ liệu sự kiện từ Naruto Wiki (CC BY-SA 3.0) ở data.js; ảnh có mặt nhân vật (đường dẫn wiki, tâm mắt, tâm mặt) + bộ emoji + câu nói tiếng Việt ở media.js.
import { CH, JU, ARCS, ARC_CH, RANK_ORDER } from './data.js?v=1';
import * as M from './media.js?v=1';
import { dayAns } from './daily.js?v=1'; /* daily.js import ngược lại engine (CH…) – chỉ dùng trong createGame lúc chạy nên vòng import này an toàn */
export { CH, JU, ARCS, ARC_CH, RANK_ORDER };
/* media.js đọc qua namespace để bản cũ / mới (có hay chưa có FACE, FY…) đều nạp được */
export const IMG_BASE = M.IMG_BASE, PIC = M.PIC || [], EYE = M.EYE || [], FY = M.FY || [], EMO = M.EMO || [], QU = M.QU || [];
/* FACE[c] = [tâm mặt % ngang, tâm mặt % dọc, cạnh khung vuông quanh mặt % chiều ngang ảnh] – chân dung kiểu Narutodle (main.js portrait) */
export const FACE = M.FACE || [];
/* ICON["thuật ngữ tiếng Việt"] = ảnh biểu tượng 96px trên wiki (hệ chakra, huyết kế, làng / phe, gia tộc) · AKA[c] = [[biệt danh, ghi chú], …] | 0 (tìm "Cửu Vĩ" ra Naruto + Kurama) */
export const ICON = M.ICON || {}, AKA = M.AKA || [];

/* 🔁 Họ + Tên kiểu Nhật: wiki ghi "Itachi Uchiha" → hiện "Uchiha Itachi". Chỉ đảo tên đúng 2 chữ có chữ sau là họ;
   tên vốn đã là họ trước (Might Guy, Rock Lee), danh xưng (Third Kazekage, Giant Squid…) giữ nguyên. Tìm kiếm vẫn nhận cả hai thứ tự (keyOf).
   FLIP[c] = true nếu đã đảo (chữ cái avatar lấy tên gọi, không lấy họ) */
const NOT_SUR = new Set(['Guy', 'Lee', 'Duy', 'Gokū', 'Elder', 'Commander', 'Member', 'Daimyō', 'Mother', 'Father', 'Zetsu', 'B', 'Path', 'Sage', 'Brothers',
  'Partner', 'Sensei', 'Crow', 'II', 'Kazekage', 'Mizukage', 'Raikage', 'Tsuchikage', 'Hokage', 'Shijimi', 'Clam', 'Squid', 'Panda', 'Rhino', 'Ox', 'Centipede', 'Crustacean', 'Lizard', 'Dog', 'Bird', 'Chameleon', 'Hell', 'Snakes', 'Kumogakure', 'Enma']);
const NOT_FIRST = new Set(['Giant', 'First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Madam', 'Anbu', 'Messenger', 'King', 'Monkey', 'Head', 'Three', 'White', 'Demonic', 'Manda', 'Sakon', 'Hyūga', 'Son']);
/* engine.js có thể bị nạp 2 lần (có / không ?v) nhưng data.js chỉ một → đảo đúng một lần, nhớ kết quả trên chính mảng CH */
export const FLIP = CH.__flip || (CH.__flip = CH.map(c => {
  const w = c[0].split(' ');
  if (w.length !== 2 || /[^\p{L}]/u.test(w.join('')) || NOT_SUR.has(w[1]) || NOT_FIRST.has(w[0])) return false;
  c[0] = w[1] + ' ' + w[0]; return true;
}));

export const SHOW_JU = true;
const ALL_MODES = { cl: '🧩 Cổ điển', ju: '🌀 Nhẫn thuật', emo: '😀 Emoji', qu: '💬 Câu nói', eye: '👁️ Con mắt' };
export const MODES = Object.fromEntries(Object.entries(ALL_MODES).filter(([k]) => SHOW_JU || k !== 'ju'));
export const MODE_NAME = ALL_MODES;
export const HAS_QU = QU.length > 0;
export const BOT_LV = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
export const DEFAULT_OPTS = { mode: 'cl', rounds: 5, time: 180, bot: 2 };
export const CHOICES = { mode: Object.keys(MODES), rounds: [3, 5, 10], time: [90, 180, 0], bot: [1, 2, 3] };
/* 💬 / 😀 / 👁️ khi media.js chưa có câu nói / bộ emoji / ảnh nào thì không nhận (createGame quay về chế độ mặc định) */
const HAS = { qu: () => QU.length > 0, emo: () => EMO.some(Boolean), eye: () => PIC.some(Boolean) };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v) && !(k === 'mode' && HAS[v] && !HAS[v]());
export const INTRO_T = 3, REV_T = 12;
/* 15 lần đoán chưa ra = thua: Hôm nay, Unlimited, phòng chơi – người lẫn máy */
export const MAX_TRY = 15;
export const triesLeft = n => Math.max(0, MAX_TRY - (n | 0));
/* đã thua chưa: đủ MAX_TRY lần mà không lần nào đúng */
export const isLost = (mode, ans, g) => g.length >= MAX_TRY && !g.some(c => isRight(mode, ans, c));

// ---------- tìm tên không dấu ----------
/* bỏ dấu tiếng Việt + macron ō/ū (NFD tách dấu ra rồi xoá), đ → d, chữ thường, chỉ giữ chữ + số + khoảng trắng */
export const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const tight = s => fold(s).replace(/ /g, '');
/* khoá tìm mỗi nhân vật: tên đủ, tên đảo ngược ("Uzumaki Naruto"), từng chữ; ō/ū gõ kiểu "oo"/"ou"/"uu" cũng được ("Oonoki", "Hyuuga").
   Thêm biệt danh AKA (media.js): khoá riêng từng biệt danh kèm ghi chú để hiện dưới tên trong gợi ý */
const romaji = n => [n, n.replace(/ō/gi, 'oo').replace(/ū/gi, 'uu'), n.replace(/ō/gi, 'ou').replace(/ū/gi, 'uu')];
function keyOf(n) {
  const names = new Set(), words = new Set();
  for (const v of romaji(n)) {
    const w = fold(v).split(' ').filter(Boolean); w.forEach(x => words.add(x));
    names.add(w.join('')); if (w.length === 2) names.add(w[1] + w[0]);
  }
  return { names: [...names], words: [...words] };
}
export const KEYS = CH.map((c, i) => ({ ...keyOf(c[0]), aka: (AKA[i] || []).map(([a, note]) => ({ ...keyOf(a), a, note: note || '' })) }));
/* biệt danh gõ đúng (bỏ dấu) → mọi nhân vật mang biệt danh đó */
const akaExact = t => { const out = []; KEYS.forEach((k, i) => { if (k.aka.some(x => x.names.includes(t))) out.push(i); }); return out; };
/* gõ đúng tên (bỏ dấu, không phân biệt hoa thường, đảo họ – tên cũng được) → chỉ số nhân vật, không thấy → -1.
   Gõ đủ dấu đúng tên thì ưu tiên tên đó (vd. "Kōsuke" và "Kosuke" là hai người, bỏ dấu thì trùng).
   Biệt danh chỉ nhận khi đúng MỘT người mang nó ("Cửu Vĩ" có cả Naruto lẫn Kurama → -1, phải chọn trong gợi ý) */
export function findChar(text) {
  const raw = String(text || '').trim().toLowerCase(), t = tight(text); if (!t) return -1;
  const e = CH.findIndex(c => c[0].toLowerCase() === raw); if (e >= 0) return e;
  const k = KEYS.findIndex(k => k.names.includes(t)); if (k >= 0) return k;
  const a = akaExact(t); return a.length === 1 ? a[0] : -1;
}
/* gõ đúng một biệt danh mà nhiều người cùng mang → giao diện bắt chọn trong gợi ý */
export const akaAmbiguous = text => { const t = tight(text); return !!t && findChar(text) < 0 && akaExact(t).length > 1; };
/* điểm khớp: 0 đúng hẳn · 1 đầu tên · 2 mọi chữ gõ là đầu một chữ · 3 (chỉ tên thật, ≥ 3 ký tự) nằm giữa tên; -1 không khớp */
function score(k, qs, qt, inner) {
  if (k.names.some(n => n === qt)) return 0;
  if (k.names.some(n => n.startsWith(qt))) return 1;
  if (qs.every(q1 => k.words.some(w => w.startsWith(q1)))) return 2;
  if (inner && qt.length >= 3 && k.names.some(n => n.includes(qt))) return 3;
  return -1;
}
/* gợi ý tự động → [[chỉ số nhân vật, ghi chú biệt danh ('' nếu khớp tên thật)], …]; khớp tên thật trước biệt danh cùng mức, nổi tiếng trước */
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

// ---------- 🧩 Cổ điển: so thuộc tính ----------
/* cột: [nhãn, chỉ số trong CH, kiểu] – 'eq' so bằng, 'arr' so mảng, 'arc' so arc ra mắt kèm mũi tên */
export const COLS = [
  ['Nhân vật', 0, 'name'], ['Giới tính', 2, 'eq'], ['Phe/Làng', 3, 'arr'], ['Gia tộc', 4, 'arr'], ['Hệ chakra', 5, 'arr'],
  ['Huyết kế', 6, 'arr'], ['Cấp bậc', 7, 'arr'], ['Loại nhẫn thuật', 8, 'arr'], ['Ra mắt', 12, 'arc'],
];
export const GENDER = { m: 'Nam', f: 'Nữ', o: 'Khác' };
function cmpArr(a, b) {
  if (!a.length && !b.length) return 'g';
  const B = new Set(b), hit = a.filter(x => B.has(x)).length;
  if (hit && hit === a.length && a.length === B.size) return 'g';
  return hit ? 'y' : 'r';
}
/* phản hồi một lần đoán: mảng mã theo COLS – 'g' xanh (trùng hết), 'y' vàng (trùng một phần), 'r' đỏ; cột Ra mắt thêm 'u' (arc sau) / 'd' (arc trước) */
export function compare(g, a) {
  const G = CH[g], A = CH[a];
  return COLS.map(([, k, t]) => {
    if (t === 'name') return g === a ? 'g' : 'r';
    if (t === 'eq') return G[k] === A[k] ? 'g' : 'r';
    if (t === 'arr') return cmpArr(G[k], A[k]);
    return G[k] === A[k] ? 'g' : A[k] > G[k] ? 'ru' : 'rd';
  });
}
export const fbKey = fb => fb.join(',');

// ---------- 🌀 Nhẫn thuật ----------
export const JU_HINT = [5, 10]; /* sai 5 lần lộ phân loại + hệ, sai 10 lần lộ arc + hạng */
export const juRight = (j, c) => JU[j][1].includes(c);
export function juHints(j, wrong) {
  const J = JU[j], h = [];
  if (wrong >= JU_HINT[0]) h.push(['Phân loại', J[2].join(', ') || 'Không rõ'], ['Hệ', J[3].join(', ') || 'Không có']);
  if (wrong >= JU_HINT[1]) h.push(['Ra mắt', ARCS[J[6]] || '?'], ['Hạng', J[4] ? 'Hạng ' + J[4] : 'Không xếp hạng']);
  return h;
}
/* nhẫn thuật hợp làm đề: 1–4 người dùng, có ít nhất 1 người dùng đủ nổi tiếng (bậc ≤ tier), tên không chứa tên người dùng (đỡ lộ) */
export function juOk(j, tier = 4) {
  const J = JU[j]; if (!J || !J[1].length || J[1].length > 4) return false;
  if (!J[1].some(u => CH[u][1] <= tier)) return false;
  const nm = ' ' + fold(J[0]) + ' ';
  return !J[1].some(u => fold(CH[u][0]).split(' ').some(w => w.length >= 3 && nm.includes(' ' + w + ' ')));
}

// ---------- 😀 Emoji ----------
/* EMO[c] = 5 emoji tả nhân vật c (media.js); đầu ván lộ 1, mỗi lần sai lộ thêm 1, tối đa EMO_N */
export const EMO_N = 5;
export const emoShown = (c, wrong, rev) => (EMO[c] || []).slice(0, rev ? EMO_N : Math.max(1, Math.min(EMO_N, (wrong | 0) + 1)));

// ---------- 💬 Câu nói ----------
/* chữ có nhắc tên nhân vật c không (một chữ ≥ 3 ký tự của tên, bỏ dấu) – vd. ngữ cảnh "Nói với Naruto" khi người nói là Naruto */
export const namesIn = (txt, c) => { const t = ' ' + fold(txt) + ' '; return fold(CH[c][0]).split(' ').some(w => w.length >= 3 && t.includes(' ' + w + ' ')); };
/* QU[k] = [chỉ số CH, câu tiếng Việt, ngữ cảnh "Nói với …", 'c' chương | 'e' tập anime, số, id câu gốc] – đáp án của đề là k (chỉ số câu) */
export const QU_HINT = [5, 10]; /* sai 5 lần lộ ngữ cảnh (trừ khi ngữ cảnh có tên người nói), sai 10 lần lộ chương / tập */
/* ngữ cảnh có nhắc tên người nói (namesIn) thì bỏ gợi ý này kẻo lộ */
export function quHints(k, wrong) {
  const Q = QU[k], h = []; if (!Q) return h;
  if (wrong >= QU_HINT[0] && Q[2] && !namesIn(Q[2], Q[0])) h.push(['Ngữ cảnh', Q[2]]);
  if (wrong >= QU_HINT[1] && Q[4]) h.push(['Nguồn', Q[3] === 'e' ? 'Naruto tập ' + Q[4] : 'Naruto chương ' + Q[4]]);
  return h;
}

// ---------- 👁️ Con mắt ----------
/* luôn có màu. Khung vuông: lần đầu tâm khung = đúng tâm mắt (EYE), cạnh khung = EYE_STEPS[0] × cạnh khung mặt (FACE) → phóng sâu, chỉ thấy con mắt;
   mỗi lần sai lùi ra một chút và tâm trượt dần về tâm mặt; 15 bước ứng với 15 lượt đoán, bước cuối vẫn chưa hết mặt. Giải xong / hết vòng = cả bức ảnh. */
export const EYE_STEPS = [0.14, 0.155, 0.17, 0.19, 0.21, 0.23, 0.255, 0.28, 0.31, 0.345, 0.38, 0.42, 0.465, 0.515, 0.57];
/* tâm MỘT con mắt (% ngang, % dọc) đã đánh dấu (EYE) → chưa có thì tâm mặt (FACE) → ảnh đứng 50/22, ảnh ngang (rộng > cao) 50/30 */
export const eyeFocus = c => { const e = EYE[c]; if (e) return [e[0], e[1]]; const f = FACE[c]; if (f) return [f[0], f[1]]; const p = PIC[c]; return p && p[1] > p[2] ? [50, 30] : [50, 22]; };
const r1 = v => Math.round(v * 10) / 10;
/* khung nhìn [tâm x, tâm y, cạnh] tính bằng điểm ảnh của ảnh PIC (rộng w × cao h). wrong = số lần sai, open = giải xong (cả ảnh) */
export function eyeBox(c, wrong, open) {
  const p = PIC[c]; if (!p) return [50, 50, 100];
  const W = p[1] || 1, H = p[2] || 1;
  if (open) return [r1(W / 2), r1(H / 2), r1(Math.max(W, H))];
  const [ex, ey] = eyeFocus(c), f = FACE[c];
  const fx = f ? f[0] : ex, fy = f ? f[1] : ey, fs = (f && f[2] > 0 ? f[2] : 60) / 100 * W;
  const k = Math.max(0, Math.min(EYE_STEPS.length - 1, wrong | 0)), t = k / (EYE_STEPS.length - 1), side = EYE_STEPS[k] * fs;
  let cx = (ex + (fx - ex) * t) / 100 * W, cy = (ey + (fy - ey) * t) / 100 * H;
  /* mọi bước (cả lần đầu) kẹp khung trong ảnh – khỏi lộ nền trống; khung bước 1 nhỏ nên mắt sát mép ảnh vẫn nằm trong khung */
  { const h = side / 2; if (side <= W) cx = Math.max(h, Math.min(W - h, cx)); if (side <= H) cy = Math.max(h, Math.min(H - h, cy)); }
  return [r1(cx), r1(cy), r1(side)];
}
/* độ phóng hiển thị so với khung mặt (×7.1 → ×1.8) */
export const eyeZoom = wrong => r1(1 / EYE_STEPS[Math.max(0, Math.min(EYE_STEPS.length - 1, wrong | 0))]);

// ---------- kho đề: cả kho của chế độ ----------
export const charPool = mode => CH.map((c, i) => i).filter(i => mode !== 'emo' || EMO[i]);
export const juPool = () => JU.map((j, i) => i).filter(i => juOk(i));
export const quPool = () => QU.map((q, k) => k).filter(k => CH[QU[k][0]]);
export const eyePool = () => CH.map((c, i) => i).filter(i => PIC[i] && FACE[i] && EYE[i]);
export const poolOf = mode => mode === 'ju' ? juPool() : mode === 'qu' ? quPool() : mode === 'eye' ? eyePool() : charPool(mode);
/* đáp án ngẫu nhiên trong cả kho: 'ju' = chỉ số JU, 'qu' = chỉ số QU, chế độ khác = chỉ số CH; kho rỗng → -1.
   avoid = đề đã gặp: còn đề chưa gặp thì lấy trong đó, hết hẳn mới cho lặp */
export function randomAns(mode, rnd = Math.random, avoid) {
  const all = poolOf(mode), L = avoid ? all.filter(i => !avoid.has(i)) : all, P = L.length ? L : all;
  return P.length ? P[Math.floor(rnd() * P.length)] : -1;
}
/* nhân vật của đáp án (đề Nhẫn thuật có nhiều người dùng → người đầu) */
export const ansChar = (mode, ans) => mode === 'ju' ? JU[ans][1][0] : mode === 'qu' ? QU[ans][0] : ans;
/* đúng chưa: Cổ điển / Emoji / Con mắt = đúng nhân vật; Nhẫn thuật = một trong những người dùng; Câu nói = người nói câu QU[ans] */
export const isRight = (mode, ans, c) => mode === 'ju' ? juRight(ans, c) : mode === 'qu' ? !!QU[ans] && QU[ans][0] === c : ans === c;
/* phản hồi gọn để lưu: Cổ điển = mảng mã cột, chế độ khác = 'g' / 'r' */
export const feedback = (mode, ans, c) => mode === 'cl' ? compare(c, ans) : isRight(mode, ans, c) ? 'g' : 'r';

// ---------- phòng chơi chung (simplenet) ----------
const ORDER_PTS = [50, 40, 32, 26, 21, 17, 14, 12, 10];
export const roundPts = (order, n) => (ORDER_PTS[order] ?? 8) + Math.max(0, 50 - 5 * (n - 1));
const rand = n => Math.floor(Math.random() * n);
export function createGame(players, opts) {
  const o = { ...DEFAULT_OPTS, ...opts };
  for (const k of Object.keys(CHOICES)) if (!optOk(k, o[k])) o[k] = DEFAULT_OPTS[k];
  if (!players.length) throw new Error('Cần ít nhất 1 người.');
  /* 📅 Đề hôm nay: cả web chung một đề (daily.js dayAns theo giờ VN); 1 vòng, không giới hạn giờ, tối đa 15 lần đoán */
  if (o.day) {
    const a = dayAns(o.mode, o.day); if (a < 0) throw new Error('Chưa có đề hôm nay cho chế độ này.');
    o.rounds = 1; o.time = 0;
    return { gid: Math.random().toString(36).slice(2, 9), seq: 0, phase: 'intro', opts: o, list: [a], i: -1, st: {}, fin: 0,
      players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, level: p.level, pts: 0, ok: 0, log: [] })), deadline: Date.now() + INTRO_T * 1000 };
  }
  /* ♾️ Unlimited: 1 vòng, đề tránh những đề đã gặp (o.avoid = mảng chỉ số đáp án) */
  const avoid = Array.isArray(o.avoid) ? new Set(o.avoid.filter(Number.isInteger)) : null;
  if (o.free) { o.rounds = 1; o.time = 0; }
  /* used = đề đã ra; 💬 thêm sp = mọi câu của người nói đã ra (khỏi gặp lại người đó). Kho ít:
     hết người mới thì bỏ luật "khác người nói" trước, vẫn không lặp đúng câu; randomAns lo phần còn lại */
  const list = [], used = new Set(), sp = new Set();
  const fresh = av => { const L = poolOf(o.mode).filter(i => !av.has(i) && !(avoid && avoid.has(i))); return L.length ? L[rand(L.length)] : -1; };
  for (let i = 0; i < o.rounds; i++) {
    let a = o.mode === 'qu' ? fresh(new Set([...used, ...sp])) : -1;
    if (a < 0) a = randomAns(o.mode, Math.random, new Set([...used, ...(avoid || [])]));
    if (a < 0) throw new Error('Chưa có đề cho chế độ này.');
    used.add(a); list.push(a);
    if (o.mode === 'qu') QU.forEach((q, k) => { if (q[0] === QU[a][0]) sp.add(k); });
  }
  delete o.avoid; /* danh sách đề đã gặp chỉ để chọn đề, không gửi kèm ván */
  return { gid: Math.random().toString(36).slice(2, 9), seq: 0, phase: 'intro', opts: o, list, i: -1, st: {}, fin: 0,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, level: p.level, pts: 0, ok: 0, log: [] })), deadline: Date.now() + INTRO_T * 1000 };
}
export const P = (s, id) => s.players.find(p => p.id === id);
/* nhịp máy theo mức: Dễ 8–12 giây · Vừa 6–9 · Khó 4–6 (mốc st.next, simplehost hẹn theo mốc nên người khác đoán liên tục không làm máy bị dời mãi) */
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
  /* chủ phòng bấm "next": ở màn lật đáp án → vòng tiếp; đang đoán mà không giới hạn giờ → kết thúc vòng này (người treo máy không giữ vòng mãi) */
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
    /* chỉ nhận số nguyên trong bảng (máy khách sửa gửi 1.5 / chuỗi thì CH[c] undefined → mọi máy vẽ lỗi) */
    if (!(Number.isInteger(c) && c >= 0 && c < CH.length)) return { ok: false, reason: 'Không có nhân vật này – chọn trong danh sách gợi ý nha.' };
    if (m.g.includes(c)) return { ok: false, reason: 'Bạn đoán nhân vật này rồi.' };
    const ans = s.list[s.i], fb = feedback(s.opts.mode, ans, c); /* tính phản hồi trước khi ghi – lỗi thì không để g / fb lệch nhau */
    m.g.push(c); m.fb.push(fb); m.next = Date.now() + gapOf(s.opts.bot);
    if (isRight(s.opts.mode, ans, c)) { m.ok = 1; m.done = 1; m.ord = s.fin++; }
    else if (m.g.length >= MAX_TRY) m.done = 1; /* lần thứ MAX_TRY (15) vẫn sai → thua vòng này, 0 điểm */
  } else return { ok: false };
  if (s.players.every(p => s.st[p.id].done)) reveal(s);
  s.seq++; return { ok: true };
}
export function actors(s) { return s.phase === 'q' ? s.players.filter(p => !s.st[p.id].done).map(p => p.id) : []; }
/* tóm tắt nhân vật để lật đáp án (chỉ gửi khi được phép) */
export const charCard = c => ({ c, name: CH[c][0] });
/* đề + gợi ý mà người này được thấy – không có đáp án trước khi họ đoán ra / hết vòng */
/* Câu nói: chỉ gửi câu + gợi ý, không gửi chỉ số câu / nhân vật. Con mắt: gửi đường dẫn ảnh (PIC[c][0], sau IMG_BASE) – tên file trên wiki thường là tên nhân vật
   nên ai mở DevTools thì thấy; chấp nhận như Narutodle (xáo chỉ số không giấu được vì trình duyệt vẫn phải tải đúng ảnh đó). Không gửi chỉ số nhân vật. */
export function promptFor(mode, ans, wrong, rev) {
  if (mode === 'ju') return { ju: JU[ans][0], hints: juHints(ans, rev ? 99 : wrong) };
  if (mode === 'emo') return { emo: emoShown(ans, wrong, rev) };
  if (mode === 'qu') return { quote: QU[ans][1], hints: quHints(ans, rev ? 99 : wrong) };
  if (mode === 'eye') { const p = PIC[ans] || ['', 1, 1], [x, y, s] = eyeBox(ans, wrong, rev); return { pic: p[0], w: p[1], h: p[2], x, y, s, zoom: rev ? 1 : eyeZoom(wrong) }; }
  return {};
}
/* đáp án gửi khi được phép: Nhẫn thuật = tên + người dùng, Câu nói = nhân vật + chỉ số câu, còn lại = nhân vật */
export const ansView = (mode, a) => mode === 'ju' ? { ju: JU[a][0], users: JU[a][1] } : mode === 'qu' ? { c: QU[a][0], q: a } : { c: a };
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
        fb: q.fb.slice(-12), g: mine || rev ? q.g.slice(-12) : null, last: rev ? p.log[s.i] || null : null }; /* người khác: chỉ màu ô, tên đã đoán chỉ lộ khi hết vòng */
    }),
    me: me && m ? { g: m.g, fb: m.fb, ok: !!m.ok, done: !!m.done } : null, spec: !me, winners: s.winners || [],
    solo: s.players.filter(p => !p.isBot).length <= 1,
  };
}
