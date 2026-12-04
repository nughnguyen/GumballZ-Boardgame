// 🧛 Đêm Ma Cà Rồng (Dracula vs Van Helsing) – thuần logic, 2 người, không đụng tới trình duyệt.
// Bộ 32 lá: 4 màu × số 1–8 (lá c: màu = c >> 3, số = (c & 7) + 1).
// Mỗi người cầm 5 lá úp xếp thành hàng, lá thứ i đối mặt khu phố thứ i (5 khu phố, 5 đêm).
// Lượt: bốc 1 lá → bỏ luôn lá đó, hoặc đổi vào hàng và bỏ lá bị thay ra.
// Lá vừa bỏ kích hoạt hiệu ứng theo số (bắt buộc nếu làm được).
// Hết đêm thì so từng khu phố 1 → 5: màu chủ thắng màu thường; cùng loại thì số lớn
// thắng; bằng số thì màu đứng bên phải hơn trên bảng thứ hạng thắng.
// Dracula thắng khu phố: 1 người dân ở đó hoá ma cà rồng. Van Helsing thắng: Dracula mất 1 máu.
// Dracula thắng khi đủ 4 ma cà rồng ở một khu phố, hoặc sống sót hết đêm 5;
// Van Helsing thắng khi Dracula hết 12 máu.
export const DEFAULT_OPTS = { side: 'rand', level: 2 };
export const CHOICES = { side: ['rand', 'd', 'v'], level: [1, 2, 3] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const HP = 12, ROUNDS = 5, NDIST = 5, HAND = 5, CALL_MIN = 6;
export const colOf = c => c >> 3, valOf = c => (c & 7) + 1;
export const COLORS = ['Đỏ', 'Tím', 'Lục', 'Vàng'];
export const GLYPH = ['●', '▲', '■', '★'];
export const EFFECT = {
  1: 'Lật ngửa 1 lá của mình',
  2: 'Lật ngửa lá trên cùng chồng bài',
  3: 'Xem lén 1 lá của đối thủ',
  4: 'Đổi chỗ 2 lá của mình',
  5: 'Được đi thêm 1 lượt',
  6: 'Đổi 1 lá với lá đối thủ cùng khu phố',
  7: 'Đổi màu chủ với 1 màu khác',
  8: 'Kết thúc đêm ngay (chồng bỏ ≥ 6 lá)',
};
export const WIN_WHY = {
  city: 'một khu phố đã thành ổ ma cà rồng',
  hp: 'Dracula bị đóng cọc – hết máu',
  dawn: 'trời sáng sau đêm thứ 5, Dracula sống sót',
  resign: 'đối thủ xin thua',
};

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Bộ sinh số giả ngẫu nhiên riêng của ván (LCG) để các đêm sau vẫn xáo được bài
   mà không cần truyền rnd từ ngoài vào. */
const nextRnd = s => () => { s.rs = (s.rs * 1103515245 + 12345) % 2147483648; return s.rs / 2147483648; };

export const trumpOf = s => s.rank[3];
export const rankIx = (s, col) => s.rank.indexOf(col);
const other = r => (r === 'd' ? 'v' : 'd');
const pl = (s, role) => s.players.find(p => p.role === role);
export const roleOf = (s, pid) => (s.players.find(p => p.id === pid) || {}).role || null;

/* lá a của Dracula đấu lá b của Van Helsing → 'd' | 'v' */
export function beats(s, a, b) {
  const t = trumpOf(s), ta = colOf(a) === t, tb = colOf(b) === t;
  if (ta !== tb) return ta ? 'd' : 'v';
  if (valOf(a) !== valOf(b)) return valOf(a) > valOf(b) ? 'd' : 'v';
  return rankIx(s, colOf(a)) > rankIx(s, colOf(b)) ? 'd' : 'v';
}

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  /* side = vai của người ngồi đầu (chủ phòng); 'rand' thì tung đồng xu */
  const firstIsD = o.side === 'd' ? true : o.side === 'v' ? false : rnd() < 0.5;
  const s = {
    gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o,
    rs: Math.floor(rnd() * 2147483647) || 7,
    players: players.slice(0, 2).map((p, i) => ({
      id: p.id, name: p.name, isBot: !!p.isBot,
      role: ((i === 0) === firstIsD) ? 'd' : 'v', rack: [],
    })),
    rank: shuffle([0, 1, 2, 3], rnd), hp: HP, vamp: Array(NDIST).fill(0),
    round: 0, phase: 'play', log: [], winner: null, why: null, res: null,
  };
  newRound(s);
  return s;
}

function newRound(s) {
  s.round++;
  const r = nextRnd(s);
  s.deck = shuffle([...Array(32).keys()], r);
  s.disc = []; s.shown = []; s.known = { d: [], v: [] }; s.topShown = false;
  for (const p of s.players) p.rack = [];
  for (let k = 0; k < HAND; k++) for (const role of ['d', 'v']) pl(s, role).rack.push(s.deck.pop());
  s.turn = 'd'; s.step = 'start'; s.drawn = null; s.pend = null;
  s.called = null; s.finalBy = null; s.extra = false; s.phase = 'play'; s.res = null; s.last = null;
}

/* Bỏ 1 lá khỏi tay của role khỏi ván tay (không cho hiện lại trong view). */
const unshow = (s, c) => {
  s.shown = s.shown.filter(x => x !== c);
  for (const r of ['d', 'v']) s.known[r] = s.known[r].filter(x => x !== c);
};
/* lá đối thủ mà role này đã biết: lá đã lật ngửa + lá tự xem lén bằng lá 3 */
const seenBy = (s, role, c) => s.shown.includes(c) || s.known[role].includes(c);

/* Lá vừa bỏ: hiệu ứng nào cần chọn thì chờ chọn, hiệu ứng nào tự chạy thì chạy luôn. */
function discard(s, role, c) {
  unshow(s, c);
  s.disc.push(c);
  const v = valOf(c), me = pl(s, role), op = pl(s, other(role));
  s.last = { t: 'disc', by: role, c, eff: v };
  if (v === 8) { endRound(s, role, 'eight'); return; }
  if (v === 2) { if (s.deck.length) s.topShown = true; return endTurn(s); }
  if (v === 5) { s.extra = true; return endTurn(s); }
  if (v === 1 && !me.rack.some(x => !s.shown.includes(x))) return endTurn(s);
  if (v === 3 && !op.rack.some(x => !seenBy(s, role, x))) return endTurn(s);
  s.step = 'eff'; s.pend = v;
}

function endTurn(s) {
  s.pend = null; s.drawn = null;
  const extra = s.extra; s.extra = false;
  if (s.phase !== 'play') return;
  /* đối thủ của người gọi kết thúc vừa đi lượt cuối → so bài */
  if (s.finalBy && !extra) return endRound(s, s.finalBy, 'call');
  if (!s.deck.length) return endRound(s, s.turn, 'deck');
  if (!extra) s.turn = other(s.turn);
  s.step = 'start';
}

function endRound(s, by, why) {
  s.step = 'done'; s.pend = null; s.drawn = null; s.extra = false;
  const D = pl(s, 'd'), V = pl(s, 'v'), list = [];
  for (let i = 0; i < NDIST; i++) {
    const a = D.rack[i], b = V.rack[i], w = beats(s, a, b);
    if (w === 'd') s.vamp[i] = Math.min(4, s.vamp[i] + 1);
    else s.hp = Math.max(0, s.hp - 1);
    list.push({ i, d: a, v: b, w, vamp: s.vamp[i], hp: s.hp });
    if (s.vamp[i] >= 4) { s.winner = 'd'; s.why = 'city'; break; }
    if (s.hp <= 0) { s.winner = 'v'; s.why = 'hp'; break; }
  }
  if (!s.winner && s.round >= ROUNDS) { s.winner = 'd'; s.why = 'dawn'; }
  s.res = { round: s.round, by, why, list, d: [...D.rack], v: [...V.rack], trump: trumpOf(s) };
  s.log.push({ round: s.round, d: list.filter(x => x.w === 'd').length, v: list.filter(x => x.w === 'v').length });
  s.phase = s.winner ? 'ended' : 'reveal';
}

export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false, reason: 'Thao tác lạ.' };
  const role = roleOf(s, pid);
  if (!role) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'resign') {
    if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
    s.seq++; s.phase = 'ended'; s.winner = other(role); s.why = 'resign';
    s.last = { t: 'resign', by: role };
    return { ok: true };
  }
  if (s.phase === 'reveal') {
    if (a.type !== 'next') return { ok: false, reason: 'Đang xem kết quả đêm.' };
    s.seq++; newRound(s);
    return { ok: true };
  }
  if (s.phase !== 'play') return { ok: false, reason: 'Ván đã xong.' };
  if (s.turn !== role) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  const me = pl(s, role), op = pl(s, other(role));
  const slot = i => Number.isInteger(i) && i >= 0 && i < HAND;

  if (s.step === 'start') {
    if (a.type === 'call') {
      if (s.disc.length < CALL_MIN) return { ok: false, reason: `Chồng bỏ cần ít nhất ${CALL_MIN} lá mới gọi kết thúc được.` };
      if (s.finalBy) return { ok: false, reason: 'Đêm này đã có người gọi kết thúc.' };
      s.seq++; s.finalBy = role; s.last = { t: 'call', by: role }; s.turn = other(role);
      return { ok: true };
    }
    if (a.type !== 'draw') return { ok: false, reason: 'Bốc bài hoặc gọi kết thúc đêm.' };
    if (!s.deck.length) return { ok: false, reason: 'Hết bài.' };
    s.seq++; s.drawn = s.deck.pop();
    if (s.topShown) { s.topShown = false; s.shown.push(s.drawn); }
    s.step = 'place'; s.last = { t: 'draw', by: role };
    return { ok: true };
  }

  if (s.step === 'place') {
    if (a.type === 'toss') { /* bỏ luôn lá vừa bốc */
      if (valOf(s.drawn) === 8 && s.disc.length < CALL_MIN) return { ok: false, reason: `Chỉ bỏ được lá 8 khi chồng bỏ có từ ${CALL_MIN} lá.` };
      s.seq++; const c = s.drawn; s.drawn = null; discard(s, role, c);
      return { ok: true };
    }
    if (a.type === 'swap' && slot(a.i)) {
      const out = me.rack[a.i];
      if (valOf(out) === 8 && s.disc.length < CALL_MIN) return { ok: false, reason: `Chỉ bỏ được lá 8 khi chồng bỏ có từ ${CALL_MIN} lá.` };
      s.seq++; me.rack[a.i] = s.drawn; s.drawn = null; discard(s, role, out);
      return { ok: true };
    }
    return { ok: false, reason: 'Bỏ lá vừa bốc hoặc đổi vào hàng.' };
  }

  if (s.step === 'eff') {
    if (a.type !== 'pick') return { ok: false, reason: 'Chọn theo hiệu ứng lá vừa bỏ.' };
    const v = s.pend, hidden = c => !s.shown.includes(c);
    if (v === 1) {
      if (!slot(a.i) || !hidden(me.rack[a.i])) return { ok: false, reason: 'Chọn 1 lá úp của bạn.' };
      s.shown.push(me.rack[a.i]); s.last.pick = a.i;
    } else if (v === 3) {
      if (!slot(a.i) || seenBy(s, role, op.rack[a.i])) return { ok: false, reason: 'Chọn 1 lá đối thủ bạn chưa biết.' };
      s.known[role].push(op.rack[a.i]); s.last.pick = a.i;
    } else if (v === 4) {
      if (!slot(a.i) || !slot(a.j) || a.i === a.j) return { ok: false, reason: 'Chọn 2 lá khác nhau.' };
      [me.rack[a.i], me.rack[a.j]] = [me.rack[a.j], me.rack[a.i]];
      s.last.pick = [a.i, a.j];
    } else if (v === 6) {
      if (!slot(a.i)) return { ok: false, reason: 'Chọn 1 khu phố.' };
      [me.rack[a.i], op.rack[a.i]] = [op.rack[a.i], me.rack[a.i]];
      s.last.pick = a.i;
    } else if (v === 7) {
      const c = a.c;
      if (!Number.isInteger(c) || c < 0 || c > 3 || c === trumpOf(s)) return { ok: false, reason: 'Chọn 1 màu khác màu chủ.' };
      const i = rankIx(s, c);
      [s.rank[i], s.rank[3]] = [s.rank[3], s.rank[i]];
      s.last.pick = c;
    } else return { ok: false, reason: 'Hiệu ứng lạ.' };
    s.seq++; endTurn(s);
    return { ok: true };
  }
  return { ok: false, reason: 'Thao tác lạ.' };
}

export function actors(s) {
  if (s.phase === 'reveal') return s.players.map(p => p.id);
  if (s.phase !== 'play') return [];
  return [pl(s, s.turn).id];
}

export function viewFor(s, pid) {
  const role = roleOf(s, pid), spec = !role, fin = s.phase !== 'play';
  /* lá úp của đối thủ chỉ lộ khi đã lật ngửa, hoặc mình xem lén được, hoặc đêm đã so bài */
  const rackOf = p => p.rack.map(c => (fin || p.role === role || s.shown.includes(c) || (role && s.known[role].includes(c)) ? c : null));
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round,
    rank: s.rank, hp: s.hp, vamp: s.vamp, turn: s.turn, step: s.step, pend: s.pend,
    cur: s.phase === 'play' ? pl(s, s.turn).id : null, me: role, spec,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, role: p.role, rack: rackOf(p) })),
    shown: s.shown, peek: role ? s.known[role] : [], peeked: role ? s.known[other(role)] : [],
    deckN: s.deck.length, top: s.topShown && s.deck.length ? s.deck[s.deck.length - 1] : null,
    disc: s.disc,
    drawn: s.drawn != null && (role === s.turn || s.shown.includes(s.drawn)) ? s.drawn : s.drawn != null ? -1 : null,
    finalBy: s.finalBy, last: s.last || null, res: s.res, log: s.log,
    winner: s.winner, why: s.why,
    solo: s.players.filter(p => !p.isBot).length <= 1,
    winId: s.winner ? pl(s, s.winner).id : null,
  };
}
