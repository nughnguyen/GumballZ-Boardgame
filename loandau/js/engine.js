// ⚔️ Loạn Đấu Hầm Ngục (Dungeon Mayhem) – thuần logic, 2–4 người.
// Mỗi người 10 máu, một bộ bài riêng theo nhân vật. Lượt: rút 1 lá, đánh ít nhất
// 1 lá (lá có ➕ cho đánh thêm). Sát thương trừ khiên trước rồi mới vào máu.
// Người còn 0 máu thì bị loại; người đứng cuối cùng thắng. Một lá hạ hết mọi
// người còn lại cùng lúc thì hoà.
// Ký hiệu trên lá: ⚔️ sát thương · 🛡️ khiên (ở lại trước mặt tới khi vỡ) ·
// ❤️ hồi máu · 🃏 rút bài · ➕ đánh thêm lá · ★ sức mạnh riêng của lá.
export const MAXHP = 10;
export const START_HAND = 3;
export const PICK_MS = 30000;

export const CHARS = {
  ho: { name: 'Hổ Rống', cls: 'Chiến binh', emoji: '🐯', col: '#e0533a', tip: 'Đánh đau nhất bàn: có lá 4 sát thương, quét cả bàn.' },
  cu: { name: 'Cú Phù Thuỷ', cls: 'Pháp sư', emoji: '🦉', col: '#7a52d0', tip: 'Đủ món: cầu lửa cả bàn, đổi máu, cướp khiên.' },
  cuu: { name: 'Cừu Công Lý', cls: 'Hiệp sĩ thánh', emoji: '🐑', col: '#b8860b', tip: 'Vừa đánh vừa hồi máu, khó hạ gục.' },
  meo: { name: 'Mèo Mướp', cls: 'Đạo chích', emoji: '🐱', col: '#2fa36b', tip: 'Đánh liền nhiều lá, móc túi, cải trang né đòn.' },
};
export const CH_KEYS = Object.keys(CHARS);

/* Sức mạnh riêng của lá (★): mô tả ngắn cho người chơi. */
export const MP_TEXT = {
  whirl: 'Hồi 1 máu cho mỗi đối thủ, rồi đánh mỗi đối thủ 1.',
  roar: 'Mọi người (kể cả bạn) bỏ hết bài trên tay rồi rút 3 lá.',
  toss: 'Phá 1 lá khiên bất kỳ đang trên bàn.',
  vamp: 'Đổi số máu của bạn với 1 đối thủ.',
  charm: 'Lấy 1 lá khiên của đối thủ về che cho bạn.',
  fire: 'Mọi người (kể cả bạn) nhận 3 sát thương.',
  insp: 'Chọn 1 lá trong chồng bỏ của bạn đưa lên tay.',
  smite: 'Phá hết mọi lá khiên trên bàn (kể cả của bạn).',
  pick: 'Lấy lá trên cùng bộ bài của 1 đối thủ và đánh nó ngay.',
  sneak: 'Phá 1 lá khiên bất kỳ đang trên bàn.',
  disg: 'Tới lượt sau của bạn, lá của đối thủ không chạm được vào bạn và khiên của bạn.',
};

/* [khoá, tên lá, số lá trong bộ, ký hiệu {d,s,h,c,x}, sức mạnh riêng] */
const DECK_DEFS = {
  ho: [
    ['whirl', 'Lốc Vuốt Xoáy', 2, {}, 'whirl'], ['roar', 'Gầm Rung Hang', 2, { x: 1 }, 'roar'],
    ['toss', 'Quăng Đá Tảng', 2, { c: 1 }, 'toss'], ['mai', 'Khiên Mai Rùa', 1, { s: 3 }],
    ['van', 'Tấm Ván Cửa', 1, { s: 3 }], ['dam', 'Đấm Móc', 2, { d: 2 }],
    ['snack', 'Giờ Ăn Vặt', 1, { c: 2, h: 1 }], ['gong', 'Gồng Cơ', 2, { h: 1, c: 1 }],
    ['chuot', 'Túi Chuột', 1, { s: 1, c: 1 }], ['dien', 'NỔI ĐIÊN!', 2, { d: 4 }],
    ['hairiu', 'Hai Tay Hai Rìu', 2, { x: 2 }], ['kho', 'Mở Kho Vũ Khí', 2, { c: 2 }],
    ['riu', 'Rìu To Nhất Bản', 5, { d: 3 }], ['huc', 'Húc Đầu', 2, { d: 1, x: 1 }],
    ['gai', 'Khiên Gai', 1, { s: 2 }],
  ],
  cu: [
    ['taylua', 'Bàn Tay Lửa', 3, { d: 2 }], ['khay', 'Cười Khẩy', 2, { h: 1, x: 1 }],
    ['tieu', 'Phi Tiêu Phép', 3, { d: 1, x: 1 }], ['set', 'Sét Đánh', 4, { d: 3 }],
    ['sach', 'Đọc Sách Cấm', 3, { c: 3 }], ['nhanh', 'Nghĩ Nhanh Như Chớp', 3, { x: 2 }],
    ['ao', 'Phân Thân Ảo', 1, { s: 3 }], ['vamp', 'Đổi Mạng', 2, {}, 'vamp'],
    ['chan', 'Lá Chắn Phép', 2, { s: 1, c: 1 }], ['charm', 'Mê Hoặc', 2, {}, 'charm'],
    ['fire', 'Cầu Lửa', 2, {}, 'fire'], ['da', 'Da Hoá Đá', 1, { s: 2 }],
  ],
  cuu: [
    ['insp', 'Ơn Trên Soi Lối', 2, { h: 2 }, 'insp'], ['smite', 'Trảm Khiên', 1, { x: 1 }, 'smite'],
    ['ran', 'Lời Răn Đanh Thép', 3, { d: 2, h: 1 }], ['hao', 'Khiên Hào Quang', 2, { s: 3 }],
    ['bua', 'Búa Thánh', 3, { d: 3, h: 1 }], ['cl1', 'Vì Công Lý!', 3, { d: 1, x: 1 }],
    ['cl3', 'Công Lý Ngập Tràn!', 2, { d: 3 }], ['ngon', 'Ngón Tay Phán Xét', 2, { x: 2 }],
    ['cl2', 'Công Lý Tới Rồi!', 4, { d: 2 }], ['duyen', 'Duyên Dáng Ngời Ngời', 2, { c: 2 }],
    ['bang', 'Băng Bó Vết Thương', 1, { c: 2, h: 1 }], ['bong', 'Cún Bông', 1, { s: 2 }],
    ['gat', 'Gạt Kiếm Xoay', 2, { s: 1, c: 1 }],
  ],
  meo: [
    ['pick', 'Móc Túi', 2, {}, 'pick'], ['sneak', 'Đánh Lén', 2, { x: 1 }, 'sneak'],
    ['disg', 'Cải Trang', 2, {}, 'disg'], ['ban', 'Bạn Nhỏ Của Tớ', 1, { s: 3 }],
    ['dau', 'Hội Đầu Gấu', 2, { s: 2 }], ['le', 'Lẹ Tay', 2, { x: 2 }],
    ['dao2', 'Hai Phi Dao', 4, { d: 2 }], ['dao1', 'Một Phi Dao', 5, { d: 1, x: 1 }],
    ['dao3', 'Mưa Phi Dao', 3, { d: 3 }], ['ran', 'Rắn Có Cánh', 2, { s: 1, c: 1 }],
    ['thuoc', 'Thuốc Chôm Được', 2, { h: 1, x: 1 }], ['them', 'Thêm Dao Nữa', 1, { c: 2, h: 1 }],
  ],
};

/* Bảng lá: id dạng "ho-0" … "meo-27", mỗi nhân vật đúng 28 lá. */
export const CARD = {};
for (const ch of CH_KEYS) {
  let n = 0;
  for (const [k, name, cnt, sym, mp] of DECK_DEFS[ch]) {
    for (let i = 0; i < cnt; i++) {
      CARD[`${ch}-${n++}`] = { ch, k, name, d: sym.d || 0, s: sym.s || 0, h: sym.h || 0, c: sym.c || 0, x: sym.x || 0, mp: mp || null };
    }
  }
}
export const deckOf = ch => Object.keys(CARD).filter(id => CARD[id].ch === ch);
export const deckCount = ch => deckOf(ch).length;

export const DEFAULT_OPTS = { level: 2, pick: 1 };
export const CHOICES = { level: [1, 2, 3], pick: [0, 1] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const byId = (s, id) => s.players.find(p => p.id === id);
const alive = s => s.players.filter(p => p.alive);
const shieldPts = p => p.shields.reduce((a, x) => a + x.left, 0);
export const shieldTotal = shieldPts;

function fx(s, f) { s.fx.push({ id: ++s.fxId, ...f }); if (s.fx.length > 30) s.fx.splice(0, s.fx.length - 30); }

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, phase: 'pick', winner: null, tie: false,
    fx: [], fxId: 0, last: null, pend: null, left: 0, played: 0, turn: 0, first: 0,
    players: players.slice(0, 4).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, ch: null, hp: MAXHP,
      hand: [], deck: [], disc: [], shields: [], alive: true, immune: false })) };
  s.first = Math.floor(rnd() * s.players.length);
  if (!o.pick) {
    const cs = shuffle(CH_KEYS.slice(), rnd);
    s.players.forEach((p, i) => { p.ch = cs[i]; });
    begin(s, rnd);
  } else {
    s.deadline = Date.now() + PICK_MS;
  }
  s._rnd = rnd;
  return s;
}

function draw(s, p) {
  if (!p.deck.length) {
    if (!p.disc.length) return 0;
    p.deck = shuffle(p.disc, s._rnd || Math.random); p.disc = [];
    fx(s, { t: 'shuffle', pid: p.id });
  }
  p.hand.push(p.deck.shift());
  return 1;
}
const toDisc = (s, id) => { const o = s.players.find(p => p.ch === CARD[id].ch); if (o) o.disc.push(id); };

function begin(s, rnd) {
  s.phase = 'play';
  if (rnd) s._rnd = rnd;
  for (const p of s.players) {
    p.deck = shuffle(deckOf(p.ch), s._rnd || Math.random);
    p.hand = [];
    for (let i = 0; i < START_HAND; i++) draw(s, p);
  }
  s.turn = s.first;
  startTurn(s);
}

function startTurn(s) {
  const p = s.players[s.turn];
  p.immune = false;
  draw(s, p);
  s.left = 1; s.played = 0; s.pend = null;
  fx(s, { t: 'turn', pid: p.id });
}

function nextTurn(s) {
  if (s.phase !== 'play') return;
  for (let k = 0; k < 8; k++) {
    do s.turn = (s.turn + 1) % s.players.length; while (!s.players[s.turn].alive);
    startTurn(s);
    if (s.players[s.turn].hand.length) return;
  }
}

/* Cải Trang: lá của đối thủ không chạm được vào người này (kể cả khiên của họ). */
const blocked = (s, src, tgt) => tgt.id !== src.id && tgt.immune;

/* Gây n sát thương: khiên đỡ trước (khiên được chọn đỡ trước), thừa mới vào máu. */
function dealDamage(s, src, tgt, n, shieldId) {
  if (!tgt.alive || n <= 0 || blocked(s, src, tgt)) return 0;
  let hpLost = 0, broke = 0;
  for (let i = 0; i < n; i++) {
    if (tgt.shields.length) {
      let k = shieldId != null ? tgt.shields.findIndex(x => x.id === shieldId) : -1;
      if (k < 0) k = 0;
      const sh = tgt.shields[k];
      sh.left--;
      if (sh.left <= 0) { tgt.shields.splice(k, 1); toDisc(s, sh.id); broke++; shieldId = null; }
    } else {
      tgt.hp = Math.max(0, tgt.hp - 1);
      hpLost++;
    }
  }
  fx(s, { t: 'hit', pid: tgt.id, by: src.id, n: hpLost, broke });
  return hpLost;
}

function heal(s, p, n) {
  const before = p.hp;
  p.hp = Math.min(MAXHP, p.hp + n);
  if (p.hp > before) fx(s, { t: 'heal', pid: p.id, n: p.hp - before });
}

function destroyShield(s, src, shieldId) {
  for (const o of s.players) {
    const k = o.shields.findIndex(x => x.id === shieldId);
    if (k >= 0) {
      if (blocked(s, src, o)) return false;
      o.shields.splice(k, 1);
      toDisc(s, shieldId);
      fx(s, { t: 'break', pid: o.id, by: src.id });
      return true;
    }
  }
  return false;
}

function checkDeaths(s) {
  const dead = s.players.filter(p => p.alive && p.hp <= 0);
  if (!dead.length) return;
  const wasAlive = alive(s);
  for (const p of dead) {
    p.alive = false;
    for (const sh of p.shields) toDisc(s, sh.id);
    p.shields = [];
    fx(s, { t: 'ko', pid: p.id });
  }
  const left = alive(s);
  if (left.length <= 1) {
    s.phase = 'ended';
    s.pend = null;
    s.winner = left.length ? [left[0].id] : wasAlive.map(p => p.id);
    s.tie = !left.length;
  }
}

/* Lá này cần chọn gì thêm khi đánh. */
export function needs(id) {
  const c = CARD[id];
  if (!c) return {};
  return { t: c.d > 0 || ['vamp', 'pick'].includes(c.mp), sh: ['toss', 'sneak', 'charm'].includes(c.mp), disc: c.mp === 'insp' };
}

/* Số lượng mà view (chỉ có n/deckN/discN) và state đầy đủ đều đọc được. */
const handN = p => (p.hand ? p.hand.length : p.n || 0);
const deckN = p => (p.deck ? p.deck.length : p.deckN || 0);
const discN = p => (p.disc ? p.disc.length : p.discN || 0);

/* Các mục tiêu hợp lệ cho lá id của người pid (dùng được cho cả state lẫn view). */
export function targets(st, pid, id) {
  const c = CARD[id];
  if (!c) return {};
  const me = st.players.find(p => p.id === pid);
  const opp = st.players.filter(p => p.alive && p.id !== pid && !p.immune);
  if (c.mp === 'pick') return { t: opp.filter(p => deckN(p) + discN(p) > 0).map(p => p.id) };
  if (c.d > 0 || c.mp === 'vamp') return { t: opp.map(p => p.id) };
  if (c.mp === 'toss' || c.mp === 'sneak') {
    return { sh: st.players.filter(p => p.alive && (p.id === pid || !p.immune)).flatMap(p => p.shields.map(x => x.id)) };
  }
  if (c.mp === 'charm') return { sh: opp.flatMap(p => p.shields.map(x => x.id)) };
  if (c.mp === 'insp') return { disc: me ? (me.disc || []).slice() : [] };
  return {};
}

/* Đánh 1 lá (lá đã lấy ra khỏi tay, hoặc lá vừa móc được). */
function resolve(s, me, id, a) {
  const c = CARD[id];
  const T = targets(s, me.id, id);
  s.last = { by: me.id, id, t: a.t || null };
  fx(s, { t: 'play', pid: me.id, card: id, to: a.t || null });
  const keepShield = c.s > 0;
  const mp = c.mp;
  if (mp === 'whirl') {
    const os = alive(s).filter(o => o.id !== me.id);
    heal(s, me, os.filter(o => !o.immune).length);
    for (const o of os) dealDamage(s, me, o, 1, null);
  } else if (mp === 'roar') {
    for (const p of alive(s)) {
      if (blocked(s, me, p)) continue;
      for (const x of p.hand) toDisc(s, x);
      p.hand = [];
      for (let i = 0; i < 3; i++) draw(s, p);
    }
    fx(s, { t: 'roar', pid: me.id });
  } else if (mp === 'toss' || mp === 'sneak') {
    if (a.sh != null && T.sh.includes(a.sh)) destroyShield(s, me, a.sh);
  } else if (mp === 'vamp') {
    const t = byId(s, a.t);
    if (t && T.t.includes(t.id)) { const tmp = me.hp; me.hp = t.hp; t.hp = tmp; fx(s, { t: 'swap', pid: me.id, to: t.id }); }
  } else if (mp === 'charm') {
    if (a.sh != null && T.sh.includes(a.sh)) {
      for (const o of s.players) {
        const k = o.shields.findIndex(x => x.id === a.sh);
        if (k >= 0) { me.shields.push(o.shields.splice(k, 1)[0]); fx(s, { t: 'charm', pid: me.id, from: o.id }); }
      }
    }
  } else if (mp === 'fire') {
    for (const p of alive(s)) dealDamage(s, me, p, 3, null);
  } else if (mp === 'insp') {
    const k = me.disc.indexOf(a.cid);
    if (a.cid != null && k >= 0) { me.hand.push(me.disc.splice(k, 1)[0]); fx(s, { t: 'insp', pid: me.id }); }
  } else if (mp === 'smite') {
    for (const p of s.players) {
      if (blocked(s, me, p)) continue;
      if (p.shields.length) fx(s, { t: 'break', pid: p.id, by: me.id, all: 1 });
      for (const sh of p.shields) toDisc(s, sh.id);
      p.shields = [];
    }
  } else if (mp === 'disg') {
    me.immune = true;
    fx(s, { t: 'disg', pid: me.id });
  }
  /* Ký hiệu trên lá. */
  if (c.d > 0) {
    const t = byId(s, a.t);
    if (t && T.t.includes(t.id)) dealDamage(s, me, t, c.d, a.sh);
  }
  if (c.h) heal(s, me, c.h);
  if (c.c) for (let i = 0; i < c.c; i++) draw(s, me);
  if (keepShield) me.shields.push({ id, left: c.s });
  else toDisc(s, id);
  s.left += c.x;
  s.played++;
  checkDeaths(s);
}

function afterPlay(s, me) {
  if (s.phase !== 'play') return;
  if (s.pend) return;
  if (!me.alive) return nextTurn(s);
  s.left--;
  if (!me.hand.length) { draw(s, me); draw(s, me); }
  if (s.left <= 0 || !me.hand.length) nextTurn(s);
}

export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  const me = byId(s, pid);
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  if (s.phase === 'pick') {
    if (a.type === 'timeout') {
      if (Date.now() < s.deadline - 250) return { ok: false };
      s.seq++;
      const free = shuffle(CH_KEYS.filter(k => !s.players.some(p => p.ch === k)), s._rnd || Math.random);
      for (const p of s.players) if (!p.ch) p.ch = free.pop();
      begin(s);
      return { ok: true };
    }
    if (a.type !== 'char' || !CH_KEYS.includes(a.ch)) return { ok: false };
    if (s.players.some(p => p.ch === a.ch && p.id !== pid)) return { ok: false, reason: 'Nhân vật này có người chọn rồi.' };
    s.seq++;
    me.ch = a.ch;
    fx(s, { t: 'char', pid, ch: a.ch });
    if (s.players.every(p => p.ch)) begin(s);
    return { ok: true };
  }
  if (s.players[s.turn].id !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (a.type === 'end') {
    if (s.played < 1) return { ok: false, reason: 'Phải đánh ít nhất 1 lá rồi mới hết lượt.' };
    if (s.pend) return { ok: false, reason: 'Đánh lá vừa móc được trước đã.' };
    s.seq++;
    nextTurn(s);
    return { ok: true };
  }
  if (a.type !== 'play') return { ok: false };
  const id = a.id;
  const stolen = s.pend && s.pend.k === 'stolen';
  if (stolen) {
    if (id !== s.pend.id) return { ok: false, reason: 'Đánh lá vừa móc được trước đã.' };
  } else if (!me.hand.includes(id)) {
    return { ok: false, reason: 'Không có lá đó.' };
  }
  const c = CARD[id];
  if (!c) return { ok: false };
  const T = targets(s, pid, id);
  /* Có lựa chọn thì phải chọn đúng; không có ai để nhắm thì lá vẫn đánh được. */
  if (T.t && T.t.length && !T.t.includes(a.t)) return { ok: false, reason: 'Chọn người để nhắm.' };
  if (T.sh && T.sh.length && !T.sh.includes(a.sh)) return { ok: false, reason: 'Chọn lá khiên.' };
  if (T.disc && T.disc.length && !T.disc.includes(a.cid)) return { ok: false, reason: 'Chọn 1 lá trong chồng bỏ.' };
  if (a.sh != null && c.d > 0 && a.t != null) {
    const t = byId(s, a.t);
    if (!t || !t.shields.some(x => x.id === a.sh)) a.sh = null;
  }
  s.seq++;
  if (stolen) s.pend = null;
  else me.hand.splice(me.hand.indexOf(id), 1);
  if (c.mp === 'pick') {
    const t = byId(s, a.t);
    resolve(s, me, id, { t: a.t });
    if (s.phase === 'play' && t && T.t.includes(t.id) && me.alive) {
      if (!t.deck.length && t.disc.length) { t.deck = shuffle(t.disc, s._rnd || Math.random); t.disc = []; }
      const st = t.deck.shift();
      if (st != null) {
        s.pend = { k: 'stolen', id: st, from: t.id };
        fx(s, { t: 'steal', pid, from: t.id, card: st });
        return { ok: true };
      }
    }
    afterPlay(s, me);
    return { ok: true };
  }
  resolve(s, me, id, a);
  afterPlay(s, me);
  return { ok: true };
}

export function actors(s) {
  if (s.phase === 'pick') return s.players.filter(p => !p.ch).map(p => p.id);
  if (s.phase !== 'play') return [];
  return [s.players[s.turn].id];
}

export function viewFor(s, pid) {
  const me = byId(s, pid);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts,
    cur: s.phase === 'play' ? s.players[s.turn].id : null,
    left: s.left, played: s.played, winner: s.winner, tie: !!s.tie, last: s.last,
    solo: s.players.filter(p => !p.isBot).length <= 1,
    fx: s.fx.slice(-12), me: me ? pid : null,
    pend: s.pend && s.phase === 'play'
      ? (s.players[s.turn].id === pid ? s.pend : { k: s.pend.k, from: s.pend.from })
      : null,
    tleft: s.phase === 'pick' ? Math.max(0, s.deadline - Date.now()) : -1,
    players: s.players.map(p => ({
      id: p.id, name: p.name, isBot: p.isBot, ch: p.ch, hp: p.hp, alive: p.alive,
      immune: p.immune, shields: p.shields.map(x => ({ ...x })),
      n: p.hand.length, deckN: p.deck.length, discN: p.disc.length,
      top: p.disc.length ? p.disc[p.disc.length - 1] : null,
      disc: p.id === pid ? p.disc.slice() : null,
      hand: p.id === pid ? p.hand.slice() : null,
    })),
  };
}
