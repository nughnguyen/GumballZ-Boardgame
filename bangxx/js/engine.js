// 🎲 CÀ ĐÙNG! Xúc Xắc (Bang! The Dice Game) – luật thuần logic, 4–8 người.
// Vai bí mật như CÀ ĐÙNG! (Cảnh sát trưởng lật ngửa, +2 máu). Mỗi lượt đổ 5 xúc xắc
// tối đa 3 lần (Lucky Duke 4 lần), giữ lại mặt mình thích rồi dùng: bắn (1/2),
// bia hồi máu, mũi tên, thuốc nổ, súng máy. Không dùng tiền thật, chỉ xu ảo.
// File này chỉ dùng Math.random (để test gieo hạt giống qua Math.random).
export const FACES = ['arrow', 'dyn', 'one', 'two', 'beer', 'gat'];
export const FACE_NAME = { arrow: 'Mũi tên', dyn: 'Thuốc nổ', one: 'Bắn 1', two: 'Bắn 2', beer: 'Bia', gat: 'Súng máy' };
export const ARROW_PILE = 9, MAXP = 8;
export const ROLE_NAME = { sheriff: 'Cảnh sát trưởng', deputy: 'Phó cảnh sát', outlaw: 'Tội phạm', renegade: 'Kẻ hai mặt' };
export const ROLE_ICON = { sheriff: '⭐', deputy: '🔰', outlaw: '💀', renegade: '🐍' };
// Số vai theo số người chơi (luật gốc).
export const ROLE_DEAL = {
  4: ['sheriff', 'renegade', 'outlaw', 'outlaw'],
  5: ['sheriff', 'renegade', 'outlaw', 'outlaw', 'deputy'],
  6: ['sheriff', 'renegade', 'outlaw', 'outlaw', 'outlaw', 'deputy'],
  7: ['sheriff', 'renegade', 'outlaw', 'outlaw', 'outlaw', 'deputy', 'deputy'],
  8: ['sheriff', 'renegade', 'renegade', 'outlaw', 'outlaw', 'outlaw', 'deputy', 'deputy'],
};
// 16 nhân vật của bản xúc xắc (hp gốc, chưa cộng +2 của Cảnh sát trưởng).
export const CHARS = {
  bartcassidy: { name: 'Bart Cassidy', hp: 8, d: 'Bị bắn (1/2, súng máy) thì nhận 1 mũi tên thay vì mất máu.' },
  blackjack: { name: 'Black Jack', hp: 8, d: 'Được đổ lại Thuốc nổ (trừ khi đã ra 3 cái).' },
  calamityjanet: { name: 'Calamity Janet', hp: 8, d: 'Dùng mặt 1 như mặt 2 và ngược lại.' },
  elgringo: { name: 'El Gringo', hp: 7, d: 'Ai bắn làm bạn mất máu thì người đó phải nhận 1 mũi tên.' },
  jessejones: { name: 'Jesse Jones', hp: 9, d: 'Còn 4 máu trở xuống mà dùng Bia cho mình thì hồi 2.' },
  jourdonnais: { name: 'Jourdonnais', hp: 7, d: 'Thổ dân tấn công chỉ làm bạn mất tối đa 1 máu.' },
  kitcarlson: { name: 'Kit Carlson', hp: 7, d: 'Mỗi mặt Súng máy: bỏ 1 mũi tên của mình.' },
  luckyduke: { name: 'Lucky Duke', hp: 8, d: 'Được đổ thêm 1 lần (tổng 4 lần).' },
  paulregret: { name: 'Paul Regret', hp: 9, d: 'Không bao giờ mất máu vì Súng máy.' },
  pedroramirez: { name: 'Pedro Ramirez', hp: 8, d: 'Mỗi lần mất 1 máu, bỏ 1 mũi tên của mình.' },
  rosedoolan: { name: 'Rose Doolan', hp: 9, d: 'Mặt 1 / 2 bắn xa thêm 1 chỗ.' },
  sidketchum: { name: 'Sid Ketchum', hp: 8, d: 'Đầu lượt: chọn 1 người (kể cả mình) hồi 1 máu.' },
  slabthekiller: { name: 'Slab the Killer', hp: 8, d: 'Mỗi lượt 1 lần: bỏ 1 Bia để phát bắn 1/2 gây 2 máu.' },
  suzylafayette: { name: 'Suzy Lafayette', hp: 8, d: 'Kết thúc lượt mà không có mặt 1 / 2 nào thì hồi 2 máu.' },
  vulturesam: { name: 'Vulture Sam', hp: 9, d: 'Mỗi khi có người khác bị loại, hồi 2 máu.' },
  willythekid: { name: 'Willy the Kid', hp: 8, d: 'Chỉ cần 2 mặt Súng máy là bắn được.' },
};
export const DEFAULT_OPTS = { level: 2, time: 45 };
export const CHOICES = { level: [1, 2, 3], time: [0, 30, 45, 60] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const LEVEL_NAME = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
const has = (p, c) => p.ch === c;
const aliveList = s => s.players.filter(p => p.alive);
export const maxRolls = p => has(p, 'luckyduke') ? 4 : 3;
export const gatNeed = p => has(p, 'willythekid') ? 2 : 3;
const fx = (s, o) => { s.fx.push({ id: ++s.fxId, ...o }); if (s.fx.length > 40) s.fx.splice(0, s.fx.length - 40); };
const say = (s, t) => { s.log.push(t); if (s.log.length > 8) s.log.shift(); };
const stamp = s => { s.deadline = s.opts.time ? Date.now() + s.opts.time * 1000 : 0; };
const heal = (p, n) => { p.hp = Math.min(p.max, p.hp + n); };

export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const ps = players.slice(0, MAXP);
  const roles = shuffle([...ROLE_DEAL[Math.max(4, ps.length)]].slice(0, ps.length));
  if (!roles.includes('sheriff')) roles[0] = 'sheriff';
  const chars = shuffle(Object.keys(CHARS));
  const s = {
    gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, phase: 'roll',
    fx: [], fxId: 0, pile: ARROW_PILE, winner: null, side: null, deadline: 0, log: [], hurt: {},
    dice: [null, null, null, null, null], rolls: 0, used: [], slabUsed: false, dynBoom: false,
    players: ps.map((p, i) => {
      const ch = chars[i], hp = CHARS[ch].hp + (roles[i] === 'sheriff' ? 2 : 0);
      return { id: p.id, name: p.name, isBot: !!p.isBot, role: roles[i], ch, hp, max: hp, arrows: 0, alive: true };
    }),
  };
  s.turn = s.players.findIndex(p => p.role === 'sheriff');
  beginTurn(s);
  return s;
}

/** Khoảng cách vòng quanh bàn giữa 2 người còn sống (đi đường ngắn nhất). */
export function dist(s, a, b) {
  const al = aliveList(s), i = al.indexOf(a), j = al.indexOf(b);
  if (i < 0 || j < 0) return 99;
  const d = Math.abs(i - j);
  return Math.min(d, al.length - d);
}

/** Những ai bị bắn được bằng mặt f ('one' | 'two') từ p. */
export function shootable(s, p, f) {
  const al = aliveList(s), n = al.length, far = Math.floor(n / 2);
  const plus = has(p, 'rosedoolan') ? 1 : 0;
  let want = f === 'one' ? [1] : [2];
  if (has(p, 'calamityjanet')) want = [1, 2];
  const ok = new Set();
  for (const w of want) {
    let d = Math.min(w, far);
    if (n <= 3) d = 1; // còn ≤ 3 người: mặt 1 và 2 đều bắn người ngồi cạnh
    for (let k = d; k <= Math.min(far, d + plus); k++) ok.add(k);
  }
  return al.filter(q => q !== p && ok.has(dist(s, p, q))).map(q => q.id);
}

/** Có được đổ lại con xúc xắc i không (Thuốc nổ thì không, trừ Black Jack). */
export const canReroll = (s, p, i) => s.dice[i] !== 'dyn' || (has(p, 'blackjack') && s.dice.filter(d => d === 'dyn').length < 3);

/** Lấy 1 mũi tên từ giỏ; giỏ hết thì Thổ dân tấn công. */
export function giveArrow(s, p) {
  p.arrows++; s.pile--;
  fx(s, { t: 'arrow', to: p.id });
  if (s.pile <= 0) indianRaid(s);
}

/** Thổ dân tấn công: mỗi người mất máu bằng số mũi tên đang giữ (Jourdonnais tối đa 1). */
export function indianRaid(s) {
  say(s, { t: 'indians' });
  fx(s, { t: 'indians' });
  for (const q of s.players) {
    if (!q.alive || !q.arrows) continue;
    const n = has(q, 'jourdonnais') ? 1 : q.arrows;
    q.arrows = 0;
    damage(s, q, n, null, 'indians');
    if (s.phase === 'ended') break;
  }
  for (const q of s.players) q.arrows = 0;
  s.pile = ARROW_PILE;
}

/** Gây n máu lên q. kind: 'shot' | 'gat' | 'dyn' | 'indians'. src = người gây (để El Gringo). */
export function damage(s, q, n, src, kind) {
  if (!q.alive || n <= 0) return;
  // Bart Cassidy: nhận mũi tên thay vì mất máu (bắn / súng máy).
  if ((kind === 'shot' || kind === 'gat') && has(q, 'bartcassidy') && s.pile > 1 && q.arrows + 2 < q.hp) {
    for (let i = 0; i < n && q.alive && s.phase !== 'ended'; i++) { say(s, { t: 'bart', by: q.id }); giveArrow(s, q); }
    return;
  }
  q.hp -= n;
  fx(s, { t: 'hurt', to: q.id, n, kind, by: src ? src.id : null });
  if (src && src !== q) s.hurt[src.id + '>' + q.id] = (s.hurt[src.id + '>' + q.id] || 0) + n;
  if (has(q, 'pedroramirez')) for (let i = 0; i < n && q.arrows; i++) { q.arrows--; s.pile++; }
  if (q.hp <= 0) { eliminate(s, q); return; }
  // El Gringo: người bắn mình phải nhận 1 mũi tên.
  if ((kind === 'shot' || kind === 'gat') && src && src !== q && has(q, 'elgringo') && src.alive) giveArrow(s, src);
}

function eliminate(s, q) {
  q.hp = 0; q.alive = false;
  s.pile += q.arrows; q.arrows = 0;
  fx(s, { t: 'dead', who: q.id, role: q.role });
  say(s, { t: 'dead', who: q.id, role: q.role });
  for (const v of s.players) if (v.alive && has(v, 'vulturesam')) heal(v, 2);
  checkWin(s);
}

export function checkWin(s) {
  if (s.phase === 'ended') return true;
  const al = aliveList(s), sh = s.players.find(p => p.role === 'sheriff');
  let side = null;
  if (!sh.alive) side = al.length === 1 && al[0].role === 'renegade' ? 'renegade' : 'outlaw';
  else if (!al.some(p => p.role === 'outlaw' || p.role === 'renegade')) side = 'law';
  if (!side) return false;
  s.side = side; s.phase = 'ended'; s.deadline = 0;
  s.winner = s.players.filter(p =>
    side === 'law' ? (p.role === 'sheriff' || p.role === 'deputy')
    : side === 'outlaw' ? p.role === 'outlaw'
    : p.alive && p.role === 'renegade').map(p => p.id);
  fx(s, { t: 'win', side });
  return true;
}

function beginTurn(s) {
  const p = s.players[s.turn];
  s.dice = [null, null, null, null, null];
  s.rolls = 0; s.phase = 'roll'; s.used = []; s.slabUsed = false; s.dynBoom = false;
  if (has(p, 'sidketchum')) s.phase = 'sid'; // Sid chọn người hồi máu trước khi đổ
  stamp(s);
  fx(s, { t: 'turn', by: p.id });
}

function endTurn(s) {
  if (s.phase === 'ended' || checkWin(s)) return;
  const n = s.players.length;
  let t = s.turn;
  do { t = (t + 1) % n; } while (!s.players[t].alive);
  s.turn = t;
  beginTurn(s);
}

/** Đổ các con xúc xắc idx (lần đầu: cả 5 con). */
function rollDice(s, p, idx) {
  for (const i of idx) s.dice[i] = FACES[Math.floor(Math.random() * FACES.length)];
  s.rolls++;
  fx(s, { t: 'roll', by: p.id, dice: [...s.dice], idx });
  for (const i of idx) {
    if (s.dice[i] === 'arrow' && p.alive && s.phase !== 'ended') giveArrow(s, p);
    if (s.phase === 'ended') return;
  }
  if (!p.alive) return endTurn(s);
  if (s.dice.filter(d => d === 'dyn').length >= 3) {
    s.dynBoom = true;
    say(s, { t: 'dyn', by: p.id });
    damage(s, p, 1, null, 'dyn');
    return toResolve(s);
  }
  if (s.rolls >= maxRolls(p)) toResolve(s);
}

function toResolve(s) {
  if (s.phase === 'ended') return;
  const p = s.players[s.turn];
  if (!p.alive) return endTurn(s);
  s.phase = 'resolve';
  stamp(s);
  if (!pendingDice(s).length) finishResolve(s);
}

/** Chỉ số các mặt one/two/beer chưa dùng. */
export const pendingDice = s => s.dice.map((d, i) => (d === 'one' || d === 'two' || d === 'beer') && !s.used.includes(i) ? i : -1).filter(i => i >= 0);

/** Cuối lượt: xử lý Súng máy rồi (Suzy) hồi máu, sang lượt sau. */
function finishResolve(s) {
  const p = s.players[s.turn];
  if (s.phase === 'ended') return;
  const g = s.dice.filter(d => d === 'gat').length;
  if (has(p, 'kitcarlson')) for (let i = 0; i < g && p.arrows; i++) { p.arrows--; s.pile++; }
  if (g >= gatNeed(p)) {
    say(s, { t: 'gat', by: p.id });
    fx(s, { t: 'gat', by: p.id });
    s.pile += p.arrows; p.arrows = 0;
    for (const q of [...s.players]) {
      if (q !== p && q.alive && !has(q, 'paulregret')) {
        damage(s, q, 1, p, 'gat');
        if (s.phase === 'ended') return;
      }
    }
  }
  if (has(p, 'suzylafayette') && p.alive && !s.dice.some(d => d === 'one' || d === 'two')) heal(p, 2);
  endTurn(s);
}

/** Hết giờ: tự đi một nước an toàn (dùng cho người chơi thật ngồi im). */
function autoMove(s) {
  const p = s.players[s.turn];
  let guard = 0;
  while (s.phase !== 'ended' && guard++ < 30) {
    if (s.phase === 'sid') { applyAction(s, p.id, { type: 'sid', to: p.id }); continue; }
    if (s.phase === 'roll') {
      if (!s.rolls) { applyAction(s, p.id, { type: 'roll' }); continue; }
      applyAction(s, p.id, { type: 'stop' });
      continue;
    }
    if (s.phase === 'resolve') {
      const i = pendingDice(s)[0];
      if (i == null) break;
      const f = s.dice[i];
      if (f === 'beer') { applyAction(s, p.id, { type: 'use', i, to: p.id }); continue; }
      const t = shootable(s, p, f)[0];
      if (!t) break;
      applyAction(s, p.id, { type: 'use', i, to: t });
      continue;
    }
    break;
  }
}

export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const me = P(s, pid), cur = s.players[s.turn];
  if (a.type === 'timeout') {
    if (!me || !s.deadline || Date.now() < s.deadline - 300) return { ok: false };
    s.seq++;
    autoMove(s);
    return { ok: true };
  }
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (me !== cur) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  // Sid Ketchum: đầu lượt hồi 1 máu cho 1 người (kể cả mình).
  if (a.type === 'sid') {
    if (s.phase !== 'sid') return { ok: false };
    const t = P(s, a.to);
    if (!t || !t.alive) return { ok: false, reason: 'Chọn người còn sống.' };
    s.seq++;
    heal(t, 1);
    say(s, { t: 'sid', by: pid, to: t.id });
    s.phase = 'roll';
    stamp(s);
    return { ok: true };
  }
  if (a.type === 'roll') {
    if (s.phase !== 'roll') return { ok: false, reason: 'Hết lượt đổ.' };
    let idx;
    if (s.rolls === 0) idx = [0, 1, 2, 3, 4];
    else {
      idx = [...new Set((a.idx || []).map(Number))].filter(i => i >= 0 && i < 5);
      if (!idx.length) return { ok: false, reason: 'Chọn xúc xắc để đổ lại.' };
      if (idx.some(i => !canReroll(s, me, i))) return { ok: false, reason: 'Không đổ lại Thuốc nổ được.' };
    }
    s.seq++;
    rollDice(s, me, idx);
    return { ok: true };
  }
  if (a.type === 'stop') {
    if (s.phase !== 'roll' || !s.rolls) return { ok: false };
    s.seq++;
    toResolve(s);
    return { ok: true };
  }
  if (a.type === 'use') {
    if (s.phase !== 'resolve') return { ok: false };
    const i = +a.i, f = s.dice[i];
    if (!pendingDice(s).includes(i)) return { ok: false, reason: 'Xúc xắc đó đã dùng.' };
    const t = P(s, a.to);
    if (!t || !t.alive) return { ok: false, reason: 'Chọn người còn sống.' };
    if (f === 'beer') {
      // Bia hồi 1 máu cho bất kỳ ai còn sống (kể cả mình); Jesse Jones tự uống lúc yếu thì hồi 2.
      s.seq++; s.used.push(i);
      heal(t, t === me && has(me, 'jessejones') && me.hp <= 4 ? 2 : 1);
      say(s, { t: 'beer', by: pid, to: t.id });
      fx(s, { t: 'beer', by: pid, to: t.id });
    } else {
      if (!shootable(s, me, f).includes(t.id)) return { ok: false, reason: 'Người đó không ở đúng khoảng cách.' };
      let dmg = 1;
      if (a.dbl) {
        const b = s.dice.findIndex((d, j) => d === 'beer' && !s.used.includes(j));
        if (!has(me, 'slabthekiller') || s.slabUsed || b < 0) return { ok: false, reason: 'Không dùng được.' };
        s.used.push(b); s.slabUsed = true; dmg = 2;
      }
      s.seq++; s.used.push(i);
      say(s, { t: 'shot', by: pid, to: t.id, n: dmg });
      fx(s, { t: 'shot', by: pid, to: t.id, f });
      damage(s, t, dmg, me, 'shot');
      if (s.phase === 'ended') return { ok: true };
      if (!me.alive) { endTurn(s); return { ok: true }; }
    }
    if (!pendingDice(s).length) finishResolve(s);
    else stamp(s);
    return { ok: true };
  }
  return { ok: false };
}

export function actors(s) { return s.phase === 'ended' ? [] : [s.players[s.turn].id]; }

export function viewFor(s, pid) {
  const me = P(s, pid), end = s.phase === 'ended', cur = s.players[s.turn];
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, pile: s.pile, dice: s.dice, rolls: s.rolls,
    used: s.used, slabUsed: s.slabUsed, dynBoom: s.dynBoom,
    cur: end ? null : cur.id, maxRolls: maxRolls(cur), gatNeed: gatNeed(cur),
    left: s.deadline ? Math.max(0, s.deadline - Date.now()) : -1,
    winner: s.winner, side: s.side, fx: s.fx.slice(-16), log: s.log, me: me ? pid : null, myRole: me ? me.role : null, solo: s.players.filter(p =>!p.isBot).length <= 1,
    targets: !end && s.phase === 'resolve' && me === cur
      ? { one: shootable(s, cur, 'one'), two: shootable(s, cur, 'two') } : null,
    players: s.players.map(p => ({
      id: p.id, name: p.name, isBot: p.isBot, ch: p.ch, hp: p.hp, max: p.max, arrows: p.arrows, alive: p.alive,
      // Vai chỉ lộ khi: là Cảnh sát trưởng, đã chết, ván xong, hoặc chính mình.
      role: p.role === 'sheriff' || !p.alive || end || p.id === pid ? p.role : null,
    })),
  };
}
