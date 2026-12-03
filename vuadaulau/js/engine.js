// 💀 Vua Đầu Lâu (Skull King) – thuần logic, 2–8 người. Không đụng tới trình duyệt.
// Bộ bài 74 lá, id 0..73:
//   0..55  lá số: chất = floor(c/14) – 0 Vẹt, 1 Bản đồ, 2 Rương báu, 3 Cờ đen (chủ); số = c%14 + 1 (1–14)
//   56..60 hải tặc (5 người, mỗi người một năng lực riêng)
//   61 Nữ Hổ (đánh như hải tặc hoặc như cờ trắng, do người đánh chọn)
//   62 Vua Đầu Lâu · 63..64 Tiên cá (2 lá) · 65..69 Cờ trắng (5 lá)
//   70..71 Chiến lợi phẩm (như cờ trắng, kết đồng minh với người ăn ván) – chỉ ở bàn nâng cao
//   72 Thuỷ quái (huỷ ván) · 73 Cá voi trắng (nuốt hết lá đặc biệt) – chỉ ở bàn nâng cao
// Luật vòng: vòng r chia r lá mỗi người; đầu vòng cả bàn cùng cược số ván mình sẽ ăn;
// đánh từng ván, phải theo chất dẫn nếu có trên tay (lá đặc biệt đánh lúc nào cũng được).
// Tính điểm cuối vòng: cược đúng thì +20 mỗi ván cược (cược 0 đúng thì +10 × số lá vòng đó),
// cược sai thì −10 mỗi ván lệch; cộng thêm điểm thưởng chỉ khi cược đúng.
export const SUITS = ['g', 'p', 'y', 'k'];
export const SUIT_NAME = { g: 'Vẹt', p: 'Bản đồ', y: 'Rương báu', k: 'Cờ đen' };
export const SUIT_EMOJI = { g: '🦜', p: '🗺️', y: '💰', k: '🏴' };
export const PIRATES = [
  { n: 'Cô Hồng', t: 'Ăn ván bằng lá này: chọn ai dẫn ván sau (kể cả mình).' },
  { n: 'Gã Tráo Bài', t: 'Ăn ván bằng lá này: rút 2 lá từ chồng bài thừa rồi bỏ 2 lá trên tay.' },
  { n: 'Lão Cá Cược', t: 'Ăn ván bằng lá này: cược thêm 0, 10 hoặc 20 điểm – cuối vòng cược đúng thì được, sai thì mất.' },
  { n: 'Bà Tiên Tri', t: 'Ăn ván bằng lá này: xem lén chồng bài thừa của vòng này.' },
  { n: 'Gã Khổng Lồ', t: 'Ăn ván bằng lá này: sửa số cược của mình thêm 1, bớt 1 hoặc giữ nguyên.' },
];
export const kindOf = c => c < 56 ? 'n' : c <= 60 ? 'P' : c === 61 ? 'T' : c === 62 ? 'S' : c <= 64 ? 'M' : c <= 69 ? 'E' : c <= 71 ? 'L' : c === 72 ? 'K' : 'W';
export const suitOf = c => c < 56 ? SUITS[Math.floor(c / 14)] : null;
export const rankOf = c => c < 56 ? (c % 14) + 1 : 0;
export function cardName(c, as) {
  const k = kindOf(c);
  if (k === 'n') return `${rankOf(c)} ${SUIT_NAME[suitOf(c)]}`;
  if (k === 'P') return PIRATES[c - 56].n;
  if (k === 'T') return `Nữ Hổ${as === 'escape' ? ' (cờ trắng)' : as === 'pirate' ? ' (hải tặc)' : ''}`;
  if (k === 'S') return 'Vua Đầu Lâu';
  if (k === 'M') return 'Tiên cá';
  if (k === 'E') return 'Cờ trắng';
  if (k === 'L') return 'Chiến lợi phẩm';
  if (k === 'K') return 'Thuỷ quái';
  return 'Cá voi trắng';
}
export const SCORE_MS = 15000;
export const DEFAULT_OPTS = { level: 2, adv: 1, abil: 1, rounds: 10 };
export const CHOICES = { level: [1, 2, 3], adv: [0, 1], abil: [0, 1], rounds: [5, 10] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
// Lá Nữ Hổ và Chiến lợi phẩm "hóa thân": Nữ Hổ theo lựa chọn lúc đánh, Chiến lợi phẩm luôn là cờ trắng.
const effKind = pl => { const k = kindOf(pl.c); if (k === 'T') return pl.as === 'escape' ? 'E' : 'P'; if (k === 'L') return 'E'; return k; };
// Chất dẫn = chất của lá số đầu tiên trong ván; ván toàn lá đặc biệt thì không có chất dẫn.
export function leadSuitOf(plays) {
  for (const pl of plays) { const e = effKind(pl); if (e === 'n') return suitOf(pl.c); if (e !== 'E') return null; }
  return null;
}
/* Ai ăn ván: trả { idx } (chỉ số trong plays), hoặc { idx: null, whale/kraken, leadIdx } khi ván bị huỷ/nuốt.
   Thứ tự sức mạnh: Cá voi trắng nuốt hết lá đặc biệt (chỉ lá số còn ăn được) → Tiên cá bắt Vua →
   Vua bắt hải tặc → hải tặc (lá đầu tiên) → Tiên cá → Cờ đen cao nhất → chất dẫn cao nhất →
   ván toàn cờ trắng thì người đánh đầu ăn. Thuỷ quái huỷ ván, người lẽ ra ăn sẽ dẫn ván sau. */
export function trickWinner(plays) {
  const eff = plays.map(effKind), first = k => eff.indexOf(k);
  const kI = first('K'), wI = first('W');
  if (wI >= 0 && (kI < 0 || wI > kI)) {
    let best = -1;
    plays.forEach((p, i) => { if (eff[i] === 'n' && (best < 0 || rankOf(p.c) > rankOf(plays[best].c))) best = i; });
    return { idx: best < 0 ? null : best, whale: true, leadIdx: best < 0 ? wI : best };
  }
  let idx;
  if (first('S') >= 0) idx = first('M') >= 0 ? first('M') : first('S');
  else if (first('P') >= 0) idx = first('P');
  else if (first('M') >= 0) idx = first('M');
  else {
    const nums = plays.map((p, i) => i).filter(i => eff[i] === 'n');
    const trump = nums.filter(i => suitOf(plays[i].c) === 'k');
    const ls = leadSuitOf(plays);
    const pool = trump.length ? trump : ls ? nums.filter(i => suitOf(plays[i].c) === ls) : nums;
    idx = pool.length ? pool.reduce((b, i) => rankOf(plays[i].c) > rankOf(plays[b].c) ? i : b, pool[0]) : 0;
  }
  if (kI >= 0) return { idx: null, kraken: true, leadIdx: idx };
  return { idx };
}
/* Điểm thưởng của một ván – chỉ cộng vào cuối vòng khi người ăn ván cược đúng. */
export function trickBonus(plays, winIdx, res) {
  let b = 0;
  for (const p of plays) if (effKind(p) === 'n' && rankOf(p.c) === 14) b += suitOf(p.c) === 'k' ? 20 : 10;
  if (winIdx == null || (res && res.whale)) return b;
  const w = effKind(plays[winIdx]);
  if (w === 'M' && plays.some(p => effKind(p) === 'S')) b += 40;
  if (w === 'S') b += 30 * plays.filter(p => effKind(p) === 'P').length;
  if (w === 'P') b += 20 * plays.filter(p => effKind(p) === 'M').length;
  return b;
}
export function canPlay(hand, plays, c) {
  if (!hand.includes(c)) return false;
  if (kindOf(c) !== 'n') return true;
  const ls = leadSuitOf(plays);
  if (!ls || suitOf(c) === ls) return true;
  return !hand.some(x => kindOf(x) === 'n' && suitOf(x) === ls);
}
export const cardsPerRound = (s, r) => Math.min(r, Math.floor((s.opts.adv ? 74 : 70) / s.players.length), 10);
export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, round: 0, phase: 'bid', step: null, log: [], winner: null, last: null,
    players: players.slice(0, 8).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, score: 0, hand: [], bid: null, won: 0, bonus: 0, wager: 0, loot: [], hist: [] })) };
  s.first = Math.floor(rnd() * s.players.length);
  newRound(s, rnd);
  return s;
}
function newRound(s, rnd = Math.random) {
  s.round++;
  const deck = shuffle(Array.from({ length: s.opts.adv ? 74 : 70 }, (_, i) => i), rnd), n = cardsPerRound(s, s.round);
  for (const p of s.players) { p.hand = deck.splice(0, n).sort((a, b) => a - b); p.bid = null; p.won = 0; p.bonus = 0; p.wager = 0; p.loot = []; }
  s.spare = deck; s.plays = []; s.phase = 'bid'; s.step = null; s.trick = 0; s.peek = {}; s.res = null;
  s.lead = (s.first + s.round - 1) % s.players.length; s.turn = s.lead; s.lastTrick = null;
}
function endTrick(s) {
  const plays = s.plays, res = trickWinner(plays);
  let winId = null, nextId;
  if (res.idx != null) {
    winId = plays[res.idx].pid;
    const w = P(s, winId);
    w.won++; w.bonus += trickBonus(plays, res.idx, res);
    for (const pl of plays) if (kindOf(pl.c) === 'L' && pl.pid !== winId) { P(s, pl.pid).loot.push(winId); w.loot.push(pl.pid); }
    nextId = winId;
  } else nextId = plays[res.leadIdx].pid;
  s.lastTrick = { plays, win: winId, kraken: !!res.kraken, whale: !!res.whale, trick: s.trick };
  s.trick++; s.plays = []; s.lead = s.players.findIndex(p => p.id === nextId); s.turn = s.lead;
  const wp = res.idx != null ? plays[res.idx] : null;
  if (s.opts.abil && wp && kindOf(wp.c) === 'P' && !res.whale) {
    const a = wp.c - 56;
    if (a === 3) { s.peek[winId] = s.spare.slice(); }
    else if (a !== 1 || s.spare.length >= 2) { s.step = { k: a, pid: winId }; return; }
  }
  afterTrick(s);
}
function afterTrick(s) {
  s.step = null;
  if (s.players.every(p => !p.hand.length)) endRound(s);
}
/* Điểm vòng – hàm thuần để test được trực tiếp: players là [{bid, won, bonus, wager, loot:[ids], score, hist}],
   n = số lá chia ở vòng này, byId tra người chơi theo id để tính đồng minh. */
export function scoreRound(players, n, byId) {
  const rows = [];
  for (const p of players) {
    const ok = p.bid === p.won;
    let pts = p.bid === 0 ? (ok ? 10 * n : -10 * n) : ok ? 20 * p.bid : -10 * Math.abs(p.bid - p.won);
    let bonus = 0;
    if (ok) {
      bonus = p.bonus;
      for (const q of p.loot || []) { const ally = byId(q); if (ally && ally.bid === ally.won) bonus += 20; }
    }
    if (p.wager) pts += ok ? p.wager : -p.wager;
    p.score += pts + bonus; p.hist.push(pts + bonus);
    rows.push({ id: p.id, bid: p.bid, won: p.won, pts, bonus, ok });
  }
  return rows;
}
function endRound(s) {
  const n = cardsPerRound(s, s.round);
  const res = scoreRound(s.players, n, id => P(s, id));
  s.res = { round: s.round, rows: res };
  if (s.round >= s.opts.rounds) {
    s.phase = 'ended';
    const top = Math.max(...s.players.map(p => p.score));
    s.winner = s.players.filter(p => p.score === top).map(p => p.id);
  } else if (!s.players.some(p => !p.isBot)) newRound(s);
  else { s.phase = 'scored'; s.ready = []; s.deadline = Date.now() + SCORE_MS; }
}
export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  const me = P(s, pid);
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  if (s.phase === 'scored') {
    if (a.type === 'timeout') { if (Date.now() < s.deadline - 250) return { ok: false }; s.seq++; newRound(s); return { ok: true }; }
    if (a.type !== 'next' || s.ready.includes(pid)) return { ok: false };
    s.seq++; s.ready.push(pid);
    if (s.players.filter(p => !p.isBot).every(p => s.ready.includes(p.id))) newRound(s);
    return { ok: true };
  }
  if (s.phase === 'bid') {
    if (a.type !== 'bid' || me.bid != null) return { ok: false, reason: 'Bạn cược rồi.' };
    const n = cardsPerRound(s, s.round);
    if (!Number.isInteger(a.n) || a.n < 0 || a.n > n) return { ok: false, reason: `Cược từ 0 tới ${n}.` };
    s.seq++; me.bid = a.n;
    if (s.players.every(p => p.bid != null)) s.phase = 'play';
    return { ok: true };
  }
  if (s.step) {
    const st = s.step;
    if (st.pid !== pid || a.type !== 'abil') return { ok: false, reason: 'Chờ người thắng ván dùng năng lực.' };
    if (st.k === 0) {
      const i = s.players.findIndex(p => p.id === a.to);
      if (i < 0) return { ok: false };
      s.lead = s.turn = i;
    } else if (st.k === 1) {
      if (!st.drawn) {
        me.hand.push(...s.spare.splice(0, 2));
        me.hand.sort((x, y) => x - y);
        st.drawn = 1; s.seq++;
        return { ok: true };
      }
      const d = Array.isArray(a.drop) ? a.drop : [];
      if (d.length !== 2 || d[0] === d[1] || !d.every(c => me.hand.includes(c))) return { ok: false, reason: 'Chọn đúng 2 lá để bỏ.' };
      me.hand = me.hand.filter(c => !d.includes(c));
      s.spare.push(...d);
    } else if (st.k === 2) {
      if (![0, 10, 20].includes(a.v)) return { ok: false };
      me.wager += a.v;
    } else if (st.k === 4) {
      if (![-1, 0, 1].includes(a.v) || me.bid + a.v < 0) return { ok: false };
      me.bid += a.v;
    } else return { ok: false };
    s.seq++; s.last = { t: 'abil', by: pid, k: st.k, v: a.v, to: a.to };
    afterTrick(s);
    return { ok: true };
  }
  if (s.phase !== 'play') return { ok: false };
  if (s.players[s.turn].id !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (a.type !== 'play' || !canPlay(me.hand, s.plays, a.c)) return { ok: false, reason: 'Phải đánh theo chất đang dẫn (lá đặc biệt thì lúc nào cũng được).' };
  const as = kindOf(a.c) === 'T' ? (a.as === 'escape' ? 'escape' : 'pirate') : undefined;
  s.seq++;
  me.hand = me.hand.filter(c => c !== a.c);
  s.plays.push({ pid, c: a.c, as });
  if (s.plays.length === s.players.length) endTrick(s);
  else s.turn = (s.turn + 1) % s.players.length;
  return { ok: true };
}
export function actors(s) {
  if (s.phase === 'bid') return s.players.filter(p => p.bid == null).map(p => p.id);
  if (s.phase === 'scored') return s.players.filter(p => !p.isBot && !s.ready.includes(p.id)).map(p => p.id);
  if (s.phase !== 'play') return [];
  if (s.step) return [s.step.pid];
  return [s.players[s.turn].id];
}
export function viewFor(s, pid) {
  const bidDone = s.phase !== 'bid';
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round, cards: cardsPerRound(s, s.round), trick: s.trick,
    cur: s.phase === 'play' && !s.step ? s.players[s.turn].id : null,
    step: s.step ? { k: s.step.k, pid: s.step.pid, drawn: !!s.step.drawn } : null,
    plays: s.plays, lastTrick: s.lastTrick, res: s.res, winner: s.winner, last: s.last, me: P(s, pid) ? pid : null, solo: s.players.filter(p =>!p.isBot).length <= 1,
    ready: s.ready || [], left: s.phase === 'scored' ? Math.max(0, s.deadline - Date.now()) : -1,
    peek: s.peek && s.peek[pid] ? s.peek[pid] : null, leadSuit: leadSuitOf(s.plays),
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, score: p.score, n: p.hand.length, won: p.won,
      bid: bidDone || p.id === pid ? p.bid : p.bid != null ? -1 : null, wager: p.wager, hist: p.hist,
      hand: p.id === pid ? p.hand : null })) };
}
