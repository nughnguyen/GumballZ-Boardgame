// 🧪 Ghép Nguyên Tố – luật chơi thi đấu, thuần logic (chạy ở máy chủ phòng hoặc trên máy khi chơi với máy).
// Mỗi vòng game chọn 1 mục tiêu ngẫu nhiên; ai chế ra mục tiêu trước thì thắng vòng đó (+100đ).
// Mỗi món mới tìm ra trong vòng được +1đ (tối đa 20đ/vòng). Hết giờ hoặc cả bàn bỏ cuộc thì không ai thắng vòng.
import { ITEMS, STARTERS, TOTAL, TARGETS, combine, chainTo, pickTarget, nameOf, emojiOf } from './data.js?v=1';
export { ITEMS, STARTERS, TOTAL, TARGETS, nameOf, emojiOf };
export const DEFAULT_OPTS = { rounds: 5, time: 180, bot: 2 };
export const CHOICES = { rounds: [3, 5, 10], time: [90, 180, 0], bot: [1, 2, 3] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const INTRO_T = 3, REV_T = 12, WIN_PTS = 100, BONUS_CAP = 20;
export const solo = s => s.players.length === 1;

export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(DEFAULT_OPTS)) if (opts[k] !== undefined && optOk(k, opts[k])) o[k] = opts[k];
  // opts.targets: danh sách mục tiêu cố định (dùng cho kiểm thử) – phải hợp lệ và đủ số vòng
  const list = [];
  const fixed = Array.isArray(opts.targets) && opts.targets.length >= o.rounds
    && opts.targets.slice(0, o.rounds).every(t => TARGETS.includes(t)) ? opts.targets.slice(0, o.rounds) : null;
  for (let i = 0; i < o.rounds; i++) {
    if (fixed) { list.push(fixed[i]); continue; }
    let t = pickTarget();
    while (i && t === list[i - 1]) t = pickTarget();
    list.push(t);
  }
  const s = {
    gid: 'gnt' + Math.random().toString(36).slice(2, 8),
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, level: p.level || 0, pts: 0, wins: 0 })),
    st: {}, opts: o, list, phase: 'intro', i: -1, total: o.rounds,
    deadline: Date.now() + INTRO_T * 1000, start: Date.now(), seq: 0,
    roundWinner: null, winners: [], chain: null,
  };
  for (const p of s.players) s.st[p.id] = { found: [...STARTERS], log: [], done: 0, gave: 0 };
  return s;
}
const freshSt = () => ({ found: [...STARTERS], log: [], done: 0, gave: 0 });
function ask(s) {
  s.i++;
  for (const p of s.players) s.st[p.id] = freshSt();
  s.roundWinner = null; s.chain = null;
  s.phase = 'q'; s.start = Date.now();
  s.deadline = s.opts.time ? Date.now() + s.opts.time * 1000 : null;
  s.seq++;
}
function reveal(s, winnerId) {
  for (const p of s.players) {
    const m = s.st[p.id];
    p.pts += Math.min(m.log.length, BONUS_CAP);
    if (p.id === winnerId) { p.pts += WIN_PTS; p.wins++; }
  }
  s.roundWinner = winnerId || null;
  s.chain = chainTo(s.list[s.i]).map(([a, b, r]) => ({ a, b, r }));
  s.phase = 'rev'; s.deadline = Date.now() + REV_T * 1000; s.seq++;
}
function finish(s) {
  const top = Math.max(...s.players.map(p => p.pts), 0);
  s.winners = top > 0 ? s.players.filter(p => p.pts === top).map(p => p.id) : [];
  s.phase = 'ended'; s.deadline = null; s.seq++;
}
const isHost = (s, pid) => s.players[0] && s.players[0].id === pid;

export function applyAction(s, pid, a) {
  if (!s || !a || typeof a.type !== 'string') return { ok: false };
  const p = s.players.find(x => x.id === pid);
  if (a.type === 'timeout') {
    if (!isHost(s, pid)) return { ok: false };
    if (s.phase === 'intro') { ask(s); return { ok: true }; }
    if (s.phase === 'q') { reveal(s, null); return { ok: true }; }
    if (s.phase === 'rev') {
      if (s.i + 1 >= s.total) finish(s); else ask(s);
      return { ok: true };
    }
    return { ok: false };
  }
  if (a.type === 'next') {
    if (!isHost(s, pid) || s.phase !== 'rev') return { ok: false };
    if (s.i + 1 >= s.total) finish(s); else ask(s);
    return { ok: true };
  }
  if (a.type === 'end') {
    if (!isHost(s, pid) || s.phase === 'ended') return { ok: false };
    finish(s); return { ok: true };
  }
  if (!p || s.phase !== 'q') return { ok: false };
  const m = s.st[pid]; if (!m || m.done) return { ok: false };
  if (a.type === 'give') {
    m.done = 1; m.gave = 1; s.seq++;
    if (s.players.every(x => s.st[x.id].done)) reveal(s, null);
    return { ok: true };
  }
  if (a.type === 'combine') {
    const x = a.a, y = a.b;
    if (!x || !y || !m.found.includes(x) || !m.found.includes(y)) return { ok: false };
    const r = combine(x, y);
    if (!r) return { ok: false, reason: 'Hai thứ này không hợp nhau, thử cặp khác nhé!' };
    if (m.found.includes(r)) return { ok: false, reason: 'Đã có ' + nameOf(r) + ' rồi!' };
    m.found.push(r); m.log.push({ a: x, b: y, r }); s.seq++;
    if (r === s.list[s.i]) { m.done = 1; reveal(s, pid); }
    return { ok: true, r };
  }
  return { ok: false };
}
export function actors(s) {
  if (!s || s.phase !== 'q') return [];
  return s.players.filter(p => !s.st[p.id].done).map(p => p.id);
}
export function viewFor(s, pid) {
  if (!s) return null;
  const me = s.st[pid] ? { found: [...s.st[pid].found], log: [...s.st[pid].log], done: !!s.st[pid].done, gave: !!s.st[pid].gave } : null;
  const target = s.i >= 0 && s.phase !== 'intro'
    ? { id: s.list[s.i], n: nameOf(s.list[s.i]), e: emojiOf(s.list[s.i]) } : null;
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, i: s.i, total: s.total,
    deadline: s.deadline, now: Date.now(), t: s.opts.time, opts: s.opts, solo: solo(s),
    target, roundWinner: s.roundWinner, winners: s.winners, chain: s.chain, me,
    players: s.players.map(p => ({
      id: p.id, name: p.name, pts: p.pts, wins: p.wins, isBot: !!p.isBot, level: p.level,
      found: s.st[p.id] ? s.st[p.id].log.length : 0, done: !!(s.st[p.id] && s.st[p.id].done),
      gave: !!(s.st[p.id] && s.st[p.id].gave),
    })),
  };
}
