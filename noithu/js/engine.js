// 🐾 Nối Thú — luật chơi (engine thuần, không đụng DOM, chạy được
// ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (kiểu Pikachu/Onet cổ điển, 1–8 người):
// - Bàn đầy ô thú. Chọn 2 con giống nhau nối được bằng đường gấp
//   khúc tối đa 3 đoạn (rẽ không quá 2 lần), đường chỉ đi qua ô
//   trống và được vòng ra ngoài mép bàn: cả hai biến mất.
// - Dọn sạch bàn trước khi hết giờ là qua màn / thắng cuộc đua.
// - Hết đường nối mà bàn chưa sạch: bàn tự xáo lại miễn phí.
// - Mỗi người có 3 lần gợi ý và 2 lần xáo bàn chủ động.
// - Đua nhiều người: cả phòng (tối đa 8, không khóa 2 người) cùng
//   dọn một bố cục bàn giống hệt nhau, mỗi người một bản sao riêng,
//   ai sạch trước thắng. Chế độ chia đội: ghế chẵn một đội, ghế lẻ
//   một đội; đội có người sạch trước thắng, hết giờ so tiến độ
//   trung bình của đội. Hết giờ chưa ai sạch: dọn được nhiều cặp
//   nhất thắng (hòa điểm thì so điểm, rồi số gợi ý đã dùng).
// - Điểm: nối 1 cặp +10, nối liên tiếp trong 5 giây cộng dồn combo
//   (mỗi bậc combo +2, tối đa +20), sạch bàn cộng thưởng thời gian
//   còn lại (1 điểm/giây).
// - Độ khó: Dễ 8×6 (24 cặp, 12 loài, 4 phút), Vừa 10×7 (35 cặp,
//   18 loài, 6 phút), Khó 12×8 (48 cặp, 24 loài, 8 phút). Tổng
//   cộng 36 loài thú, mỗi độ khó lấy một tập con.
// - Mọi xáo bàn dùng LCG lưu trong state: cùng dãy hành động thì
//   mọi máy cho kết quả giống hệt nhau.
//
// GIẤU THÔNG TIN: viewFor(s, pid) chỉ chứa bàn của chính pid và
// tiến độ (% đã dọn, điểm) của mọi người — không lộ bàn/gợi ý của
// người khác.
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; dựa trên view cuối ván
// v + summary sum):
// - nt-win: thắng 1 ván (w).
// - nt-fast: thắng và dọn sạch bàn còn ít nhất 60 giây
//   (w && sum.timeLeftSec >= 60).
// - nt-combo: thắng ván và đạt combo >= 8 (w && sum.bestCombo >= 8).
// - nt-clean: thắng ván không dùng gợi ý/xáo chủ động nào
//   (w && sum.hintsUsed === 0 && sum.shufflesUsed === 0).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 8;
export const HINTS_PER_GAME = 3;
export const SHUFFLES_PER_GAME = 2;
export const COMBO_WINDOW_MS = 5000;
export const DIFFS = {
  easy: { name: 'Dễ', cols: 8, rows: 6, types: 12, timeSec: 240 },
  medium: { name: 'Vừa', cols: 10, rows: 7, types: 18, timeSec: 360 },
  hard: { name: 'Khó', cols: 12, rows: 8, types: 24, timeSec: 480 },
};
export const DEFAULT_OPTS = { difficulty: 'medium', team: 'off' };
export const CHOICES = { difficulty: ['easy', 'medium', 'hard'], team: ['off', 'team'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);

/* 36 loài thú — emoji tự chọn, không dùng hình của ai khác */
export const ANIMALS = [
  ['🐶', 'Chó'], ['🐱', 'Mèo'], ['🐭', 'Chuột'], ['🐹', 'Hamster'],
  ['🐰', 'Thỏ'], ['🦊', 'Cáo'], ['🐻', 'Gấu'], ['🐼', 'Gấu trúc'],
  ['🐨', 'Koala'], ['🐯', 'Hổ'], ['🦁', 'Sư tử'], ['🐮', 'Bò'],
  ['🐷', 'Heo'], ['🐸', 'Ếch'], ['🐵', 'Khỉ'], ['🐔', 'Gà'],
  ['🐧', 'Chim cánh cụt'], ['🐦', 'Chim'], ['🦆', 'Vịt'], ['🦉', 'Cú'],
  ['🦄', 'Kỳ lân'], ['🐴', 'Ngựa'], ['🐝', 'Ong'], ['🦋', 'Bướm'],
  ['🐢', 'Rùa'], ['🐠', 'Cá'], ['🐙', 'Bạch tuộc'], ['🦀', 'Cua'],
  ['🐳', 'Cá voi'], ['🐘', 'Voi'], ['🦒', 'Hươu cao cổ'], ['🦓', 'Ngựa vằn'],
  ['🐺', 'Sói'], ['🦌', 'Hươu'], ['🐿️', 'Sóc'], ['🦔', 'Nhím'],
].map(([icon, name]) => ({ icon, name }));

/* LCG lưu trong state */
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
export const teamOf = (s, pid) => {
  if (!s || s.opts.team !== 'team') return null;
  const i = s.players.findIndex(p => p.id === pid);
  return i < 0 ? null : i % 2;
};

/* ---------- bàn cờ + tìm đường nối (tối đa 2 lần rẽ) ---------- */
/* board: mảng rows*cols, -1 = ô trống, >=0 = chỉ số loài.
   Đường đi được phép qua vành đai trống quanh bàn (tọa độ -1..cols,
   -1..rows) như luật Pikachu cổ điển. */
export function findPath(board, cols, rows, a, b) {
  if (a === b) return null;
  const va = board[a], vb = board[b];
  if (va == null || va < 0 || va !== vb) return null;
  const ax = a % cols, ay = (a / cols) | 0;
  const bx = b % cols, by = (b / cols) | 0;
  const W = cols + 2, H = rows + 2; /* lưới mở rộng có vành đai */
  const pass = (x, y) => {
    if (x === ax && y === ay) return true;
    if (x === bx && y === by) return true;
    if (x < 0 || y < 0 || x >= cols || y >= rows) return true; /* vành đai */
    return board[y * cols + x] < 0;
  };
  /* BFS theo (ô, hướng, số lần rẽ) — ưu tiên ít rẽ, đường ngắn */
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const key = (x, y, d) => ((y + 1) * W + (x + 1)) * 4 + d;
  const best = new Map(); /* key -> số rẽ ít nhất đã tới */
  const prev = new Map();
  const queue = [];
  for (let d = 0; d < 4; d++) {
    const nx = ax + dirs[d][0], ny = ay + dirs[d][1];
    if (nx < -1 || ny < -1 || nx > cols || ny > rows) continue;
    if (!pass(nx, ny)) continue;
    const k = key(nx, ny, d);
    best.set(k, 0);
    prev.set(k, { x: ax, y: ay, d: -1 });
    queue.push({ x: nx, y: ny, d, turns: 0 });
  }
  let found = null;
  while (queue.length) {
    /* lấy phần tử ít rẽ nhất (hàng đợi nhỏ, quét thẳng) */
    let bi = 0;
    for (let i = 1; i < queue.length; i++) if (queue[i].turns < queue[bi].turns) bi = i;
    const cur = queue.splice(bi, 1)[0];
    if (cur.x === bx && cur.y === by) { found = cur; break; }
    for (let d = 0; d < 4; d++) {
      const turns = cur.turns + (d === cur.d ? 0 : 1);
      if (turns > 2) continue;
      const nx = cur.x + dirs[d][0], ny = cur.y + dirs[d][1];
      if (nx < -1 || ny < -1 || nx > cols || ny > rows) continue;
      if (!pass(nx, ny)) continue;
      const k = key(nx, ny, d);
      if (best.has(k) && best.get(k) <= turns) continue;
      best.set(k, turns);
      prev.set(k, { x: cur.x, y: cur.y, d: cur.d });
      queue.push({ x: nx, y: ny, d, turns });
    }
  }
  if (!found) return null;
  /* dựng lại đường, rút gọn thành các điểm gãy */
  const pts = [{ x: found.x, y: found.y }];
  let cur = { x: found.x, y: found.y, d: found.d };
  while (true) {
    const p = prev.get(key(cur.x, cur.y, cur.d));
    if (!p) break;
    pts.push({ x: p.x, y: p.y });
    if (p.d === -1) break;
    cur = p;
  }
  pts.reverse();
  const corners = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = corners[corners.length - 1], p1 = pts[i], p2 = pts[i + 1];
    if (!((p0.x === p1.x && p1.x === p2.x) || (p0.y === p1.y && p1.y === p2.y))) corners.push(p1);
  }
  corners.push(pts[pts.length - 1]);
  return corners; /* [{x,y}, ...] gồm 2 đầu, tối đa 4 điểm */
}
export const canConnect = (board, cols, rows, a, b) => !!findPath(board, cols, rows, a, b);

/* tìm 1 cặp nối được (gợi ý / kiểm tra hết đường) */
export function findMove(board, cols, rows) {
  const byType = new Map();
  board.forEach((v, i) => {
    if (v < 0) return;
    if (!byType.has(v)) byType.set(v, []);
    byType.get(v).push(i);
  });
  for (const cells of byType.values()) {
    for (let i = 0; i < cells.length; i++) {
      for (let j = i + 1; j < cells.length; j++) {
        const path = findPath(board, cols, rows, cells[i], cells[j]);
        if (path) return { a: cells[i], b: cells[j], path };
      }
    }
  }
  return null;
}
export const hasMove = (board, cols, rows) => !!findMove(board, cols, rows);
export const tilesLeft = board => board.reduce((n, v) => n + (v >= 0 ? 1 : 0), 0);

/* sinh bàn: mỗi loài số ô chẵn; xáo tới khi có ít nhất 1 đường nối */
export function generateBoard(s, diff) {
  const { cols, rows, types } = diff;
  const pairs = (cols * rows) / 2;
  const tiles = [];
  for (let i = 0; i < pairs; i++) {
    const t = i % types;
    tiles.push(t, t);
  }
  let board = shuffleWith(s, tiles);
  for (let tries = 0; tries < 60 && !hasMove(board, cols, rows); tries++) {
    board = shuffleWith(s, tiles);
  }
  return board;
}
/* xáo lại các ô còn lại (giữ nguyên đa tập), cố gắng có đường nối */
export function reshuffleBoard(s, board, cols, rows) {
  const pos = [], vals = [];
  board.forEach((v, i) => { if (v >= 0) { pos.push(i); vals.push(v); } });
  let out = board.slice();
  for (let tries = 0; tries < 60; tries++) {
    const mixed = shuffleWith(s, vals);
    out = board.slice();
    pos.forEach((p, i) => { out[p] = mixed[i]; });
    if (vals.length <= 2 || hasMove(out, cols, rows)) break;
  }
  return out;
}

/* ---------- tạo ván ---------- */
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Nối Thú chơi 1–8 người.');
  }
  const o = { ...DEFAULT_OPTS };
  if (optOk('difficulty', opts.difficulty)) o.difficulty = opts.difficulty;
  if (optOk('team', opts.team)) o.team = opts.team;
  const diff = DIFFS[o.difficulty];
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const startedAt = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'playing', opts: o,
    cols: diff.cols, rows: diff.rows, timeSec: diff.timeSec,
    totalPairs: (diff.cols * diff.rows) / 2,
    players: players.map(p => ({
      id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null,
    })),
    prog: {},
    winner: null, winnerIds: [], winnerTeam: null, losers: [], endReason: null, final: null,
    startedAt, deadline: startedAt + diff.timeSec * 1000, endedAt: null,
    log: [],
  };
  const layout = generateBoard(s, diff); /* cả phòng cùng một bố cục */
  for (const p of s.players) {
    s.prog[p.id] = {
      board: layout.slice(), cleared: 0, score: 0,
      combo: 0, bestCombo: 0, lastMatchAt: null,
      hintsLeft: HINTS_PER_GAME, hintsUsed: 0, hint: null,
      shufflesLeft: SHUFFLES_PER_GAME, shufflesUsed: 0, autoShuffles: 0,
      finishedAt: null, failed: false, resigned: false,
      lastPath: null, lastSeq: 0,
    };
  }
  pushLog(s, `🐾 Nối Thú ${diff.name}: bàn ${diff.cols}×${diff.rows}, ${s.totalPairs} cặp, ${Math.round(diff.timeSec / 60)} phút. Nối 2 con giống nhau, đường rẽ không quá 2 lần!`);
  if (o.team === 'team' && s.players.length > 1) pushLog(s, '👥 Chế độ chia đội: ghế chẵn một đội, ghế lẻ một đội.');
  return s;
}

export const actors = s => {
  if (!s || s.phase !== 'playing') return [];
  return s.players.filter(p => {
    const pr = s.prog[p.id];
    return pr && !pr.failed && !pr.finishedAt;
  }).map(p => p.id);
};
const active = s => actors(s).map(id => pOf(s, id));

function summaryOf(s, p, now) {
  const pr = s.prog[p.id];
  return {
    cleared: pr.cleared, totalPairs: s.totalPairs,
    pct: Math.round((pr.cleared / s.totalPairs) * 100),
    score: pr.score, bestCombo: pr.bestCombo,
    hintsUsed: pr.hintsUsed, shufflesUsed: pr.shufflesUsed, autoShuffles: pr.autoShuffles,
    finished: !!pr.finishedAt, failed: !!pr.failed,
    timeLeftSec: pr.finishedAt ? Math.max(0, Math.round((s.deadline - pr.finishedAt) / 1000)) : 0,
    timeMs: (s.endedAt || now || Date.now()) - s.startedAt,
  };
}
function endGame(s, winnerIds, reason, now) {
  s.phase = 'ended';
  s.endedAt = now;
  s.winnerIds = winnerIds.slice();
  s.winner = winnerIds.length ? winnerIds[0] : null;
  s.winnerTeam = (s.opts.team === 'team' && winnerIds.length) ? teamOf(s, winnerIds[0]) : null;
  s.losers = s.players.filter(p => !winnerIds.includes(p.id)).map(p => p.id);
  s.endReason = reason;
  s.final = { summary: {} };
  for (const p of s.players) s.final.summary[p.id] = summaryOf(s, p, now);
  const names = winnerIds.map(id => (pOf(s, id) || {}).name || '?').join(', ');
  pushLog(s, winnerIds.length
    ? `🏆 ${names} thắng ván Nối Thú${reason === 'timeup' ? ' (hết giờ, tiến độ cao nhất)' : ''}!`
    : '🏁 Ván kết thúc, không có người thắng.', 'win');
}
/* xếp hạng khi hết giờ: cặp đã dọn > điểm > ít gợi ý hơn */
function rankKey(s, pid) {
  const pr = s.prog[pid];
  return [pr.cleared, pr.score, -pr.hintsUsed, -pr.shufflesUsed];
}
function cmpKey(a, b) {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return b[i] - a[i];
  return 0;
}
function finishByTime(s, now) {
  const aliveIds = s.players.filter(p => !s.prog[p.id].failed).map(p => p.id);
  if (!aliveIds.length) { endGame(s, [], 'timeup', now); return; }
  if (s.opts.team === 'team' && s.players.length > 1) {
    const teams = [0, 1].map(t => s.players.filter(p => teamOf(s, p.id) === t));
    const key = members => {
      const act = members.filter(p => !s.prog[p.id].failed);
      if (!act.length) return [-1, -1];
      return [
        act.reduce((n, p) => n + s.prog[p.id].cleared, 0) / act.length,
        act.reduce((n, p) => n + s.prog[p.id].score, 0) / act.length,
      ];
    };
    const k0 = key(teams[0]), k1 = key(teams[1]);
    if (k0[0] === k1[0] && k0[1] === k1[1]) { endGame(s, [], 'timeup', now); return; }
    const winTeam = (k0[0] > k1[0] || (k0[0] === k1[0] && k0[1] > k1[1])) ? 0 : 1;
    endGame(s, teams[winTeam].filter(p => !s.prog[p.id].failed).map(p => p.id), 'timeup', now);
    return;
  }
  const sorted = aliveIds.slice().sort((x, y) => cmpKey(rankKey(s, x), rankKey(s, y)));
  const top = sorted[0];
  const tied = sorted.filter(id => cmpKey(rankKey(s, id), rankKey(s, top)) === 0);
  endGame(s, tied.length === 1 ? [top] : [], 'timeup', now);
}
function checkEnd(s, now) {
  if (s.phase !== 'playing') return;
  const act = active(s);
  if (!act.length) {
    /* mọi người xin thua/bị loại */
    endGame(s, [], 'allfail', now);
    return;
  }
  /* đua nhiều người mà chỉ còn 1 người chưa xin thua: người đó thắng */
  if (s.players.length > 1 && act.length === 1 && s.opts.team !== 'team') {
    endGame(s, [act[0].id], 'last', now);
  }
}

function doMatch(s, pid, a, now) {
  const pr = s.prog[pid];
  const { cols, rows } = s;
  const i = a.a, j = a.b;
  if (!Number.isInteger(i) || !Number.isInteger(j) || i < 0 || j < 0 || i >= cols * rows || j >= cols * rows) {
    return { ok: false, reason: 'Ô không hợp lệ.' };
  }
  if (i === j) return { ok: false, reason: 'Chọn hai ô khác nhau nhé.' };
  if (pr.board[i] < 0 || pr.board[j] < 0) return { ok: false, reason: 'Ô trống rồi.' };
  if (pr.board[i] !== pr.board[j]) return { ok: false, reason: 'Hai con này khác nhau.' };
  const path = findPath(pr.board, cols, rows, i, j);
  if (!path) return { ok: false, reason: 'Không nối được: đường phải rẽ không quá 2 lần và chỉ qua ô trống.' };
  const type = pr.board[i];
  pr.board[i] = -1;
  pr.board[j] = -1;
  pr.cleared++;
  pr.hint = null;
  pr.combo = (pr.lastMatchAt != null && now - pr.lastMatchAt <= COMBO_WINDOW_MS) ? pr.combo + 1 : 1;
  pr.bestCombo = Math.max(pr.bestCombo, pr.combo);
  pr.lastMatchAt = now;
  const gained = 10 + Math.min(pr.combo - 1, 10) * 2;
  pr.score += gained;
  pr.lastPath = path;
  pr.lastSeq = s.seq;
  if (pr.cleared >= s.totalPairs) {
    pr.finishedAt = now;
    const bonus = Math.max(0, Math.round((s.deadline - now) / 1000));
    pr.score += bonus;
    pushLog(s, `🎉 ${pOf(s, pid).name} dọn sạch bàn! Thưởng thời gian +${bonus} điểm.`, 'win');
    if (s.opts.team === 'team' && s.players.length > 1) {
      const t = teamOf(s, pid);
      endGame(s, s.players.filter(p => teamOf(s, p.id) === t && !s.prog[p.id].failed).map(p => p.id), 'clear', now);
    } else {
      endGame(s, [pid], 'clear', now);
    }
    return { ok: true };
  }
  /* hết đường nối: tự xáo miễn phí */
  if (!hasMove(pr.board, cols, rows)) {
    pr.board = reshuffleBoard(s, pr.board, cols, rows);
    pr.autoShuffles++;
    pr.combo = 0;
    pr.lastMatchAt = null;
    pushLog(s, `🔀 Bàn của ${pOf(s, pid).name} hết đường nối — tự xáo lại miễn phí!`);
  }
  return { ok: true, gained, type };
}

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  /* hết giờ: mọi hành động tới sau deadline đều chốt ván theo tiến độ */
  if (now >= s.deadline) {
    s.seq++;
    finishByTime(s, now);
    return { ok: true, timeup: true };
  }
  if (a.type === 'timeup') return { ok: false, reason: 'Chưa hết giờ.' };
  const p = pOf(s, pid);
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const pr = s.prog[pid];
  if (a.type === 'resign') {
    if (pr.failed || pr.finishedAt) return { ok: false, reason: 'Bạn đã rời cuộc đua rồi.' };
    pr.failed = true;
    pr.resigned = true;
    s.seq++;
    pushLog(s, `🏳️ ${p.name} xin thua.`, 'out');
    checkEnd(s, now);
    return { ok: true };
  }
  if (pr.failed) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
  if (pr.finishedAt) return { ok: false, reason: 'Bạn đã dọn sạch bàn rồi.' };
  if (a.type === 'match') {
    const r = doMatch(s, pid, a, now);
    if (r.ok) s.seq++;
    return r;
  }
  if (a.type === 'hint') {
    if (pr.hintsLeft <= 0) return { ok: false, reason: 'Hết lượt gợi ý rồi.' };
    const mv = findMove(pr.board, s.cols, s.rows);
    if (!mv) return { ok: false, reason: 'Bàn hết đường nối, đang tự xáo lại.' };
    pr.hintsLeft--;
    pr.hintsUsed++;
    pr.hint = [mv.a, mv.b];
    s.seq++;
    return { ok: true, hint: pr.hint.slice() };
  }
  if (a.type === 'shuffle') {
    if (pr.shufflesLeft <= 0) return { ok: false, reason: 'Hết lượt xáo bàn rồi.' };
    pr.shufflesLeft--;
    pr.shufflesUsed++;
    pr.board = reshuffleBoard(s, pr.board, s.cols, s.rows);
    pr.hint = null;
    pr.combo = 0;
    pr.lastMatchAt = null;
    s.seq++;
    pushLog(s, `🔀 ${p.name} xáo lại bàn (còn ${pr.shufflesLeft} lần).`);
    return { ok: true };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const pr = me ? s.prog[pid] : null;
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    cols: s.cols, rows: s.rows, totalPairs: s.totalPairs, timeSec: s.timeSec,
    startedAt: s.startedAt, deadline: s.deadline, endedAt: s.endedAt,
    me: pid, spec: !me,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(), winnerTeam: s.winnerTeam,
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    /* tiến độ mọi người (không lộ bàn của người khác) */
    players: s.players.map(p => {
      const q = s.prog[p.id];
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        team: teamOf(s, p.id),
        cleared: q.cleared, pct: Math.round((q.cleared / s.totalPairs) * 100),
        score: q.score, combo: q.combo, bestCombo: q.bestCombo,
        hintsLeft: q.hintsLeft, shufflesLeft: q.shufflesLeft,
        finished: !!q.finishedAt, failed: !!q.failed,
      };
    }),
    /* bàn của chính mình */
    you: pr ? {
      board: pr.board.slice(), cleared: pr.cleared, score: pr.score,
      combo: pr.combo, bestCombo: pr.bestCombo,
      hintsLeft: pr.hintsLeft, hintsUsed: pr.hintsUsed,
      hint: pr.hint ? pr.hint.slice() : null,
      shufflesLeft: pr.shufflesLeft, shufflesUsed: pr.shufflesUsed,
      autoShuffles: pr.autoShuffles,
      finished: !!pr.finishedAt, failed: !!pr.failed,
      lastPath: pr.lastPath ? pr.lastPath.map(pt => ({ ...pt })) : null,
      lastSeq: pr.lastSeq,
    } : null,
    log: s.log.slice(-20),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !DIFFS[s.opts && s.opts.difficulty]) {
    throw new Error('Trạng thái Nối Thú không hợp lệ.');
  }
  return s;
}
