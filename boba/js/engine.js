// 🔍 Bộ Ba (Nana / Trio) – thuần logic, 3–6 người. Phòng/mạng dùng shared/net/simplenet.js.
// 36 lá: 3 bộ số 1–12. Mỗi người cầm bài xếp tăng dần, phần còn lại úp giữa bàn.
// Lượt: lật tối đa 3 lá – 1 lá úp giữa bàn, hoặc hỏi lá NHỎ NHẤT / LỚN NHẤT trên tay
// một người (kể cả mình). Lá lật ra phải cùng số, lệch là hết lượt (mọi lá về chỗ cũ).
// Đủ 3 lá cùng số → ăn Bộ Ba, hết lượt. Thắng: 3 Bộ Ba (Thường) / 2 Bộ Ba "liên kết"
// tổng hoặc hiệu = 7 (Cay) / Bộ Ba số 7 thắng ngay. Hết nước ăn Bộ Ba thì ai nhiều Bộ Ba nhất thắng.
export const DEAL = { 3: [9, 9], 4: [7, 8], 5: [6, 6], 6: [5, 6] };
export const DEFAULT_OPTS = { level: 2, mode: 0, team: 0 };
export const CHOICES = { level: [1, 2, 3], mode: [0, 1], team: [0, 1] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const SHOW_MS = 2600;
/* hai số "liên kết" khi tổng hoặc hiệu bằng 7: 1–6, 1–8, 2–5, 2–9, 3–4, 3–10, 4–11, 5–12… */
export const linked = (a, b) => a + b === 7 || Math.abs(a - b) === 7;
export function wins(trios, mode) {
  if (trios.includes(7)) return true;
  if (!mode) return trios.length >= 3;
  for (let a = 0; a < trios.length; a++) for (let b = a + 1; b < trios.length; b++) if (linked(trios[a], trios[b])) return true;
  return false;
}
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const byId = (s, id) => s.players.find(p => p.id === id);
export const teamOn = s => !!s.opts.team && (s.players.length === 4 || s.players.length === 6);
export const teamOf = (s, i) => teamOn(s) ? i % (s.players.length / 2) : i;
const mateIdx = (s, i) => (i + s.players.length / 2) % s.players.length;
export const groupTrios = (s, i) => teamOn(s)
  ? s.players.filter((_, j) => teamOf(s, j) === teamOf(s, i)).flatMap(p => p.trios)
  : s.players[i].trios;
/* chỉ số lá thấp nhất / cao nhất trên tay pid mà lượt này chưa lật (-1 nếu hết) */
export function openEnd(s, pid, end) {
  const p = byId(s, pid); if (!p) return -1;
  const used = new Set(s.rev.filter(r => r.k === 'h' && r.pid === pid).map(r => r.idx));
  const order = end === 'lo' ? p.hand.map((_, i) => i) : p.hand.map((_, i) => p.hand.length - 1 - i);
  for (const i of order) if (!used.has(i)) return i;
  return -1;
}
const canPlay = (s, i) => s.players[i].hand.length > 0 || s.table.some(t => !t.gone);
/* còn đủ 3 lá cùng số đâu đó trên bàn/tay không */
function trioLeft(s) {
  const c = {};
  for (const p of s.players) for (const v of p.hand) c[v] = (c[v] || 0) + 1;
  for (const t of s.table) if (!t.gone) c[t.v] = (c[t.v] || 0) + 1;
  return Object.values(c).some(n => n >= 3);
}
/* máy nhớ lá đã lật công khai – mức Dễ hay quên, mức Khó nhớ hết */
function remember(s, r) {
  for (const p of s.players) {
    const k = s.know[p.id]; if (!k) continue;
    if (Math.random() > [.45, .8, 1][(s.opts.level || 2) - 1]) continue;
    if (r.k === 't') k.t[r.i] = r.v;
    else if (r.pid !== p.id) {
      const h = byId(s, r.pid).hand;
      if (r.end === 'lo' && r.idx === 0) k.lo[r.pid] = r.v;
      if (r.end === 'hi' && r.idx === h.length - 1) k.hi[r.pid] = r.v;
    }
  }
}
/* quên hết trí nhớ về tay pid (lá của họ vừa bị lấy đi / đổi đi) */
const forget = (s, pid) => { for (const k of Object.values(s.know)) { delete k.lo[pid]; delete k.hi[pid]; } };
function startSwap(s, idxs) {
  s.phase = 'swap'; s.swap = {};
  for (const i of idxs) if (s.players[i].hand.length) s.swap[s.players[i].id] = null;
  if (!Object.keys(s.swap).length) s.phase = 'play';
}
function finish(s, ids, why) { s.phase = 'ended'; s.winner = ids; s.why = why; s.step = 'shown'; s.trio = true; }
function mostTrios(s) {
  const best = Math.max(...s.players.map((_, i) => groupTrios(s, i).length));
  return s.players.filter((_, i) => groupTrios(s, i).length === best).map(p => p.id);
}
function closeTurn(s, got) {
  const me = s.players[s.turn];
  if (got) {
    const v = s.rev[0].v;
    const fromHand = {};
    for (const r of s.rev) if (r.k === 'h') (fromHand[r.pid] = fromHand[r.pid] || []).push(r.idx);
    else s.table[r.i].gone = true;
    for (const [pid, ix] of Object.entries(fromHand)) {
      const p = byId(s, pid);
      for (const i of ix.sort((a, b) => b - a)) p.hand.splice(i, 1);
      forget(s, pid);
    }
    for (const k of Object.values(s.know)) for (const r of s.rev) if (r.k === 't') delete k.t[r.i];
    me.trios.push(v);
    s.fx.push({ id: ++s.fxId, t: 'trio', pid: me.id, v });
    const mine = groupTrios(s, s.turn);
    if (wins(mine, s.opts.mode)) {
      const team = teamOf(s, s.turn);
      return finish(s, s.players.filter((_, j) => teamOf(s, j) === team).map(p => p.id), v === 7 ? 'seven' : s.opts.mode ? 'spicy' : 'three');
    }
    if (!trioLeft(s)) return finish(s, mostTrios(s), 'most');
  } else s.fx.push({ id: ++s.fxId, t: 'miss', pid: me.id });
  if (s.fx.length > 20) s.fx.splice(0, s.fx.length - 20);
  s.step = 'shown'; s.trio = !!got; s.deadline = Date.now() + SHOW_MS + (got ? 600 : 0);
}
function advance(s) {
  const wasTrio = s.trio, trioTeam = wasTrio ? teamOf(s, s.turn) : -1;
  s.rev = []; s.step = 'go'; s.trio = false;
  if (wasTrio && teamOn(s)) { /* đội kia lén đổi bài cho nhau */
    startSwap(s, s.players.map((_, i) => i).filter(i => teamOf(s, i) !== trioTeam));
    return;
  }
  const n = s.players.length; let k = 0;
  do s.turn = (s.turn + 1) % n; while (++k < n && !canPlay(s, s.turn));
  if (!canPlay(s, s.turn)) finish(s, mostTrios(s), 'most');
}

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, phase: 'play', winner: null, why: null,
    last: null, rev: [], step: 'go', trio: false, deadline: 0, fx: [], fxId: 0, know: {}, table: [], swap: null,
    players: players.slice(0, 6).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, hand: [], trios: [] })) };
  const n = s.players.length, deck = shuffle(Array.from({ length: 36 }, (_, i) => (i % 12) + 1), rnd);
  const [h, t] = teamOn(s) ? [36 / n, 0] : DEAL[n] || DEAL[3];
  for (const p of s.players) p.hand = deck.splice(0, h).sort((a, b) => a - b);
  s.table = deck.splice(0, t).map(v => ({ v, gone: false }));
  for (const p of s.players) if (p.isBot) s.know[p.id] = { t: {}, lo: {}, hi: {} };
  s.turn = Math.floor(rnd() * n);
  if (teamOn(s)) startSwap(s, s.players.map((_, i) => i));
  return s;
}

export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  const me = byId(s, pid);
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  if (s.phase === 'swap') {
    if (a.type !== 'give' || !(pid in s.swap) || s.swap[pid] != null || !me.hand.includes(a.v)) return { ok: false, reason: 'Chọn 1 lá đưa đồng đội.' };
    s.seq++; s.swap[pid] = a.v;
    if (Object.values(s.swap).every(x => x != null)) {
      for (const [id, v] of Object.entries(s.swap)) {
        const i = s.players.findIndex(p => p.id === id), m = s.players[mateIdx(s, i)];
        byId(s, id).hand.splice(byId(s, id).hand.indexOf(v), 1); m.hand.push(v);
      }
      for (const p of s.players) { p.hand.sort((x, y) => x - y); forget(s, p.id); }
      s.swap = null; s.phase = 'play'; s.fx.push({ id: ++s.fxId, t: 'swap' });
    }
    return { ok: true };
  }
  if (s.players[s.turn].id !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (s.step === 'shown') {
    if (a.type !== 'ok' && !(a.type === 'timeout' && Date.now() >= s.deadline - 250)) return { ok: false };
    s.seq++; advance(s); return { ok: true };
  }
  if (a.type !== 'flip' && a.type !== 'ask') return { ok: false };
  let r;
  if (a.type === 'flip') {
    const t = s.table[a.i];
    if (!t || t.gone || s.rev.some(x => x.k === 't' && x.i === a.i)) return { ok: false, reason: 'Chọn lá úp khác.' };
    r = { k: 't', i: a.i, v: t.v };
  } else {
    const o = byId(s, a.pid);
    if (!o || !['lo', 'hi'].includes(a.end)) return { ok: false };
    const i = openEnd(s, a.pid, a.end);
    if (i < 0) return { ok: false, reason: 'Người đó không còn lá chưa lật.' };
    r = { k: 'h', pid: a.pid, end: a.end, idx: i, v: o.hand[i] };
  }
  s.seq++; s.rev.push(r); remember(s, r); s.last = { t: 'rev', by: pid, ...r };
  const v0 = s.rev[0].v;
  if (r.v !== v0) closeTurn(s, false);
  else if (s.rev.length === 3) closeTurn(s, true);
  return { ok: true };
}
export const actors = s => {
  if (s.phase === 'swap') return Object.entries(s.swap).filter(([, v]) => v == null).map(([id]) => id);
  if (s.phase !== 'play') return [];
  return [s.players[s.turn].id];
};
export function viewFor(s, pid) {
  const i = s.players.findIndex(p => p.id === pid);
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, team: teamOn(s), cur: s.phase === 'play' ? s.players[s.turn].id : null,
    step: s.step, trio: s.trio, rev: s.rev,
    table: s.table.map((t, j) => ({ gone: t.gone, v: s.rev.some(r => r.k === 't' && r.i === j) || s.phase === 'ended' ? t.v : null })),
    winner: s.winner, why: s.why, last: s.last, fx: s.fx.slice(-6), solo: s.players.filter(p => !p.isBot).length <= 1,
    me: i >= 0 ? pid : null, left: s.step === 'shown' ? Math.max(0, (s.deadline || 0) - Date.now()) : -1,
    swap: s.phase === 'swap' ? Object.fromEntries(Object.entries(s.swap).map(([k, v]) => [k, v != null])) : null,
    mate: i >= 0 && teamOn(s) ? s.players[mateIdx(s, i)].id : null,
    players: s.players.map((p, j) => ({ id: p.id, name: p.name, isBot: p.isBot, n: p.hand.length, trios: p.trios, team: teamOf(s, j),
      hand: p.id === pid || s.phase === 'ended' ? p.hand : null,
      shown: s.rev.filter(r => r.k === 'h' && r.pid === p.id).map(r => ({ idx: r.idx, v: r.v, end: r.end })) })) };
}
