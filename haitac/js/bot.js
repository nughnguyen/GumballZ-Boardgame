// 🤖 Bot Đua Thuyền Hải Tặc – chỉ dùng bài của chính nó + thông tin công khai trên bàn.
// 3 cấp: 1 Dễ (chọn bừa, hay liều), 2 Vừa (theo điểm ước lượng, hơi ngẫu nhiên),
// 3 Khó (luôn chọn nước tốt nhất theo điểm ước lượng).
import { CARDS, TREAS, FACES, isStar, viewFor, _setBotImpl, amount, has } from './engine.js?v=1';
import { NODES, DIST, LAIRS, dests } from './board.js?v=1';

const LOAD = { G: 'g', O: 'f', P: 'p' };
const RV = { g: 1, f: 0.55, p: 0.4 }; // giá trị ước lượng của từng loại hàng
const holdVal = (sh, h) => (h.t ? h.n * RV[h.t] : 0);
const amountV = (sh, r) => sh.holds.reduce((a, h) => a + (h.t === r ? h.n : 0), 0);
const hasV = (sh, k) => sh.tr.some(t => t >= 0 && TREAS[t].k === k);

function landScore(v, me, to, food, gold, lv) {
  const n = NODES[to];
  let sc = 0;
  if (to === 46) return 25;
  if (n.t === 'sea') sc -= n.c <= food ? n.c * 0.55 : 5.5;
  else if (n.t === 'port') sc -= n.c <= gold ? n.c * 1 : 6;
  else if (n.t === 'lair' && v.lairs.includes(to)) sc += 3.2;
  const foes = [...v.players, ...(v.ghost ? [v.ghost] : [])].filter(o => o.id !== me.id && o.at === to && !o.home && to !== 0);
  if (foes.length && lv >= 2) {
    const mine = amountV(me, 'p') + (hasV(me, 'beth') ? 2 : 0);
    const theirs = Math.max(...foes.map(o => amountV(o, 'p') + (hasV(o, 'beth') ? 2 : 0)));
    const rich = Math.max(...foes.map(o => Math.max(0, ...o.holds.map(h => (h.t === 'g' ? h.n : h.n * 0.5)))));
    sc += (mine - theirs) * 0.5 + (mine >= theirs ? rich * 0.5 : -2);
  }
  return sc;
}
function loadScore(me, r, n) {
  if (me.holds.some(h => !h.t)) return n * RV[r] * (r === 'f' && amountV(me, 'f') < 3 ? 1.6 : 1);
  const ok = me.holds.filter(h => h.t !== r);
  if (!ok.length) return 0;
  const lost = Math.min(...ok.map(h => holdVal(me, h)));
  return n * RV[r] - lost;
}
// chấm 1 lá với thứ tự xúc xắc cho trước
function cardScore(v, me, c, order, lv) {
  let at = me.at, food = amountV(me, 'f'), gold = amountV(me, 'g'), sc = 0;
  for (let k = 0; k < 2; k++) {
    const a = CARDS[c][k], n = order[k];
    if (a === 'F' || a === 'B') {
      if (a === 'B' && at === 0) continue;
      const ds = dests(at, n, a);
      let best = null, bs = -1e9;
      for (const o of ds) {
        const s2 = (DIST[at] - DIST[o.to]) * 1.15 + landScore(v, me, o.to, food, gold, lv);
        if (s2 > bs) { bs = s2; best = o; }
      }
      if (!best) continue;
      sc += bs;
      const nn = NODES[best.to];
      if (nn.t === 'sea') food = Math.max(0, food - nn.c);
      if (nn.t === 'port') gold = Math.max(0, gold - nn.c);
      at = best.to;
      if (at === 46) break;
    } else {
      const r = LOAD[a];
      sc += loadScore(me, r, n);
      if (r === 'f') food += n;
      if (r === 'g') gold += n;
    }
  }
  return sc;
}

export function botForView(v, me, lv = 2) {
  const pd = v.pend, R = Math.random;
  if (v.phase === 'dice' && v.cap === me.id) {
    if (lv === 1) return { type: 'dice', swap: R() < 0.5 };
    const best = o => Math.max(...me.hand.map(c => cardScore(v, me, c, o, lv)));
    return { type: 'dice', swap: best([v.dice[1], v.dice[0]]) > best(v.dice) };
  }
  if (v.phase === 'pick' && !me.picked && !me.home) {
    if (lv === 1 && R() < 0.45) return { type: 'pick', i: Math.floor(R() * me.hand.length) };
    let bi = 0, bs = -1e9;
    me.hand.forEach((c, i) => {
      const sc = cardScore(v, me, c, v.order, lv) + (lv === 1 ? R() * 3 : lv === 2 ? R() * 1.2 : 0);
      if (sc > bs) { bs = sc; bi = i; }
    });
    return { type: 'pick', i: bi };
  }
  if (!pd || pd.pid !== me.id) return null;
  const food = amountV(me, 'f'), gold = amountV(me, 'g');
  if (pd.k === 'route') {
    let b = pd.opts[0], bs = -1e9;
    for (const o of pd.opts) {
      const sc = (DIST[me.at] - DIST[o.to]) * 1.15 + landScore(v, me, o.to, food, gold, lv);
      if (sc > bs) { bs = sc; b = o; }
    }
    return { type: 'route', to: b.to };
  }
  if (pd.k === 'target') {
    const all = [...v.players, ...(v.ghost ? [v.ghost] : [])];
    const t = pd.opts.map(id => all.find(o => o.id === id))
      .sort((a, b) => (amountV(a, 'p') - amountV(b, 'p')) || (amountV(b, 'g') - amountV(a, 'g')))[0];
    return { type: 'target', id: t.id };
  }
  if (pd.k === 'pow') {
    const f = v.fight;
    const all = [...v.players, ...(v.ghost ? [v.ghost] : [])];
    const opp = all.find(o => o.id === (pd.side === 'a' ? f.d : f.a));
    const beth = hasV(me, 'beth') ? 2 : 0;
    const stake = 5 + Math.max(0, ...opp.holds.map(h => (h.t === 'g' ? h.n : h.n * 0.5))) * 0.6;
    if (pd.side === 'd') {
      const at = f.ap + FACES[f.af] + (hasV(opp, 'beth') ? 2 : 0);
      let bn = 0, bs = -1e9;
      for (let n = 0; n <= pd.max; n++) {
        let win = 1 / 6, tie = 0;
        for (let k = 0; k < 5; k++) {
          const t = n + FACES[k] + beth;
          if (t > at) win += 1 / 6; else if (t === at) tie += 1 / 6;
        }
        const lose = 1 - win - tie;
        const sc = -lose * stake + win * stake * 0.5 - n * 0.4;
        if (sc > bs) { bs = sc; bn = n; }
      }
      return { type: 'pow', n: lv === 1 ? Math.min(pd.max, Math.floor(R() * 3)) : bn };
    }
    const op = amountV(opp, 'p');
    const guess = Math.min(op, 3) + 6 + (hasV(opp, 'beth') ? 2 : 0);
    let n = Math.max(0, Math.min(pd.max, guess - 6 - beth + 1));
    if (lv === 1) n = Math.min(pd.max, Math.floor(R() * 3));
    return { type: 'pow', n };
  }
  if (pd.k === 'sabre') {
    const f = v.fight;
    const oppFace = me.id === f.a ? f.df : f.af;
    return {
      type: 'sabre',
      w: pd.opts.includes('opp') && oppFace != null && (isStar(oppFace) || FACES[oppFace] >= 6 || !pd.opts.includes('own'))
        ? 'opp'
        : pd.opts.includes('own') ? 'own' : 'opp',
    };
  }
  if (pd.k === 'loot') {
    const all = [...v.players, ...(v.ghost ? [v.ghost] : [])];
    const L = all.find(o => o.id === pd.from);
    let bi = 0, bs = -1e9;
    pd.opts.forEach((o, i) => {
      let sc = 0;
      if (o.k === 'hold') sc = o.n * RV[o.r] * 2 - (me.holds.some(h => !h.t) ? 0 : Math.min(...me.holds.filter(h => h.t !== o.r).map(h => holdVal(me, h)).concat([o.n * RV[o.r]])));
      else if (o.k === 'tr') {
        const t = o.tid != null ? o.tid : L.tr[o.i];
        sc = t >= 0 ? (TREAS[t].up ? 4 : TREAS[t].v * 2) : 2.5;
      } else sc = -TREAS[me.tr[o.i]].v * 2;
      if (sc > bs) { bs = sc; bi = i; }
    });
    return { type: 'loot', o: lv === 1 ? Math.floor(R() * pd.opts.length) : bi };
  }
  if (pd.k === 'dump') {
    const i = pd.opts.slice().sort((a, b) => holdVal(me, me.holds[a]) - holdVal(me, me.holds[b]))[0];
    return { type: 'dump', i };
  }
  return null;
}

export function botAction(s, pid, forced) {
  const v = viewFor(s, pid, s.fxN);
  const me = v.players.find(p => p.id === pid);
  if (!me) return null;
  const p = s.players.find(x => x.id === pid);
  const lv = (p && p.level) || s.opts.level || 2;
  return botForView(v, me, lv);
}
export function botDelay(s, pid) {
  const wait = Math.max(0, (s.animUntil || 0) - Date.now());
  if (s.phase === 'pick') {
    const p = s.players.find(x => x.id === pid);
    return Math.max(wait + 400, (p && p.due ? p.due - Date.now() : 1500) + 40);
  }
  return wait + 500 + Math.random() * 700;
}
export const awayAction = botAction;
// gắn vào engine để đường 'timeout' cũng đi được bằng bot
_setBotImpl(botAction);
export { LAIRS };
