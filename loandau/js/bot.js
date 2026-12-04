// 🤖 Bot Loạn Đấu Hầm Ngục – chỉ dùng bài của chính nó + những gì ngửa trên bàn
// (máu, khiên, số lá trên tay người khác). Không đọc tay hay bộ bài của ai khác.
// Mức Dễ đánh gần như ngẫu nhiên, Vừa biết chọn mục tiêu yếu, Khó tính cả khiên
// và giữ bài hồi/khiên khi máu thấp.
import { CARD, CH_KEYS, MAXHP, targets, viewFor, shieldTotal } from './engine.js?v=1';

export const botDelay = s => (s.phase === 'pick' ? 900 + Math.random() * 1500 : 1000 + Math.random() * 900);

/* Mọi cách đánh 1 lá (lá + mục tiêu) từ view. */
export function options(v, pid, id) {
  const T = targets(v, pid, id), out = [];
  if (T.t && T.t.length) {
    for (const t of T.t) {
      const tp = v.players.find(p => p.id === t);
      out.push({ t });
      if (CARD[id].d && tp && tp.shields.length > 1) for (const x of tp.shields) out.push({ t, sh: x.id });
    }
  } else if (T.sh && T.sh.length) {
    for (const sh of T.sh) out.push({ sh });
  } else if (T.disc && T.disc.length) {
    for (const cid of T.disc) out.push({ cid });
  } else out.push({});
  return out;
}

function scoreMove(v, me, id, a, lv) {
  const c = CARD[id];
  const opp = v.players.filter(p => p.alive && p.id !== me.id);
  const t = a.t ? v.players.find(p => p.id === a.t) : null;
  let sc = 0;
  if (c.d && t) {
    const through = Math.max(0, c.d - shieldTotal(t));
    sc += c.d + through * 1.2;
    if (through >= t.hp) sc += 30; /* hạ được người này */
    if (lv >= 2) sc += (MAXHP - t.hp) * 0.25; /* nhắm người yếu máu trước */
    if (lv >= 3) sc += t.n * 0.15; /* Khó: sợ người nhiều bài */
  }
  sc += Math.min(c.h, MAXHP - me.hp) * (me.hp <= 4 ? 2.2 : 1.1);
  sc += c.s * (lv >= 2 && me.hp <= 5 ? 1.6 : 1.1);
  sc += c.c * 0.9 + c.x * 1.6;
  const mp = c.mp;
  if (mp === 'whirl') {
    sc += opp.reduce((x, o) => x + (o.immune ? 0 : 1 + (shieldTotal(o) ? 0 : o.hp <= 1 ? 30 : 0.8)), 0);
    sc += Math.min(opp.length, MAXHP - me.hp);
  }
  if (mp === 'roar') sc += 1 + (me.n <= 1 ? 2 : -0.5 * me.n) + opp.reduce((x, o) => x + o.n * 0.3, 0);
  if (mp === 'toss' || mp === 'sneak') sc += a.sh == null ? -1 : (me.shields.some(x => x.id === a.sh) ? -5 : 2.2);
  if (mp === 'charm') sc += a.sh == null ? -1 : 3;
  if (mp === 'vamp' && t) sc += (t.hp - me.hp) * 2 - 1;
  if (mp === 'fire') {
    sc += opp.reduce((x, o) => x + (o.immune ? 0 : Math.min(3, Math.max(0, 3 - shieldTotal(o))) * 1.2 + (Math.max(0, 3 - shieldTotal(o)) >= o.hp ? 30 : 0)), 0);
    const myLoss = Math.max(0, 3 - shieldTotal(me));
    sc -= myLoss * 1.5 + (myLoss >= me.hp ? 100 : 0);
  }
  if (mp === 'insp') sc += 2;
  if (mp === 'smite') sc += opp.reduce((x, o) => x + (o.immune ? 0 : shieldTotal(o)), 0) * 0.9 - shieldTotal(me) * 1.1 + 0.5;
  if (mp === 'pick') sc += 2.5;
  if (mp === 'disg') sc += me.hp <= 5 ? 3.5 : 1.5;
  return sc;
}

export function botView(v, lv = 2) {
  const me = v.players.find(p => p.id === v.me);
  if (!me) return null;
  if (v.phase === 'pick') {
    if (me.ch) return null;
    const free = CH_KEYS.filter(k => !v.players.some(p => p.ch === k));
    return { type: 'char', ch: free[Math.floor(Math.random() * free.length)] };
  }
  if (v.phase !== 'play' || v.cur !== me.id) return null;
  const ids = v.pend && v.pend.k === 'stolen' ? [v.pend.id] : me.hand;
  if (!ids || !ids.length) return null;
  let best = null;
  for (const id of ids) {
    for (const o of options(v, me.id, id)) {
      let sc = scoreMove(v, me, id, o, lv);
      if (CARD[id].mp === 'insp' && o.cid != null) {
        const k = CARD[o.cid];
        sc += k.d * 0.6 + k.x * 0.5 + (k.mp ? 1.5 : 0);
      }
      sc += Math.random() * (lv === 1 ? 6 : lv === 2 ? 1.2 : 0.3);
      if (!best || sc > best.sc) best = { sc, a: { type: 'play', id, ...o } };
    }
  }
  if (!best) return null;
  /* Đã đánh ít nhất 1 lá mà nước hay nhất cũng tệ thì dừng, giữ bài cho lượt sau. */
  if (v.played >= 1 && !v.pend && best.sc < (lv === 1 ? -1 : 0.5)) return { type: 'end' };
  return best.a;
}

export function botAction(s, pid) {
  return botView(viewFor(s, pid), s.opts.level || 2);
}
