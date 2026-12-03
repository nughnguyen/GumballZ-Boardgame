// 🂠 Úp Mở (Cabo) – luật, thuần logic. Phòng/mạng dùng shared/net/simplenet.js.
// Bộ bài Cabo: hai lá 0, bốn lá mỗi số 1–12, hai lá 13 (tổng 52 lá). Mỗi người 4 lá úp, đầu vòng được xem trộm 2 lá của mình.
// Lượt: bốc chồng bài (đổi vào 1 lá / đổi nhiều lá cùng số / bỏ đi để dùng chiêu theo số: 7–8 xem 1 lá của mình,
// 9–10 dòm 1 lá của đối thủ, 11–12 đổi mù 1 lá với đối thủ), hoặc lấy lá trên cùng chồng bỏ (bắt buộc phải đổi),
// hoặc hô KHUI! – mọi người còn lại đi thêm đúng 1 lượt rồi lật bài.
// Chấm: tổng các lá. Người hô KHUI có tổng thấp nhất (hoặc bằng thấp nhất) = 0 điểm, không thì tổng + 10 phạt.
// Kamikaze (đúng hai lá 12 + hai lá 13) = 0 điểm, mọi người khác +50. Đúng mốc thì tụt về một nửa (mỗi người 1 lần).
// Có người vượt mốc thì hết ván, ít điểm nhất thắng.
export const VALUES = (() => { const a = [0, 0, 13, 13]; for (let v = 1; v <= 12; v++) a.push(v, v, v, v); return a; })();
export const POWER = { 7: 'peek', 8: 'peek', 9: 'spy', 10: 'spy', 11: 'swap', 12: 'swap' };
export const POWER_TXT = { 0: '🌟 0 điểm!', 7: '👀 Xem bài mình', 8: '👀 Xem bài mình', 9: '🔍 Dòm bài người khác', 10: '🔍 Dòm bài người khác', 11: '🔀 Đổi mù', 12: '🔀 Đổi mù', 13: '💀 13 điểm' };
export const AVG = VALUES.reduce((a, b) => a + b, 0) / VALUES.length; /* 6,5 – giá trị trung bình 1 lá lạ */
export const PEEK_MS = 8000, REVEAL_MS = 9000, FLASH_MS = 3600;
export const DEFAULT_OPTS = { level: 2, time: 0, goal: 100, memo: 0 };
export const CHOICES = { level: [1, 2, 3], time: [0, 20, 30, 60], goal: [50, 100], memo: [0, 1] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
const shuffle = (a, rnd = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
const cur = s => s.players[s.turn];
export const sumOf = p => p.slots.reduce((a, x) => a + x.c.v, 0);
export const isKami = p => p.slots.length === 4 && p.slots.map(x => x.c.v).sort((a, b) => a - b).join() === '12,12,13,13';
/* ô tệ nhất theo trí nhớ (lá lạ tính bằng trung bình, cộng nhẹ để ưu tiên bỏ lá lạ trước khi bằng nhau) */
export const worstSlot = p => { let k = 0, w = -Infinity; p.slots.forEach((x, i) => { const v = x.up ? x.c.v : (p.mem[x.c.id] ?? AVG) + (x.up || p.mem[x.c.id] != null ? 0 : .01); if (v > w) { w = v; k = i; } }); return k; };

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, phase: 'peek', opts: o, round: 0,
    start: Math.floor(rnd() * Math.min(5, players.length)), turn: 0, step: null, power: null, hold: null,
    cabo: null, res: null, winner: null, last: null, deck: [], pile: [], fx: [], fxId: 0, deadline: 0,
    players: players.slice(0, 5).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, score: 0, rs: [], reset: false, slots: [], mem: {}, ready: false, took: 0, flash: null })) };
  newRound(s, rnd); return s;
}
function fx(s, o) { s.fx.push({ id: ++s.fxId, ...o }); if (s.fx.length > 30) s.fx.splice(0, s.fx.length - 30); }
function deal(s, rnd) {
  const deck = shuffle(VALUES.slice(), rnd).map((v, i) => ({ id: i, v })); /* mã lá đặt SAU khi xào: mã không lộ số */
  s.deck = deck; s.pile = []; s.hold = null; s.step = null; s.power = null; s.cabo = null; s.res = null; s.last = null;
  for (const p of s.players) { p.slots = s.deck.splice(0, 4).map(c => ({ c, up: false })); p.mem = {}; p.ready = false; p.flash = null; p.took = 0; }
  s.pile.push(s.deck.pop());
  s.turn = s.start % s.players.length; s.phase = 'peek'; s.deadline = s.opts.time ? Date.now() + PEEK_MS : 0;
  fx(s, { t: 'deal', round: s.round });
}
function newRound(s, rnd = Math.random) { s.round++; deal(s, rnd); }
function remember(p, cards, ms) { for (const c of cards) p.mem[c.id] = c.v; p.flash = { list: cards.map(c => ({ id: c.id, v: c.v })), until: Date.now() + ms }; }
function startPlay(s) { s.phase = 'turn'; s.step = 'start'; s.deadline = s.opts.time ? Date.now() + s.opts.time * 1000 : 0; fx(s, { t: 'go', pid: cur(s).id }); }
function endTurn(s) {
  const p = cur(s); p.took++; s.hold = null; s.step = null; s.power = null;
  s.turn = (s.turn + 1) % s.players.length;
  if ((s.cabo && cur(s).id === s.cabo) || !s.deck.length) return endRound(s); /* hô xong đủ vòng, hoặc hết chồng bài */
  s.step = 'start'; s.deadline = s.opts.time ? Date.now() + s.opts.time * 1000 : 0;
}
function endRound(s) {
  s.phase = 'reveal'; s.hold = null; s.step = null; s.power = null;
  for (const p of s.players) for (const x of p.slots) x.up = true;
  const sums = s.players.map(sumOf), kami = s.players.findIndex(isKami);
  const res = s.players.map((p, i) => ({ id: p.id, sum: sums[i], pts: sums[i], tag: '' }));
  if (kami >= 0) res.forEach((r, i) => { if (i === kami) { r.pts = 0; r.tag = 'kami'; } else { r.pts = 50; r.tag = 'hit'; } });
  else if (s.cabo) {
    const ci = s.players.findIndex(p => p.id === s.cabo), lo = Math.min(...sums);
    if (sums[ci] <= lo) { res[ci].pts = 0; res[ci].tag = 'win'; } else { res[ci].pts = sums[ci] + 10; res[ci].tag = 'fail'; }
  }
  s.players.forEach((p, i) => { const r = res[i]; p.score += r.pts;
    if (p.score === s.opts.goal && !p.reset) { p.score = s.opts.goal / 2; p.reset = true; r.reset = true; }
    p.rs.push(r.pts); r.tot = p.score; });
  const lo = Math.min(...res.map(r => r.pts)); let st = s.start % s.players.length; /* người ít điểm nhất vòng đi đầu vòng sau (hoà: người gần người đi đầu cũ nhất) */
  for (let k = 0; k < s.players.length; k++) { const i = (s.start + k) % s.players.length; if (res[i].pts === lo) { st = i; break; } }
  s.start = st; s.res = { round: s.round, list: res, cabo: s.cabo, kami: kami >= 0 ? s.players[kami].id : null };
  if (s.players.some(p => p.score > s.opts.goal)) return finish(s);
  s.deadline = Date.now() + REVEAL_MS; fx(s, { t: 'reveal' });
}
function finish(s) {
  s.phase = 'ended'; s.deadline = 0;
  const lo = Math.min(...s.players.map(p => p.score)), a = s.players.filter(p => p.score === lo);
  const last = p => p.rs[p.rs.length - 1], b = Math.min(...a.map(last));
  s.winner = a.filter(p => last(p) === b).map(p => p.id); fx(s, { t: 'end' });
}
const locked = (s, pid) => !!s.cabo && s.cabo === pid; /* bài người đã hô KHUI không ai đổi mù được nữa */
function place(s, p, slots, card, src) { /* đổi lá đang cầm vào 1 hoặc nhiều ô cùng số */
  const up = src === 'pile'; /* lá lấy từ chồng bỏ là lá ngửa, ai cũng biết */
  p.mem[card.id] = card.v;
  if (slots.length === 1) {
    const x = p.slots[slots[0]], old = x.c; p.slots[slots[0]] = { c: card, up }; s.pile.push(old);
    fx(s, { t: 'swap', pid: p.id, i: slots[0], out: old.id, in: card.id, src }); s.last = { t: 'swap', pid: p.id, n: 1, out: old.v, src };
    return;
  }
  const vals = slots.map(i => p.slots[i].c.v), same = vals.every(v => v === vals[0]);
  if (same) {
    const first = Math.min(...slots), outs = slots.map(i => p.slots[i].c);
    p.slots[first] = { c: card, up }; p.slots = p.slots.filter((x, i) => i === first || !slots.includes(i)); s.pile.push(...outs);
    fx(s, { t: 'multi', pid: p.id, i: first, outs: outs.map(c => c.id), in: card.id, src }); s.last = { t: 'multi', pid: p.id, n: slots.length, out: vals[0], src };
    return;
  }
  /* đoán sai: lật ngửa các lá đó, giữ lại, thêm lá đang cầm vào cuối hàng; sai từ 3 lá trở lên phạt thêm 1 lá úp */
  for (const i of slots) p.slots[i].up = true;
  p.slots.push({ c: card, up }); let extra = null;
  if (slots.length >= 3 && s.deck.length) { extra = s.deck.pop(); p.slots.push({ c: extra, up: false }); }
  fx(s, { t: 'miss', pid: p.id, slots, in: card.id, extra: extra ? extra.id : null }); s.last = { t: 'miss', pid: p.id, n: slots.length };
}
function validSlots(p, a) {
  const sl = Array.isArray(a.slots) ? a.slots.map(Number) : [];
  if (!sl.length || sl.length > p.slots.length || new Set(sl).size !== sl.length || !sl.every(i => Number.isInteger(i) && i >= 0 && i < p.slots.length)) return null;
  return sl;
}
function canPower(s, me, pw) {
  if (pw === 'peek') return me.slots.length > 0;
  const others = s.players.filter(p => p !== me && p.slots.length && (pw === 'spy' || !locked(s, p.id)));
  return others.length > 0 && (pw === 'spy' || me.slots.length > 0);
}
function autoMove(s) { /* hết giờ: đi hộ một nước an toàn */
  const p = cur(s);
  if (s.step === 'start') { if (s.deck.length) { step(s, p, { type: 'draw' }); step(s, p, { type: 'discard' }); if (s.step === 'power') step(s, p, { type: 'skip' }); } else step(s, p, { type: 'take' }); }
  if (s.phase !== 'turn' || cur(s) !== p) return;
  if (s.step === 'drawn') { step(s, p, { type: 'discard' }); if (s.step === 'power') step(s, p, { type: 'skip' }); }
  else if (s.step === 'taken') { step(s, p, { type: 'swap', slots: [worstSlot(p)] }); }
  else if (s.step === 'power') step(s, p, { type: 'skip' });
}
function step(s, me, a) {
  if (s.step === 'start') {
    if (a.type === 'draw') { if (!s.deck.length) return { ok: false, reason: 'Hết bài để bốc.' }; s.hold = { c: s.deck.pop(), src: 'deck' }; me.mem[s.hold.c.id] = s.hold.c.v; s.step = 'drawn'; fx(s, { t: 'draw', pid: me.id, cid: s.hold.c.id }); return { ok: true }; }
    if (a.type === 'take') { if (!s.pile.length) return { ok: false, reason: 'Chồng bỏ trống.' }; s.hold = { c: s.pile.pop(), src: 'pile' }; s.step = 'taken'; fx(s, { t: 'take', pid: me.id, cid: s.hold.c.id }); return { ok: true }; }
    if (a.type === 'cabo') { if (s.cabo) return { ok: false, reason: 'Đã có người hô KHUI rồi.' }; s.cabo = me.id; s.last = { t: 'cabo', pid: me.id }; fx(s, { t: 'cabo', pid: me.id }); endTurn(s); return { ok: true }; }
    return { ok: false };
  }
  if (s.step === 'drawn' || s.step === 'taken') {
    if (a.type === 'swap') { const sl = validSlots(me, a); if (!sl) return { ok: false, reason: 'Chọn lá để đổi.' }; place(s, me, sl, s.hold.c, s.hold.src); endTurn(s); return { ok: true }; }
    if (a.type === 'discard' && s.step === 'drawn') {
      const c = s.hold.c; s.pile.push(c); s.hold = null; fx(s, { t: 'discard', pid: me.id, cid: c.id }); s.last = { t: 'discard', pid: me.id, v: c.v };
      if (POWER[c.v] && canPower(s, me, POWER[c.v])) { s.step = 'power'; s.power = POWER[c.v]; return { ok: true }; }
      endTurn(s); return { ok: true };
    }
    return { ok: false, reason: s.step === 'taken' ? 'Lá lấy từ chồng bỏ phải đổi vào bài.' : '' };
  }
  if (s.step === 'power') {
    if (a.type === 'skip') { endTurn(s); return { ok: true }; }
    if (s.power === 'peek' && a.type === 'peek') { const i = +a.i; const x = me.slots[i]; if (!x) return { ok: false };
      remember(me, [x.c], FLASH_MS); fx(s, { t: 'peek', pid: me.id, slots: [i] }); s.last = { t: 'peek', pid: me.id, i }; endTurn(s); return { ok: true }; }
    if (s.power === 'spy' && a.type === 'spy') { const o = P(s, a.pid), x = o && o !== me && o.slots[+a.i]; if (!x) return { ok: false };
      remember(me, [x.c], FLASH_MS); fx(s, { t: 'spy', pid: me.id, tp: o.id, i: +a.i }); s.last = { t: 'spy', pid: me.id, tp: o.id, i: +a.i }; endTurn(s); return { ok: true }; }
    if (s.power === 'swap' && a.type === 'bswap') { const o = P(s, a.pid), i = +a.i, j = +a.j;
      if (!o || o === me || !me.slots[i] || !o.slots[j]) return { ok: false };
      if (locked(s, o.id)) return { ok: false, reason: 'Bài người đã hô KHUI bị khoá.' };
      const t = me.slots[i]; me.slots[i] = o.slots[j]; o.slots[j] = t;
      fx(s, { t: 'bswap', pid: me.id, i, tp: o.id, j, a: me.slots[i].c.id, b: o.slots[j].c.id }); s.last = { t: 'bswap', pid: me.id, tp: o.id, i, j }; endTurn(s); return { ok: true }; }
    return { ok: false };
  }
  return { ok: false };
}
export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const me = P(s, pid);
  if (a.type === 'timeout') {
    if (!me || !s.deadline || Date.now() < s.deadline - 300) return { ok: false };
    s.seq++;
    if (s.phase === 'peek') { for (const p of s.players) if (!p.ready) { remember(p, [p.slots[0].c, p.slots[1].c], PEEK_MS); p.ready = true; } startPlay(s); return { ok: true }; }
    if (s.phase === 'reveal') { newRound(s); return { ok: true }; }
    autoMove(s); return { ok: true };
  }
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'peek') {
    if (a.type !== 'peek' || me.ready) return { ok: false };
    const sl = (a.i || []).map(Number);
    if (sl.length !== 2 || sl[0] === sl[1] || !sl.every(i => Number.isInteger(i) && i >= 0 && i < me.slots.length)) return { ok: false, reason: 'Chọn đúng 2 lá của bạn.' };
    remember(me, sl.map(i => me.slots[i].c), PEEK_MS); me.ready = true; s.seq++; fx(s, { t: 'peek', pid, slots: sl, first: 1 });
    if (s.players.every(p => p.ready)) startPlay(s); return { ok: true };
  }
  if (s.phase === 'reveal') { if (a.type !== 'next') return { ok: false }; s.seq++; newRound(s); return { ok: true }; }
  if (s.phase !== 'turn') return { ok: false };
  if (cur(s).id !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  const r = step(s, me, a); if (r.ok) s.seq++; return r;
}
export function actors(s) {
  if (s.phase === 'peek') return s.players.filter(p => !p.ready).map(p => p.id);
  if (s.phase === 'turn') return [cur(s).id];
  if (s.phase === 'reveal') { const b = s.players.find(p => p.isBot); return b ? [b.id] : []; }
  return [];
}
export function viewFor(s, pid) {
  const me = P(s, pid), now = Date.now(), open = s.phase === 'reveal' || s.phase === 'ended', memo = s.opts.memo === 1;
  const fl = me && me.flash && me.flash.until > now ? me.flash : null, flashIds = fl ? new Set(fl.list.map(x => x.id)) : new Set();
  const isCur = me && s.phase === 'turn' && cur(s).id === pid;
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round, turn: s.phase === 'turn' ? cur(s).id : null, cur: s.phase === 'turn' ? cur(s).id : null,
    step: s.step, power: s.power, cabo: s.cabo, deckN: s.deck ? s.deck.length : 0,
    pile: s.pile.slice(-3).map(c => ({ id: c.id, v: c.v })), pileN: s.pile.length,
    hold: s.hold ? { id: s.hold.c.id, src: s.hold.src, v: isCur || s.hold.src === 'pile' ? s.hold.c.v : null } : null,
    left: s.deadline ? Math.max(0, s.deadline - now) : -1, winner: s.winner, fx: s.fx.slice(-12), last: s.last, res: s.res, me: me ? pid : null, solo: s.players.filter(p =>!p.isBot).length <= 1,
    flash: fl ? { list: fl.list, left: fl.until - now } : null,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, score: p.score, rs: p.rs, reset: p.reset, ready: p.ready,
      slots: p.slots.map(x => ({ id: x.c.id, up: x.up || open,
        v: x.up || open || flashIds.has(x.c.id) || (memo && me && me.mem[x.c.id] != null) ? x.c.v : null,
        k: memo && me && me.mem[x.c.id] != null && !x.up ? 1 : 0 })) })) };
}
