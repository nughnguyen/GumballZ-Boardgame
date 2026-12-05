// 🤖 Máy cho Rừng Loạn – chỉ dùng góc nhìn của mình (viewFor): bài trên tay mình + thông tin công khai.
// Không nhìn bài kín của người khác, không nhìn thứ tự chồng bài / chồng nhiệm vụ.
// Cấp độ: 1 Dễ (hay làm bừa), 2 Vừa, 3 Khó (chọn kỹ hơn, tránh gây loạn cho Quạ).
import * as E from './engine.js?v=1';
const { CL, ADJ, RUINS, FACS, FAC, CARDS, BLD, B_COST, B_VP, B_MAX, ROOST_VP, ROOST_MAX, DECREE, MAM_COST, MAM_VP, MAM_MAX, ITEMS, QUESTS } = E;

export function botAction(s, pid, forced) {
  const pi = s.players.findIndex(p => p.id === pid);
  if (pi < 0 || pi !== E.cur(s)) return null;
  const v = E.viewFor(s, pid);
  const lv = s.opts.level || 2;
  if (E.facOf(s, pi) === 'c' && s.F.c.step === 'add' && lv >= 2) return botCrowAdd(v, pi, lv);
  return botPick(v, pi, lv);
}

function botPick(v, pi, lv) {
  if (v.phase === 'pick') {
    const free = FACS.filter(f => !v.players.some(p => p.fac === f));
    return { type: 'pick', fac: free[Math.floor(Math.random() * free.length)] };
  }
  const fac = E.facOf(v, pi);
  const sloppy = lv === 1 && Math.random() < 0.25;
  if (fac === 'b') return botCat(v, pi, sloppy);
  if (fac === 'c') return botCrow(v, pi, lv);
  if (fac === 'f') return botFrog(v, pi, sloppy);
  if (fac === 'h') return botHog(v, pi, sloppy);
  return { type: 'end' };
}
const enemies = (v, c, pi) => E.present(v, c).filter(q => q !== pi);
/* chọn phe để đánh: ưu tiên bên có công trình / mầm, ít lính */
function bestTarget(v, c, pi) {
  let best = null, bv = -1e9;
  for (const q of enemies(v, c, pi)) {
    if (!E.canBattle(v, pi, c, q)) continue;
    const val = (E.blds(v, c, q).length + E.toks(v, c, q).length) * 3 - E.war(v, c, q) + (E.facOf(v, q) === 'h' ? -4 : 0) + v.players[q].vp / 4;
    if (val > bv) { bv = val; best = q; }
  }
  return best;
}
/* bước đầu tiên trên đường ngắn nhất tới đích */
function stepToward(at, goal) {
  const prev = new Array(12).fill(-2);
  prev[at] = -1;
  const q = [at];
  while (q.length) {
    const x = q.shift();
    if (x !== at && goal(x)) { let y = x; while (prev[y] !== at) y = prev[y]; return y; }
    for (const n of ADJ[x]) if (prev[n] === -2) { prev[n] = x; q.push(n); }
  }
  return -1;
}

/* ----- Lửng ----- */
function botCat(v, pi, sloppy) {
  const F = v.F.b, hand = v.players[pi].hand || [];
  if (F.act <= 0) {
    if (F.extra < 2 && hand.length >= 3) {
      const t = ['TG', 'HL', 'XU'].find(t => E.bNext(v, t) < B_MAX && F.wood >= B_COST[E.bNext(v, t)]);
      if (t && [...Array(12).keys()].some(c => E.bCanBuild(v, pi, c, t))) {
        return { type: 'extra', card: hand.find(id => !CARDS[id].amb) ?? hand[0] };
      }
    }
    return { type: 'end' };
  }
  // xây: loại rẻ nhất đang xây được, ưu tiên khoảnh an toàn
  const types = ['TG', 'HL', 'XU']
    .filter(t => E.bNext(v, t) < B_MAX && F.wood >= B_COST[E.bNext(v, t)])
    .sort((a, b) => B_COST[E.bNext(v, a)] - B_COST[E.bNext(v, b)] || (a === 'TG' ? -1 : 0));
  for (const t of types) {
    const cs = [...Array(12).keys()].filter(c => E.bCanBuild(v, pi, c, t)).sort((a, b) => E.war(v, b, pi) - E.war(v, a, pi));
    if (cs.length && !sloppy) return { type: 'build', c: cs[0], t };
  }
  if (!F.rec && E.count(v, pi, 'HL') && E.supply(v, pi) > 0) return { type: 'recruit' };
  // đánh khi lợi thế
  for (let c = 0; c < 12; c++) {
    const t = bestTarget(v, c, pi);
    if (t == null) continue;
    const mine = E.war(v, c, pi), theirs = E.facOf(v, t) === 'h' ? 1 : E.war(v, c, t);
    if (mine >= theirs + 1 && (mine >= 2 || !theirs)) return { type: 'battle', c, tgt: t };
  }
  // đi: lan sang khoảnh còn ô trống chưa cai quản, hoặc dồn lính tới nơi bị đe doạ
  let best = null, bv = 0;
  for (let c = 0; c < 12; c++) {
    const n = E.war(v, c, pi);
    if (n < 2) continue;
    for (const to of ADJ[c]) {
      if (!E.canMove(v, pi, c, to, 1)) continue;
      let val = 0;
      if (!E.rules(v, to, pi)) val += E.freeSlots(v, to) > 0 ? 4 : 1;
      val += enemies(v, to, pi).reduce((x, q) => x + E.blds(v, to, q).length + E.toks(v, to, q).length, 0) * 2;
      val -= E.war(v, to, pi);
      if (E.rules(v, c, pi) && n - 1 < 1) val -= 3;
      if (val > bv) { bv = val; best = { type: 'move', from: c, to, n: n - 1 }; }
    }
  }
  if (best) return best;
  return { type: 'end' };
}

/* ----- Quạ ----- */
function botCrow(v, pi, lv) {
  const F = v.F.c, hand = v.players[pi].hand || [];
  if (F.step === 'add') {
    if (F.added >= 2 || !hand.length || (F.added >= 1 && Math.random() < 0.7)) return { type: 'go' };
    const roosts = E.count(v, pi, 'ROOST');
    const cnt = k => F.dec[k].length;
    let best = null, bv = -1e9;
    for (const id of hand) {
      const sc = CARDS[id].s;
      if (sc === 'W' && F.wild >= 1) continue;
      for (const col of ['R', 'M', 'B', 'X']) {
        const n = E.cOptions(v, pi, col, sc).length;
        if (!n) continue;
        let val = Math.min(3, n) + (col === 'X' && roosts < 7 ? 4 : 0) + (col === 'R' ? 1.5 : 0) + (col === 'B' ? 1 : 0) - cnt(col) * 1.2 - (sc === 'W' ? 2 : 0) + Math.random() * 0.6;
        if (lv >= 2 && col === 'B' && cnt('B') >= 2) val -= 2;
        if (val > bv) { bv = val; best = { type: 'add', card: id, col }; }
      }
    }
    if (best) return best;
    if (F.added) return { type: 'go' };
    const id = hand.find(id => CARDS[id].s !== 'W' || !F.wild) ?? hand[0];
    return { type: 'add', card: id, col: 'M' }; // không lá nào làm được: vẫn phải thêm 1 lá
  }
  if (F.step === 'do') {
    const it = E.cItem(v);
    if (!it) return { type: 'end' };
    const opts = E.cOptions(v, pi, it.col, it.card.s);
    if (!opts.length) return { type: 'end' };
    if (it.col === 'R') {
      const o = opts.sort((a, b) => enemies(v, b.c, pi).length - enemies(v, a.c, pi).length)[0];
      return { type: 'do', c: o.c };
    }
    if (it.col === 'B') {
      const o = opts.map(o => ({ ...o, val: (E.blds(v, o.c, o.tgt).length + E.toks(v, o.c, o.tgt).length) * 3 + E.war(v, o.c, pi) - E.war(v, o.c, o.tgt) })).sort((a, b) => b.val - a.val)[0];
      return { type: 'do', c: o.c, tgt: o.tgt };
    }
    if (it.col === 'X') {
      const o = opts.sort((a, b) => E.war(v, b.c, pi) - E.war(v, a.c, pi))[0];
      return { type: 'do', c: o.c };
    }
    if (it.col === 'M') {
      let best = null, bv = -1e9;
      for (const o of opts) {
        const n = E.war(v, o.c, pi), keep = E.blds(v, o.c, pi).length ? 1 : 0, go = Math.max(1, n - keep);
        const val = (!E.rules(v, o.to, pi) && E.freeSlots(v, o.to) > 0 && !E.blds(v, o.to, pi).length ? 5 : 0) + enemies(v, o.to, pi).length * 1.5 - (go < 2 ? 1 : 0) + Math.random();
        if (val > bv) { bv = val; best = { type: 'do', from: o.c, to: o.to, n: go }; }
      }
      return best;
    }
  }
  return { type: 'end' };
}
/* Quạ cấp Khó: chỉ thêm lá khi cột đó có việc làm được ngay (tránh tự gây loạn) */
function botCrowAdd(v, pi, lv) {
  const F = v.F.c, hand = v.players[pi].hand || [];
  if (!hand.length || F.added >= 2) return { type: 'go' };
  const roosts = E.count(v, pi, 'ROOST');
  let best = null, bv = -1e9;
  for (const id of hand) {
    const sc = CARDS[id].s;
    if (sc === 'W' && F.wild >= 1) continue;
    for (const col of ['R', 'M', 'B', 'X']) {
      const n = E.cOptions(v, pi, col, sc).length;
      if (!n) continue;
      const val = Math.min(3, n) + (col === 'X' && roosts < 7 ? 4 : 0) + (col === 'R' ? 1.5 : 0) - F.dec[col].length * 0.7 - (sc === 'W' ? 1.5 : 0) + Math.random() * 0.4;
      if (val > bv) { bv = val; best = { type: 'add', card: id, col }; }
    }
  }
  if (!best) {
    if (F.added) return { type: 'go' };
    const id = hand.find(id => CARDS[id].s !== 'W' || !F.wild) ?? hand[0];
    return { type: 'add', card: id, col: 'M' };
  }
  if (F.added >= 1 && lv >= 3 && bv < 2.5) return { type: 'go' };
  return best;
}

/* ----- Ếch ----- */
function botFrog(v, pi, sloppy) {
  const F = v.F.f, hand = v.players[pi].hand || [], sup = F.sup || [];
  // nổi dậy ở nơi có nhiều đồ của địch hoặc có mầm cùng chất nhiều
  for (let c = 0; c < 12; c++) {
    if (E.fCanRevolt(v, pi, c)) {
      const val = enemies(v, c, pi).reduce((x, q) => x + E.blds(v, c, q).length + E.toks(v, c, q).length, 0) * 2
        + [...Array(12).keys()].filter(x => CL[x].s === CL[c].s && E.hasMam(v, x)).length;
      if (val >= 3 || sup.length >= 4) return { type: 'revolt', c };
    }
  }
  // gieo mầm rẻ nhất
  const sp = [...Array(12).keys()].filter(c => E.fCanSpread(v, pi, c))
    .sort((a, b) => E.fSpreadCost(v, pi, a) - E.fSpreadCost(v, pi, b) || E.freeSlots(v, b) - E.freeSlots(v, a));
  if (sp.length && !sloppy) return { type: 'spread', c: sp[0] };
  // huấn luyện sĩ quan
  if (!F.train) {
    const id = hand.find(id => ['N', 'H', 'L'].some(x => E.fHasBase(v, pi, x) && (CARDS[id].s === x || CARDS[id].s === 'W')));
    if (id != null && hand.length >= 2) return { type: 'train', card: id };
  }
  // huy động: đưa lá lên người ủng hộ (giữ lại Phục Kích)
  if (sup.length < E.supCap(v) && (F.mob || 0) < 2) {
    const id = hand.find(id => !CARDS[id].amb);
    if (id != null) return { type: 'mob', card: id };
  }
  if (E.fOffLeft(v) > 0) {
    for (let c = 0; c < 12; c++) if (E.war(v, c, pi) && !E.hasMam(v, c) && F.placed < MAM_MAX) return { type: 'org', c };
    for (let c = 0; c < 12; c++) {
      const t = bestTarget(v, c, pi);
      if (t != null && E.war(v, c, pi) >= 2 && E.war(v, c, t) <= 1) return { type: 'battle', c, tgt: t };
    }
    for (let c = 0; c < 12; c++) if (v.cl[c].b.some(b => b.o === pi && b.t.startsWith('BASE')) && E.supply(v, pi) > 0) return { type: 'recruit', c };
    for (let c = 0; c < 12; c++) if (E.war(v, c, pi) >= 2) {
      const to = ADJ[c].find(t => !E.hasMam(v, t) && E.canMove(v, pi, c, t, 1));
      if (to != null) return { type: 'move', from: c, to, n: 1 };
    }
  }
  return { type: 'end' };
}

/* ----- Nhím ----- */
function botHog(v, pi, sloppy) {
  const F = v.F.h, at = F.at, hand = v.players[pi].hand || [];
  if (v.ruin[at] && E.hFresh(v, 'T')) return { type: 'explore' };
  for (const qi of F.quests) if (E.hQuestOk(v, qi)) return { type: 'quest', q: qi };
  if (E.hFresh(v, 'H') && F.items.some(i => i.dm)) return { type: 'repair' };
  // phá công trình đứng trơ trọi (không lính canh)
  if (E.hFresh(v, 'S') && !sloppy) for (const q of enemies(v, at, pi)) {
    if (!E.war(v, at, q) && (E.blds(v, at, q).length || E.toks(v, at, q).length)) return { type: 'hbattle', tgt: q };
  }
  // giúp phe đang ít điểm nhất có mặt ở đây (khỏi nuôi kẻ dẫn đầu)
  const suitOk = id => CARDS[id].s === CL[at].s || CARDS[id].s === 'W';
  const card = hand.find(id => suitOk(id) && !CARDS[id].amb);
  const freeN = F.items.filter(i => !i.ex && !i.dm).length;
  if (card != null && freeN >= 2) {
    const t = enemies(v, at, pi).sort((a, b) => v.players[a].vp - v.players[b].vp)[0];
    if (t != null && v.players[t].vp < v.players[pi].vp + 6) return { type: 'aid', tgt: t, card };
  }
  if (E.hFresh(v, 'B')) {
    let to = -1;
    if (E.hFresh(v, 'T')) to = stepToward(at, c => !!v.ruin[c]);
    if (to < 0) to = stepToward(at, c => F.quests.some(qi => QUESTS[qi].s === CL[c].s && QUESTS[qi].need.every(t => F.items.some(i => i.t === t && !i.dm))) && c !== at);
    if (to < 0) to = stepToward(at, c => E.present(v, c).some(q => q !== pi));
    if (to >= 0 && Math.random() < 0.9) return { type: 'hmove', to };
  }
  return { type: 'end' };
}
