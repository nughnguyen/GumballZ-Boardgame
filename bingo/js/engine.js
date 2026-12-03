// 🎱 Bingo Siêu Tốc (Bingo Blitz) – luật, thuần logic, chạy cả trên trình duyệt lẫn máy chủ.
// Viết lại từ đầu theo luật Bingo 75 số kiểu Bingo Blitz (không copy code của web gốc).
// Thẻ 5×5, cột B 1–15 · I 16–30 · N 31–45 (giữa là ô MIỄN PHÍ) · G 46–60 · O 61–75.
// Máy rao số liên tục theo nhịp; người chơi chạm ô đã ra để đánh dấu (chạm nhanh được thưởng
// điểm tốc độ); đủ 1 đường (hoặc mẫu đã chọn) thì bấm BINGO – ai đúng trước thắng.
// Số BINGO mỗi ván có hạn ("còn X bingo"): hết lượt là hết ván. Đánh dấu nạp ⚡ để mở phép.
// BINGO hụt: −30 điểm + khóa 3 giây. Cộng điểm qua các ván, ai nhiều điểm nhất thắng chung cuộc.
export const LETTERS = 'BINGO';
export const MAXN = 75, FREE = 12;
export const DEFAULT_OPTS = { cards: 2, speed: 4, rounds: 3, bot: 2, pattern: 'line', free: 1 };
export const CHOICES = { cards: [1, 2, 3, 4], speed: [3, 4, 6], rounds: [1, 3, 5], bot: [1, 2, 3], pattern: ['line', 'corners', 'blackout'], free: [0, 1] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const PATTERNS = {
  line: { name: '1 đường bất kỳ', desc: 'Đủ 1 hàng ngang, 1 hàng dọc hoặc 1 đường chéo là BINGO.' },
  corners: { name: '4 góc', desc: 'Đánh dấu đủ 4 góc của thẻ là BINGO.' },
  blackout: { name: 'Phủ kín thẻ', desc: 'Đánh dấu hết 24 ô trên thẻ (trừ ô miễn phí) là BINGO.' },
};
export const RANK_PTS = [150, 110, 90, 75, 62, 52, 45, 40, 35, 30]; /* điểm BINGO theo thứ tự; sau đó 25 */
export const DAUB_PTS = 2, SPEED_PTS = 2, SPEED_MS = 2000, COIN_PTS = 15, WRONG_PTS = -30;
export const CHARGE_NEED = 6, CHARGE_MAX = 3, LOCK_MS = 3000;
export const START_MS = 9000, BREAK_MS = 12000, FIRST_MS = 2000;
export const BOT_DELAY = { 1: [1.4, 3.6], 2: [0.8, 2.2], 3: [0.35, 1.1] }; /* Dễ / Vừa / Khó */
export const BOT_MISS = { 1: 0.2, 2: 0.08, 3: 0 }; /* tỉ lệ bot bỏ sót 1 lần chạm */
export const POWERS = {
  d1: { e: '☝️', name: 'Đánh dấu 1', desc: 'Mỗi thẻ được đánh dấu sẵn 1 ô.', w: 30 },
  d2: { e: '✌️', name: 'Đánh dấu 2', desc: 'Mỗi thẻ được đánh dấu sẵn 2 ô.', w: 24 },
  d3: { e: '🤟', name: 'Đánh dấu 3', desc: 'Mỗi thẻ được đánh dấu sẵn 3 ô.', w: 7, once: 1 },
  iwin: { e: '⭐', name: 'Thắng ngay', desc: 'Gắn ⭐ vào 1 ô mỗi thẻ – chạm trúng ô đó là BINGO luôn!', w: 6, once: 1 },
  chest: { e: '🎁', name: 'Rương báu', desc: 'Gắn 🎁 vào 1 ô mỗi thẻ – chạm trúng thì mở rương.', w: 12, once: 1 },
  x2: { e: '✖️', name: 'Nhân đôi', desc: 'Ván này: điểm BINGO và xu được gấp đôi.', w: 8, once: 1 },
  wild: { e: '🃏', name: 'Đánh dấu thần', desc: 'Tự đánh dấu đúng ô bạn đang thiếu để thành BINGO (thẻ gần nhất).', w: 7, once: 1 },
};
const PKEYS = Object.keys(POWERS);
export const colOf = n => Math.min(4, Math.floor((n - 1) / 15));
export const letterOf = n => LETTERS[colOf(n)];
/* các đường thắng theo mẫu đã chọn: 5 hàng + 5 cột + 2 chéo, hoặc 4 góc, hoặc phủ kín */
export function linesFor(pattern) {
  if (pattern === 'corners') return [{ k: 'corner', name: '4 góc', cells: [0, 4, 20, 24] }];
  if (pattern === 'blackout') return [{ k: 'blackout', name: 'phủ kín thẻ', cells: Array.from({ length: 25 }, (_, i) => i).filter(i => i !== FREE) }];
  const out = [];
  for (let r = 0; r < 5; r++) out.push({ k: 'row', name: 'hàng ngang', cells: [0, 1, 2, 3, 4].map(c => r * 5 + c) });
  for (let c = 0; c < 5; c++) out.push({ k: 'col', name: 'hàng dọc', cells: [0, 1, 2, 3, 4].map(r => r * 5 + c) });
  out.push({ k: 'diag', name: 'đường chéo', cells: [0, 6, 12, 18, 24] });
  out.push({ k: 'diag', name: 'đường chéo', cells: [4, 8, 12, 16, 20] });
  return out;
}
export const LINE_NAME = { row: 'hàng ngang', col: 'hàng dọc', diag: 'đường chéo', corner: '4 góc', blackout: 'phủ kín thẻ', iwin: '⭐ thắng ngay' };

/* --- ngẫu nhiên: gieo hạt bằng số (s.seed) để test chạy lại vẫn giống nhau --- */
function rnd(s) { s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0; return s.seed / 4294967296; }
function shuffle(a, s) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function pickW(keys, wf, s) { let t = 0; for (const k of keys) t += wf(k); let x = rnd(s) * t; for (const k of keys) { x -= wf(k); if (x <= 0) return k; } return keys[keys.length - 1]; }

export function makeCard(s) {
  const cols = [0, 1, 2, 3, 4].map(c => shuffle(Array.from({ length: 15 }, (_, i) => c * 15 + i + 1), s).slice(0, 5));
  const card = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) card.push(cols[c][r]);
  card[FREE] = 0; return card; /* 0 = ô miễn phí */
}
const isDaub = (m, i) => !!(m & (1 << i));
export function lineDone(mask, pattern = 'line') { for (const L of linesFor(pattern)) if (L.cells.every(i => isDaub(mask, i))) return L; return null; }
export function need(mask, pattern = 'line') { let best = 99; for (const L of linesFor(pattern)) { const n = L.cells.filter(i => !isDaub(mask, i)).length; if (n < best) best = n; } return best; }
/* ô nên đánh để gần BINGO nhất */
function bestCell(mask, pattern = 'line', s) { let best = null, bs = 1e9; for (const L of linesFor(pattern)) { const miss = L.cells.filter(i => !isDaub(mask, i)); if (miss.length && miss.length < bs) { bs = miss.length; best = miss[Math.floor(rnd(s) * miss.length)]; } } return best; }

export function createGame(players, opts, rndFn = Math.random) {
  const o = { ...DEFAULT_OPTS, ...opts };
  const seed = ((typeof rndFn === 'function' ? Math.floor(rndFn() * 2147483647) : 0) || 1234567) >>> 0;
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, round: 0, seed,
    players: [], phase: 'break', deadline: Date.now() + START_MS, paused: false, pausedAt: 0, log: [], last: null, sum: null, winners: [] };
  s.players = players.map((p, i) => ({ id: p.id, name: p.name, isBot: !!p.isBot, color: i % 8, score: 0, bingos: 0, coins: 0, nc: p.isBot ? [1, 2, 2, 3, 4][Math.floor(rnd(s) * 5)] : o.cards }));
  return s;
}
function startRound(s) {
  s.round++; s.bag = shuffle(Array.from({ length: MAXN }, (_, i) => i + 1), s); s.called = [];
  s.cards = {}; s.marks = {}; s.bad = {}; s.won = {}; s.lock = {}; s.charge = {}; s.power = {}; s.used = {}; s.x2 = {}; s.bonus = {}; s.got = {}; s.star = {};
  for (const p of s.players) {
    const n = Math.max(1, Math.min(4, p.nc || s.opts.cards));
    s.cards[p.id] = Array.from({ length: n }, () => makeCard(s));
    s.marks[p.id] = s.cards[p.id].map(() => 1 << FREE); s.bad[p.id] = s.cards[p.id].map(() => 0); s.won[p.id] = s.cards[p.id].map(() => 0);
    s.bonus[p.id] = s.cards[p.id].map(() => { /* ô thưởng: 2 ô xu, có thể thêm 1 rương – không ở ô giữa */
      const cells = shuffle([...Array(25).keys()].filter(i => i !== FREE), s), b = {};
      b[cells[0]] = 'coin'; b[cells[1]] = 'coin'; if (rnd(s) < .55) b[cells[2]] = 'chest'; return b; });
    s.charge[p.id] = 0; s.power[p.id] = []; s.used[p.id] = []; s.lock[p.id] = 0; s.x2[p.id] = 0; s.star[p.id] = {};
    s.got[p.id] = { coins: 0, chests: [], bingos: [] };
    if (p.isBot) p.due = 0;
  }
  const total = s.players.reduce((a, p) => a + s.cards[p.id].length, 0);
  s.total = total; s.left = Math.max(1, Math.min(total, Math.round(total * .45))); s.rank = 0;
  s.phase = 'play'; s.deadline = Date.now() + FIRST_MS; s.lastCallAt = 0; s.log = []; s.last = { t: 'round' }; s.sum = null; s.winners = [];
}
function callNext(s) {
  if (!s.bag.length) return endRound(s, 'empty');
  const n = s.bag.pop(); s.called.push(n); s.last = { t: 'call', n }; s.lastCallAt = Date.now();
  s.deadline = Date.now() + s.opts.speed * 1000;
  const lv = s.opts.bot, [a, b] = BOT_DELAY[lv] || BOT_DELAY[2];
  for (const p of s.players) if (p.isBot) p.due = Date.now() + (a + rnd(s) * (b - a)) * 1000; /* máy "nghe" số rồi mới chạm */
}
function endRound(s, why) {
  const lastRound = s.round >= s.opts.rounds;
  s.phase = lastRound ? 'ended' : 'break'; s.deadline = s.phase === 'break' ? Date.now() + BREAK_MS : null; s.last = { t: 'end', why };
  s.sum = { round: s.round, got: s.got, calls: s.called.length };
  if (lastRound) { /* thắng chung cuộc = điểm cao nhất (hòa thì cùng thắng) */
    const top = Math.max(...s.players.map(p => p.score));
    s.winners = s.players.filter(p => p.score === top).map(p => p.id);
  }
}
const P = (s, id) => s.players.find(p => p.id === id);
const logPush = (s, e) => { e.n = s.logN = (s.logN || 0) + 1; s.log.push(e); if (s.log.length > 14) s.log.shift(); };
function chestReward(s) { const r = rnd(s); return r < .55 ? { k: 'pts', v: [20, 30, 40, 50, 80][Math.floor(rnd(s) * 5)] } : { k: 'pw', v: pickW(['d1', 'd2'], k => POWERS[k].w, s) }; }
function rollPower(s, pid) { const used = new Set([...s.used[pid], ...s.power[pid]]); const ks = PKEYS.filter(k => !POWERS[k].once || !used.has(k)); return pickW(ks, k => POWERS[k].w, s); }
/* đánh dấu 1 ô (do người chạm hoặc do phép) + ăn ô thưởng */
function mark(s, pid, c, i, byPower) {
  const me = P(s, pid), pre = s.bad[pid] && isDaub(s.bad[pid][c], i); if (isDaub(s.marks[pid][c], i) && !pre) return;
  if (pre) s.bad[pid][c] &= ~(1 << i);
  s.marks[pid][c] |= 1 << i; const g = s.got[pid], b = s.bonus[pid][c][i], mul = s.x2[pid] ? 2 : 1;
  if (!byPower) { /* chạm tay: điểm dò + thưởng tốc độ nếu chạm ngay số vừa ra + nạp ⚡ */
    let pts = DAUB_PTS;
    if (s.called[s.called.length - 1] === s.cards[pid][c][i] && Date.now() - (s.lastCallAt || 0) <= SPEED_MS) pts += SPEED_PTS;
    me.score += pts;
    if (s.power[pid].length < CHARGE_MAX && ++s.charge[pid] >= CHARGE_NEED) { s.charge[pid] = 0; s.power[pid].push(rollPower(s, pid)); }
  }
  if (b === 'coin') { me.score += COIN_PTS * mul; me.coins += mul; g.coins += mul; }
  else if (b === 'chest') { const r = chestReward(s); g.chests.push(r); if (r.k === 'pts') me.score += r.v; else if (r.k === 'pw' && s.power[pid].length < CHARGE_MAX) s.power[pid].push(r.v); }
  else if (b === 'iwin' && !s.won[pid][c] && s.left > 0 && s.phase === 'play') win(s, pid, c, { k: 'iwin', name: '⭐ thắng ngay', cells: [i] });
}
function win(s, pid, c, L) {
  const me = P(s, pid), k = s.rank++, pts = (RANK_PTS[k] || 25) * (s.x2[pid] ? 2 : 1);
  s.won[pid][c] = k + 1; me.score += pts; me.bingos++; s.left--; s.got[pid].bingos.push(k + 1);
  s.last = { t: 'bingo', id: pid, c, k: k + 1, pts, line: L.k }; logPush(s, { t: 'bingo', id: pid, k: k + 1, pts, line: L.k });
  if (s.left <= 0 || s.players.every(p => s.won[p.id].every(w => w))) endRound(s, 'done');
}
function freeCells(s, pid, c) { const out = []; for (let i = 0; i < 25; i++) if (i !== FREE && !isDaub(s.marks[pid][c], i)) out.push(i); return out; }

export function applyAction(s, pid, a) {
  if (!s || !a) return { ok: false, reason: 'Không hiểu.' };
  if (a.type === 'tick') { /* chủ phòng / máy nhắc: mở ván mới khi hết giờ nghỉ, rao số kế khi tới nhịp */
    if (s.phase === 'break' && s.deadline != null && Date.now() >= s.deadline) { startRound(s); s.seq++; }
    else if (s.phase === 'play' && !s.paused && s.deadline != null && Date.now() >= s.deadline) { callNext(s); s.seq++; }
    return { ok: true };
  }
  if (a.type === 'call') {
    if (pid !== 'host' && !P(s, pid)?.isBot) return { ok: false, reason: 'Chỉ máy rao số.' };
    if (s.phase !== 'play' || s.paused) return { ok: false, reason: 'Chưa tới lúc rao số.' };
    callNext(s); s.seq++; return { ok: true };
  }
  if (a.type === 'pause') {
    if (pid !== 'host') return { ok: false, reason: 'Chỉ chủ phòng được tạm dừng.' };
    if (s.phase !== 'play') return { ok: false, reason: 'Ván chưa chơi.' };
    if (a.on && !s.paused) { s.paused = true; s.pausedAt = Date.now(); }
    else if (!a.on && s.paused) { s.paused = false; if (s.deadline) s.deadline += Date.now() - s.pausedAt; }
    s.seq++; return { ok: true };
  }
  if (a.type === 'cards') { /* chọn số thẻ cho ván tới (lúc nghỉ giữa ván) */
    const me = P(s, pid), n = a.n | 0; if (!me || n < 1 || n > 4) return { ok: true };
    if (s.phase !== 'break') return { ok: false, reason: 'Ván đang chơi – ván sau đổi số thẻ nha.' };
    me.nc = n; s.seq++; return { ok: true };
  }
  const me = P(s, pid);
  if (s.phase !== 'play') return { ok: false, reason: 'Ván chưa chơi.' };
  const cards = s.cards[pid]; if (!me || !cards) return { ok: false, reason: 'Bạn đang xem, ván sau sẽ có thẻ.' };
  if (a.type === 'daub') {
    const c = a.c | 0, i = a.i | 0, card = cards[c]; if (!card || i < 0 || i > 24 || i === FREE) return { ok: true };
    if (s.won[pid][c]) return { ok: false, reason: 'Thẻ này BINGO rồi.' };
    const bad = s.bad[pid] || (s.bad[pid] = cards.map(() => 0));
    if (isDaub(bad[c], i)) { if (s.called.includes(card[i])) { mark(s, pid, c, i, false); s.seq++; return { ok: true }; } /* số đã ra: ô chạm trước thành ô thật */
      return { ok: false, reason: `Số ${letterOf(card[i])}${card[i]} chưa ra mà 😄` }; }
    if (!s.called.includes(card[i])) {
      if (!s.opts.free) return { ok: false, reason: `Số ${letterOf(card[i])}${card[i]} chưa ra mà 😄` };
      bad[c] |= 1 << i; s.marks[pid][c] |= 1 << i; s.seq++; return { ok: true }; /* chạm trước, không cộng điểm – BINGO mới kiểm */
    }
    mark(s, pid, c, i, false); s.seq++; return { ok: true };
  }
  if (a.type === 'bingo') {
    const c = a.c | 0; if (!cards[c] || s.won[pid][c]) return { ok: true };
    if (s.lock[pid] > Date.now()) return { ok: false, reason: 'Vừa BINGO hụt – chờ chút nha.' };
    const B = (s.bad[pid] || [])[c] || 0; let real = s.marks[pid][c];
    for (let i = 0; i < 25; i++) if (isDaub(B, i) && !s.called.includes(cards[c][i])) real &= ~(1 << i); /* ô chạm trước mà số chưa ra thì không tính */
    const L = lineDone(real, s.opts.pattern);
    if (!L) { me.score = Math.max(0, me.score + WRONG_PTS); s.lock[pid] = Date.now() + LOCK_MS; s.last = { t: 'miss', id: pid }; logPush(s, { t: 'miss', id: pid }); s.seq++; return { ok: true }; }
    win(s, pid, c, L);
    if (me.isBot) me.due = Date.now() + (0.3 + rnd(s) * 0.5) * 1000;
    s.seq++; return { ok: true };
  }
  if (a.type === 'power') {
    const k = s.power[pid].shift(); if (!k) return { ok: false, reason: 'Chưa có phép – đánh dấu thêm số để nạp ⚡ nha.' };
    s.used[pid].push(k); const live = cards.map((_, c) => c).filter(c => !s.won[pid][c]);
    s.last = { t: 'power', id: pid, k }; logPush(s, { t: 'power', id: pid, k });
    if (k === 'd1' || k === 'd2' || k === 'd3') {
      const n = +k[1]; for (const c of live) for (let t = 0; t < n; t++) { if (s.phase !== 'play' || s.won[pid][c]) break; const fc = freeCells(s, pid, c); if (!fc.length) break; const i = rnd(s) < .6 ? bestCell(s.marks[pid][c], s.opts.pattern, s) : fc[Math.floor(rnd(s) * fc.length)]; if (i != null) mark(s, pid, c, i, true); }
    } else if (k === 'iwin' || k === 'chest') {
      for (const c of live) { const fc = freeCells(s, pid, c).filter(i => !s.bonus[pid][c][i] && !s.called.includes(cards[c][i])); if (fc.length) s.bonus[pid][c][fc[Math.floor(rnd(s) * fc.length)]] = k; }
    } else if (k === 'x2') s.x2[pid] = 1;
    else if (k === 'wild') { let bc = null, bn = 99; for (const c of live) { const n = need(s.marks[pid][c], s.opts.pattern); if (n < bn) { bn = n; bc = c; } } if (bc != null) { const i = bestCell(s.marks[pid][bc], s.opts.pattern, s); if (i != null) mark(s, pid, bc, i, true); } }
    if (me.isBot) me.due = Date.now() + (0.3 + rnd(s) * 0.5) * 1000;
    s.seq++; return { ok: true };
  }
  return { ok: false, reason: 'Không hiểu.' };
}
/* máy: chạm số đã ra trên thẻ của nó, đủ đường thì BINGO, có phép thì dùng; tới giờ thì nhắc rao số */
export function actors(s) { if (!s || s.phase === 'ended') return []; return s.players.filter(p => p.isBot).map(p => p.id); }
export function botDelay(s, pid) {
  const p = P(s, pid), now = Date.now(), dl = s.deadline ? s.deadline - now + 60 : 1e9;
  if (s.phase !== 'play') return Math.max(40, dl);
  return Math.max(40, p && p.due ? Math.min(dl, p.due - now + 15) : dl);
}
export function botAction(s, pid) {
  const now = Date.now();
  if (s.deadline && now >= s.deadline - 250 && (s.phase === 'break' || s.phase === 'play')) return { type: 'tick' }; /* tới giờ: nhắc máy rao số kế / mở ván mới */
  if (s.phase !== 'play') return null;
  const p = P(s, pid), cards = s.cards[pid]; if (!p || !cards || (p.due && p.due > now + 40)) return null; /* hẹn giờ có thể nổ sớm vài ms */
  for (let c = 0; c < cards.length; c++) if (!s.won[pid][c] && lineDone(s.marks[pid][c], s.opts.pattern) && s.lock[pid] <= now) return { type: 'bingo', c };
  if (s.power[pid].length && rnd(s) < .6) return { type: 'power' };
  const called = new Set(s.called), lv = s.opts.bot || 2;
  for (let c = 0; c < cards.length; c++) { if (s.won[pid][c]) continue; for (let i = 0; i < 25; i++) if (i !== FREE && !isDaub(s.marks[pid][c], i) && called.has(cards[c][i])) {
    if (rnd(s) < (BOT_MISS[lv] || 0)) continue; /* bot Dễ/Vừa thỉnh thoảng bỏ sót 1 số */
    return { type: 'daub', c, i }; } }
  p.due = 0; return null; /* hết việc: chờ số kế */
}
export function viewFor(s, pid) {
  const { bag, bad, cards, marks, won, lock, charge, power, used, x2, bonus, got, sum, seed, ...v } = s, has = !!(cards && cards[pid]);
  const out = { ...v, now: Date.now(), solo: s.players.filter(p =>!p.isBot).length <= 1, callsLeft: bag ? bag.length : MAXN, players: s.players.map(p => { const { due, ...q } = p; return { ...q, need: cards && cards[p.id] ? Math.min(...cards[p.id].map((_, c) => won[p.id][c] ? 99 : need(marks[p.id][c], s.opts.pattern))) : 99, done: cards && cards[p.id] ? won[p.id].filter(Boolean).length : 0, ncNow: cards && cards[p.id] ? cards[p.id].length : 0 }; }) };
  if (has) out.me = { cards: cards[pid], marks: marks[pid], bad: (bad && bad[pid]) || [], won: won[pid], lock: lock[pid], charge: charge[pid], power: power[pid], used: used[pid], x2: !!x2[pid], bonus: bonus[pid], got: got[pid] };
  if (sum && sum.got[pid]) out.sum = { round: sum.round, calls: sum.calls, got: sum.got[pid] };
  const mp = P(s, pid); if (mp) out.nc = mp.nc;
  return out;
}
