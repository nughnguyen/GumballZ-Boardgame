// 🤖 Bot Úp Mở – chỉ dùng trí nhớ của chính nó (p.mem) + lá đang ngửa / chồng bỏ.
import { POWER, AVG, worstSlot } from './engine.js?v=1';
export const botDelay = s => s.phase === 'reveal' ? 9400 : s.phase === 'peek' ? 900 + Math.random() * 1500 : 1100 + Math.random() * 1300;
const est = (x, mem) => x.up ? x.c.v : (mem[x.c.id] ?? AVG); /* ước giá trị 1 ô theo trí nhớ */
function forget(s, p) { /* máy Dễ hay quên, máy Vừa thỉnh thoảng quên, máy Khó nhớ hết */
  const lv = s.opts.level, q = lv === 1 ? .12 : lv === 2 ? .04 : 0; if (!q) return;
  for (const k of Object.keys(p.mem)) if (Math.random() < q) delete p.mem[k];
}
function bestPlace(p, v) { /* chỗ đổi lá giá trị v tốt nhất: lời bao nhiêu điểm + đổi những ô nào */
  let best = { gain: -99, slots: [worstSlot(p)] };
  p.slots.forEach((x, i) => { const g = est(x, p.mem) - v - (x.up || p.mem[x.c.id] != null ? 0 : .6); if (g > best.gain) best = { gain: g, slots: [i] }; });
  const groups = {}; p.slots.forEach((x, i) => { const kv = x.up ? x.c.v : p.mem[x.c.id]; if (kv != null) (groups[kv] = groups[kv] || []).push(i); });
  for (const [kv, ids] of Object.entries(groups)) if (ids.length >= 2) { const g = kv * ids.length - v + ids.length * .4; if (g > best.gain) best = { gain: g, slots: ids }; } /* bớt được lá cũng là lời */
  return best;
}
const locked = (s, pid) => !!s.cabo && s.cabo === pid;
function swapMove(s, me) { /* đổi mù: đưa lá to nhất mình biết, lấy lá nhỏ nhất của người khác mình biết (hoặc lá lạ nếu lá mình quá to) */
  const i = worstSlot(me), mv = est(me.slots[i], me.mem); let best = null;
  for (const o of s.players) { if (o === me || locked(s, o.id)) continue;
    o.slots.forEach((x, j) => { const ov = est(x, me.mem), g = mv - ov - (x.up || me.mem[x.c.id] != null ? 0 : .8); if (!best || g > best.g) best = { g, pid: o.id, j }; }); }
  if (!best || best.g < 1.5) return null;
  return { type: 'bswap', i, pid: best.pid, j: best.j };
}
function swapGain(s, me) { const m = swapMove(s, me); if (!m) return 0; const o = s.players.find(p => p.id === m.pid);
  return Math.max(0, est(me.slots[m.i], me.mem) - est(o.slots[m.j], me.mem) - .8); }
export function botAction(s, pid) {
  const me = s.players.find(p => p.id === pid), lv = s.opts.level || 2;
  if (s.phase === 'reveal') return { type: 'next' };
  if (s.phase === 'peek') return { type: 'peek', i: [0, 1] };
  if (s.phase !== 'turn' || s.players[s.turn].id !== pid) return null;
  if (s.step === 'start') {
    forget(s, me);
    const mine = me.slots.reduce((a, x) => a + est(x, me.mem), 0), unk = me.slots.filter(x => !x.up && me.mem[x.c.id] == null).length;
    if (!s.cabo && me.took >= 1) {
      const opp = s.players.filter(p => p !== me).map(p => p.slots.reduce((a, x) => a + est(x, me.mem), 0)), lo = Math.min(...opp);
      const call = lv === 1 ? mine <= 6 && Math.random() < .7 : lv === 2 ? (mine <= 8 && unk === 0) || mine <= 5 : mine + unk * 1.5 <= Math.min(10, lo - 3) || (mine <= 4 && unk === 0);
      if (call) return { type: 'cabo' };
    }
    const top = s.pile[s.pile.length - 1];
    if (top) { const b = bestPlace(me, top.v); if (b.gain >= (lv === 1 ? 2 : 2.6) && top.v <= 5) return { type: 'take' }; }
    return s.deck.length ? { type: 'draw' } : { type: 'take' };
  }
  if (s.step === 'drawn' || s.step === 'taken') {
    const v = s.hold.c.v, b = bestPlace(me, v), pw = POWER[v];
    if (s.step === 'taken') return { type: 'swap', slots: b.slots };
    let keep = pw === 'peek' ? (me.slots.some(x => !x.up && me.mem[x.c.id] == null) ? 1.6 : 0) : pw === 'spy' ? .5 : pw === 'swap' ? swapGain(s, me) : 0;
    if (lv === 1) keep = keep * .5;
    if (b.gain > Math.max(.4, keep)) return { type: 'swap', slots: b.slots };
    return { type: 'discard' };
  }
  if (s.step === 'power') {
    if (s.power === 'peek') { const i = me.slots.findIndex(x => !x.up && me.mem[x.c.id] == null); return i >= 0 ? { type: 'peek', i } : { type: 'skip' }; }
    if (s.power === 'spy') { const opp = s.players.filter(p => p !== me); for (const o of opp) { const j = o.slots.findIndex(x => !x.up && me.mem[x.c.id] == null); if (j >= 0) return { type: 'spy', pid: o.id, i: j }; } return { type: 'skip' }; }
    if (s.power === 'swap') { const m = swapMove(s, me); return m || { type: 'skip' }; }
  }
  return null;
}
