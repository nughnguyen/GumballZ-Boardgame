// 🤥 Bài Nói Dối (Liar's Bar / Cheat) – thuần logic, 2–6 người. Không đụng tới trình duyệt.
// Lá bài: { id, r, s } – r = 0 là Joker, 3..15 là 3..2 (11 J, 12 Q, 13 K, 14 A, 15 2).
// Hai kiểu chơi chọn ở phòng chờ:
//  • 'bar': bộ chỉ có Q/K/A + 2 Joker, mỗi vòng chia 5 lá, có 1 "lá chủ" ngẫu nhiên.
//    Úp 1–3 lá nhận là lá chủ; người kế tin thì đánh tiếp, nghi thì bắt "Nói dối!".
//    Bắt trúng (có lá không phải lá chủ/Joker) → người nói dối bóp cò; bắt oan → người bắt bóp cò.
//    Mỗi người 1 khẩu ổ quay với 1 viên đạn ở ngăn bí mật; trúng đạn là bị loại. Người cuối còn trụ thắng.
//  • 'co' (cổ điển): 52 lá + 2 Joker chia đều. Người mở vòng chọn 1 hạng (3 → 2), mọi người
//    úp 1–4 lá nhận là hạng đó, hoặc bỏ lượt (ra khỏi vòng), hoặc bắt người vừa úp.
//    Bắt trúng → người nói dối ôm cả chồng; bắt oan → người bắt ôm. Cả bàn bỏ lượt thì dẹp chồng,
//    người úp cuối mở vòng mới. Ai hết bài mà không bị bắt trúng là thắng.
// Joker luôn tính là lá thật. Bài người khác và lá úp không bao giờ lộ trong view (trừ lúc lật khi bị bắt).
export const MAXP = 6, SHOW_MS = 4200;
export const RANK_NAME = { 0: 'Joker', 11: 'J', 12: 'Q', 13: 'K', 14: 'A', 15: '2' };
export const rname = r => RANK_NAME[r] || String(r);
export const BAR_RANKS = [12, 13, 14];
export const CO_RANKS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
export const DEFAULT_OPTS = { mode: 'bar', gun: 6, time: 30, level: 2 };
export const CHOICES = { mode: ['bar', 'co'], gun: [3, 4, 5, 6], time: [0, 20, 30, 45], level: [1, 2, 3] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const maxPlay = s => (s.opts.mode === 'bar' ? 3 : 4);
/* số bản sao mỗi hạng Q/K/A trong bộ bài kiểu bar (đủ chia 5 lá/người + 2 Joker) */
export const barCopies = n => Math.ceil((5 * n - 2) / 3);
export const sortHand = h => h.slice().sort((a, b) => (a.r || 99) - (b.r || 99) || a.s - b.s);
export const isTrueCard = (s, c) => c.r === 0 || c.r === (s.opts.mode === 'bar' ? s.table : s.claim);

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];
const byId = (s, id) => s.players.find(p => p.id === id);
const fx = (s, o) => { s.fx.push({ id: ++s.fxId, ...o }); if (s.fx.length > 30) s.fx.splice(0, s.fx.length - 30); };
const say = (s, t) => { s.log.push(t); if (s.log.length > 6) s.log.shift(); };
const stamp = s => { s.deadline = s.phase === 'show' ? Date.now() + SHOW_MS : s.opts.time ? Date.now() + s.opts.time * 1000 : 0; };
const cur = s => s.players[s.turn];
/* ai còn được hành động: bar = còn sống + còn bài; cổ điển = chưa bỏ lượt khỏi vòng */
const canAct = (s, p) => s.opts.mode === 'bar' ? p.alive && p.hand.length > 0 : !p.out;
function nextFrom(s, i) { const n = s.players.length; for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (canAct(s, s.players[j])) return j; } return i; }
/* kiểu bar: còn ai khác (ngoài p) có bài không */
const othersHaveCards = (s, p) => s.players.some(q => q !== p && q.alive && q.hand.length > 0);
/* bar: chỉ còn mình có bài mà bàn đang có người úp → buộc phải bắt */
export function mustCall(s, p) { return s.opts.mode === 'bar' && !!s.last && s.last.by !== p.id && !othersHaveCards(s, p); }
export function canPass(s, p) { return s.opts.mode === 'co' && s.claim != null && cur(s) === p; }

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, phase: 'play', fx: [], fxId: 0,
    round: 0, turn: 0, winner: null, deadline: 0, pile: [], last: null, claim: null, table: null,
    reveal: null, burn: 0, log: [],
    players: players.slice(0, MAXP).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, hand: [], alive: true, pulls: 0, bullet: 0, out: false })) };
  const n = s.players.length;
  if (o.mode === 'bar') {
    for (const p of s.players) p.bullet = 1 + Math.floor(rnd() * o.gun);
    dealBarRound(s, Math.floor(rnd() * n), rnd);
  } else {
    const deck = []; let id = 0;
    for (const r of CO_RANKS) for (let su = 0; su < 4; su++) deck.push({ id: id++, r, s: su });
    deck.push({ id: id++, r: 0, s: 0 }, { id: id++, r: 0, s: 1 });
    shuffle(deck, rnd);
    const per = n <= 4 ? 13 : Math.floor(54 / n);
    for (const p of s.players) p.hand = sortHand(deck.splice(0, per));
    s.burn = deck.length; s.round = 1; s.turn = Math.floor(rnd() * n); stamp(s);
  }
  return s;
}

/* chia 1 vòng kiểu bar: 5 lá mỗi người còn sống, chọn lá chủ mới */
function dealBarRound(s, startIdx, rnd = Math.random) {
  const alive = s.players.filter(p => p.alive), copies = barCopies(alive.length), deck = []; let id = 0;
  for (const r of BAR_RANKS) for (let i = 0; i < copies; i++) deck.push({ id: id++, r, s: i % 4 });
  deck.push({ id: id++, r: 0, s: 0 }, { id: id++, r: 0, s: 1 });
  shuffle(deck, rnd);
  for (const p of s.players) p.hand = p.alive ? sortHand(deck.splice(0, 5)) : [];
  s.round++; s.table = pick(BAR_RANKS, rnd); s.pile = []; s.last = null; s.reveal = null; s.phase = 'play';
  s.turn = startIdx % s.players.length;
  while (!s.players[s.turn].alive) s.turn = (s.turn + 1) % s.players.length;
  fx(s, { t: 'round', r: s.table }); stamp(s);
}
/* mở 1 vòng kiểu cổ điển, người lead đi đầu và chọn hạng */
function openClassicRound(s, leadIdx) {
  s.claim = null; s.last = null; s.reveal = null; s.round++;
  for (const p of s.players) p.out = false;
  s.turn = leadIdx % s.players.length; s.phase = 'play';
  fx(s, { t: 'round' }); stamp(s);
}
function win(s, ids) { s.phase = 'ended'; s.winner = ids; s.deadline = 0; fx(s, { t: 'win', ids }); }

function doPlay(s, p, ids, claim) {
  const cards = ids.map(id => p.hand.find(c => c.id === id));
  p.hand = p.hand.filter(c => !ids.includes(c.id));
  if (s.opts.mode === 'co' && s.claim == null) s.claim = claim;
  s.pile.push(...cards);
  s.last = { by: p.id, n: cards.length, cards };
  const r = s.opts.mode === 'bar' ? s.table : s.claim;
  fx(s, { t: 'play', by: p.id, n: cards.length, r });
  say(s, { t: 'play', by: p.id, n: cards.length, r });
  s.turn = nextFrom(s, s.turn); stamp(s);
}

function doCall(s, p) {
  const L = s.last, liar = byId(s, L.by);
  const lie = L.cards.some(c => !isTrueCard(s, c));
  const loser = lie ? liar : p;
  s.reveal = { by: p.id, target: L.by, cards: L.cards, lie, loser: loser.id, r: s.opts.mode === 'bar' ? s.table : s.claim };
  if (s.opts.mode === 'bar') {
    loser.pulls++;
    const hit = loser.pulls >= loser.bullet;
    s.reveal.hit = hit; s.reveal.pulls = loser.pulls;
    if (hit) { loser.alive = false; loser.hand = []; }
  } else {
    s.reveal.took = s.pile.length;
    loser.hand = sortHand([...loser.hand, ...s.pile]); s.pile = [];
  }
  fx(s, { t: 'call', by: p.id, target: L.by, lie, loser: loser.id, hit: s.reveal.hit });
  say(s, { t: 'call', by: p.id, target: L.by, lie, loser: loser.id, hit: s.reveal.hit, took: s.reveal.took });
  s.phase = 'show'; stamp(s);
}

/* hết màn lật bài: xử lý hậu quả rồi sang vòng mới (hoặc hết ván) */
function afterShow(s) {
  const R = s.reveal; if (!R) return;
  if (s.opts.mode === 'bar') {
    const alive = s.players.filter(p => p.alive);
    if (alive.length <= 1) return win(s, alive.map(p => p.id));
    const li = s.players.findIndex(p => p.id === R.loser), lo = s.players[li];
    return dealBarRound(s, lo.alive ? li : nextFrom(s, li));
  }
  /* cổ điển: bị bắt oan mà người bị bắt đã hết bài → người đó thắng */
  const tgt = byId(s, R.target);
  if (!R.lie && !tgt.hand.length) return win(s, [tgt.id]);
  const lead = R.lie ? R.by : R.target;
  openClassicRound(s, s.players.findIndex(p => p.id === lead));
}

function doPass(s, p) {
  p.out = true;
  fx(s, { t: 'pass', by: p.id }); say(s, { t: 'pass', by: p.id });
  const L = byId(s, s.last.by);
  if (s.players.every(q => q === L || q.out)) {
    /* cả bàn bỏ lượt: dẹp chồng, người úp cuối mở vòng mới (hết bài thì thắng luôn) */
    s.burn += s.pile.length; s.pile = [];
    if (!L.hand.length) return win(s, [L.id]);
    say(s, { t: 'clear', by: L.id });
    return openClassicRound(s, s.players.indexOf(L));
  }
  s.turn = nextFrom(s, s.turn); stamp(s);
}

/* cổ điển: người úp trước đã hết bài, người kế không bắt → người đó thắng */
function coWin(s) {
  if (s.opts.mode !== 'co' || !s.last) return false;
  const L = byId(s, s.last.by);
  if (L.hand.length) return false;
  win(s, [L.id]); return true;
}
/* hết giờ: máy chủ đánh hộ 1 nước ít rủi ro */
function autoMove(s, p) {
  if (mustCall(s, p)) return doCall(s, p);
  if (s.opts.mode === 'co') {
    if (s.claim != null) { if (coWin(s)) return; return doPass(s, p); }
    const c = p.hand.find(x => x.r) || p.hand[0];
    return doPlay(s, p, [c.id], c.r || 3);
  }
  const t = p.hand.find(c => isTrueCard(s, c)) || p.hand[0];
  doPlay(s, p, [t.id]);
}

export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const me = byId(s, pid);
  if (a.type === 'timeout') {
    if (!me || !s.deadline || Date.now() < s.deadline - 300) return { ok: false };
    s.seq++;
    if (s.phase === 'show') afterShow(s); else autoMove(s, cur(s));
    return { ok: true };
  }
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'ok') {
    if (s.phase !== 'show') return { ok: false };
    s.seq++; afterShow(s); return { ok: true };
  }
  if (s.phase !== 'play') return { ok: false, reason: 'Đang lật bài…' };
  if (cur(s) !== me) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (a.type === 'call') {
    if (!s.last || s.last.by === pid) return { ok: false, reason: 'Chưa có ai để bắt.' };
    s.seq++; doCall(s, me); return { ok: true };
  }
  if (a.type === 'pass') {
    if (!canPass(s, me)) return { ok: false, reason: 'Không bỏ lượt được.' };
    s.seq++; if (coWin(s)) return { ok: true }; doPass(s, me); return { ok: true };
  }
  if (a.type === 'play') {
    const ids = Array.isArray(a.ids) ? [...new Set(a.ids)] : [];
    if (!ids.length || ids.length > maxPlay(s)) return { ok: false, reason: `Úp 1–${maxPlay(s)} lá.` };
    if (!ids.every(id => me.hand.some(c => c.id === id))) return { ok: false, reason: 'Không có lá đó.' };
    if (mustCall(s, me)) return { ok: false, reason: 'Chỉ còn bạn có bài – phải bắt!' };
    if (s.opts.mode === 'co' && s.claim == null && !CO_RANKS.includes(+a.claim)) return { ok: false, reason: 'Chọn hạng bài để nhận.' };
    s.seq++; if (coWin(s)) return { ok: true }; doPlay(s, me, ids, +a.claim); return { ok: true };
  }
  return { ok: false };
}

export function actors(s) {
  if (s.phase === 'play') return [cur(s).id];
  if (s.phase === 'show') { const b = s.players.find(p => p.isBot); return b ? [b.id] : []; }
  return [];
}

export function viewFor(s, pid) {
  const me = byId(s, pid), show = s.phase === 'show' || s.phase === 'ended';
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round,
    table: s.table, claim: s.claim, pileN: s.pile.length, burn: s.burn,
    cur: s.phase === 'play' ? cur(s).id : null,
    last: s.last ? { by: s.last.by, n: s.last.n } : null,
    reveal: show && s.reveal ? s.reveal : null,
    left: s.deadline ? Math.max(0, s.deadline - Date.now()) : -1,
    winner: s.winner, fx: s.fx.slice(-12), log: s.log, solo: s.players.filter(p => !p.isBot).length <= 1,
    me: me ? pid : null, hand: me ? me.hand : [], must: me ? mustCall(s, me) : false,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, n: p.hand.length, alive: p.alive,
      pulls: p.pulls, out: p.out, bullet: s.phase === 'ended' || !p.alive ? p.bullet : undefined })) };
}
