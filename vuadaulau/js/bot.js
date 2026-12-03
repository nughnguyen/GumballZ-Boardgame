// 🤖 Bot Vua Đầu Lâu – chỉ dùng bài của chính nó + lá đã đánh trên bàn + cược công khai.
// Độ khó: 1 Dễ (đoán lệch, hay đi bừa), 2 Vừa, 3 Khó (đoán sát, giữ bài mạnh đúng lúc).
import { kindOf, suitOf, rankOf, canPlay, trickWinner, viewFor } from './engine.js?v=1';
export const botDelay = s => (s.phase === 'bid' ? 1200 + Math.random() * 1500 : s.phase === 'scored' ? 2000 : 800 + Math.random() * 900);
export function botAction(s, pid) { return botForView(viewFor(s, pid), s.opts.level || 2); }
// Sức mạnh một lá ≈ xác suất ăn được một ván với lá đó.
export function strength(c, nCards, nPlayers) {
  const k = kindOf(c);
  if (k === 'S') return 0.95;
  if (k === 'P' || k === 'T') return 0.8;
  if (k === 'M') return 0.55;
  if (k === 'K' || k === 'W' || k === 'E' || k === 'L') return 0;
  const r = rankOf(c);
  const base = suitOf(c) === 'k' ? Math.max(0, (r - 6) / 8) : Math.max(0, (r - 10) / 6);
  return Math.min(0.9, base * (1.2 - nPlayers * 0.08) * (nCards <= 2 ? 1.2 : 1));
}
export function botForView(v, lv = 2) {
  const me = v.players.find(p => p.id === v.me);
  if (!me) return null;
  const rnd = Math.random, np = v.players.length;
  if (v.phase === 'scored') return { type: 'next' };
  if (v.phase === 'bid') {
    if (me.bid != null) return null;
    let e = me.hand.reduce((a, c) => a + strength(c, v.cards, np), 0);
    if (lv === 1) e += (rnd() - 0.5) * 1.5;
    return { type: 'bid', n: Math.max(0, Math.min(v.cards, Math.round(e))) };
  }
  if (v.step && v.step.pid === me.id) {
    const k = v.step.k, need = me.bid - me.won;
    if (k === 0) return { type: 'abil', to: need > 0 ? me.id : v.players[(v.players.findIndex(p => p.id === me.id) + 1) % np].id };
    if (k === 1) {
      if (!v.step.drawn) return { type: 'abil' };
      const h = [...me.hand].sort((a, b) => (need > 0 ? strength(a, 9, np) - strength(b, 9, np) : strength(b, 9, np) - strength(a, 9, np)));
      return { type: 'abil', drop: h.slice(0, 2) };
    }
    if (k === 2) return { type: 'abil', v: need === 0 && lv >= 2 ? (me.hand.length <= 1 ? 20 : 10) : 0 };
    if (k === 4) {
      const exp = me.won + me.hand.reduce((a, c) => a + strength(c, 9, np), 0);
      return { type: 'abil', v: Math.max(-1, Math.min(1, Math.round(exp) - me.bid)) };
    }
  }
  if (v.phase !== 'play' || v.cur !== me.id) return null;
  const legal = me.hand.filter(c => canPlay(me.hand, v.plays, c)), need = me.bid - me.won;
  const opts = legal.flatMap(c => kindOf(c) === 'T' ? [{ c, as: 'pirate' }, { c, as: 'escape' }] : [{ c }]);
  const wins = o => { const pl = [...v.plays, { pid: me.id, c: o.c, as: o.as }]; return trickWinner(pl).idx === pl.length - 1; };
  const val = o => kindOf(o.c) === 'T' && o.as === 'pirate' ? 0.8 : strength(o.c, 9, np) + (kindOf(o.c) === 'n' ? rankOf(o.c) / 200 : 0);
  let pick;
  if (lv === 1 && rnd() < 0.3) pick = opts[Math.floor(rnd() * opts.length)];
  else if (need > 0) {
    const w = opts.filter(wins).sort((a, b) => val(a) - val(b));
    const last = v.plays.length === np - 1;
    pick = w.length && (last || rnd() < 0.8) ? w[0] : opts.filter(o => !wins(o)).sort((a, b) => val(a) - val(b))[0] || w[0];
  } else {
    const l = opts.filter(o => !wins(o)).sort((a, b) => val(b) - val(a));
    pick = l[0] || opts.sort((a, b) => val(a) - val(b))[0];
  }
  return { type: 'play', c: pick.c, as: pick.as };
}
