// 🎴 Cờ Úp — luật chơi (engine thuần, không đụng DOM, chạy được
// ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (2 người, chiếu bí Tướng đối phương như Cờ tướng):
// - 15 quân không phải Tướng của mỗi bên bị xáo rồi ÚP trên các ô
//   xuất phát, không ai biết nắp nào là quân gì, kể cả chủ quân.
//   Tướng luôn ngửa, chỉ đi trong cung.
// - Quân úp: nước đầu đi theo kiểu của Ô nó đang đứng (ô Xe đi
//   như Xe, ô Mã đi như Mã…), đi xong là LẬT ra; từ đó đi theo
//   đúng mặt thật. Quân úp vẫn chiếu Tướng và vẫn bị ăn được.
// - Ăn quân úp: chỉ người ăn biết đó là quân gì; hết ván mới lộ
//   cho mọi người (viewFor che theo người xem).
// - Đã lật: Sĩ đi chéo 1 bước KHẮP BÀN (ra khỏi cung, qua sông
//   được); Tượng đi chéo 2 bước khắp bàn, vẫn bị cản quân ở
//   giữa; Tốt chưa qua sông chỉ đi thẳng, qua rồi đi ngang thêm;
//   Xe/Mã/Pháo như Cờ tướng thường (Mã bị cản chân, Pháo ăn
//   phải có ngòi).
// - Hai Tướng không được nhìn thẳng mặt nhau khi không có quân
//   nào ở giữa (luật "tướng đối mặt" — nước đi để lộ mặt là
//   không hợp lệ, và Tướng cũng chiếu dọc theo cột trống).
// - Hết nước đi hợp lệ hoặc bị chiếu bí là thua. Không đi lại
//   (lật quân là lộ bí mật).
// - Lặp thế: cùng một thế cờ công khai (vị trí + mặt ngửa/úp +
//   bên tới lượt) xuất hiện lần 3 thì xét: nếu trong chu trình
//   lặp chỉ một bên chiếu ở MỌI nước của mình còn bên kia không
//   chiếu nước nào thì bên chiếu lặp mãi bị xử THUA; còn lại hoà.
//   (Cài đặt cụ thể ghi ở adjudicateRepeat bên dưới.)
// - 60 nước mỗi bên (120 nửa-nước) liên tục không ăn quân và
//   không lật quân thì hoà.
//
// Bàn 9 cột (x 0–8) × 10 hàng (y 0–9). Bên 0 = Đỏ ở dưới
// (y 6–9, đi trước), bên 1 = Đen ở trên (y 0–3).
//
// GIẤU THÔNG TIN: viewFor không bao giờ lộ mặt thật của quân úp
// trên bàn (kể cả với chủ quân) và quân úp đã bị ăn chỉ lộ cho
// người ăn (cùng máy thì màn hình chung nên cả hai cùng thấy —
// ngoại lệ ghi rõ), hết ván lộ hết. "Còn úp" (remaining) tính
// theo góc nhìn người xem: bộ quân đầy đủ trừ quân đã lộ trên
// bàn, quân đã ăn đã biết mặt, và quân úp mình ăn được (mình
// biết) — quân úp đối thủ ăn của mình vẫn nằm trong bể khả năng.
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - ctu-win: thắng 1 ván (w).
// - ctu-flip: lật được Xe trong ván (sum.flippedRook >= 1).
// - ctu-fast: thắng trong ≤ 40 nửa-nước (sum.moves <= 40 khi thắng).
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 2;
export const TYPES = ['K', 'A', 'B', 'N', 'R', 'C', 'P'];
export const TYPE_NAME = { K: 'Tướng', A: 'Sĩ', B: 'Tượng', N: 'Mã', R: 'Xe', C: 'Pháo', P: 'Tốt' };
export const GLYPH = {
  0: { K: '帥', A: '仕', B: '相', N: '傌', R: '俥', C: '炮', P: '兵' },
  1: { K: '將', A: '士', B: '象', N: '馬', R: '車', C: '砲', P: '卒' },
};
export const SIDE_NAME = ['Đỏ', 'Đen'];
export const FULL_SET = { A: 2, B: 2, N: 2, R: 2, C: 2, P: 5 }; /* 15 quân úp mỗi bên */
export const DEFAULT_OPTS = {};
export const CHOICES = {};
export const optOk = () => false;

/* ô xuất phát: [x, y, kiểu ô] cho Đen (y nhỏ); Đỏ đối xứng y -> 9-y */
const START_BLACK = [
  [0, 0, 'R'], [1, 0, 'N'], [2, 0, 'B'], [3, 0, 'A'], [5, 0, 'A'], [6, 0, 'B'], [7, 0, 'N'], [8, 0, 'R'],
  [1, 2, 'C'], [7, 2, 'C'],
  [0, 3, 'P'], [2, 3, 'P'], [4, 3, 'P'], [6, 3, 'P'], [8, 3, 'P'],
];
export const startSquares = side => START_BLACK.map(([x, y, sq]) => ({ x, y: side === 0 ? 9 - y : y, sq }));

let gidSeq = 0;
function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
const inBoard = (x, y) => x >= 0 && x <= 8 && y >= 0 && y <= 9;
const inPalace = (side, x, y) => x >= 3 && x <= 5 && (side === 0 ? y >= 7 : y <= 2);
const crossedRiver = (side, y) => (side === 0 ? y <= 4 : y >= 5);
export const effType = p => (p.faceUp ? p.type : p.sq);
const at = (pieces, x, y) => pieces.find(p => p.x === x && p.y === y) || null;
const boardMap = pieces => { const m = new Map(); for (const p of pieces) m.set(p.x + p.y * 9, p); return m; };

/* ---------- sinh nước đi (chưa lọc an toàn Tướng) ---------- */
export function pseudoMoves(pieces, p, map) {
  const atM = map ? (x, y) => map.get(x + y * 9) || null : (x, y) => atM( x, y);
  const t = effType(p);
  const out = [];
  const push = (x, y) => {
    if (!inBoard(x, y)) return;
    const q = atM( x, y);
    if (q && q.side === p.side) return;
    out.push({ x, y, capture: q ? q.id : null });
  };
  if (t === 'K') {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const x = p.x + dx, y = p.y + dy;
      if (inPalace(p.side, x, y)) push(x, y);
    }
  } else if (t === 'A') {
    /* đã lật: khắp bàn; còn úp đứng trong cung nên cũng chỉ tới được cung */
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) push(p.x + dx, p.y + dy);
  } else if (t === 'B') {
    for (const [dx, dy] of [[2, 2], [2, -2], [-2, 2], [-2, -2]]) {
      if (!atM( p.x + dx / 2, p.y + dy / 2)) push(p.x + dx, p.y + dy);
    }
  } else if (t === 'N') {
    for (const [dx, dy] of [[1, 2], [-1, 2], [1, -2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]]) {
      const legX = Math.abs(dx) === 2 ? p.x + Math.sign(dx) : p.x;
      const legY = Math.abs(dy) === 2 ? p.y + Math.sign(dy) : p.y;
      if (!atM( legX, legY)) push(p.x + dx, p.y + dy);
    }
  } else if (t === 'R' || t === 'C') {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let x = p.x, y = p.y, screens = 0;
      for (;;) {
        x += dx; y += dy;
        if (!inBoard(x, y)) break;
        const q = atM( x, y);
        if (t === 'R') {
          if (!q) out.push({ x, y, capture: null });
          else { if (q.side !== p.side) out.push({ x, y, capture: q.id }); break; }
        } else {
          if (screens === 0) {
            if (!q) out.push({ x, y, capture: null });
            else screens = 1;
          } else if (q) {
            if (q.side !== p.side) out.push({ x, y, capture: q.id });
            break;
          }
        }
      }
    }
  } else if (t === 'P') {
    const fwd = p.side === 0 ? -1 : 1;
    push(p.x, p.y + fwd);
    if (crossedRiver(p.side, p.y)) { push(p.x - 1, p.y); push(p.x + 1, p.y); }
  }
  return out;
}
/* ô (x,y) có bị bên `side` tấn công không (kể cả tướng đối mặt) */
export function attackedBy(pieces, x, y, side, map) {
  const atM = map ? (a, b) => map.get(a + b * 9) || null : (a, b) => at(pieces, a, b);
  for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    let cx = x, cy = y, screens = 0;
    for (;;) {
      cx += dx; cy += dy;
      if (!inBoard(cx, cy)) break;
      const q = atM(cx, cy);
      if (!q) continue;
      if (q.side === side) {
        const t = effType(q);
        if (screens === 0 && (t === 'R' || (t === 'K' && dx === 0))) return true;
        if (screens === 1 && t === 'C') return true;
      }
      screens++;
      if (screens > 1) break;
    }
  }
  for (const [dx, dy] of [[1,2],[-1,2],[1,-2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]]) {
    const q = atM(x + dx, y + dy);
    if (!q || q.side !== side || effType(q) !== 'N') continue;
    const legX = Math.abs(dx) === 2 ? x + dx - Math.sign(dx) : x + dx;
    const legY = Math.abs(dy) === 2 ? y + dy - Math.sign(dy) : y + dy;
    if (!atM(legX, legY)) return true;
  }
  for (const [dx, dy] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
    const a = atM(x + dx, y + dy);
    if (a && a.side === side && effType(a) === 'A') return true;
    const b = atM(x + dx * 2, y + dy * 2);
    if (b && b.side === side && effType(b) === 'B' && !atM(x + dx, y + dy)) return true;
  }
  const fwd = side === 0 ? -1 : 1; /* tốt của `side` đứng sau ô đích theo hướng tiến của nó */
  const behind = atM(x, y - fwd);
  if (behind && behind.side === side && effType(behind) === 'P') return true;
  for (const dx of [-1, 1]) {
    const q = atM(x + dx, y);
    if (q && q.side === side && effType(q) === 'P' && crossedRiver(side, y)) return true;
  }
  return false;
}
/* Tướng của `side` có đang bị chiếu không (kể cả tướng đối mặt) */
export function inCheck(pieces, side, map) {
  const k = pieces.find(p => p.side === side && p.faceUp && p.type === 'K');
  if (!k) return true;
  return attackedBy(pieces, k.x, k.y, 1 - side, map);
}
/* áp nước đi lên bản sao danh sách quân (không đụng state) */
export function applyToPieces(pieces, pieceId, to) {
  const next = pieces.filter(p => !(p.x === to.x && p.y === to.y && p.id !== pieceId))
    .map(p => ({ ...p }));
  const mp = next.find(p => p.id === pieceId);
  const flipped = !mp.faceUp;
  mp.x = to.x; mp.y = to.y; mp.faceUp = true;
  return { pieces: next, flipped };
}
export function legalMoves(pieces, side) {
  const out = [];
  const map = boardMap(pieces);
  for (const p of pieces.filter(q => q.side === side)) {
    for (const m of pseudoMoves(pieces, p, map)) {
      const target = m.capture ? pieces.find(q => q.id === m.capture) : null;
      if (target && target.faceUp && target.type === 'K') continue; /* không ăn Tướng */
      const { pieces: next } = applyToPieces(pieces, p.id, m);
      if (!inCheck(next, side)) out.push({ pieceId: p.id, from: { x: p.x, y: p.y }, to: { x: m.x, y: m.y }, capture: m.capture });
    }
  }
  return out;
}
export const legalMovesOf = (pieces, pieceId) => {
  const p = pieces.find(q => q.id === pieceId);
  return p ? legalMoves(pieces, p.side).filter(m => m.pieceId === pieceId) : [];
};
/* khoá thế cờ công khai cho luật lặp thế */
export function positionKey(pieces, turn) {
  return turn + '|' + pieces
    .map(p => `${p.side}${p.faceUp ? p.type : '?'}${p.x},${p.y}`)
    .sort().join(';');
}

/* ---------- tạo ván ---------- */
function pushLog(s, text, kind) {
  s.log.push({ text, kind: kind || '' });
  if (s.log.length > 80) s.log = s.log.slice(-80);
}
export function createGame(players, opts = {}) {
  if (!players || players.length !== 2) throw new Error('Cờ Úp chơi đúng 2 người.');
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'playing', opts: {},
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    pieces: [], captured: [], turn: 0, moveNo: 0, quietPlies: 0,
    lastMove: null, checkSide: null,
    history: [], /* {key, side, gaveCheck} sau mỗi nước; phần tử đầu là thế ban đầu */
    prog: {}, winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, endedAt: null, log: [],
  };
  let id = 0;
  for (const side of [0, 1]) {
    s.pieces.push({ id: 'p' + (id++), side, type: 'K', sq: 'K', faceUp: true, x: 4, y: side === 0 ? 9 : 0 });
    const bag = [];
    for (const [t, c] of Object.entries(FULL_SET)) for (let i = 0; i < c; i++) bag.push(t);
    if (Array.isArray(opts.rigged) && opts.rigged[side]) {
      /* test: ép mặt thật theo thứ tự ô xuất phát */
      bag.length = 0; bag.push(...opts.rigged[side]);
    } else {
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(nextRand(s) * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    }
    startSquares(side).forEach((sq, i) => {
      s.pieces.push({ id: 'p' + (id++), side, type: bag[i], sq: sq.sq, faceUp: false, x: sq.x, y: sq.y });
    });
  }
  for (const p of s.players) s.prog[p.id] = { resigned: false, captures: 0, flips: 0, flippedRook: 0, checks: 0 };
  s.history.push({ key: positionKey(s.pieces, s.turn), side: null, gaveCheck: false });
  pushLog(s, `🎴 ${s.players[0].name} cầm Đỏ đi trước — 15 quân mỗi bên đang úp, đi rồi mới biết là quân gì!`);
  return s;
}
export const actors = s => (s && s.phase === 'playing' ? [s.players[s.turn].id] : []);
const pOf = (s, pid) => s.players.find(p => p.id === pid) || null;
const sideOf = (s, pid) => s.players.findIndex(p => p.id === pid);

function summaryOf(s, p) {
  const pr = s.prog[p.id];
  return { moves: s.moveNo, captures: pr.captures, flips: pr.flips, flippedRook: pr.flippedRook, checks: pr.checks };
}
function endGame(s, now, winnerSide, reason) {
  s.phase = 'ended';
  s.endedAt = now;
  s.endReason = reason;
  s.winnerIds = winnerSide == null ? [] : [s.players[winnerSide].id];
  s.winner = s.winnerIds[0] || null;
  s.losers = s.players.filter(p => !s.winnerIds.includes(p.id)).map(p => p.id);
  s.final = { summary: {}, moves: s.moveNo };
  for (const p of s.players) s.final.summary[p.id] = summaryOf(s, p);
  if (winnerSide == null) pushLog(s, `🤝 Hoà! ${reason === 'repeat' ? 'Thế cờ lặp lại 3 lần.' : '60 nước mỗi bên không ăn quân, không lật quân.'}`, 'win');
  else pushLog(s, `🏆 ${s.players[winnerSide].name} (${SIDE_NAME[winnerSide]}) thắng — ${reason === 'checkmate' ? 'chiếu bí' : reason === 'stalemate' ? 'đối thủ hết nước đi' : reason === 'perpetual' ? 'đối thủ chiếu lặp mãi' : 'đối thủ xin thua'}!`, 'win');
}
/* xét lặp thế lần 3: trả 'draw' | side thua vì chiếu lặp | null */
export function adjudicateRepeat(s) {
  const key = s.history[s.history.length - 1].key;
  const idx = [];
  s.history.forEach((h, i) => { if (h.key === key) idx.push(i); });
  if (idx.length < 3) return null;
  const cycle = s.history.slice(idx[0] + 1); /* các nước từ lần đầu tới nay */
  const checkBy = [0, 1].map(side => {
    const mine = cycle.filter(h => h.side === side);
    return mine.length > 0 && mine.every(h => h.gaveCheck);
  });
  const anyCheck = [0, 1].map(side => cycle.some(h => h.side === side && h.gaveCheck));
  if (checkBy[0] && !anyCheck[1]) return 0;
  if (checkBy[1] && !anyCheck[0]) return 1;
  return 'draw';
}

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  const side = sideOf(s, pid);
  if (side < 0) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'resign') {
    s.seq++;
    s.prog[pid].resigned = true;
    pushLog(s, `🏳️ ${s.players[side].name} xin thua.`, 'out');
    endGame(s, now, 1 - side, 'resign');
    return { ok: true };
  }
  if (a.type !== 'move') return { ok: false, reason: 'Hành động không hợp lệ.' };
  if (side !== s.turn) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  const piece = a.pieceId
    ? s.pieces.find(p => p.id === a.pieceId)
    : (a.from ? at(s.pieces, a.from.x, a.from.y) : null);
  if (!piece || piece.side !== side) return { ok: false, reason: 'Quân không hợp lệ.' };
  if (!a.to || !Number.isInteger(a.to.x) || !Number.isInteger(a.to.y)) return { ok: false, reason: 'Ô đích không hợp lệ.' };
  const legal = legalMovesOf(s.pieces, piece.id);
  const mv = legal.find(m => m.to.x === a.to.x && m.to.y === a.to.y);
  if (!mv) return { ok: false, reason: 'Nước đi không hợp lệ.' };

  const target = mv.capture ? s.pieces.find(p => p.id === mv.capture) : null;
  const wasHidden = !piece.faceUp;
  const { pieces: next, flipped } = applyToPieces(s.pieces, piece.id, mv.to);
  s.pieces = next;
  s.seq++;
  s.moveNo++;
  const pr = s.prog[pid];
  if (flipped) { pr.flips++; if (piece.type === 'R') pr.flippedRook++; }
  if (target) {
    pr.captures++;
    s.captured.push({
      side: target.side, type: target.type, wasHidden: !target.faceUp,
      knownBy: target.faceUp ? null : pid, by: pid,
    });
  }
  s.quietPlies = (target || flipped) ? 0 : s.quietPlies + 1;
  s.lastMove = {
    pieceId: piece.id, side, from: mv.from, to: mv.to,
    flipped, flipType: flipped ? piece.type : null,
    captured: target ? { side: target.side, wasHidden: !target.faceUp, type: target.faceUp ? target.type : null } : null,
  };
  const foe = 1 - side;
  const gaveCheck = inCheck(s.pieces, foe);
  if (gaveCheck) pr.checks++;
  s.checkSide = gaveCheck ? foe : null;
  s.turn = foe;
  s.history.push({ key: positionKey(s.pieces, s.turn), side, gaveCheck });
  const movedName = TYPE_NAME[piece.type];
  pushLog(s, `${side === 0 ? '🔴' : '⚫'} ${s.players[side].name}: ${wasHidden ? `lật ${movedName}` : movedName} (${mv.from.x + 1},${10 - mv.from.y}) → (${mv.to.x + 1},${10 - mv.to.y})${target ? `, ăn ${target.faceUp ? TYPE_NAME[target.type] : 'một quân úp'}` : ''}${gaveCheck ? ' — CHIẾU!' : ''}`);

  const foeMoves = legalMoves(s.pieces, foe);
  if (!foeMoves.length) {
    endGame(s, now, side, gaveCheck ? 'checkmate' : 'stalemate');
    return { ok: true };
  }
  const rep = adjudicateRepeat(s);
  if (rep === 'draw') { endGame(s, now, null, 'repeat'); return { ok: true }; }
  if (rep != null) { endGame(s, now, 1 - rep, 'perpetual'); return { ok: true }; }
  if (s.quietPlies >= 120) { endGame(s, now, null, 'quiet60'); return { ok: true }; }
  return { ok: true };
}

/* quân còn úp theo góc nhìn của pid (null = người xem) */
export function remainingFor(s, pid) {
  const ended = s.phase === 'ended';
  const sameDevice = s.players.some(p => p.local);
  return [0, 1].map(side => {
    const pool = { ...FULL_SET };
    for (const p of s.pieces) if (p.side === side && p.faceUp && p.type !== 'K') pool[p.type]--;
    for (const c of s.captured) {
      if (c.side !== side) continue;
      if (!c.wasHidden || ended || c.knownBy === pid || sameDevice) pool[c.type]--;
    }
    return pool;
  });
}
export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const ended = s.phase === 'ended';
  const sameDevice = s.players.some(p => p.local);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: {},
    me: pid, spec: !me, mySide: me ? sideOf(s, pid) : null,
    turn: s.turn, moveNo: s.moveNo, quietPlies: s.quietPlies,
    checkSide: s.checkSide, lastMove: s.lastMove ? { ...s.lastMove } : null,
    startedAt: s.startedAt, endedAt: s.endedAt,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    pieces: s.pieces.map(p => ({
      id: p.id, side: p.side, sq: p.sq, x: p.x, y: p.y, faceUp: p.faceUp,
      type: p.faceUp || ended ? p.type : null,
    })),
    captured: s.captured.map(c => ({
      side: c.side, wasHidden: c.wasHidden, by: c.by,
      type: !c.wasHidden || ended || c.knownBy === pid || sameDevice ? c.type : null,
    })),
    remaining: remainingFor(s, pid),
    historyKeys: s.history.map(h => h.key), /* thế cờ công khai, cho bot tránh lặp */
    players: s.players.map((p, i) => ({
      id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
      side: i, resigned: s.prog[p.id].resigned,
      captures: s.prog[p.id].captures, flips: s.prog[p.id].flips,
    })),
    log: s.log.slice(-24),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length !== 2
    || typeof s.phase !== 'string' || typeof s.seq !== 'number'
    || !Array.isArray(s.pieces) || !Array.isArray(s.history) || !s.prog) {
    throw new Error('Trạng thái Cờ Úp không hợp lệ.');
  }
  return s;
}
