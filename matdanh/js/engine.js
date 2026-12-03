// 🔍 Mật Danh (Codenames + Codenames Duet) – thuần logic, không chạm DOM.
// Luật theo bản gốc (Vlaada Chvátil – Czech Games Edition); kho từ, tên và
// hình do BGVN tự làm.
//
// Đối đầu (4+ người): 2 đội Đỏ / Xanh, mỗi đội 1 Chỉ huy (thấy bản đồ bí mật)
// + Đặc vụ. Lưới 25 từ: đội đi trước 9 từ, đội sau 8 từ, 7 dân thường,
// 1 sát thủ. Chỉ huy nói 1 gợi ý + 1 số N → Đặc vụ đoán tối đa N+1 từ
// (số 0 hoặc ∞ = không giới hạn). Trúng từ đội mình thì đoán tiếp; dân
// thường / từ đội bạn → hết lượt; sát thủ → thua ngay.
// Hợp tác (Duet, 2+ người): 2 phía, mỗi phía thấy 1 mặt bản đồ (9 từ xanh,
// 3 sát thủ); cần tìm đủ 15 từ xanh trong số lượt giới hạn (mặc định 9).
// Hết lượt mà chưa đủ → đột tử: đoán không gợi ý, sai 1 lá là thua.
import { WORDS, PACKS, PACK_KEYS } from './words.js?v=1';

export const DEFAULT_OPTS = { mode: 0, time: 0, turns: 9, pack: 'all', seat: {}, spy: {}, seen: [] };
export const CHOICES = { mode: [0, 1], time: [0, 60, 120, 180], turns: [9, 11, 7], pack: PACK_KEYS };
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 16;

let rand = Math.random;
export function setRandom(fn) { rand = fn; }

const isPlain = v => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length <= 24;
/* seat = { mã người: 'r' | 'b' } (chủ phòng xếp đội) · spy = { r: mã, b: mã } (Chỉ huy) */
export const optOk = (k, v) => k === 'seen'
  ? Array.isArray(v) && v.length <= 600 && v.every(x => typeof x === 'string' && x.length <= 40)
  : k === 'seat'
    ? isPlain(v) && Object.values(v).every(t => t === 'r' || t === 'b')
    : k === 'spy'
      ? isPlain(v) && Object.entries(v).every(([t, id]) => (t === 'r' || t === 'b') && typeof id === 'string')
      : k in CHOICES && CHOICES[k].includes(v);

export const norm = w => String(w || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
/* bỏ dấu để so sánh gần đúng (gợi ý "bien" vẫn trùng "biển") */
export const bare = w => norm(w).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const padded = w => ` ${norm(w)} `;
/* 2 từ trùng nhau nếu 1 từ là 1 tiếng của từ kia (VD: "biển" trong "biển xanh") */
const overlaps = (a, b) => padded(a).includes(padded(b)) || padded(b).includes(padded(a));

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const findPlayer = (s, id) => s.players.find(p => p.id === id);
/* gói từ: all = cơ bản + mọi chủ đề · base = cơ bản · vn/ky/hd = chỉ chủ đề đó */
export const poolOf = pack => pack === 'base' ? WORDS : PACKS[pack] || [...WORDS, ...Object.values(PACKS).flat()];

function dealWords(pack = 'all', seen = []) {
  const seenSet = new Set((seen || []).map(norm));
  const all = [...new Set(poolOf(pack))];
  const fresh = shuffle(all.filter(w => !seenSet.has(norm(w))));
  const old = shuffle(all.filter(w => seenSet.has(norm(w))));
  const out = [];
  for (const w of [...fresh, ...old]) {
    if (out.length === 25) break;
    if (out.some(x => overlaps(x, w))) continue; // không lấy 2 từ na ná nhau
    out.push(w);
  }
  return out;
}

/* Duet: 2 mặt bản đồ – mỗi ô [a, b] ∈ 'g' xanh · 'n' dân · 'x' sát thủ.
   Chung nhau 3 từ xanh → tổng 15 từ xanh cần tìm. */
function duetKey() {
  const cells = [
    ...Array(3).fill(['g', 'g']),
    ['x', 'x'], ['g', 'x'], ['x', 'g'],
    ...Array(5).fill(['g', 'n']), ...Array(5).fill(['n', 'g']),
    ['x', 'n'], ['n', 'x'],
    ...Array(7).fill(['n', 'n']),
  ];
  return shuffle(cells.map(c => c.slice()));
}

export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  for (const k of [...Object.keys(CHOICES), 'seat', 'spy', 'seen']) if (optOk(k, opts[k])) o[k] = opts[k];
  const ps = shuffle(players.slice(0, 16).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })));
  const s = {
    gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o,
    duet: !!o.mode || ps.length < 4,
    words: dealWords(o.pack, o.seen),
    phase: 'clue', winner: null, why: null, last: null, log: [], marks: {}, fx: [], fxId: 0,
  };
  if (s.duet) {
    s.key = duetKey();
    s.found = Array(25).fill(false);
    s.seen = Array(25).fill(null).map(() => ({ a: false, b: false })); // seen[i].a: phía A đã đoán ô này là dân thường của phía B
    s.players = ps.map((p, i) => ({ ...p, team: i % 2 ? 'b' : 'a', spy: true }));
    s.side = rand() < 0.5 ? 'a' : 'b'; // phía đang đưa gợi ý
    s.tokens = o.turns;
    s.sudden = false;
  } else {
    s.start = rand() < 0.5 ? 'r' : 'b';
    const otherTeam = s.start === 'r' ? 'b' : 'r';
    s.key = shuffle([...Array(9).fill(s.start), ...Array(8).fill(otherTeam), ...Array(7).fill('n'), 'x']);
    s.rev = Array(25).fill(false);
    // đội: theo chủ phòng xếp (nếu có), còn lại chia cho cân
    s.players = ps.map(p => ({ ...p, team: o.seat[p.id] || null, spy: false }));
    for (const p of s.players) {
      if (p.team) continue;
      const nr = s.players.filter(q => q.team === 'r').length;
      const nb = s.players.filter(q => q.team === 'b').length;
      p.team = nr < nb ? 'r' : nb < nr ? 'b' : rand() < 0.5 ? 'r' : 'b';
    }
    // đội nào thiếu người (< 2) thì kéo bớt từ đội đông sang
    for (const t of ['r', 'b']) {
      const o2 = t === 'r' ? 'b' : 'r';
      while (s.players.filter(p => p.team === t).length < 2 && s.players.filter(p => p.team === o2).length > 2) {
        const movable = s.players.find(p => p.team === o2 && !o.seat[p.id]) || s.players.find(p => p.team === o2);
        if (!movable) break;
        movable.team = t;
      }
    }
    // Chỉ huy mỗi đội: theo chủ phòng chọn, không thì lấy người đầu tiên của đội
    for (const t of ['r', 'b']) {
      const picked = s.players.find(p => p.team === t && p.id === o.spy[t]);
      const m = picked || s.players.find(p => p.team === t);
      if (m) m.spy = true;
    }
    s.side = s.start;
  }
  s.clue = null; s.left = 0; s.guessed = 0;
  s.deadline = o.time ? Date.now() + o.time * 1000 : 0;
  return s;
}

const otherSide = (s, t) => s.duet ? (t === 'a' ? 'b' : 'a') : t === 'r' ? 'b' : 'r';
export const remain = (s, t) => s.key.filter((k, i) => k === t && !s.rev[i]).length;
export const duetLeft = s => s.key.filter((k, i) => (k[0] === 'g' || k[1] === 'g') && !s.found[i]).length;
/* phía t (a/b) còn từ xanh nào chưa tìm? */
const sideGreens = (s, t) => s.key.filter((k, i) => k[t === 'a' ? 0 : 1] === 'g' && !s.found[i]).length;

function tick(s) { s.deadline = s.opts.time ? Date.now() + s.opts.time * 1000 : 0; }
function pushLog(s, e) {
  s.log.push(e);
  if (s.log.length > 40) s.log.shift();
  s.fx.push({ id: ++s.fxId, ...e });
  if (s.fx.length > 12) s.fx.shift();
}
function win(s, team, why) { s.phase = 'ended'; s.winner = team; s.why = why; s.marks = {}; }

function endTurn(s) {
  s.marks = {}; s.clue = null; s.guessed = 0; s.left = 0;
  if (s.duet) {
    s.tokens = Math.max(0, s.tokens - 1);
    if (duetLeft(s) === 0) return win(s, 'all', 'found');
    if (s.tokens <= 0) { s.sudden = true; s.phase = 'guess'; pushLog(s, { t: 'sudden' }); return; }
    // phía kia đưa gợi ý – trừ khi họ đã hết từ xanh để gợi ý
    const nx = otherSide(s, s.side);
    s.side = sideGreens(s, nx) ? nx : s.side;
    s.phase = 'clue';
  } else {
    s.side = otherSide(s, s.side);
    s.phase = 'clue';
  }
  tick(s);
}

/* ai được làm gì */
export const giver = s => s.duet
  ? s.players.filter(p => p.team === s.side)
  : s.players.filter(p => p.team === s.side && p.spy);
export const guessers = s => s.duet
  ? s.players.filter(p => (s.sudden ? true : p.team !== s.side))
  : s.players.filter(p => p.team === s.side && !p.spy);

export function clueOk(s, w) {
  const c = norm(w);
  if (!c) return 'Gợi ý trống.';
  if (c.length > 24) return 'Gợi ý quá dài.';
  if (c.split(' ').length > 3) return 'Gợi ý chỉ là 1 từ (tối đa 3 tiếng).';
  if (/[0-9]/.test(c)) return 'Không dùng số trong gợi ý.';
  for (let i = 0; i < 25; i++) {
    const hidden = s.duet ? !s.found[i] : !s.rev[i];
    if (hidden && overlaps(s.words[i], c)) return `Không được dùng từ trùng với “${s.words[i]}” trên bàn.`;
  }
  return '';
}

export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  const me = findPlayer(s, pid);
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };

  if (a.type === 'timeout') {
    if (!s.deadline || Date.now() < s.deadline - 300) return { ok: false };
    s.seq++;
    pushLog(s, { t: 'time', side: s.side });
    endTurn(s);
    return { ok: true };
  }

  if (a.type === 'flag' && !s.duet) {
    // Chỉ huy đội bạn báo gợi ý phạm quy → đội gợi ý mất lượt, đội báo được lật miễn phí 1 từ
    if (s.phase !== 'guess' || !me.spy || me.team === s.side || s.guessed) return { ok: false, reason: 'Chỉ báo được ngay sau gợi ý, trước khi đoán.' };
    s.seq++;
    const mine = s.key.map((k, i) => (k === me.team && !s.rev[i] ? i : -1)).filter(i => i >= 0);
    const i = mine.length ? mine[Math.floor(rand() * mine.length)] : null;
    pushLog(s, { t: 'flag', by: pid, side: s.side, i });
    if (i != null) s.rev[i] = true;
    if (remain(s, me.team) === 0) { win(s, me.team, 'all'); return { ok: true }; }
    endTurn(s);
    return { ok: true };
  }

  if (s.phase === 'clue') {
    if (a.type !== 'clue' || !giver(s).some(p => p.id === pid)) return { ok: false, reason: 'Chờ Chỉ huy đưa gợi ý.' };
    const err = clueOk(s, a.word);
    if (err) return { ok: false, reason: err };
    const n = a.n === 'inf' ? 'inf' : Number.isInteger(a.n) && a.n >= 0 && a.n <= 9 ? a.n : null;
    if (n == null) return { ok: false, reason: 'Chọn số từ 0 tới 9 hoặc ∞.' };
    s.seq++;
    s.clue = { word: String(a.word).trim().slice(0, 24), n, by: pid, side: s.side };
    s.left = s.duet || n === 'inf' || n === 0 ? 99 : n + 1;
    s.guessed = 0;
    s.phase = 'guess';
    s.marks = {};
    pushLog(s, { t: 'clue', by: pid, side: s.side, word: s.clue.word, n });
    tick(s);
    return { ok: true };
  }

  if (s.phase !== 'guess') return { ok: false };
  if (!guessers(s).some(p => p.id === pid)) return { ok: false, reason: s.duet ? 'Phía bạn đang đưa gợi ý.' : 'Chờ đội bạn đoán.' };

  if (a.type === 'mark') {
    const i = a.i;
    if (!(i >= 0 && i < 25)) return { ok: false };
    s.seq++;
    const m = s.marks[i] || [];
    s.marks[i] = m.includes(pid) ? m.filter(x => x !== pid) : [...m, pid];
    if (!s.marks[i].length) delete s.marks[i];
    return { ok: true };
  }

  if (a.type === 'pass') {
    if (!s.guessed || s.sudden) return { ok: false, reason: 'Phải đoán ít nhất 1 từ.' };
    s.seq++;
    pushLog(s, { t: 'pass', by: pid, side: s.side });
    endTurn(s);
    return { ok: true };
  }

  if (a.type !== 'pick') return { ok: false };
  const i = a.i;
  if (!(i >= 0 && i < 25)) return { ok: false };
  if (s.duet) return duetPick(s, me, i);
  if (s.rev[i]) return { ok: false, reason: 'Từ này đã lật.' };

  s.seq++; s.rev[i] = true; s.guessed++;
  const k = s.key[i], team = s.side;
  pushLog(s, { t: 'pick', by: pid, side: team, i, k });
  delete s.marks[i];
  if (k === 'x') { win(s, otherSide(s, team), 'assassin'); return { ok: true }; }
  if (remain(s, 'r') === 0) { win(s, 'r', 'all'); return { ok: true }; }
  if (remain(s, 'b') === 0) { win(s, 'b', 'all'); return { ok: true }; }
  if (k !== team) { endTurn(s); return { ok: true }; }
  s.left--;
  if (s.left <= 0) endTurn(s);
  return { ok: true };
}

function duetPick(s, me, i) {
  if (s.found[i]) return { ok: false, reason: 'Từ này đã tìm ra.' };
  const g = me.team;
  // người đoán thuộc phía g → xem theo bản đồ của phía đang gợi ý
  const cl = s.sudden ? otherSide(s, g) : s.side;
  const k = s.key[i][cl === 'a' ? 0 : 1];
  if (!s.sudden && s.seen[i][g]) return { ok: false, reason: 'Phía bạn đã đoán từ này là dân thường rồi.' };
  s.seq++; s.guessed++;
  delete s.marks[i];
  pushLog(s, { t: 'pick', by: me.id, side: cl, i, k: k === 'g' ? 'g' : k });
  if (k === 'x') { win(s, null, 'assassin'); return { ok: true }; }
  if (k === 'g') {
    s.found[i] = true;
    if (duetLeft(s) === 0) { win(s, 'all', 'found'); return { ok: true }; }
    s.left--;
    if (!s.sudden && s.left <= 0) endTurn(s);
    return { ok: true };
  }
  // dân thường
  if (s.sudden) { win(s, null, 'sudden'); return { ok: true }; }
  s.seen[i][g] = true;
  endTurn(s);
  return { ok: true };
}

export function actors(s) {
  if (s.phase === 'ended') return [];
  return (s.phase === 'clue' ? giver(s) : guessers(s)).map(p => p.id);
}

export function viewFor(s, pid) {
  const me = findPlayer(s, pid);
  const spy = me && (s.duet || me.spy);
  // bản đồ mình được thấy (Chỉ huy thấy hết; người thường không thấy gì; hết ván lộ hết)
  const key = s.phase === 'ended' ? s.key : spy ? (s.duet ? s.key.map(k => k[me.team === 'a' ? 0 : 1]) : s.key) : null;
  const cards = s.words.map((w, i) => s.duet
    ? { w, found: s.found[i], seen: s.seen[i] }
    : { w, rev: s.rev[i] ? s.key[i] : null });
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, duet: s.duet,
    side: s.side, start: s.start, clue: s.clue, left: s.left, guessed: s.guessed,
    cards, key, both: s.phase === 'ended' && s.duet ? s.key : null,
    marks: s.marks, winner: s.winner, why: s.why, solo: s.players.filter(p => !p.isBot).length <= 1,
    log: s.log.slice(-12), fx: s.fx.slice(-6),
    tokens: s.tokens, sudden: !!s.sudden, me: me ? pid : null,
    team: me ? me.team : null, spy: !!spy,
    timeLeft: s.deadline ? Math.max(0, s.deadline - Date.now()) : -1,
    remain: s.duet ? { all: duetLeft(s) } : { r: remain(s, 'r'), b: remain(s, 'b') },
    // máy chung (local): Chỉ huy của máy đó cũng được xem bản đồ khi giữ nút xem
    loc: pid === 'host' ? Object.fromEntries(s.players.filter(p => p.local && (s.duet || p.spy)).map(p => [p.id, s.duet ? s.key.map(k => k[p.team === 'a' ? 0 : 1]) : s.key])) : null,
    players: s.players.map(p => ({ id: p.id, name: p.name, team: p.team, spy: p.spy, local: p.local })),
  };
}

/* người rớt mạng: Đặc vụ thì dừng lượt (nếu đã đoán), Chỉ huy không ai làm thay */
export function awayAction(s, pid) {
  if (s.phase === 'guess' && s.guessed && guessers(s).some(p => p.id === pid)) return { type: 'pass' };
  return null;
}
