// 🐺 Sói Đồng Cỏ — luật chơi (engine thuần, không đụng DOM, chạy
// được ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (2–10 người, khoảng 10 phút, mỗi người 3 mạng ❤️):
// - Mỗi người cầm 1 lá bài dán trên trán: thấy lá của mọi người
//   khác, không thấy lá của chính mình.
// - Lần lượt hô một con số: đoán tổng tất cả các lá trên bàn (kể
//   cả lá của mình) ít nhất là bấy nhiêu. Người sau phải hô cao
//   hơn số vừa hô, hoặc hô "🐺 SÓI!" nếu nghĩ người trước hô lố.
// - Hô SÓI thì lật hết bài cộng lại: tổng nhỏ hơn số đã hô thì
//   người hô số mất 1 mạng; tổng bằng hoặc lớn hơn thì người hô
//   SÓI mất 1 mạng. Hết mạng thì bị loại.
// - Người vừa mất mạng hô trước ở vòng sau (nếu bị loại thì người
//   kế tiếp còn trong ván hô trước). Người cuối cùng còn lại thắng.
// - Bộ bài 36 lá: số 20×1, 15×2, 10×3, 5×4, 4×4, 3×4, 2×4, 1×4,
//   0×4, -5×2, -10×1 và 3 lá đặc biệt mỗi loại 1 lá:
//   ❓ Bốc thêm — khi lật bài, bốc 1 lá số từ chồng bài thay cho
//      lá này (bốc tới khi được lá số, lá đặc biệt bốc phải thì
//      bỏ sang một bên không tính).
//   🌙 Trăng — lá số lớn nhất trên bàn tính là 0.
//   ✖2 Nhân đôi — nhân đôi tổng, tính sau cùng.
// - Thứ tự tính khi lật bài: ❓ bốc thay trước, rồi 🌙 cho lá số
//   lớn nhất thành 0, cộng tổng, cuối cùng ✖2 nhân đôi tổng.
// - Hết mỗi vòng xào lại cả bộ bài 36 lá rồi phát vòng mới.
// - Số hô là số nguyên, hô âm được (bàn toàn lá âm thì tổng âm).
// - Mọi xào bài dùng LCG lưu trong state: cùng một dãy hành động
//   thì mọi máy cho kết quả giống hệt nhau.
//
// GIẤU BÀI: viewFor(s, pid) giấu lá trên trán của chính pid và thứ
// tự chồng bài. Ngoại lệ chơi chung máy: nếu ván có người chơi
// cùng máy (local) thì view của máy chủ chứa đủ lá của mọi người
// trên cùng thiết bị để giao diện che/mở theo lượt (đưa máy cho
// người tới lượt); bot không dùng ngoại lệ này, bot chỉ nhìn lá
// của người khác (xem bot.js).
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; dựa trên view cuối ván
// v + summary sum):
// - sdc-win: thắng 1 ván (w).
// - sdc-wolf: thắng ván và hô SÓI bắt đúng ít nhất 3 lần
//   (w && sum.challengeWins >= 3).
// - sdc-clean: thắng ván mà không mất mạng nào (w && sum.livesLost === 0).
// - sdc-crowd: thắng ván 8 người trở lên (w && v.players.length >= 8).
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 10;
export const DECK_SIZE = 36;
export const DEFAULT_OPTS = { lives: 3 }; /* mạng mỗi người */
export const CHOICES = { lives: [2, 3, 5] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);

/* lá bài mã hoá dạng chuỗi: '20' '15' ... '0' '-5' '-10' '?' 'moon' 'x2' */
export const SPECIALS = {
  '?': { name: 'Bốc thêm', icon: '❓', desc: 'Khi lật bài, bốc 1 lá số từ chồng bài thay cho lá này.' },
  moon: { name: 'Trăng', icon: '🌙', desc: 'Lá số lớn nhất trên bàn tính là 0.' },
  x2: { name: 'Nhân đôi', icon: '✖2', desc: 'Nhân đôi tổng, tính sau cùng.' },
};
export const isSpecial = c => c === '?' || c === 'moon' || c === 'x2';
export const cardValue = c => (isSpecial(c) ? null : parseInt(c, 10));
export const cardLabel = c => (c === '?' ? '❓' : c === 'moon' ? '🌙' : c === 'x2' ? '✖2' : String(c));
const COMPOSITION = [
  ['20', 1], ['15', 2], ['10', 3], ['5', 4], ['4', 4], ['3', 4],
  ['2', 4], ['1', 4], ['0', 4], ['-5', 2], ['-10', 1],
  ['?', 1], ['moon', 1], ['x2', 1],
];
export function buildDeck() {
  const d = [];
  for (const [c, k] of COMPOSITION) for (let i = 0; i < k; i++) d.push(c);
  return d;
}
export const DECK_COUNTS = Object.fromEntries(COMPOSITION);

/* LCG lưu trong state: mọi lần xào bài đều qua đây */
function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
function shuffleWith(s, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 40) s.log.shift(); };
export const alive = s => s.players.filter(p => !p.out && p.lives > 0);
/* người còn trong ván kế tiếp sau ghế fromId (theo vòng ghế) */
function nextAlive(s, fromId) {
  const n = s.players.length;
  let idx = s.players.findIndex(p => p.id === fromId);
  for (let step = 0; step < n; step++) {
    idx = (idx + 1) % n;
    const p = s.players[idx];
    if (!p.out && p.lives > 0) return p;
  }
  return null;
}

/* phát vòng mới: xào lại cả bộ 36 lá, mỗi người còn trong ván 1 lá */
function startRound(s, starterId) {
  s.round++;
  s.deck = shuffleWith(s, buildDeck());
  for (const p of s.players) p.card = (!p.out && p.lives > 0) ? s.deck.pop() : null;
  s.bid = null;
  s.reveal = null;
  s.phase = 'bidding';
  const starter = pOf(s, starterId);
  s.turn = (starter && !starter.out && starter.lives > 0)
    ? starter.id
    : (nextAlive(s, starterId) || alive(s)[0] || {}).id || null;
  s.starter = s.turn;
  const sp = pOf(s, s.turn);
  pushLog(s, `🐺 Vòng ${s.round}: phát bài mới, ${sp ? sp.name : '—'} hô trước!`);
}

export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  if (optOk('lives', opts.lives)) o.lives = opts.lives;
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'bidding', opts: o,
    players: players.map(p => ({
      id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null,
      lives: o.lives, out: false, card: null,
      bids: 0, challenges: 0, challengeWins: 0, livesLost: 0,
    })),
    deck: [], round: 0, turn: null, starter: null, bid: null, reveal: null,
    lastEvent: null, winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: Date.now(), endedAt: null, log: [],
  };
  /* người hô trước vòng đầu: bốc ghế ngẫu nhiên bằng RNG của state */
  const first = s.players[Math.floor(nextRand(s) * s.players.length)];
  pushLog(s, `🌙 Sói Đồng Cỏ: ${s.players.length} người, mỗi người ${o.lives} mạng. Thấy bài người khác, không thấy bài mình!`);
  startRound(s, first ? first.id : null);
  return s;
}

/* ai có thể hành động: người tới lượt hô/bắt; lúc lật bài thì mọi
   người còn trong ván đều bấm vòng tiếp theo được (để hẹn bot) */
export function actors(s) {
  if (!s || s.phase === 'ended') return [];
  if (s.phase === 'reveal') return alive(s).map(p => p.id);
  return s.turn ? [s.turn] : [];
}

/* tính tổng khi lật bài. Trả về chi tiết để giao diện hiện cách tính.
   cards: {pid: lá}. deck: chồng bài còn lại (bốc cho lá ❓). */
export function resolveTotal(cards, deck) {
  const entries = Object.entries(cards).filter(([, c]) => c != null);
  const drawn = {};
  const values = {};
  let moon = false, doubled = false;
  const rest = (deck || []).slice();
  for (const [pid, c] of entries) {
    if (c === '?') {
      /* bốc tới khi được lá số; lá đặc biệt bốc phải bỏ sang một bên */
      let d = null;
      while (rest.length) { const x = rest.pop(); if (!isSpecial(x)) { d = x; break; } }
      drawn[pid] = d;
      values[pid] = d == null ? 0 : cardValue(d);
    } else if (c === 'moon') { moon = true; values[pid] = 0; }
    else if (c === 'x2') { doubled = true; values[pid] = 0; }
    else values[pid] = cardValue(c);
  }
  let moonZeroed = null;
  if (moon) {
    /* lá số lớn nhất trên bàn (kể cả lá ❓ vừa bốc) tính là 0 */
    let best = null;
    for (const [pid] of entries) {
      if (cards[pid] === 'moon' || cards[pid] === 'x2') continue;
      if (best == null || values[pid] > values[best]) best = pid;
    }
    if (best != null) { moonZeroed = { pid: best, value: values[best] }; values[best] = 0; }
  }
  const sum = Object.values(values).reduce((a, b) => a + b, 0);
  const total = doubled ? sum * 2 : sum;
  return { values, drawn, moon, moonZeroed, doubled, sum, total, deckLeft: rest };
}

function endGame(s, winner, reason) {
  s.phase = 'ended';
  s.winner = winner;
  s.winnerIds = winner ? [winner] : [];
  s.losers = s.players.filter(p => p.id !== winner).map(p => p.id);
  s.endReason = reason;
  s.endedAt = Date.now();
  s.final = { summary: {} };
  for (const p of s.players) {
    s.final.summary[p.id] = {
      lives: p.lives, livesLost: p.livesLost, bids: p.bids,
      challenges: p.challenges, challengeWins: p.challengeWins,
      rounds: s.round, timeMs: s.endedAt - s.startedAt,
    };
  }
  const w = winner ? pOf(s, winner) : null;
  pushLog(s, w ? `🏆 ${w.name} là người cuối cùng còn lại — thắng ván Sói Đồng Cỏ!` : '🏁 Ván kết thúc.', 'win');
}

function doBid(s, pid, value) {
  const p = pOf(s, pid);
  p.bids++;
  s.bid = { value, pid };
  s.lastEvent = { type: 'bid', pid, value, seq: s.seq };
  pushLog(s, `🗣️ ${p.name} hô ${value}.`);
  const nx = nextAlive(s, pid);
  s.turn = nx ? nx.id : pid;
}

function doChallenge(s, pid) {
  const challenger = pOf(s, pid);
  const bidder = pOf(s, s.bid.pid);
  challenger.challenges++;
  const cards = {};
  for (const p of alive(s)) cards[p.id] = p.card;
  const r = resolveTotal(cards, s.deck);
  s.deck = r.deckLeft;
  const bidderWrong = r.total < s.bid.value;
  const loser = bidderWrong ? bidder : challenger;
  if (bidderWrong) challenger.challengeWins++;
  loser.lives--;
  loser.livesLost++;
  if (loser.lives <= 0) loser.out = true;
  s.reveal = {
    round: s.round, cards, drawn: r.drawn, values: r.values,
    moon: r.moon, moonZeroed: r.moonZeroed, doubled: r.doubled,
    sum: r.sum, total: r.total,
    bid: { ...s.bid }, challenger: pid, loser: loser.id,
    livesAfter: Object.fromEntries(s.players.map(p => [p.id, p.lives])),
  };
  s.lastEvent = { type: 'challenge', pid, loser: loser.id, total: r.total, seq: s.seq };
  s.phase = 'reveal';
  s.turn = null;
  pushLog(s, `🐺 ${challenger.name} hô SÓI! Tổng thật là ${r.total} (đã hô ${s.bid.value}) — ${loser.name} mất 1 mạng${loser.out ? ' và bị loại' : ''}!`, 'wolf');
}

function doNext(s) {
  const a = alive(s);
  if (a.length <= 1) { endGame(s, a[0] ? a[0].id : null, 'last'); return; }
  /* người vừa mất mạng hô trước; bị loại thì người kế tiếp hô trước */
  const loserId = s.reveal ? s.reveal.loser : s.starter;
  startRound(s, loserId);
}

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const p = pOf(s, pid);
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'resign') {
    if (p.out) return { ok: false, reason: 'Bạn đã bị loại rồi.' };
    p.out = true;
    p.lives = 0;
    p.card = null;
    s.seq++;
    pushLog(s, `🏳️ ${p.name} xin thua.`, 'out');
    const a2 = alive(s);
    if (a2.length <= 1) { endGame(s, a2[0] ? a2[0].id : null, 'last'); return { ok: true }; }
    if (s.phase === 'bidding') {
      if (s.bid && s.bid.pid === pid) s.bid = null; /* số hô của người xin thua bị huỷ */
      if (s.turn === pid) { const nx = nextAlive(s, pid); s.turn = nx ? nx.id : null; }
    }
    return { ok: true };
  }
  if (p.out || p.lives <= 0) return { ok: false, reason: 'Bạn đã bị loại rồi.' };
  if (a.type === 'next') {
    if (s.phase !== 'reveal') return { ok: false, reason: 'Chưa lật bài xong.' };
    s.seq++;
    doNext(s);
    return { ok: true };
  }
  if (s.phase !== 'bidding') return { ok: false, reason: 'Đang lật bài, chờ vòng tiếp theo.' };
  if (s.turn !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (a.type === 'bid') {
    const v = a.value;
    if (!Number.isInteger(v) || v < -100 || v > 300) return { ok: false, reason: 'Số hô phải là số nguyên.' };
    if (s.bid && v <= s.bid.value) return { ok: false, reason: `Phải hô cao hơn ${s.bid.value}, hoặc hô SÓI!` };
    s.seq++;
    doBid(s, pid, v);
    return { ok: true };
  }
  if (a.type === 'challenge') {
    if (!s.bid) return { ok: false, reason: 'Chưa ai hô số, bạn hô trước đi.' };
    if (s.bid.pid === pid) return { ok: false, reason: 'Không tự bắt số mình hô được.' };
    s.seq++;
    doChallenge(s, pid);
    return { ok: true };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const revealAll = s.phase === 'reveal' || s.phase === 'ended';
  /* chơi chung máy: máy chủ cần đủ lá để giao diện che theo lượt */
  const sameDevice = s.players.some(p => p.local);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    me: pid, spec: !me,
    round: s.round, turn: s.turn, starter: s.starter,
    bid: s.bid ? { ...s.bid } : null,
    deckCount: s.deck.length,
    startedAt: s.startedAt, endedAt: s.endedAt,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(), losers: (s.losers || []).slice(),
    endReason: s.endReason, final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    lastEvent: s.lastEvent ? { ...s.lastEvent } : null,
    reveal: revealAll && s.reveal ? JSON.parse(JSON.stringify(s.reveal)) : null,
    /* lá trên trán của chính mình bị giấu (trừ lúc lật bài / chung máy) */
    players: s.players.map(p => ({
      id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
      lives: p.lives, out: p.out,
      card: (revealAll || p.id !== pid || sameDevice) ? p.card : null,
      bids: p.bids, challenges: p.challenges, challengeWins: p.challengeWins, livesLost: p.livesLost,
    })),
    log: s.log.slice(),
  };
}

export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !Array.isArray(s.deck)
    || s.players.some(p => typeof p.lives !== 'number')) {
    throw new Error('Trạng thái Sói Đồng Cỏ không hợp lệ.');
  }
  return s;
}
