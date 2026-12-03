// 🏴‍☠️ Đoán One Piece (Onepiecedle) – luật chơi, thuần logic (máy chủ phòng, chơi với máy trên trình duyệt, chế độ Hôm nay / Unlimited).
// Bốn chế độ: 'cl' 🏴‍☠️ Cổ điển (so thuộc tính theo mốc truyện) · 'df' 🍎 Trái ác quỷ (đoán người ăn trái) · 'wp' 💰 Truy nã (poster lùi dần)
// · 'emo' 😀 Emoji (lộ dần). Tối đa 15 lần đoán.
// 📖 Mốc truyện (MK): người chơi chọn mình đọc tới đâu → truy nã, băng/phe, trái, haki, chiều cao lấy theo mốc đó (dòng thời gian T trong data.js). Đề không đổi theo mốc.
// Dữ liệu nhân vật từ One Piece Wiki (CC BY-SA 3.0) ở data.js; trái / emoji / biệt danh ở media.js. Ảnh chân dung KHÔNG kèm theo (bản quyền) – giao diện dùng ô chữ cái đầu.
import { CH, MK } from './data.js?v=1';
import * as M from './media.js?v=1';
export { CH, MK };
/* media.js chỉ có dữ liệu chữ – bản thiếu mục nào vẫn nạp được */
export const PF = M.PF || [], FR = M.FR || [], EMO = M.EMO || [], AKA = M.AKA || [], EPI = M.EPI || [];

export const MODES = { cl: '🏴‍☠️ Cổ điển', df: '🍎 Trái ác quỷ', wp: '💰 Truy nã', emo: '😀 Emoji' };
export const MODE_NAME = MODES;
export const ROOM_MODES = ['cl', 'df', 'wp', 'emo'];
export const BOT_LV = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
/* mốc truyện = chương cuối của mốc; 99999 = "Mới nhất" */
export const MK_ALL = MK.map(m => m[1]);
export const MK_NEW = MK_ALL[MK_ALL.length - 1];
export const mkLabel = mk => (MK.find(m => m[1] === mk) || MK[MK.length - 1])[0];
export const mkOk = mk => MK_ALL.includes(mk);
export const DEFAULT_OPTS = { mode: 'cl', rounds: 5, time: 180, bot: 2, mk: MK_NEW };
export const CHOICES = { mode: ROOM_MODES, rounds: [3, 5, 10], time: [90, 180, 0], bot: [1, 2, 3], mk: MK_ALL };
/* chế độ chưa có dữ liệu thì không nhận (createGame quay về Cổ điển) */
const HAS = { df: () => dfPool().length > 0, wp: () => wpPool().length > 0, emo: () => EMO.some(Boolean) };
export const hasMode = m => !HAS[m] || HAS[m]();
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v) && !(k === 'mode' && !hasMode(v));
export const INTRO_T = 3, REV_T = 12;
/* 15 lần đoán chưa ra = thua */
export const MAX_TRY = 15;
export const triesLeft = n => Math.max(0, MAX_TRY - (n | 0));
export const isLost = (mode, ans, g) => g.length >= MAX_TRY && !g.some(c => isRight(mode, ans, c));

/* mã băm FNV-1a (utf-8) – dùng làm mã gợi ý, không lộ tên nhân vật / trái */
export const hh = t => { let h = 0x811c9dc5; for (const b of new TextEncoder().encode(t)) { h ^= b; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(16).padStart(8, '0'); };

// ---------- 📖 giá trị theo mốc truyện ----------
/* T = [[chương, giá trị], …] xếp tăng → mục cuối có chương ≤ mk; không có mục nào → undefined */
export function at(T, mk) { let v; if (Array.isArray(T)) for (const [ch, x] of T) { if (ch <= mk) v = x; else break; } return v; }
const first = T => Array.isArray(T) && T.length ? T[0][1] : undefined;
const last = T => Array.isArray(T) && T.length ? T[T.length - 1][1] : undefined;
/* băng/phe + chiều cao: chưa tới mục nào thì lấy mục đầu; trái / haki: chưa có = [] ; truy nã: chưa có = 0; chiều cao không có dữ liệu = null ("?") */
export const affAt = (c, mk = MK_NEW) => at(CH[c][3], mk) ?? first(CH[c][3]) ?? 'Không rõ';
export const dfAt = (c, mk = MK_NEW) => at(CH[c][4], mk) || [];
export const hakiAt = (c, mk = MK_NEW) => at(CH[c][5], mk) || [];
export const bountyAt = (c, mk = MK_NEW) => at(CH[c][6], mk) || 0;
export const heightAt = (c, mk = MK_NEW) => at(CH[c][7], mk) ?? first(CH[c][7]) ?? null;
export const bountyNow = c => last(CH[c][6]) || 0;
/* loại trái mới nhất (gợi ý 🍎 sau 5 lần sai) */
export const dfTypeNow = c => last(CH[c][4]) || [];

// ---------- hiện chữ ----------
export const GENDER = { m: 'Nam', f: 'Nữ', o: 'Khác' };
export const HAKI = { obs: 'Quan sát', arm: 'Vũ trang', con: 'Bá vương' };
export const HAKI_IC = { obs: '👁️', arm: '💪', con: '👑' }; /* ô Haki hiện biểu tượng – chú giải ở dòng màu */
const vnNum = (v, d) => { let s = (Math.round(v * 10 ** d) / 10 ** d).toFixed(d); if (d) s = s.replace(/\.?0+$/, ''); const [a, b] = s.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (b ? ',' + b : ''); };
/* truy nã gọn tiếng Việt: 3 tỷ · 1,5 tỷ · 1,032 tỷ · 320 triệu · 30.000 · Không */
export const fmtBounty = v => !v ? 'Không' : v >= 1e9 ? vnNum(v / 1e9, 3) + ' tỷ' : v >= 1e6 ? vnNum(v / 1e6, 3) + ' triệu' : vnNum(v, 0);
/* chiều cao: 174 cm · ? */
export const fmtHeight = h => h == null ? '?' : vnNum(h, 1) + ' cm';
export const fmtHaki = a => a.length ? a.map(x => HAKI[x] || x).join(', ') : 'Không';
export const fmtDf = a => a.length ? a.join(', ') : 'Không';

// ---------- tìm tên không dấu ----------
/* bỏ dấu tiếng Việt (NFD tách dấu rồi xoá), đ → d, chữ thường, chỉ giữ chữ + số + khoảng trắng */
export const fold = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const tight = s => fold(s).replace(/ /g, '');
/* khoá tìm: tên đủ (bỏ khoảng trắng), tên đảo 2 chữ, từng chữ (gõ "luffy", "law" khớp đầu một chữ). Biệt danh AKA + biệt hiệu EPI có khoá riêng + ghi chú */
function keyOf(n) {
  const w = fold(n).split(' ').filter(Boolean), names = new Set([w.join('')]);
  if (w.length === 2) names.add(w[1] + w[0]);
  return { names: [...names], words: [...new Set(w)] };
}
/* biệt hiệu EPI (tiếng Anh, có thể nhiều cái nối bằng "; "): bỏ mục còn sót mã wiki ({{…}}, |) */
export const epiList = i => String(EPI[i] || '').split(/"\s*;\s*"/).map(s => s.replace(/^"|"$/g, '').replace(/\s*\((former|formerly)\)\s*$/i, '').trim()).filter(e => e && !/[{}|]/.test(e));
const epis = i => epiList(i).map(e => [e, 'Biệt hiệu']);
export const KEYS = CH.map((c, i) => ({ ...keyOf(c[0]), aka: [...(AKA[i] || []), ...epis(i)].map(([a, note]) => ({ ...keyOf(a), a, note: note || '' })) }));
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

// ---------- 🏴‍☠️ Cổ điển: so thuộc tính theo mốc ----------
/* cột: [nhãn, kiểu]. 'num' so số kèm mũi tên (truy nã, chiều cao), 'arc' so nhãn arc, mũi tên theo thứ tự ra mắt CH[10] */
export const COLS = [['Nhân vật', 'name'], ['Giới tính', 'gen'], ['Băng/phe', 'aff'], ['Trái ác quỷ', 'df'], ['Haki', 'haki'], ['Truy nã', 'bty'], ['Chiều cao', 'h'], ['Quê', 'org'], ['Arc ra mắt', 'arc']];
function cmpArr(a, b) {
  if (!a.length && !b.length) return 'g';
  const B = new Set(b), hit = a.filter(x => B.has(x)).length;
  if (hit && hit === a.length && a.length === B.size) return 'g';
  return hit ? 'y' : 'r';
}
const cmpNum = (g, a) => g === a ? 'g' : a > g ? 'ru' : 'rd';
/* giá trị một ô tại mốc mk (dùng chung cho so sánh + hiện chữ) */
export function cellVal(c, t, mk = MK_NEW) {
  switch (t) {
    case 'name': return CH[c][0];
    case 'gen': return CH[c][2];
    case 'aff': return affAt(c, mk);
    case 'df': return dfAt(c, mk);
    case 'haki': return hakiAt(c, mk);
    case 'bty': return bountyAt(c, mk);
    case 'h': return heightAt(c, mk);
    case 'org': return CH[c][8];
    case 'arc': return CH[c][9];
  }
}
export function cellText(c, t, mk = MK_NEW) {
  const v = cellVal(c, t, mk);
  return t === 'gen' ? GENDER[v] || v : t === 'df' ? fmtDf(v) : t === 'haki' ? fmtHaki(v) : t === 'bty' ? fmtBounty(v) : t === 'h' ? fmtHeight(v) : String(v);
}
/* phản hồi một lần đoán tại mốc mk: mảng mã theo COLS – 'g' xanh, 'y' vàng, 'r' đỏ; cột số / arc thêm 'u' (đáp án lớn hơn / ra mắt sau) / 'd' */
export function compare(g, a, mk = MK_NEW) {
  return COLS.map(([, t]) => {
    if (t === 'name') return g === a ? 'g' : 'r';
    if (t === 'df' || t === 'haki') return cmpArr(cellVal(g, t, mk), cellVal(a, t, mk));
    if (t === 'bty') return cmpNum(bountyAt(g, mk), bountyAt(a, mk));
    if (t === 'h') { const x = heightAt(g, mk), y = heightAt(a, mk); return x == null || y == null ? 'r' : cmpNum(x, y); } /* "?" không so được → đỏ, không mũi tên */
    if (t === 'arc') return CH[g][9] === CH[a][9] ? 'g' : cmpNum(CH[g][10], CH[a][10]);
    return cellVal(g, t, mk) === cellVal(a, t, mk) ? 'g' : 'r';
  });
}
export const fbKey = fb => Array.isArray(fb) ? fb.join(',') : String(fb);

// ---------- 🍎 Trái ác quỷ ----------
/* FR[c] = [chương lộ trái, tên romaji, tên Việt, có ảnh] | 0. Đoán ai cũng ăn đúng trái đó (Mera Mera: Ace hoặc Sabo) đều đúng. Sai 5 lần lộ loại trái, sai 10 lần hiện gợi ý chương */
export const DF_HINT = [5, 10];
export const dfPool = () => CH.map((c, i) => i).filter(i => FR[i]);
export const sameFruit = (a, c) => !!(FR[a] && FR[c] && FR[a][1] === FR[c][1]);
export const fruitMates = a => FR[a] ? CH.map((c, i) => i).filter(i => i !== a && sameFruit(a, i)) : [];

// ---------- 💰 Truy nã ----------
/* poster vẽ bằng CSS (không dùng ảnh chân dung – bản quyền): phóng sâu vào giữa, mỗi lần sai lùi ra một chút;
   sai 5 lần lộ tiền truy nã (theo mốc), giải xong / hết vòng hiện đủ tên + tiền */
export const WP_STEPS = [8, 7.1, 6.3, 5.6, 5, 4.45, 3.95, 3.5, 3.1, 2.75, 2.4, 2.1, 1.8, 1.55, 1.3];
export const WP_BTY = 5;
export const wpZoom = (wrong, open) => open ? 1 : WP_STEPS[Math.max(0, Math.min(WP_STEPS.length - 1, wrong | 0))];
export const wpPool = () => CH.map((c, i) => i).filter(i => PF[i] && bountyNow(i) > 0);

// ---------- 😀 Emoji ----------
export const EMO_N = 5;
export const emoShown = (c, wrong, rev) => (EMO[c] || []).slice(0, rev ? EMO_N : Math.max(1, Math.min(EMO_N, (wrong | 0) + 1)));

// ---------- kho đề ----------
export const charPool = mode => mode === 'df' ? dfPool() : mode === 'wp' ? wpPool() : CH.map((c, i) => i).filter(i => mode === 'emo' ? !!EMO[i] : true);
export const poolOf = charPool;
/* đáp án ngẫu nhiên trong cả kho; avoid = đề đã gặp: còn đề chưa gặp thì lấy trong đó, hết hẳn mới cho lặp */
export function randomAns(mode, rnd = Math.random, avoid) {
  const all = charPool(mode), L = avoid ? all.filter(i => !avoid.has(i)) : all, P = L.length ? L : all;
  if (!P.length) return -1;
  /* vẫn ra đủ mọi nhân vật nhưng nhân vật nổi tiếng hay gặp hơn: bậc 1 ×6, bậc 2 ×3, bậc 3 ×2, bậc 4 ×1 */
  const W = [0, 6, 3, 2, 1], tot = P.reduce((t, i) => t + (W[CH[i][1]] || 1), 0); let x = rnd() * tot;
  for (const i of P) { x -= W[CH[i][1]] || 1; if (x < 0) return i; }
  return P[P.length - 1];
}
export const isRight = (mode, ans, c) => ans === c || (mode === 'df' && sameFruit(ans, c));
/* phản hồi gọn để lưu: Cổ điển = mảng mã cột (theo mốc), chế độ khác = 'g' / 'r' */
export const feedback = (mode, ans, c, mk = MK_NEW) => mode === 'cl' ? compare(c, ans, mk) : isRight(mode, ans, c) ? 'g' : 'r';

// ---------- phòng chơi chung (simplenet) ----------
const ORDER_PTS = [50, 40, 32, 26, 21, 17, 14, 12, 10];
export const roundPts = (order, n) => (ORDER_PTS[order] ?? 8) + Math.max(0, 50 - 5 * (n - 1));
export function createGame(players, opts) {
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (opts && optOk(k, opts[k])) o[k] = opts[k];
  if (opts && typeof opts.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(opts.day)) o.day = opts.day;
  if (!players.length) throw new Error('Cần ít nhất 1 người.');
  const list = [];
  /* 📅 Đề hôm nay: main.js đã tính dayAns(mode, day) rồi đưa vào opts.ans – đáp án KHÔNG nằm trong o (khỏi lộ qua view.opts) */
  if (opts && Number.isInteger(opts.ans) && opts.ans >= 0 && opts.ans < CH.length) { list.push(opts.ans); o.rounds = 1; o.time = 0; }
  else {
    const used = new Set(), avoid = Array.isArray(opts && opts.avoid) ? new Set(opts.avoid.filter(x => Number.isInteger(x))) : null;
    for (let i = 0; i < o.rounds; i++) {
      const a = randomAns(o.mode, Math.random, avoid ? new Set([...used, ...avoid]) : used); if (a < 0) throw new Error('Chưa có đề cho chế độ này.');
      used.add(a); if (o.mode === 'df') fruitMates(a).forEach(x => used.add(x)); /* 🍎 khỏi ra cùng một trái hai vòng */
      list.push(a);
    }
  }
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
    const ans = s.list[s.i], fb = feedback(s.opts.mode, ans, c, s.opts.mk);
    m.g.push(c); m.fb.push(fb); m.next = Date.now() + gapOf(s.opts.bot);
    if (isRight(s.opts.mode, ans, c)) { m.ok = 1; m.done = 1; m.ord = s.fin++; }
    else if (m.g.length >= MAX_TRY) m.done = 1;
  } else return { ok: false };
  if (s.players.every(p => s.st[p.id].done)) reveal(s);
  s.seq++; return { ok: true };
}
export function actors(s) { return s.phase === 'q' ? s.players.filter(p => !s.st[p.id].done).map(p => p.id) : []; }
/* đề mà người này được thấy – không có tên / chỉ số đáp án.
   🍎: tên trái (romaji + Việt), loại trái sau 5 lần sai, chương lộ trái sau 10 lần sai · 💰: độ phóng poster + tiền truy nã (theo mốc) sau 5 lần sai */
export function promptFor(mode, ans, wrong, rev, mk = MK_NEW) {
  if (mode === 'emo') return { emo: emoShown(ans, wrong, rev) };
  if (mode === 'df') {
    const f = FR[ans] || [0, '?', '', 0], q = { fr: f[1], vi: f[2] };
    if (rev || wrong >= DF_HINT[0]) q.ty = dfTypeNow(ans);
    if (rev || wrong >= DF_HINT[1]) q.ch = f[0];
    q.lv = rev ? 3 : wrong >= DF_HINT[1] ? 2 : wrong >= DF_HINT[0] ? 1 : 0;
    return q;
  }
  if (mode === 'wp') {
    const q = { z: wpZoom(wrong, rev), k: rev ? -1 : Math.min(WP_STEPS.length - 1, wrong | 0) };
    if (rev || wrong >= WP_BTY) q.bty = bountyAt(ans, mk);
    return q;
  }
  return {};
}
export const ansView = (mode, a) => ({ c: a });
export function viewFor(s, pid) {
  const me = P(s, pid), m = s.st[pid], rev = s.phase === 'rev' || s.phase === 'ended', ans = s.i >= 0 ? s.list[s.i] : -1;
  const wrong = m ? m.g.length - (m.ok ? 1 : 0) : 0, open = rev || (m && m.ok);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, i: s.i, total: s.list.length, deadline: s.deadline, now: Date.now(), t: s.opts.time, opts: s.opts,
    q: ans >= 0 && s.phase !== 'intro' ? promptFor(s.opts.mode, ans, wrong, open, s.opts.mk) : null,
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
