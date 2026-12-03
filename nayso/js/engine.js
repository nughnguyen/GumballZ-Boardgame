// 🎲 Nảy Số (Blank Slate) – luật thuần logic, 3–8 người.
// Mỗi vòng lật 1 thẻ có chỗ trống ("bánh ___"), ai cũng viết bí mật 1 từ điền vào.
// Trùng đúng 1 người khác: +3 · trùng từ 3 người trở lên: +1 · không trùng ai: 0.
// Ai đủ điểm mục tiêu trước thì thắng. Không xem đáp án của ai trước giờ lật bài.
import { CUES } from './cues.js?v=1';
import { clean } from '../../server/src/filter.js';

export const REVEAL_MS = 15000; /* thời gian xem kết quả mỗi vòng */
export const DEFAULT_OPTS = { goal: 25, time: 45, level: 2 };
export const CHOICES = { goal: [15, 25, 35], time: [30, 45, 60], level: [1, 2, 3] };
export const optOk = (k, v) => !!CHOICES[k] && CHOICES[k].includes(v);
export const PTS_PAIR = 3; /* trùng đúng 2 người */
export const PTS_MULTI = 1; /* trùng từ 3 người trở lên */

/* so khớp: bỏ dấu + chữ hoa + khoảng trắng ("Trà" = "tra" = "trà") */
export const fold = t => String(t == null ? '' : t).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');

/* người chơi gõ cả cụm ("bánh mì" cho "bánh ___") thì bỏ phần đã có sẵn trên thẻ */
export function tidy(text, cue) {
  let w = String(text == null ? '' : text).normalize('NFC').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const parts = String(cue).toLowerCase().split('___');
  const pre = (parts[0] || '').trim(), post = (parts[1] || '').trim();
  if (pre && w.startsWith(pre + ' ')) w = w.slice(pre.length + 1);
  if (post && w.endsWith(' ' + post)) w = w.slice(0, -post.length - 1);
  return w.trim();
}

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = {
    gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o,
    phase: 'write', round: 0, deck: shuffle(CUES.map((_, i) => i), rnd),
    card: -1, ans: {}, res: null, deadline: 0, winner: null, ready: [],
    players: players.slice(0, 8).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, score: 0 })),
  };
  nextRound(s, rnd);
  return s;
}

/* mở vòng mới; nếu vòng vừa rồi có người đủ điểm mục tiêu thì kết thúc ván */
function nextRound(s, rnd = Math.random) {
  if (s.res) {
    const top = Math.max(...s.players.map(p => p.score));
    if (top >= s.opts.goal) {
      s.phase = 'ended';
      s.winner = s.players.filter(p => p.score === top).map(p => p.id);
      s.deadline = 0;
      return;
    }
  }
  if (!s.deck.length) s.deck = shuffle(CUES.map((_, i) => i), rnd);
  s.round++;
  s.card = s.deck.pop();
  s.ans = {};
  s.res = null;
  s.ready = [];
  s.phase = 'write';
  s.deadline = Date.now() + s.opts.time * 1000;
}

/* gom đáp án trùng nhau rồi cộng điểm: 2 người +3, 3 người trở lên +1, 1 mình 0 */
function reveal(s) {
  const groups = new Map();
  for (const p of s.players) {
    const w = s.ans[p.id];
    if (!w) continue;
    const k = fold(w);
    if (!groups.has(k)) groups.set(k, { w, ids: [] });
    groups.get(k).ids.push(p.id);
  }
  const G = [...groups.values()]
    .map(g => ({ ...g, pts: g.ids.length === 2 ? PTS_PAIR : g.ids.length > 2 ? PTS_MULTI : 0 }))
    .sort((a, b) => b.pts - a.pts || b.ids.length - a.ids.length || a.w.localeCompare(b.w, 'vi'));
  for (const g of G) for (const id of g.ids) P(s, id).score += g.pts;
  s.res = { card: s.card, groups: G, none: s.players.filter(p => !s.ans[p.id]).map(p => p.id) };
  s.phase = 'reveal';
  s.deadline = Date.now() + REVEAL_MS;
}

export function applyAction(s, pid, a, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (!a || typeof a !== 'object') return { ok: false, reason: 'Thao tác lạ.' };
  const me = P(s, pid);
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  if (a.type === 'timeout') {
    if (!s.deadline || Date.now() < s.deadline - 250) return { ok: false, reason: 'Chưa hết giờ.' };
    s.seq++;
    if (s.phase === 'write') reveal(s); else nextRound(s, rnd);
    return { ok: true };
  }
  if (s.phase === 'reveal') {
    if (a.type !== 'next' || s.ready.includes(pid)) return { ok: false };
    s.seq++;
    s.ready.push(pid);
    if (s.players.filter(p => !p.isBot).every(p => s.ready.includes(p.id))) nextRound(s, rnd);
    return { ok: true };
  }
  if (s.phase !== 'write') return { ok: false, reason: 'Ván đã xong.' };
  if (a.type !== 'say') return { ok: false };
  if (s.ans[pid]) return { ok: false, reason: 'Bạn viết rồi – chờ mọi người nha.' };
  const w = tidy(a.text, CUES[s.card].cue);
  if (!w) return { ok: false, reason: 'Viết 1 từ để điền vào chỗ trống nha.' };
  if (w.split(' ').length > 3 || w.length > 24) return { ok: false, reason: 'Ngắn thôi – tối đa 3 tiếng.' };
  if (clean(w).hit) return { ok: false, reason: 'Từ này không hợp lệ – nhẹ nhàng thôi nha 😅' };
  s.seq++;
  s.ans[pid] = w;
  if (s.players.every(p => s.ans[p.id])) reveal(s);
  return { ok: true };
}

/* ai còn phải hành động: lúc viết là người chưa viết, lúc lật bài là người thật chưa bấm "Vòng sau" */
export function actors(s) {
  if (s.phase === 'write') return s.players.filter(p => !s.ans[p.id]).map(p => p.id);
  if (s.phase === 'reveal') return s.players.filter(p => !p.isBot && !s.ready.includes(p.id)).map(p => p.id);
  return [];
}

export function viewFor(s, pid) {
  const C = CUES[s.card];
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round,
    cue: C.cue, left: s.deadline ? Math.max(0, s.deadline - Date.now()) : -1,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, score: p.score, done: !!s.ans[p.id], ready: s.ready.includes(p.id) })),
    mine: s.ans[pid] || '',
    res: s.res,
    hints: s.phase !== 'write' ? C.ans.slice(0, 5) : null, /* gợi ý hay gặp, chỉ lộ sau khi lật bài */
    winner: s.winner, me: P(s, pid) ? pid : null, solo: s.players.filter(p =>!p.isBot).length <= 1,
  };
}
