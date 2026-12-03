// 🐃 Né Trâu (6 nimmt!) – thuần logic, 2–10 người. Viết lại từ luật gốc, không dùng code của web khác.
// 104 lá số 1..104, mỗi lá mang vài đầu trâu (điểm phạt): 55 → 7, bội 11 → 5, bội 10 → 3, bội 5 → 2, còn lại 1.
// Giữa bàn có 4 hàng. Mỗi lượt cả bàn cùng úp 1 lá, lật ra rồi đặt từ nhỏ tới lớn: lá vào hàng có lá
// cuối lớn nhất mà vẫn nhỏ hơn nó. Lá thứ 6 của hàng → người đó ăn cả 5 lá trong hàng (cộng trâu),
// lá của mình mở hàng mới. Lá nhỏ hơn mọi hàng → tự chọn 1 hàng để ăn. Hết 10 lá thì chia lại;
// có người đủ `goal` đầu trâu thì hết ván, ít trâu nhất thắng.
export const ROWS = 4, HAND = 10, MAXP = 10, STEP_MS = 750, SHOW_MS = 1600;
export const bulls = c => c === 55 ? 7 : c % 11 === 0 ? 5 : c % 10 === 0 ? 3 : c % 5 === 0 ? 2 : 1;
export const DEFAULT_OPTS = { level: 2, goal: 66, time: 45 };
export const CHOICES = { level: [1, 2, 3], goal: [0, 33, 66], time: [0, 30, 45, 90] }; /* goal 0 = chỉ chơi 1 lượt chia */
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const rowBulls = r => r.reduce((a, c) => a + bulls(c), 0);
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
/* hàng nào nhận lá c: lá cuối lớn nhất mà vẫn nhỏ hơn c; -1 nếu c nhỏ hơn mọi hàng */
export function rowFor(rows, c) {
  let best = -1;
  rows.forEach((r, i) => { const e = r[r.length - 1]; if (e < c && (best < 0 || e > rows[best][rows[best].length - 1])) best = i; });
  return best;
}
export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, phase: 'pick', opts: o, deal: 0, trick: 0,
    players: players.slice(0, MAXP).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, pts: 0, got: 0, ate: 0 })),
    hands: {}, picks: {}, rows: [], before: [], steps: [], rev: null, wait: null, deadline: 0, seen: [], winner: null, result: null };
  newDeal(s, rnd);
  return s;
}
function newDeal(s, rnd) {
  const d = shuffle(Array.from({ length: 104 }, (_, i) => i + 1), rnd);
  s.deal++; s.trick = 0; s.seen = [];
  for (const p of s.players) { s.hands[p.id] = d.splice(0, HAND).sort((a, b) => a - b); s.picks[p.id] = null; p.got = 0; p.ate = 0; }
  s.rows = Array.from({ length: ROWS }, () => [d.pop()]);
  s.seen.push(...s.rows.flat());
  startTrick(s);
}
function startTrick(s) {
  s.trick++; s.phase = 'pick'; s.rev = null; s.steps = []; s.before = s.rows.map(r => [...r]); s.wait = null;
  for (const p of s.players) s.picks[p.id] = null;
  s.deadline = s.opts.time ? Date.now() + s.opts.time * 1000 : 0;
}
/* lật tất cả lá đã úp (từ nhỏ tới lớn) rồi đặt lần lượt lên các hàng */
function revealPicks(s) {
  s.rev = s.players.map(p => ({ pid: p.id, c: s.picks[p.id] })).sort((a, b) => a.c - b.c);
  for (const p of s.players) s.hands[p.id] = s.hands[p.id].filter(c => c !== s.picks[p.id]);
  s.seen.push(...s.rev.map(r => r.c));
  placeCards(s);
}
/* đặt từng lá đã lật theo thứ tự; dừng lại khi có người phải tự chọn hàng để ăn */
function placeCards(s) {
  while (s.steps.length < s.rev.length) {
    const { pid, c } = s.rev[s.steps.length], r = rowFor(s.rows, c);
    if (r < 0) { s.phase = 'row'; s.wait = pid; s.deadline = Date.now() + 20000; return; }
    if (s.rows[r].length >= 5) takeRow(s, pid, c, r);
    else { s.rows[r].push(c); s.steps.push({ pid, c, r }); }
  }
  s.phase = 'show'; s.wait = null; s.deadline = Date.now() + STEP_MS * s.steps.length + SHOW_MS;
}
function takeRow(s, pid, c, r) {
  const p = P(s, pid), took = s.rows[r], b = rowBulls(took);
  p.pts += b; p.got += b; p.ate += took.length;
  s.rows[r] = [c];
  s.steps.push({ pid, c, r, took, b });
}
function afterShow(s) {
  if (s.trick < HAND) return startTrick(s);
  if (!s.opts.goal || s.players.some(p => p.pts >= s.opts.goal)) return finishGame(s);
  newDeal(s, Math.random);
}
function finishGame(s) {
  s.phase = 'ended'; s.wait = null; s.deadline = 0;
  const order = [...s.players].sort((a, b) => a.pts - b.pts || a.name.localeCompare(b.name));
  const low = order[0].pts, winners = order.filter(p => p.pts === low).map(p => p.id);
  s.winner = winners;
  /* xu ảo: mỗi người thua trả đúng số trâu mình ăn, người thắng chia đều số đó (hoà thì chia đều) */
  const chips = {}; let pot = 0;
  for (const p of s.players) { if (winners.includes(p.id)) chips[p.id] = 0; else { chips[p.id] = -p.pts; pot += p.pts; } }
  winners.forEach((id, i) => { chips[id] = Math.floor(pot / winners.length) + (i < pot % winners.length ? 1 : 0); });
  s.result = { order: order.map(p => p.id), chips, winners };
}
const binom = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
/* Gợi ý lá nên đánh: ước lượng trâu kỳ vọng cho từng lá trên tay (chỉ dùng bài mình + lá đã lật công khai).
   level 3 giữ lá nhỏ lại đầu ván (lá nhỏ dễ phải ăn hàng) và ít nhiễu hơn; level 1 nhiễu nhiều. */
export function suggestCard(s, pid, level = 2) {
  const hand = s.hands[pid]; if (!hand || !hand.length) return null;
  const known = new Set([...s.seen, ...hand]), unknown = Math.max(1, 104 - known.size), foes = s.players.length - 1;
  let best = null;
  for (const c of hand) {
    const r = rowFor(s.rows, c);
    let cost;
    if (r < 0) cost = Math.min(...s.rows.map(rowBulls)); /* buộc ăn hàng rẻ nhất */
    else {
      const row = s.rows[r], last = row[row.length - 1], room = 5 - row.length;
      if (room <= 0) cost = rowBulls(row); /* lá thứ 6: ăn cả hàng */
      else {
        let gap = 0; for (let x = last + 1; x < c; x++) if (!known.has(x)) gap++;
        const q = gap / unknown;
        let pEat = 0; for (let i = room; i <= foes; i++) pEat += binom(foes, i) * q ** i * (1 - q) ** (foes - i);
        cost = pEat * (rowBulls(row) + 1); /* xác suất đủ người chen vào khe trước mình × trâu phải ăn */
      }
    }
    if (level === 3 && c < 12 && s.trick <= 6) cost += 0.6;
    cost += Math.random() * (level === 1 ? 2 : level === 3 ? 0.08 : 0.3);
    if (!best || cost < best.cost) best = { cost, c };
  }
  return best.c;
}
const fallbackPick = (s, p) => suggestCard(s, p.id, 2) ?? s.hands[p.id][0];
export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const me = P(s, pid);
  if (a.type === 'timeout') { /* ai trong bàn cũng gửi được, máy tự kiểm giờ */
    if (!me || !s.deadline || Date.now() < s.deadline - 300) return { ok: false };
    s.seq++;
    if (s.phase === 'pick') { for (const p of s.players) if (s.picks[p.id] == null) s.picks[p.id] = fallbackPick(s, p); revealPicks(s); }
    else if (s.phase === 'row') { const p = P(s, s.wait); const r = s.rows.reduce((bi, row, i) => rowBulls(row) < rowBulls(s.rows[bi]) ? i : bi, 0); takeRow(s, p.id, s.rev[s.steps.length].c, r); placeCards(s); }
    else if (s.phase === 'show') afterShow(s);
    return { ok: true };
  }
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'play') {
    if (s.phase !== 'pick') return { ok: false, reason: 'Chưa tới lúc chọn lá.' };
    if (!s.hands[pid].includes(a.c)) return { ok: false, reason: 'Không có lá đó.' };
    s.picks[pid] = a.c; s.seq++;
    if (s.players.every(p => s.picks[p.id] != null)) revealPicks(s);
    return { ok: true };
  }
  if (a.type === 'unplay') {
    if (s.phase !== 'pick' || s.picks[pid] == null) return { ok: false };
    s.picks[pid] = null; s.seq++; return { ok: true };
  }
  if (a.type === 'row') {
    if (s.phase !== 'row' || s.wait !== pid) return { ok: false, reason: 'Chưa tới lượt bạn chọn hàng.' };
    if (!(a.r >= 0 && a.r < ROWS)) return { ok: false };
    s.seq++; takeRow(s, pid, s.rev[s.steps.length].c, a.r); placeCards(s); return { ok: true };
  }
  if (a.type === 'ok') {
    if (s.phase !== 'show') return { ok: false };
    s.seq++; afterShow(s); return { ok: true };
  }
  return { ok: false };
}
export function actors(s) {
  if (s.phase === 'pick') return s.players.filter(p => s.picks[p.id] == null).map(p => p.id);
  if (s.phase === 'row') return [s.wait];
  if (s.phase === 'show') { const b = s.players.find(p => p.isBot); return b ? [b.id] : []; } /* chỉ máy bấm "tiếp"; người thì hết giờ tự sang */
  return [];
}
export function viewFor(s, pid) {
  const me = P(s, pid), open = s.phase !== 'pick';
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, deal: s.deal, trick: s.trick, rows: s.rows, before: s.before, steps: s.steps, wait: s.wait,
    rev: open ? s.rev : null, left: s.deadline ? Math.max(0, s.deadline - Date.now()) : -1, winner: s.winner, result: s.result, seen: s.seen, solo: s.players.filter(p => !p.isBot).length <= 1,
    me: me ? pid : null, spec: !me, hand: me ? s.hands[pid] : [], pick: me ? s.picks[pid] : null,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, pts: p.pts, got: p.got, ate: p.ate, picked: s.picks[p.id] != null, n: s.hands[p.id].length })) };
}
