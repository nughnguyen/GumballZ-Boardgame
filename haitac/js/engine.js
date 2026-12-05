// 🏴‍☠️ Đua Thuyền Hải Tặc (Jamaica) – thuần logic, 2–6 người. Không đụng tới trình duyệt.
// Mỗi vòng: thuyền trưởng đổ 2 xúc xắc, chọn viên nào cho buổi sáng ☀ / buổi tối ☾
// → cả bàn cùng úp 1 lá → lần lượt từ thuyền trưởng, mỗi người làm việc buổi sáng
// rồi buổi tối của lá mình (Tiến / Lùi / chất Vàng / Thực phẩm / Thuốc súng theo số xúc xắc).
// Dừng ô có thuyền khác → đánh nhau trước, rồi trả phí ô (biển = thực phẩm, cảng = vàng)
// hoặc rút kho báu ở hang. Thiếu hàng thì trả hết những gì có, ghi nợ phần thiếu rồi lùi về
// ô gần nhất trả nổi. Một thuyền về Cảng Rồng là hết ván sau vòng đó:
// điểm = điểm vị trí + vàng + kho báu − nợ.
import { NODES, START, END, DIST, posVal, LAIRS, dests, backTo } from './board.js?v=1';

export const RES = { g: 'Vàng', f: 'Thực phẩm', p: 'Thuốc súng' };
export const ACT = { F: 'Tiến', B: 'Lùi', G: 'Vàng', O: 'Thực phẩm', P: 'Thuốc súng' };
const LOAD = { G: 'g', O: 'f', P: 'p' };
// 11 lá giống nhau cho mỗi người: [sáng, tối]
export const CARDS = [['F', 'G'], ['G', 'F'], ['F', 'O'], ['O', 'F'], ['F', 'P'], ['P', 'F'], ['F', 'F'], ['G', 'G'], ['B', 'O'], ['O', 'B'], ['B', 'P']];
// 12 kho báu: 4 quyền năng (ngửa), 5 báu vật có điểm (úp), 3 đồ nguyền trừ điểm (úp)
export const TREAS = [
  { k: 'map', n: 'Hải đồ cổ', e: '🗺️', up: 1, v: 0, t: 'Giữ 4 lá trên tay thay vì 3.' },
  { k: 'sabre', n: 'Gươm Thần', e: '⚔️', up: 1, v: 0, t: 'Mỗi trận được đổ lại xúc xắc của mình hoặc bắt đối thủ đổ lại (1 lần).' },
  { k: 'beth', n: 'Khẩu Thần Công', e: '💣', up: 1, v: 0, t: '+2 vào mỗi lần đổ xúc xắc chiến đấu.' },
  { k: 'hold6', n: 'Khoang Bí Mật', e: '📦', up: 1, v: 0, t: 'Thêm khoang chứa thứ 6.' },
  { k: 'pos', n: 'Nhẫn Ngọc Lục Bảo', e: '💍', v: 3 },
  { k: 'pos', n: 'Chuỗi Ngọc Trai', e: '📿', v: 3 },
  { k: 'pos', n: 'Tượng Vàng', e: '🗿', v: 5 },
  { k: 'pos', n: 'Vương Miện', e: '👑', v: 7 },
  { k: 'pos', n: 'Rương Châu Báu', e: '💎', v: 7 },
  { k: 'cur', n: 'Đầu Lâu Nguyền', e: '💀', v: -2 },
  { k: 'cur', n: 'Hũ Tro Ma', e: '⚱️', v: -3 },
  { k: 'cur', n: 'Bùa Hắc Ám', e: '🧿', v: -4 },
];
// xúc xắc chiến đấu: 2 4 6 8 10 ★ (0 = ngôi sao: thắng luôn). Thiếu hàng (luật 2021) đọc mặt khác.
export const FACES = [2, 4, 6, 8, 10, 0];
export const SHORT_FACE = ['port', 'sea', 'lair', 'port', 'sea', 'stay'];
export const DEFAULT_OPTS = { short: 21, ghost: 1, time: 30, level: 2 };
export const CHOICES = { short: [7, 21], ghost: [0, 1], time: [0, 30, 60], level: [1, 2, 3] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const MAX = 6;

let _rnd = Math.random;
export function setRandom(fn) { _rnd = fn || Math.random; }
const now = () => Date.now();
const rnd = n => Math.floor(_rnd() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const isStar = f => FACES[f] === 0;
export const P = (s, id) => (id === 'ghost' ? s.ghost : s.players.find(p => p.id === id));
export const ships = s => (s.ghost ? [...s.players, s.ghost] : s.players);
export const amount = (sh, r) => sh.holds.reduce((a, h) => a + (h.t === r ? h.n : 0), 0);
export const has = (sh, k) => sh.tr.some(t => TREAS[t].k === k);
export const handSize = p => (has(p, 'map') ? 4 : 3);
const emptyHolds = n => Array.from({ length: n }, () => ({ t: null, n: 0 }));

// ---------- hiệu ứng (giao diện diễn lại lần lượt) + hẹn giờ ----------
const DUR = { dice: 1300, reveal: 650, load: 500, pay: 500, short: 1000, fight: 700, roll: 1100, fres: 900, loot: 900, treasure: 1100, home: 1300, skip: 300, round: 500, end: 1500, dump: 400, ghost: 400 };
export function animMs(e) { return e.k === 'move' ? 220 + 260 * e.path.length : DUR[e.k] || 400; }
const snap = sh => ({ at: sh.at, home: sh.home, holds: sh.holds.map(h => [h.t, h.n]), tr: sh.tr.map(t => (TREAS[t].up ? t : -1)) });
const SNAPK = { move: 1, load: 1, dump: 1, pay: 1, treasure: 1, home: 1 };
function ev(s, e) {
  s.fxN = (s.fxN || 0) + 1;
  const x = { id: s.fxN, ...e };
  if (x.sub == null && s.phase === 'act' && s.cur) x.sub = s.cur.sub;
  if (SNAPK[e.k] && e.pid) x.S = snap(P(s, e.pid));
  if (e.k === 'loot') { x.Sw = snap(P(s, e.w)); x.Sl = snap(P(s, e.l)); }
  s.fx.push(x);
  if (s.fx.length > 160) s.fx.splice(0, s.fx.length - 160);
  s.anim += animMs(x);
  return x;
}
function settle(s) {
  const t = now();
  s.animUntil = Math.max(t, s.animUntil || 0) + s.anim;
  s.anim = 0;
  const T = s.opts.time * 1000;
  if (!T || s.phase === 'ended') { s.deadline = 0; return; }
  s.deadline = s.animUntil + (s.phase === 'pick' ? T : Math.max(15000, Math.round((T * 2) / 3)));
}
const log = (s, t) => { s.log.push(t); if (s.log.length > 60) s.log.shift(); };
const nm = (s, id) => (P(s, id) || {}).name || '?';

// ---------- tạo ván ----------
export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const ps = players.slice(0, MAX);
  if (ps.length < 2) throw new Error('Cần ít nhất 2 thuyền.');
  const ghost = ps.length === 2 && o.ghost;
  const pool = shuffle(TREAS.map((_, i) => i).filter(i => !(ghost && TREAS[i].k === 'beth')));
  const s = {
    gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, round: 0, phase: 'dice',
    cap: rnd(ps.length), dice: null, order: null,
    tdeck: pool.slice(0, 9), lairs: LAIRS.slice(), q: [], pend: null, fight: null,
    ending: false, fx: [], fxN: 0, anim: 0, animUntil: 0, deadline: 0, log: [], winner: null, final: null,
    players: ps.map(p => ({
      id: p.id, name: p.name, isBot: !!p.isBot, level: p.level || o.level || 2,
      at: START, home: false, debt: 0, holds: emptyHolds(5), tr: [],
      deck: shuffle(CARDS.map((_, i) => i)), hand: [], disc: [], card: null, shown: 0, tk: 0,
    })),
    ghost: ghost
      ? { id: 'ghost', name: 'Tàu Ma', ghost: true, at: START, home: false, debt: 0, holds: emptyHolds(5), tr: [TREAS.findIndex(t => t.k === 'beth')], tk: 0 }
      : null,
  };
  for (const p of s.players) { p.holds[0] = { t: 'f', n: 3 }; p.holds[1] = { t: 'g', n: 3 }; draw(p); }
  if (s.ghost) { s.ghost.holds[0] = { t: 'g', n: 5 }; s.ghost.holds[1] = { t: 'g', n: 3 }; }
  newRound(s);
  settle(s);
  return s;
}
function draw(p) {
  while (p.hand.length < handSize(p)) {
    if (!p.deck.length) {
      if (!p.disc.length) break;
      p.deck = shuffle(p.disc);
      p.disc = [];
    }
    p.hand.push(p.deck.pop());
  }
}
function newRound(s) {
  s.round++;
  s.phase = 'dice';
  s.order = null;
  s.dice = [1 + rnd(6), 1 + rnd(6)];
  s.q = [];
  s.pend = null;
  s.oi = 0;
  s.sub = 0;
  s.ghostDone = 0;
  for (const p of s.players) { p.card = null; p.shown = 0; p.sw = 0; }
  ev(s, { k: 'round', round: s.round, cap: s.players[s.cap].id });
  ev(s, { k: 'dice', by: s.players[s.cap].id, dice: s.dice.slice() });
  if (s.dice[0] === s.dice[1]) setOrder(s, false);
}
function setOrder(s, swap) {
  s.order = swap ? [s.dice[1], s.dice[0]] : s.dice.slice();
  s.phase = 'pick';
  ev(s, { k: 'order', by: s.players[s.cap].id, order: s.order.slice() });
  const t = Math.max(now(), s.animUntil || 0) + s.anim;
  for (const p of s.players) p.due = t + 1200 + rnd(2600);
}
function startAct(s) {
  s.phase = 'act';
  s.oi = 0;
  s.sub = 0;
  s.ord = s.players.map((_, i) => (s.cap + i) % s.players.length);
  run(s);
}

// ---------- chất hàng ----------
// chất n món loại r: vào 1 khoang trống; hết khoang trống thì đổ bỏ 1 khoang KHÁC loại;
// mọi khoang đều cùng loại thì bỏ qua.
function loadTask(s, t) {
  const sh = P(s, t.id);
  if (t.n <= 0) return;
  const e = sh.holds.findIndex(h => !h.t);
  if (e >= 0) {
    sh.holds[e] = { t: t.r, n: t.n };
    ev(s, { k: 'load', pid: sh.id, r: t.r, n: t.n, h: e, loot: !!t.loot });
    return;
  }
  const ok = sh.holds.map((h, i) => (h.t !== t.r ? i : -1)).filter(i => i >= 0);
  if (!ok.length) {
    ev(s, { k: 'skip', pid: sh.id, why: 'full', r: t.r });
    log(s, `${nm(s, sh.id)}: khoang nào cũng đầy ${RES[t.r]} – bỏ qua.`);
    return;
  }
  if (ok.length === 1 || sh.ghost) {
    const i = sh.ghost ? ok.sort((a, b) => sh.holds[a].n - sh.holds[b].n)[0] : ok[0];
    dumpInto(s, sh, i, t);
    return;
  }
  s.pend = { k: 'dump', pid: sh.id, r: t.r, n: t.n, opts: ok, loot: !!t.loot };
}
function dumpInto(s, sh, i, t) {
  const h = sh.holds[i];
  ev(s, { k: 'dump', pid: sh.id, h: i, r: h.t, n: h.n });
  sh.holds[i] = { t: t.r, n: t.n };
  ev(s, { k: 'load', pid: sh.id, r: t.r, n: t.n, h: i, loot: !!t.loot });
}
// trả n món loại r, lấy từ khoang ít nhất trước (để trống khoang sớm)
function pay(sh, r, n) {
  for (const h of sh.holds.filter(h => h.t === r).sort((a, b) => a.n - b.n)) {
    const d = Math.min(h.n, n);
    h.n -= d;
    n -= d;
    if (!h.n) h.t = null;
    if (!n) break;
  }
}
function clearRes(sh, r) { for (const h of sh.holds) if (h.t === r) { h.t = null; h.n = 0; } }

// ---------- vòng xử lý: hàng việc s.q (việc mới chen lên đầu), dừng khi cần người chọn ----------
const push = (s, ...ts) => { s.q.unshift(...ts); };
function run(s) {
  let guard = 0;
  while (!s.pend && s.phase === 'act' && guard++ < 500) {
    if (s.q.length) { task(s, s.q.shift()); continue; }
    if (s.oi >= s.ord.length) {
      if (s.ghost && !s.ghost.home && s.ghostDone < 2) { push(s, { k: 'gmove', sub: s.ghostDone }); s.ghostDone++; continue; }
      endRound(s);
      return;
    }
    const p = s.players[s.ord[s.oi]];
    if (p.card == null || p.home) { s.oi++; s.sub = 0; continue; }
    if (!p.shown) { p.shown = 1; ev(s, { k: 'reveal', pid: p.id, c: p.card }); }
    if (s.sub > 1) { s.oi++; s.sub = 0; continue; }
    const a = CARDS[p.card][s.sub], v = s.order[s.sub];
    s.cur = { pid: p.id, sub: s.sub };
    s.sub++;
    if (a === 'F' || a === 'B') push(s, { k: 'move', id: p.id, dir: a, n: v });
    else push(s, { k: 'load', id: p.id, r: LOAD[a], n: v });
  }
}
function task(s, t) {
  switch (t.k) {
    case 'move': return moveTask(s, t);
    case 'goto': return gotoTask(s, t);
    case 'arrive': return arriveTask(s, t);
    case 'fee': return feeTask(s, t);
    case 'load': return loadTask(s, t);
    case 'fight': return fightStart(s, t);
    case 'fpow': return fpowTask(s, t);
    case 'froll': return frollTask(s, t);
    case 'fsab': return fsabTask(s);
    case 'fres': return fresTask(s);
    case 'gmove': return ghostMove(s, t);
  }
}
function moveTask(s, t) {
  const sh = P(s, t.id);
  if (sh.home) return;
  if (t.dir === 'B' && sh.at === START) { ev(s, { k: 'skip', pid: sh.id, why: 'start' }); return; }
  const ds = dests(sh.at, t.n, t.dir);
  if (ds.length === 1 || sh.ghost) {
    push(s, { k: 'goto', id: sh.id, to: ds[0].to, path: ds[0].path, how: 'move', dir: t.dir });
    return;
  }
  s.pend = { k: 'route', pid: sh.id, dir: t.dir, n: t.n, opts: ds };
}
function gotoTask(s, t) {
  const sh = P(s, t.id), from = sh.at;
  sh.at = t.to;
  ev(s, { k: 'move', pid: sh.id, from, to: t.to, path: t.path, dir: t.dir, how: t.how });
  if (t.to === END && t.dir === 'F') {
    sh.home = true;
    s.ending = true;
    ev(s, { k: 'home', pid: sh.id });
    log(s, `🏁 ${nm(s, sh.id)} về Cảng Rồng! Hết vòng này là tính điểm.`);
    if (!sh.ghost && s.cur && s.cur.pid === sh.id) s.sub = 2; // về đích buổi sáng thì bỏ việc buổi tối
    return;
  }
  push(s, { k: 'arrive', id: sh.id, how: t.how });
}
function arriveTask(s, t) {
  const sh = P(s, t.id);
  if (sh.at === START || sh.at === END) return;
  const foes = ships(s).filter(o => o !== sh && o.at === sh.at && !o.home);
  push(s, { k: 'fee', id: sh.id, how: t.how });
  if (!foes.length) return;
  if (foes.length === 1 || sh.ghost) { push(s, { k: 'fight', a: sh.id, d: (sh.ghost ? ghostTarget(foes) : foes[0]).id }); return; }
  s.pend = { k: 'target', pid: sh.id, opts: foes.map(o => o.id) };
}
const ghostTarget = foes => foes.slice().sort((a, b) => amount(b, 'g') - amount(a, 'g'))[0];
function feeTask(s, t) {
  const sh = P(s, t.id), n = NODES[sh.at];
  if (n.t === 'lair') {
    const li = s.lairs.indexOf(sh.at);
    if (li >= 0 && s.tdeck.length) takeLair(s, sh, sh.at);
    return;
  }
  if (n.t !== 'sea' && n.t !== 'port') return;
  if (sh.ghost || t.how === 'short21') return; // tàu ma không trả phí; thiếu hàng (2021) không trả phí ô mới
  const r = n.t === 'sea' ? 'f' : 'g';
  const have = amount(sh, r);
  if (have >= n.c) {
    pay(sh, r, n.c);
    ev(s, { k: 'pay', pid: sh.id, r, n: n.c, at: sh.at });
    return;
  }
  // thiếu hàng: trả hết những gì có, ghi nợ phần thiếu, rồi lùi về ô gần nhất
  clearRes(sh, r);
  sh.debt += n.c - have;
  ev(s, { k: 'pay', pid: sh.id, r, n: have, at: sh.at, short: 1, debt: n.c - have });
  if (s.opts.short === 21) {
    const f = rnd(6), kind = SHORT_FACE[f];
    const dst = kind === 'stay' ? { to: sh.at, path: [] } : backTo(sh.at, x => NODES[x].t === kind);
    ev(s, { k: 'short', pid: sh.id, r, face: f, kind, to: dst.to, rule: 21 });
    log(s, `😱 ${nm(s, sh.id)} thiếu ${RES[r]} (nợ ${n.c - have}): ${kind === 'stay' ? 'đứng yên' : 'lùi về ' + ({ port: 'cảng', sea: 'ô biển', lair: 'hang' })[kind] + ' gần nhất'}.`);
    if (dst.to !== sh.at) push(s, { k: 'goto', id: sh.id, to: dst.to, path: dst.path, how: 'short21', dir: 'B' });
  } else {
    const dst = backTo(sh.at, x => {
      const m = NODES[x];
      return m.t === 'lair' || (m.t === 'sea' && m.c <= amount(sh, 'f')) || (m.t === 'port' && m.c <= amount(sh, 'g'));
    });
    ev(s, { k: 'short', pid: sh.id, r, to: dst.to, rule: 7 });
    log(s, `😱 ${nm(s, sh.id)} thiếu ${RES[r]} (nợ ${n.c - have}): lùi về ô gần nhất trả nổi.`);
    if (dst.to !== sh.at) push(s, { k: 'goto', id: sh.id, to: dst.to, path: dst.path, how: 'short07', dir: 'B' });
  }
}

// ---------- kho báu ----------
function takeLair(s, sh, at) {
  const li = s.lairs.indexOf(at);
  if (li < 0 || !s.tdeck.length) return;
  s.lairs.splice(li, 1);
  sh.tk++;
  gainTr(s, sh, s.tdeck.pop(), at);
}
function gainTr(s, sh, tid, at) {
  sh.tr.push(tid);
  if (TREAS[tid].k === 'hold6') sh.holds.push({ t: null, n: 0 });
  ev(s, { k: 'treasure', pid: sh.id, at, tid, up: !!TREAS[tid].up, sec: !TREAS[tid].up ? sh.id : null });
  log(s, `💰 ${nm(s, sh.id)} rút kho báu ở hang${TREAS[tid].up ? ': ' + TREAS[tid].n : ''}.`);
}

// ---------- đánh nhau ----------
function fightStart(s, t) {
  s.fight = { a: t.a, d: t.d, ap: 0, af: null, dp: 0, df: null, sab: false };
  ev(s, { k: 'fight', a: t.a, d: t.d, at: P(s, t.a).at });
  log(s, `⚔️ ${nm(s, t.a)} tấn công ${nm(s, t.d)}!`);
  push(s, { k: 'fpow', side: 'a' });
}
function fpowTask(s, t) {
  const f = s.fight, id = t.side === 'a' ? f.a : f.d, sh = P(s, id), mx = amount(sh, 'p');
  if (sh.ghost || !mx) { push(s, { k: 'froll', side: t.side }); return; }
  s.pend = { k: 'pow', pid: id, side: t.side, max: mx };
}
export const power = (s, id, pw, face) => (isStar(face) ? Infinity : pw + FACES[face] + (has(P(s, id), 'beth') ? 2 : 0));
function frollTask(s, t) {
  const f = s.fight, face = rnd(6);
  if (t.side === 'a') f.af = face; else f.df = face;
  const id = t.side === 'a' ? f.a : f.d, pw = t.side === 'a' ? f.ap : f.dp;
  ev(s, { k: 'roll', pid: id, side: t.side, face, pw, tot: power(s, id, pw, face) });
  if (t.side === 'a' && !isStar(face)) push(s, { k: 'fpow', side: 'd' });
  else push(s, { k: 'fsab' });
}
export function fightWinner(s, f) {
  if (f.af != null && isStar(f.af)) return f.df != null && isStar(f.df) ? null : f.a;
  if (f.df == null) return null;
  if (isStar(f.df)) return f.d;
  const a = power(s, f.a, f.ap, f.af), d = power(s, f.d, f.dp, f.df);
  return a > d ? f.a : d > a ? f.d : null;
}
function fsabTask(s) {
  const f = s.fight;
  if (!f.sab) {
    const holder = [f.a, f.d].find(id => !P(s, id).ghost && has(P(s, id), 'sabre'));
    const w = fightWinner(s, f);
    if (holder && w !== holder) {
      const opts = [];
      if ((holder === f.a ? f.af : f.df) != null) opts.push('own');
      opts.push('opp');
      s.pend = { k: 'sabre', pid: holder, opts };
      return;
    }
  }
  push(s, { k: 'fres' });
}
function sabreUse(s, pid, w) {
  const f = s.fight;
  f.sab = true;
  if (w === 'no') { push(s, { k: 'fres' }); return; }
  const side = (pid === f.a) === (w === 'own') ? 'a' : 'b';
  const face = rnd(6);
  if (side === 'a') {
    const was = f.af;
    f.af = face;
    ev(s, { k: 'roll', pid: f.a, side: 'a', face, pw: f.ap, tot: power(s, f.a, f.ap, face), sabre: pid });
    if (isStar(was) && f.df == null && !isStar(face)) { push(s, { k: 'fpow', side: 'd' }); return; }
  } else {
    f.df = face;
    ev(s, { k: 'roll', pid: f.d, side: 'd', face, pw: f.dp, tot: power(s, f.d, f.dp, face), sabre: pid });
  }
  push(s, { k: 'fres' });
}
function lootOpts(s, w, l) {
  const W = P(s, w), L = P(s, l), o = [];
  L.holds.forEach((h, i) => { if (h.t && h.n) o.push({ k: 'hold', i, r: h.t, n: h.n }); });
  L.tr.forEach((t, i) => { if (!(L.ghost && TREAS[t].k === 'beth')) o.push({ k: 'tr', i }); });
  if (!W.ghost) W.tr.forEach((t, i) => { if (TREAS[t].k === 'cur') o.push({ k: 'curse', i }); });
  return o;
}
function fresTask(s) {
  const f = s.fight, w = fightWinner(s, f), l = w == null ? null : w === f.a ? f.d : f.a;
  ev(s, { k: 'fres', a: f.a, d: f.d, w, l });
  s.fight = null;
  if (w == null) { log(s, '⚔️ Hoà – không ai mất gì.'); return; }
  log(s, `🏆 ${nm(s, w)} thắng trận.`);
  const o = lootOpts(s, w, l);
  if (!o.length) return;
  if (P(s, w).ghost) { doLoot(s, w, l, ghostLoot(s, l, o)); return; }
  s.pend = { k: 'loot', pid: w, from: l, opts: o };
}
function ghostLoot(s, l, o) {
  const gh = o.filter(x => x.k === 'hold' && x.r === 'g').sort((a, b) => b.n - a.n);
  if (gh.length) return gh[0];
  const tr = o.filter(x => x.k === 'tr');
  if (tr.length) return tr[rnd(tr.length)];
  return o.filter(x => x.k === 'hold').sort((a, b) => b.n - a.n)[0] || o[0];
}
function moveTr(s, from, to, i) {
  const tid = from.tr.splice(i, 1)[0];
  to.tr.push(tid);
  if (TREAS[tid].k === 'hold6') {
    const h = from.holds.pop() || { t: null, n: 0 };
    to.holds.push(h);
  }
  return tid;
}
function doLoot(s, w, l, o) {
  const W = P(s, w), L = P(s, l);
  if (o.k === 'hold') {
    const h = L.holds[o.i];
    const r = h.t, n = h.n;
    L.holds[o.i] = { t: null, n: 0 };
    ev(s, { k: 'loot', w, l, what: 'hold', r, n, h: o.i });
    log(s, `🏴‍☠️ ${nm(s, w)} cướp khoang ${n} ${RES[r]} của ${nm(s, l)}.`);
    if (W.ghost && r !== 'g') { ev(s, { k: 'skip', pid: w, why: 'sea', r, n }); return; } // tàu ma ném hàng không phải vàng xuống biển
    push(s, { k: 'load', id: w, r, n, loot: true });
  } else if (o.k === 'tr') {
    const tid = moveTr(s, L, W, o.i), up = !!TREAS[tid].up;
    ev(s, { k: 'loot', w, l, what: 'tr', tid, up, sec: up ? null : [w, l] });
    log(s, `🏴‍☠️ ${nm(s, w)} cướp 1 kho báu của ${nm(s, l)}${up ? ': ' + TREAS[tid].n : ''}.`);
  } else {
    const tid = moveTr(s, W, L, o.i);
    ev(s, { k: 'loot', w, l, what: 'curse', tid, sec: [w, l] });
    log(s, `💀 ${nm(s, w)} tống 1 món đồ nguyền sang ${nm(s, l)}.`);
  }
}

// ---------- tàu ma (2 người) ----------
function ghostMove(s, t) {
  const g = s.ghost;
  if (g.home) return;
  const v = s.order[t.sub];
  const all = ships(s).filter(x => !x.home), d = DIST[g.at];
  const lead = all.every(x => x === g || DIST[x.at] > d);
  const last = all.every(x => x === g || DIST[x.at] < d);
  const dirs = lead ? ['B'] : last ? ['F'] : ['F', 'B'];
  const cap = s.players[s.cap], opp = s.players.find(p => p !== cap);
  let best = null, bs = -1e9;
  for (const dir of dirs) {
    if (dir === 'B' && g.at === START) continue;
    for (const o of dests(g.at, v, dir)) {
      let sc = dir === 'F' ? 1 : 0;
      if (opp && opp.at === o.to && o.to !== END) sc += 10;
      if (cap.at === o.to && o.to !== END) sc -= 10;
      if (sc > bs) { bs = sc; best = { dir, ...o }; }
    }
  }
  s.cur = { pid: 'ghost', sub: t.sub };
  ev(s, { k: 'ghost', sub: t.sub, v });
  if (!best) { ev(s, { k: 'skip', pid: 'ghost', why: 'start' }); return; }
  push(s, { k: 'goto', id: 'ghost', to: best.to, path: best.path, how: 'move', dir: best.dir });
}

// ---------- hết vòng / hết ván ----------
function endRound(s) {
  s.cur = null;
  for (const p of s.players) {
    if (p.card != null) { p.disc.push(p.card); p.card = null; }
    p.shown = 0;
    draw(p);
  }
  if (s.ending) return finish(s);
  s.cap = (s.cap + 1) % s.players.length;
  newRound(s);
}
export function scoreOf(s, sh) {
  const pos = posVal(sh.at);
  const gold = amount(sh, 'g');
  const tr = sh.tr.reduce((a, t) => a + TREAS[t].v, 0);
  const debt = sh.debt || 0;
  return { id: sh.id, pos, gold, tr, debt, total: pos + gold + tr - debt, dist: DIST[sh.at] };
}
function finish(s) {
  s.phase = 'ended';
  s.pend = null;
  s.q = [];
  s.fight = null;
  const rows = ships(s).map(sh => scoreOf(s, sh)).sort((a, b) => b.total - a.total || a.dist - b.dist);
  s.final = rows;
  const top = rows[0];
  s.winner = rows.filter(r => r.total === top.total && r.dist === top.dist).map(r => r.id);
  ev(s, { k: 'end', winner: s.winner });
}

// ---------- hành động của người chơi ----------
export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  const me = s.players.find(p => p.id === pid);
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  s.anim = 0;
  (s.fxB = s.fxB || []).push(s.fxN);
  if (s.fxB.length > 4) s.fxB.shift();
  if (a.type === 'timeout') {
    if (!s.deadline || now() < s.deadline - 300) return { ok: false, reason: 'Chưa hết giờ.' };
    let n = 0;
    for (const id of actors(s)) {
      const b = botAction(s, id, true);
      if (b && b.type !== 'timeout') { const r = applyOne(s, id, b); if (r.ok) n++; }
    }
    if (!n) return { ok: false };
    s.seq++;
    settle(s);
    return { ok: true };
  }
  const r = applyOne(s, pid, a);
  if (!r.ok) return r;
  s.seq++;
  settle(s);
  return r;
}
function applyOne(s, pid, a) {
  const me = s.players.find(p => p.id === pid);
  if (s.phase === 'dice') {
    if (a.type !== 'dice' || s.players[s.cap].id !== pid) return { ok: false, reason: 'Chờ thuyền trưởng xếp xúc xắc.' };
    setOrder(s, !!a.swap);
    return { ok: true };
  }
  if (s.phase === 'pick') {
    if (a.type !== 'pick') return { ok: false };
    if (me.card != null || me.home) return { ok: false, reason: 'Bạn chọn lá rồi.' };
    const i = a.i;
    if (!Number.isInteger(i) || i < 0 || i >= me.hand.length) return { ok: false };
    me.card = me.hand.splice(i, 1)[0];
    ev(s, { k: 'picked', pid });
    if (s.players.every(p => p.home || p.card != null)) startAct(s);
    return { ok: true };
  }
  if (s.phase !== 'act' || !s.pend || s.pend.pid !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  const pd = s.pend;
  if (pd.k === 'route') {
    const o = pd.opts.find(x => x.to === a.to);
    if (a.type !== 'route' || !o) return { ok: false, reason: 'Chọn một ô sáng trên bản đồ.' };
    s.pend = null;
    push(s, { k: 'goto', id: pid, to: o.to, path: o.path, how: 'move', dir: pd.dir });
  } else if (pd.k === 'target') {
    if (a.type !== 'target' || !pd.opts.includes(a.id)) return { ok: false };
    s.pend = null;
    push(s, { k: 'fight', a: pid, d: a.id });
  } else if (pd.k === 'pow') {
    const n = a.n;
    if (a.type !== 'pow' || !Number.isInteger(n) || n < 0 || n > pd.max) return { ok: false };
    s.pend = null;
    const f = s.fight;
    if (n) pay(me, 'p', n);
    if (pd.side === 'a') f.ap = n; else f.dp = n;
    if (n) ev(s, { k: 'pay', pid, r: 'p', n, fight: 1 });
    push(s, { k: 'froll', side: pd.side });
  } else if (pd.k === 'sabre') {
    if (a.type !== 'sabre' || !(a.w === 'no' || pd.opts.includes(a.w))) return { ok: false };
    s.pend = null;
    sabreUse(s, pid, a.w);
  } else if (pd.k === 'loot') {
    const o = pd.opts[a.o];
    if (a.type !== 'loot' || !o) return { ok: false };
    s.pend = null;
    doLoot(s, pid, pd.from, o);
  } else if (pd.k === 'dump') {
    if (a.type !== 'dump' || !pd.opts.includes(a.i)) return { ok: false };
    s.pend = null;
    dumpInto(s, me, a.i, { r: pd.r, n: pd.n, loot: pd.loot });
  } else return { ok: false };
  run(s);
  return { ok: true };
}
export function actors(s) {
  if (s.phase === 'dice') return [s.players[s.cap].id];
  if (s.phase === 'pick') return s.players.filter(p => !p.home && p.card == null).map(p => p.id);
  if (s.phase === 'act' && s.pend) return [s.pend.pid];
  return [];
}

// ---------- góc nhìn từng người (giấu bài trên tay, lá đã úp chưa lật, kho báu úp của người khác) ----------
const secretOk = (sec, pid) => sec == null || (Array.isArray(sec) ? sec.includes(pid) : sec === pid);
export function viewFor(s, pid, since) {
  const end = s.phase === 'ended';
  const shipV = sh => ({
    id: sh.id, name: sh.name, ghost: !!sh.ghost, isBot: !!sh.isBot, at: sh.at, home: sh.home,
    debt: sh.debt || 0, holds: sh.holds.map(h => ({ t: h.t, n: h.n })), tk: sh.tk,
    tr: sh.tr.map(t => (end || sh.id === pid || TREAS[t].up ? t : -1)),
    hand: sh.id === pid ? sh.hand.slice() : null, handN: sh.hand ? sh.hand.length : 0,
    picked: sh.card != null, card: sh.card != null && (sh.shown || sh.id === pid) ? sh.card : null,
    top: sh.disc && sh.disc.length ? sh.disc[sh.disc.length - 1] : null,
  });
  const from = since != null ? since : s.fxB && s.fxB.length ? s.fxB[0] : 0;
  const fx = s.fx.filter(e => e.id > from).slice(-70).map(e => {
    if ((e.k === 'treasure' || e.k === 'loot') && e.tid != null && !e.up && !end && !secretOk(e.sec, pid)) {
      const x = { ...e };
      delete x.tid;
      return x;
    }
    return e;
  });
  let pd = s.pend ? { ...s.pend } : null;
  if (pd && pd.pid !== pid && pd.k === 'loot') pd = { ...pd, opts: pd.opts.map(o => { const x = { ...o }; delete x.tid; return x; }) };
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round, cap: s.players[s.cap].id, solo: s.players.filter(p => !p.isBot).length <= 1,
    dice: s.dice, order: s.order, cur: s.cur || null, pend: pd,
    fight: s.fight ? { ...s.fight } : null, lairs: s.lairs.slice(), tdeckN: s.tdeck.length, ending: s.ending,
    players: s.players.map(shipV), ghost: s.ghost ? shipV(s.ghost) : null,
    me: s.players.some(p => p.id === pid) ? pid : null,
    acts: actors(s), left: s.deadline ? Math.max(0, s.deadline - now()) : -1,
    anim: Math.max(0, (s.animUntil || 0) - now()),
    fx, fxN: s.fxN, log: s.log.slice(-12), final: s.final, winner: s.winner,
  };
}

// ---------- máy: bot.js giữ logic chọn nước (xem viewFor) ----------
// Engine chỉ giữ một hook để đường 'timeout' cũng đi được bằng bot; bot.js tự gắn
// hook này khi được nạp (import bot.js là đủ). Chưa gắn thì timeout trả về không đi được.
let botImpl = null;
export function _setBotImpl(fn) { botImpl = fn; }
const botAction = (s, pid, forced) => (botImpl ? botImpl(s, pid, forced) : null);
