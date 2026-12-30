// 🔔 Chuông Trái Cây — luật chơi (engine thuần, không đụng DOM, chạy
// được ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (2–6 người, 5–10 phút):
// - Bộ bài 56 lá: 4 loại trái cây chuối 🍌 / dâu 🍓 / chanh 🍋 /
//   mận 🫐, mỗi lá in 1–5 quả cùng loại. Mỗi loại có 14 lá:
//   năm lá 1 quả, ba lá 2, ba lá 3, hai lá 4, một lá 5.
// - Chia đều bài thành chồng úp trước mặt mỗi người (56 lá chia cho
//   2–6 người, chênh nhau tối đa 1 lá).
// - Tới lượt ai, người đó lật lá trên cùng của chồng úp, đặt ngửa
//   trước mặt mình đè lên lá ngửa trước đó. Chỉ lá ngửa trên cùng
//   của mỗi người mới tính.
// - Bất cứ ai cũng được đập chuông bất cứ lúc nào. Nếu một loại
//   trái cây trên tất cả các lá ngửa trên cùng cộng lại đúng bằng 5,
//   người đập nhanh nhất ăn toàn bộ các chồng bài ngửa, xào rồi úp
//   xuống dưới chồng bài của mình, và là người lật bài tiếp theo.
// - Đập chuông sai (không loại nào đủ đúng 5): phạt đưa 1 lá cho
//   mỗi người chơi khác còn trong ván.
// - Tới lượt lật bài mà không còn lá úp nào thì bị loại (chồng bài
//   ngửa của người bị loại vẫn nằm trên bàn, ai ăn chuông vẫn lấy
//   được; trước khi tới lượt mình, người hết bài úp vẫn đập chuông
//   ăn bài để sống tiếp được).
// - Người cuối cùng còn lại thắng. Nếu chọn giới hạn thời gian thì
//   hết giờ ai nhiều bài nhất (úp + ngửa) thắng; hòa bài thì ai đập
//   chuông đúng nhiều hơn thắng, vẫn hòa thì ghế sớm hơn thắng.
// - Hành động áp theo thứ tự máy chủ nhận nên hai người đập chuông
//   cùng lúc thì người tới trước ăn, người sau thấy bàn đã đổi.
// - Mọi xào bài dùng LCG lưu trong state: cùng một dãy hành động
//   thì mọi máy cho kết quả giống hệt nhau.
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; dựa trên view cuối ván
// v + summary sum):
// - ctc-win: thắng 1 ván (w).
// - ctc-fast: thắng ván và đập chuông đúng ít nhất 5 lần
//   (w && sum.correctRings >= 5).
// - ctc-clean: thắng ván mà không đập sai lần nào
//   (w && sum.falseRings === 0 && sum.correctRings >= 1).
// - ctc-crowd: thắng ván 6 người (w && v.players.length === 6).
export const FRUITS = [
  { id: 'chuoi', name: 'Chuối', icon: '🍌', color: '#F5B301' },
  { id: 'dau', name: 'Dâu', icon: '🍓', color: '#E63950' },
  { id: 'chanh', name: 'Chanh', icon: '🍋', color: '#8AC926' },
  { id: 'man', name: 'Mận', icon: '🫐', color: '#6A4C93' },
];
export const FRUIT_IDS = FRUITS.map(f => f.id);
export const fruitOf = id => FRUITS.find(f => f.id === id) || FRUITS[0];
export const DECK_SIZE = 56;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const MAX_FLIPS = 3000; /* trần lật bài để ván không kéo dài vô hạn */
export const DEFAULT_OPTS = { timeLimit: 0 }; /* giây; 0 = không giới hạn */
export const CHOICES = { timeLimit: [0, 180, 300, 600] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);

/* lá bài mã hoá "chuoi:3" để serialize gọn */
export const cardFruit = c => String(c).split(':')[0];
export const cardCount = c => +String(c).split(':')[1] || 0;
export function buildDeck() {
  const per = [[1, 5], [2, 3], [3, 3], [4, 2], [5, 1]]; /* số quả -> số lá, mỗi loại 14 lá */
  const d = [];
  for (const f of FRUIT_IDS) for (const [n, k] of per) for (let i = 0; i < k; i++) d.push(f + ':' + n);
  return d;
}
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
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
export const cardsOf = p => p.deck.length + p.pile.length;
const alive = s => s.players.filter(p => !p.out);

/* tổng số quả từng loại trên các lá ngửa trên cùng */
export function totals(s) {
  const t = {};
  for (const f of FRUIT_IDS) t[f] = 0;
  for (const p of s.players) {
    const top = p.pile[p.pile.length - 1];
    if (top) t[cardFruit(top)] += cardCount(top);
  }
  return t;
}
/* loại trái cây đang đủ đúng 5 (null nếu không có) */
export function bellFruit(s) {
  const t = totals(s);
  return FRUIT_IDS.find(f => t[f] === 5) || null;
}

export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  if (optOk('timeLimit', opts.timeLimit)) o.timeLimit = opts.timeLimit;
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'playing', opts: o,
    players: players.map(p => ({
      id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null,
      deck: [], pile: [], out: false, correctRings: 0, falseRings: 0, wonCards: 0,
    })),
    turn: players[0] ? players[0].id : null,
    flips: 0, lastEvent: null,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: Date.now(), endedAt: null, log: [],
  };
  s.deadline = o.timeLimit > 0 ? s.startedAt + o.timeLimit * 1000 : null;
  const deck = shuffleWith(s, buildDeck());
  deck.forEach((c, i) => s.players[i % s.players.length].deck.push(c));
  pushLog(s, `🔔 Chia xong ${DECK_SIZE} lá cho ${s.players.length} người. ${s.players[0].name} lật bài trước!`);
  return s;
}

/* ai có thể hành động: mọi người còn trong ván đều đập chuông được,
   người tới lượt thì lật bài (để hẹn bot / người rớt mạng) */
export function actors(s) {
  if (!s || s.phase !== 'playing') return [];
  return alive(s).map(p => p.id);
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
      cards: cardsOf(p), deck: p.deck.length, pile: p.pile.length,
      correctRings: p.correctRings, falseRings: p.falseRings, wonCards: p.wonCards,
      flips: s.flips, timeMs: s.endedAt - s.startedAt,
    };
  }
  const w = winner ? pOf(s, winner) : null;
  pushLog(s, w ? `🏆 ${w.name} thắng ván Chuông Trái Cây!` : '🏁 Ván kết thúc.', 'win');
}
/* thắng theo số bài (hết giờ / chạm trần lật bài) */
function endByCards(s, reason) {
  const order = s.players.slice().sort((a, b) =>
    cardsOf(b) - cardsOf(a) || b.correctRings - a.correctRings ||
    s.players.indexOf(a) - s.players.indexOf(b));
  endGame(s, order[0] ? order[0].id : null, reason);
}
/* còn đúng 1 người giữ bài, hoặc 1 người chưa bị loại -> thắng */
function checkEnd(s) {
  if (s.phase !== 'playing') return true;
  const withCards = s.players.filter(p => cardsOf(p) > 0);
  if (withCards.length === 1) { endGame(s, withCards[0].id, 'last'); return true; }
  const a = alive(s);
  if (a.length === 1) { endGame(s, a[0].id, 'last'); return true; }
  if (a.length === 0) { endByCards(s, 'last'); return true; }
  return false;
}
/* chuyển lượt sang người kế tiếp còn trong ván; tới lượt ai mà hết
   bài úp thì người đó bị loại rồi chuyển tiếp */
function advanceTurn(s, fromId) {
  const n = s.players.length;
  let idx = s.players.findIndex(p => p.id === fromId);
  for (let step = 0; step < n; step++) {
    idx = (idx + 1) % n;
    const p = s.players[idx];
    if (p.out) continue;
    if (p.deck.length === 0) {
      p.out = true;
      pushLog(s, `💀 ${p.name} tới lượt lật bài mà hết bài úp — bị loại!`, 'out');
      if (checkEnd(s)) return;
      continue;
    }
    s.turn = p.id;
    return;
  }
  checkEnd(s);
}

function doFlip(s, pid) {
  const p = pOf(s, pid);
  const card = p.deck.pop();
  p.pile.push(card);
  s.flips++;
  s.lastEvent = { type: 'flip', pid, card, seq: s.seq };
  if (s.flips >= MAX_FLIPS) { endByCards(s, 'cap'); return; }
  advanceTurn(s, pid);
}
function doRing(s, pid) {
  const p = pOf(s, pid);
  const fruit = bellFruit(s);
  if (fruit) {
    const won = [];
    for (const q of s.players) { won.push(...q.pile); q.pile = []; }
    /* xào bài ăn được rồi úp xuống dưới chồng bài của người thắng */
    p.deck = shuffleWith(s, won).concat(p.deck);
    p.correctRings++;
    p.wonCards += won.length;
    s.lastEvent = { type: 'ring-ok', pid, fruit, amount: won.length, seq: s.seq };
    pushLog(s, `🔔 ${p.name} đập chuông đúng ${fruitOf(fruit).icon} ${fruitOf(fruit).name} đủ 5 — ăn ${won.length} lá và lật bài tiếp!`, 'ring');
    if (checkEnd(s)) return;
    s.turn = pid; /* người ăn chuông lật bài tiếp theo */
    return;
  }
  /* đập sai: đưa 1 lá cho mỗi người khác còn trong ván */
  p.falseRings++;
  let given = 0;
  for (const q of s.players) {
    if (q.id === pid || q.out) continue;
    const card = p.deck.length ? p.deck.pop() : p.pile.pop();
    if (!card) break;
    q.deck.unshift(card);
    given++;
  }
  s.lastEvent = { type: 'ring-bad', pid, amount: given, seq: s.seq };
  pushLog(s, `🙈 ${p.name} đập chuông sai — phạt đưa ${given} lá cho mọi người!`, 'bad');
  if (cardsOf(p) === 0) {
    p.out = true;
    pushLog(s, `💀 ${p.name} hết sạch bài — bị loại!`, 'out');
    if (checkEnd(s)) return;
    if (s.turn === pid) advanceTurn(s, pid);
    return;
  }
  /* người đang tới lượt đập sai tới hết bài úp: tới lượt mình mà
     không còn bài úp để lật thì bị loại ngay */
  const tp = pOf(s, s.turn);
  if (tp && !tp.out && tp.deck.length === 0) {
    tp.out = true;
    pushLog(s, `💀 ${tp.name} tới lượt lật bài mà hết bài úp — bị loại!`, 'out');
    if (!checkEnd(s)) advanceTurn(s, tp.id);
  }
}

export function applyAction(s, pid, a) {
  if (!s || s.phase !== 'playing') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = typeof a.now === 'number' ? a.now : Date.now();
  if (s.deadline && now >= s.deadline) {
    s.seq++;
    endByCards(s, 'time');
    return { ok: true };
  }
  if (a.type === 'timeup') return { ok: false, reason: 'Chưa hết giờ.' };
  const p = pOf(s, pid);
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'resign') {
    if (p.out) return { ok: false, reason: 'Bạn đã bị loại rồi.' };
    p.out = true;
    s.seq++;
    pushLog(s, `🏳️ ${p.name} xin thua.`, 'out');
    if (!checkEnd(s) && s.turn === pid) advanceTurn(s, pid);
    return { ok: true };
  }
  if (p.out) return { ok: false, reason: 'Bạn đã bị loại rồi.' };
  if (a.type === 'flip') {
    if (s.turn !== pid) return { ok: false, reason: 'Chưa tới lượt lật bài của bạn.' };
    if (!p.deck.length) return { ok: false, reason: 'Bạn hết bài úp rồi.' };
    s.seq++;
    doFlip(s, pid);
    return { ok: true };
  }
  if (a.type === 'ring') {
    s.seq++;
    doRing(s, pid);
    return { ok: true };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    me: pid, spec: !pOf(s, pid),
    turn: s.turn, flips: s.flips, totals: totals(s),
    startedAt: s.startedAt, deadline: s.deadline, endedAt: s.endedAt,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(), losers: (s.losers || []).slice(),
    endReason: s.endReason, final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    lastEvent: s.lastEvent ? { ...s.lastEvent } : null,
    /* bài úp chỉ lộ số lá, không lộ mặt bài hay thứ tự */
    players: s.players.map(p => ({
      id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
      deckCount: p.deck.length, pileCount: p.pile.length,
      pileTop: p.pile.length ? p.pile[p.pile.length - 1] : null,
      cards: cardsOf(p), out: p.out,
      correctRings: p.correctRings, falseRings: p.falseRings, wonCards: p.wonCards,
    })),
    log: s.log.slice(),
  };
}

export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number'
    || s.players.some(p => !Array.isArray(p.deck) || !Array.isArray(p.pile))) {
    throw new Error('Trạng thái Chuông Trái Cây không hợp lệ.');
  }
  return s;
}
