// 🎲 Phố Xúc Xắc (Machi Koro 2) – luật, thuần logic, 2–5 người.
// Chợ bày 3 hàng (công trình 1–6, công trình 7–12, địa danh), mỗi hàng 5 loại khác nhau.
// Mỗi người 5 xu, 3 vòng xây đầu ván (mỗi vòng 1 công trình, hoặc giữ xu).
// Lượt: đổ 1 hoặc 2 xúc xắc → mọi người ăn theo số (đỏ → xanh dương / xanh lá → tím → địa danh)
// → xây 1 công trình hoặc 1 địa danh (hoặc giữ xu). Ai xây đủ 3 địa danh (hoặc Bệ phóng tên lửa) thắng ngay.
// Pha: setup → roll → pend (đổi/cho công trình) → build → … → ended.
// File này không đụng tới trình duyệt; rnd truyền vào để test gieo hạt được (mặc định Math.random).
import { EST, LM, ORDER } from './cards.js?v=1';
export { EST, LM, ORDER };
export const START_COINS = 5, SETUP_ROUNDS = 3, ROW = 5, WIN_LM = 3;
export const DEFAULT_OPTS = { level: 2, time: 45, promo: 0 };
export const CHOICES = { level: [1, 2, 3], time: [0, 30, 45, 90], promo: [0, 1] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
const P = (s, id) => s.players.find(p => p.id === id);
const cur = s => s.players[s.turn];
export const has = (s, k) => s.players.some(p => p.lm.includes(k)); // có ai đã xây địa danh k chưa
export const nEst = p => Object.values(p.est).reduce((a, b) => a + b, 0);
export const estCost = (s, p, k) => EST[k].cost;
export function lmCost(p, k, s) {
  let c = LM[k].cost[Math.min(2, p.lm.length)];
  if (k !== 'quytd' && p.lm.includes('quytd')) c -= 2; // Quỹ tín dụng: địa danh sau rẻ 2 xu
  if (k === 'bephong' && s && s.players && s.players.some(o => o.lm.includes('thienvan'))) c -= 5; // Đài thiên văn
  return Math.max(0, c);
}
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fx = (s, o) => { s.fx.push({ id: ++s.fxId, ...o }); if (s.fx.length > 40) s.fx.splice(0, s.fx.length - 40); };
const deadline = s => { s.deadline = s.opts.time ? Date.now() + s.opts.time * 1000 : 0; };

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const lo = [], hi = [];
  for (const [k, d] of Object.entries(EST)) for (let i = 0; i < d.n; i++) (d.d === 'lo' ? lo : hi).push(k);
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, fx: [], fxId: 0, winner: null,
    log: [], roll: null, pend: null, todo: [], extra: false, built: null, last: null, again: false,
    decks: { lo: shuffle(lo, rnd), hi: shuffle(hi, rnd), lm: shuffle(Object.keys(LM).filter(k => !LM[k].promo || o.promo), rnd) },
    market: { lo: {}, hi: {}, lm: {} },
    players: players.slice(0, 5).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, coins: START_COINS, est: {}, lm: [] })) };
  for (const r of ['lo', 'hi', 'lm']) refill(s, r);
  s.turn = Math.floor(rnd() * s.players.length); s.first = s.turn; s.setup = 1; s.phase = 'setup'; s.n = 0;
  deadline(s);
  return s;
}
function refill(s, r) { // hàng chợ: đủ 5 loại khác nhau, lá trùng xếp chồng
  const m = s.market[r], d = s.decks[r];
  while (Object.keys(m).length < ROW && d.length) { const k = d.pop(); m[k] = (m[k] || 0) + 1; }
}
const rowOf = k => LM[k] ? 'lm' : EST[k].d;
const hits = (k, n) => n >= EST[k].a[0] && n <= EST[k].a[1];
function pay(s, from, to, amt, why) { // chuyển xu, không đủ thì trả hết số đang có
  const x = Math.min(amt, from.coins); if (x <= 0) return 0;
  from.coins -= x; to.coins += x; s.log.push({ t: 'pay', from: from.id, to: to.id, n: x, k: why }); return x;
}
function gain(s, p, amt, why) { if (amt <= 0) return 0; p.coins += amt; s.log.push({ t: 'get', id: p.id, n: amt, k: why }); return amt; }
function bonus(s, k) { // địa danh cộng thêm cho cả bàn: lúa / bánh răng / cửa hàng +1
  const g = EST[k].g;
  return (g === 'wheat' && has(s, 'chonong')) || (g === 'gear' && has(s, 'loren')) || (g === 'shop' && has(s, 'ttm')) ? 1 : 0;
}
function income(s) {
  const n = s.roll.sum, me = cur(s), N = s.players.length;
  let got = 0; // xu người đổ tự kiếm được trong bước này (để Nhà trọ / Toà thị chính xét)
  // 1) Quán ăn đỏ của người khác, trả theo chiều ngược kim đồng hồ từ người đổ
  for (let k = 1; k < N; k++) {
    const o = s.players[(s.turn - k + N) % N];
    for (const key of ORDER) {
      const d = EST[key]; if (d.c !== 'red' || !o.est[key] || !hits(key, n)) continue;
      const per = d.v + (has(s, 'nuocngot') ? 1 : 0);
      for (let i = 0; i < o.est[key]; i++) pay(s, me, o, per, key);
    }
  }
  // 2) Xanh dương (mọi người) + xanh lá (chỉ người đổ), theo chiều kim đồng hồ từ người đổ
  for (let k = 0; k < N; k++) {
    const p = s.players[(s.turn + k) % N];
    for (const key of ORDER) {
      const d = EST[key], c = p.est[key]; if (!c || !hits(key, n)) continue;
      if (d.c === 'blue') { const x = gain(s, p, c * (d.v + bonus(s, key)), key); if (p === me) got += x; }
      else if (d.c === 'green' && p === me) {
        let per;
        if (d.fx === 'get') per = d.v;
        else if (d.fx === 'per') per = d.v * d.per.reduce((a, q) => a + (p.est[q] || 0), 0);
        else if (d.fx === 'reds') per = d.v * ORDER.filter(q => EST[q].c === 'red').reduce((a, q) => a + (p.est[q] || 0), 0);
        else per = 0;
        per += bonus(s, key);
        got += gain(s, p, c * per, key);
      }
    }
  }
  // 3) Tím của người đổ
  for (const key of ORDER) {
    const d = EST[key], c = me.est[key]; if (d.c !== 'purple' || !c || !hits(key, n)) continue;
    for (let i = 0; i < c; i++) {
      if (d.fx === 'each') for (const o of s.players) if (o !== me) got += pay(s, o, me, d.v, key);
      if (d.fx === 'half') for (const o of s.players) if (o !== me && o.coins > 10) got += pay(s, o, me, Math.floor(o.coins / 2), key);
      if (d.fx === 'trade') s.todo.push({ k: 'trade' });
    }
  }
  // 4) Địa danh có tác dụng mãi (cho mọi người hoặc cho người xây, tuỳ lá)
  if (s.roll.dbl && has(s, 'chua')) for (const o of s.players) if (o !== me) got += pay(s, o, me, 2, 'chua');
  if (n === 12 && has(s, 'khoinghiep')) got += gain(s, me, 8, 'khoinghiep');
  if (n === 6 && has(s, 'suanha')) got += gain(s, me, ORDER.filter(q => EST[q].c === 'red').reduce((a, q) => a + (me.est[q] || 0), 0), 'suanha');
  if (s.roll.d.length === 2 && got === 0 && has(s, 'nhatro')) gain(s, me, 3, 'nhatro');
  if (s.roll.d.length === 1 && got === 0 && has(s, 'thichinh')) gain(s, me, 2, 'thichinh');
  if (s.roll.dbl && has(s, 'chuyennha') && nEst(me) > 0 && s.players.length > 1) s.todo.push({ k: 'move' });
  if (s.roll.dbl && has(s, 'congvien')) s.extra = true;
}
function nextTodo(s) { // việc phải chọn (đổi / cho công trình) rồi mới tới bước xây
  while (s.todo.length) {
    const t = s.todo.shift();
    if (t.k === 'trade' && nEst(cur(s)) > 0 && s.players.some(o => o !== cur(s) && nEst(o) > 0)) { s.pend = t; s.phase = 'pend'; deadline(s); return; }
    if (t.k === 'move' && nEst(cur(s)) > 0) { s.pend = t; s.phase = 'pend'; deadline(s); return; }
  }
  s.pend = null; toBuild(s);
}
function toBuild(s) {
  s.phase = 'build'; const me = cur(s);
  if (me.coins === 0) { me.coins = 1; s.log.push({ t: 'get', id: me.id, n: 1, k: 'bank' }); } // hết xu thì ngân hàng cho 1 xu
  deadline(s);
}
export function canBuild(s, p, k) {
  if (EST[k]) return (s.market[EST[k].d][k] || 0) > 0 && p.coins >= estCost(s, p, k);
  if (!LM[k] || !s.market.lm[k] || s.phase === 'setup') return false;
  if (k === 'quytd' && !(p.lm.length === 0 && s.players.filter(o => o.lm.length === 0).length === 1)) return false; // Quỹ tín dụng: chỉ người duy nhất chưa có địa danh
  return p.coins >= lmCost(p, k, s);
}
function build(s, p, k) {
  const r = rowOf(k);
  if (EST[k]) { p.coins -= estCost(s, p, k); p.est[k] = (p.est[k] || 0) + 1; }
  else { p.coins -= lmCost(p, k, s); p.lm.push(k); lmNow(s, p, k); }
  s.market[r][k]--; if (!s.market[r][k]) delete s.market[r][k]; refill(s, r);
  s.built = k; s.log.push({ t: 'build', id: p.id, k }); fx(s, { t: 'build', pid: p.id, k });
}
function lmNow(s, p, k) { // địa danh có tác dụng ngay lúc xây
  const others = s.players.filter(o => o !== p);
  if (k === 'nhphap') for (const o of others) pay(s, o, p, 2, k);
  if (k === 'baotang') for (const o of others) pay(s, o, p, 3 * o.lm.length, k);
  if (k === 'nxb') for (const o of others) pay(s, o, p, ORDER.filter(q => EST[q].g === 'shop').reduce((a, q) => a + (o.est[q] || 0), 0), k);
  if (k === 'daitv') for (const o of others) pay(s, o, p, ORDER.filter(q => EST[q].c === 'red').reduce((a, q) => a + (o.est[q] || 0), 0), k);
  if (k === 'trienlam') for (const o of others) if (o.coins > 10) pay(s, o, p, Math.floor(o.coins / 2), k);
  if (k === 'clbrieng') for (const o of others) if (o.lm.length === 2) pay(s, o, p, 5, k);
  if (k === 'congvienxanh') { const tot = s.players.reduce((a, o) => a + o.coins, 0), each = Math.ceil(tot / s.players.length); for (const o of s.players) o.coins = each; s.log.push({ t: 'park', n: each }); }
  if (k === 'daiphat') s.extra = true;
}
function endTurn(s) {
  const me = cur(s);
  if (!s.built && has(s, 'sanbay')) gain(s, me, 5, 'sanbay'); // Sân bay: lượt không xây gì thì +5 xu
  if (me.lm.length >= WIN_LM || me.lm.includes('bephong')) return finish(s, me);
  s.last = { id: me.id, roll: s.roll, log: s.log, built: s.built };
  const again = s.extra; s.extra = false; s.n++;
  if (!again) s.turn = (s.turn + 1) % s.players.length;
  startTurn(s, again);
}
function startTurn(s, again) {
  s.phase = 'roll'; s.roll = null; s.log = []; s.built = null; s.pend = null; s.todo = []; s.again = !!again;
  deadline(s); fx(s, { t: 'turn', pid: cur(s).id, again: !!again });
}
function finish(s, p) {
  s.last = { id: p.id, roll: s.roll, log: s.log, built: s.built };
  s.phase = 'ended'; s.deadline = 0; s.winner = [p.id]; fx(s, { t: 'end', pid: p.id });
}
function setupNext(s) { // 3 vòng xây đầu ván, hết vòng thì người đầu tiên đổ xúc xắc
  s.turn = (s.turn + 1) % s.players.length;
  if (s.turn === s.first) {
    s.setup++;
    if (s.setup > SETUP_ROUNDS) { s.turn = s.first; startTurn(s, false); return; }
  }
  deadline(s);
}
// ---------- hành động ----------
export function applyAction(s, pid, a, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (!a || typeof a !== 'object') return { ok: false };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const me = P(s, pid);
  if (a.type === 'timeout') {
    if (!me || !s.deadline || Date.now() < s.deadline - 300) return { ok: false };
    const b = botAction(s, cur(s).id, true); const r = b ? act(s, cur(s), b, rnd) : { ok: false };
    if (!r.ok) act(s, cur(s), { type: 'pass' }, rnd);
    s.seq++; return { ok: true };
  }
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (cur(s) !== me) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  const r = act(s, me, a, rnd); if (r.ok) s.seq++; return r;
}
function act(s, me, a, rnd) {
  if (s.phase === 'setup') {
    if (a.type === 'pass') { s.log = [{ t: 'pass', id: me.id }]; s.last = { id: me.id, log: s.log }; s.log = []; setupNext(s); return { ok: true }; }
    if (a.type === 'build' && EST[a.k]) {
      if (!canBuild(s, me, a.k)) return { ok: false, reason: 'Không đủ xu hoặc không có lá này.' };
      s.log = []; build(s, me, a.k); s.last = { id: me.id, log: s.log, built: a.k }; s.log = []; s.built = null; setupNext(s); return { ok: true };
    }
    return { ok: false, reason: 'Vòng đầu chỉ xây công trình.' };
  }
  if (s.phase === 'roll') {
    if (a.type !== 'roll') return { ok: false };
    const nd = a.n === 2 ? 2 : 1, d = Array.from({ length: nd }, () => 1 + Math.floor(rnd() * 6));
    s.roll = { d, sum: d.reduce((x, y) => x + y, 0), dbl: nd === 2 && d[0] === d[1] }; s.log = []; s.todo = [];
    fx(s, { t: 'roll', pid: me.id, d }); income(s); nextTodo(s); return { ok: true };
  }
  if (s.phase === 'pend') {
    const t = s.pend;
    if (t.k === 'trade') {
      if (a.type === 'skip') { s.log.push({ t: 'notrade', id: me.id }); nextTodo(s); return { ok: true }; }
      if (a.type !== 'trade') return { ok: false };
      const o = P(s, a.pid); if (!o || o === me || !me.est[a.give] || !o.est[a.take]) return { ok: false, reason: 'Chọn 1 công trình của bạn và 1 của người khác.' };
      me.est[a.give]--; if (!me.est[a.give]) delete me.est[a.give]; o.est[a.give] = (o.est[a.give] || 0) + 1;
      o.est[a.take]--; if (!o.est[a.take]) delete o.est[a.take]; me.est[a.take] = (me.est[a.take] || 0) + 1;
      s.log.push({ t: 'trade', id: me.id, to: o.id, give: a.give, take: a.take }); fx(s, { t: 'trade', pid: me.id, to: o.id, give: a.give, take: a.take });
      nextTodo(s); return { ok: true };
    }
    if (t.k === 'move') {
      if (a.type !== 'give' || !me.est[a.k]) return { ok: false, reason: 'Chọn 1 công trình để cho.' };
      const N = s.players.length, o = s.players[(s.turn - 1 + N) % N]; // người bên phải = người đi ngay trước mình
      me.est[a.k]--; if (!me.est[a.k]) delete me.est[a.k]; o.est[a.k] = (o.est[a.k] || 0) + 1;
      s.log.push({ t: 'move', id: me.id, to: o.id, k: a.k }); fx(s, { t: 'move', pid: me.id, to: o.id, k: a.k });
      nextTodo(s); return { ok: true };
    }
  }
  if (s.phase === 'build') {
    if (a.type === 'pass') { endTurn(s); return { ok: true }; }
    if (a.type === 'build') {
      if (!canBuild(s, me, a.k)) return { ok: false, reason: a.k === 'quytd' ? 'Quỹ tín dụng chỉ dành cho người duy nhất chưa có địa danh.' : 'Không đủ xu.' };
      build(s, me, a.k); endTurn(s); return { ok: true };
    }
  }
  return { ok: false };
}
export function actors(s) { return s.phase === 'ended' ? [] : [cur(s).id]; }
export function viewFor(s, pid) {
  const me = P(s, pid);
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, setup: s.setup, turn: cur(s).id, n: s.n, again: s.again, roll: s.roll, log: s.log, last: s.last || null, pend: s.pend,
    market: s.market, left: { lo: s.decks.lo.length, hi: s.decks.hi.length, lm: s.decks.lm.length }, built: s.built, winner: s.winner, fx: s.fx.slice(-14), me: me ? pid : null,
    solo: s.players.filter(p => !p.isBot).length <= 1,
    dl: s.deadline ? Math.max(0, s.deadline - Date.now()) : -1,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, coins: p.coins, est: p.est, lm: p.lm, score: p.lm.length })) };
}
// botAction được import động ở đây để tránh vòng lặp: def.js dùng bot.js, bot.js dùng engine.js.
import { botAction } from './bot.js?v=1';
export { botAction };
