// ⭐ Săn Sao (SCOUT) – luật, thuần logic, 2–5 người. Viết lại từ đầu theo luật SCOUT.
// 45 lá 2 đầu số: mọi cặp {a, b} với 1 ≤ a < b ≤ 10; lá là {c: chỉ số cặp, f: 0/1}.
// Số trên của lá mới là số được tính; số dưới chỉ hiện ra khi lá bị xoay (lật).
// Tay bài KHÔNG được xếp lại bao giờ: đầu vòng chỉ được xoay cả tay 180°
// (thứ tự đảo ngược + mọi lá đổi số trên/dưới), còn lại thứ tự giữ nguyên.
// Lượt: DIỄN 1 cụm lá liền nhau trên tay (cùng số = Bộ, số liên tiếp = Dãy)
// mạnh hơn cụm trên bàn, ăn trọn cụm cũ; hoặc SĂN 1 lá ở đầu cụm trên bàn,
// xoay tuỳ ý rồi chèn vào bất kỳ chỗ nào trên tay (chủ cụm được +1 thẻ Săn).
export const PAIRS = []; for (let a = 1; a <= 10; a++) for (let b = a + 1; b <= 10; b++) PAIRS.push([a, b]);
export const topOf = x => PAIRS[x.c][x.f ? 1 : 0];
export const botOf = x => PAIRS[x.c][x.f ? 0 : 1];
export const pairId = (a, b) => PAIRS.findIndex(p => p[0] === a && p[1] === b);
export const mkCard = (a, b, topFirst = true) => ({ c: pairId(a, b), f: topFirst ? 0 : 1 });
export const DEFAULT_OPTS = { level: 2, len: 1 };
/* len: 1 = luật gốc (số vòng = số người) · 2 = giải đấu (gấp đôi số vòng) · 0 = nhanh (1 vòng) */
export const CHOICES = { level: [1, 2, 3], len: [1, 2, 0] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const SCORE_MS = 15000; /* thời gian chờ bấm “vòng tiếp” sau khi hết vòng */
const mulberry32 = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
/* loại cụm theo dãy số trên: 'set' (cùng số, kể cả 1 lá), 'run' (liên tiếp, xuôi hoặc ngược), null = không hợp lệ */
export function kindOf(vals) {
  if (!vals.length) return null; if (vals.length === 1) return 'set';
  if (vals.every(v => v === vals[0])) return 'set';
  const d = vals[1] - vals[0]; if (Math.abs(d) !== 1) return null;
  for (let i = 1; i < vals.length; i++) if (vals[i] - vals[i - 1] !== d) return null;
  return 'run';
}
/* sức mạnh cụm: nhiều lá hơn thắng; cùng số lá thì Bộ thắng Dãy; cùng loại thì số nhỏ nhất lớn hơn thắng */
export const power = vals => { const k = kindOf(vals); return k ? vals.length * 1000 + (k === 'set' ? 100 : 0) + Math.min(...vals) : -1; };
export const canBeat = (active, vals) => power(vals) > (active ? power(active.cards.map(topOf)) : -1);
/* bộ bài theo số người: 4 hoặc 2 người bỏ lá 9-10; 3 người bỏ mọi lá có số 10; 5 người đủ 45 lá */
function deckFor(n) {
  let d = PAIRS.map((_, i) => i);
  if (n === 4 || n === 2) d = d.filter(i => i !== pairId(9, 10));
  if (n === 3) d = d.filter(i => PAIRS[i][1] !== 10);
  return d;
}
export function createGame(players, opts = {}, rng = Math.random) {
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const seed = typeof rng === 'number' ? rng : (Math.random() * 2147483647) | 0;
  const rnd = typeof rng === 'function' ? rng : mulberry32(seed);
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, round: 0, phase: 'orient', winner: null, last: null, fx: [], fxId: 0,
    players: players.slice(0, 5).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, score: 0, hand: [], cap: 0, chips: 0, sns: true, hist: [] })),
    seed, _rnd: typeof rng === 'function' ? rng : null };
  s.duo = s.players.length === 2;
  const base = s.duo ? 2 : s.players.length;
  s.rounds = o.len === 0 ? 1 : base * (o.len === 2 ? 2 : 1);
  newRound(s, rnd); return s;
}
function roundRnd(s) { return s._rnd || mulberry32((s.seed | 0) + s.round * 7919 + 13); }
function newRound(s, rnd = roundRnd(s)) {
  s.round++; const n = s.players.length;
  /* 2 người: 1 chồng 44 lá chia đủ 2 vòng (vòng 2 lấy phần còn lại của chồng) */
  if (!s.duo || s.round % 2 === 1) s.pile = shuffle(deckFor(n), rnd);
  const per = s.duo ? 11 : s.pile.length / n;
  for (const p of s.players) { p.hand = s.pile.splice(0, per).map(c => ({ c, f: rnd() < .5 ? 1 : 0 })); p.cap = 0; p.chips = s.duo ? 3 : 0; p.sns = !s.duo; p.ready = false; }
  s.active = null; s.phase = 'orient'; s.res = null; s.must = null; s.bank = 0;
  if (s.round === 1) { const i = s.players.findIndex(p => p.hand.some(x => x.c === pairId(1, 2))); s.first = i < 0 ? 0 : i; }
  s.turn = (s.first + s.round - 1) % n;
  s.fx.push({ id: ++s.fxId, t: 'round', n: s.round });
}
function endRound(s, ender, why) {
  /* điểm vòng = lá đã ăn + thẻ Săn (2 người: thẻ còn lại) − lá còn trên tay; người kết thúc vòng không bị trừ */
  const rows = s.players.map(p => { const keep = s.duo ? p.chips : 0, minus = p.id === ender ? 0 : p.hand.length, gain = p.cap + (s.duo ? keep : p.chips) - minus;
    p.score += gain; p.hist.push(gain); return { id: p.id, cap: p.cap, chips: p.chips, hand: p.hand.length, minus, gain }; });
  s.res = { round: s.round, ender, why, rows };
  s.fx.push({ id: ++s.fxId, t: 'end', pid: ender, why });
  if (s.round >= s.rounds) { s.phase = 'ended'; const top = Math.max(...s.players.map(p => p.score)); s.winner = s.players.filter(p => p.score === top).map(p => p.id); }
  else if (!s.players.some(p => !p.isBot)) newRound(s);
  else { s.phase = 'scored'; s.ready = []; s.deadline = Date.now() + SCORE_MS; }
}
const nextI = (s, i) => (i + 1) % s.players.length;
function advance(s) {
  s.turn = nextI(s, s.turn);
  /* cụm trên bàn đi trọn 1 vòng không ai vượt → hết vòng, chủ cụm không bị trừ bài */
  if (!s.duo && s.active && s.players[s.turn].id === s.active.pid) return endRound(s, s.active.pid, 'circle');
}
export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  const me = P(s, pid); if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  if (s.phase === 'scored') {
    if (a.type === 'timeout') { if (Date.now() < s.deadline - 250) return { ok: false }; s.seq++; newRound(s); return { ok: true }; }
    if (a.type !== 'next' || s.ready.includes(pid)) return { ok: false };
    s.seq++; s.ready.push(pid);
    if (s.players.filter(p => !p.isBot).every(p => s.ready.includes(p.id))) newRound(s);
    return { ok: true };
  }
  if (s.phase === 'orient') {
    if (a.type !== 'orient' || me.ready) return { ok: false };
    s.seq++; if (a.flip) me.hand = me.hand.reverse().map(x => ({ c: x.c, f: 1 - x.f })); me.ready = true;
    if (s.players.every(p => p.ready)) s.phase = 'play';
    return { ok: true };
  }
  if (s.players[s.turn].id !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (a.type === 'show') {
    const i = a.i, n = a.n;
    if (!Number.isInteger(i) || !Number.isInteger(n) || n < 1 || i < 0 || i + n > me.hand.length) return { ok: false, reason: 'Chọn cụm lá liền nhau.' };
    const cards = me.hand.slice(i, i + n), vals = cards.map(topOf);
    if (!kindOf(vals)) return { ok: false, reason: 'Cụm phải cùng số (Bộ) hoặc số liên tiếp (Dãy).' };
    if (!canBeat(s.active, vals)) return { ok: false, reason: 'Cụm này chưa mạnh hơn cụm trên bàn.' };
    s.seq++; me.hand.splice(i, n);
    const took = s.active ? s.active.cards.length : 0; me.cap += took;
    s.active = { pid, cards }; s.must = null; s.last = { t: 'show', by: pid, vals, took };
    s.fx.push({ id: ++s.fxId, t: 'show', pid, n, took }); trimFx(s);
    if (!me.hand.length) { endRound(s, pid, 'empty'); return { ok: true }; }
    advance(s); return { ok: true };
  }
  if (a.type === 'scout') {
    if (s.must === pid) return { ok: false, reason: 'Bạn vừa Săn & Diễn – giờ phải Diễn.' };
    if (!s.active || !s.active.cards.length) return { ok: false, reason: 'Bàn trống – phải Diễn.' };
    if (s.duo && me.chips <= 0) return { ok: false, reason: 'Hết thẻ Săn.' };
    if (a.sns && (s.duo || !me.sns)) return { ok: false, reason: 'Săn & Diễn chỉ dùng 1 lần mỗi vòng.' };
    const at = a.at; if (!Number.isInteger(at) || at < 0 || at > me.hand.length) return { ok: false };
    s.seq++; const card = a.end === 'r' ? s.active.cards.pop() : s.active.cards.shift();
    const x = { c: card.c, f: a.flip ? 1 - card.f : card.f };
    me.hand.splice(at, 0, x);
    const owner = P(s, s.active.pid);
    if (s.duo) { me.chips--; s.bank++; } else owner.chips++;
    s.last = { t: 'scout', by: pid, from: owner.id, v: topOf(x), sns: !!a.sns };
    s.fx.push({ id: ++s.fxId, t: 'scout', pid, from: owner.id }); trimFx(s);
    if (!s.active.cards.length) s.active = null;
    if (a.sns) { me.sns = false; s.must = pid; return { ok: true }; }
    if (s.duo) return { ok: true }; /* 2 người: săn xong vẫn giữ lượt */
    advance(s); return { ok: true };
  }
  if (a.type === 'skip' && s.must === pid) {
    if (canShowAny(s, me)) return { ok: false, reason: 'Bạn diễn được mà.' };
    s.seq++; s.must = null; advance(s); return { ok: true };
  }
  if (a.type === 'stuck' && s.duo) { /* 2 người: không diễn được, hết thẻ săn → hết vòng */
    if (me.chips > 0 || canShowAny(s, me)) return { ok: false, reason: 'Bạn vẫn còn nước đi.' };
    s.seq++; endRound(s, s.active ? s.active.pid : s.players.find(p => p.id !== pid).id, 'stuck'); return { ok: true };
  }
  return { ok: false };
}
const trimFx = s => { if (s.fx.length > 20) s.fx.splice(0, s.fx.length - 20); };
/* mọi cụm liền nhau hợp lệ trên tay: {i, n, vals} */
export function segments(hand) {
  const out = [];
  for (let i = 0; i < hand.length; i++) for (let n = 1; i + n <= hand.length; n++) {
    const vals = hand.slice(i, i + n).map(topOf); if (!kindOf(vals)) break; out.push({ i, n, vals });
  }
  return out;
}
export const canShowAny = (s, me) => segments(me.hand).some(g => canBeat(s.active, g.vals));
export function actors(s) {
  if (s.phase === 'orient') return s.players.filter(p => !p.ready).map(p => p.id);
  if (s.phase === 'scored') return s.players.filter(p => !p.isBot && !s.ready.includes(p.id)).map(p => p.id);
  if (s.phase !== 'play') return [];
  return [s.players[s.turn].id];
}
export function viewFor(s, pid) {
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round, rounds: s.rounds, duo: s.duo, cur: s.phase === 'play' ? s.players[s.turn].id : null,
    active: s.active, must: s.must, bank: s.bank, res: s.res, winner: s.winner, last: s.last, fx: s.fx.slice(-6), solo: s.players.filter(p => !p.isBot).length <= 1,
    me: P(s, pid) ? pid : null, ready: s.ready || [], left: s.phase === 'scored' ? Math.max(0, s.deadline - Date.now()) : -1,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, score: p.score, n: p.hand.length, cap: p.cap, chips: p.chips, sns: p.sns, rdy: !!p.ready, hist: p.hist, hand: p.id === pid ? p.hand : null })) };
}
