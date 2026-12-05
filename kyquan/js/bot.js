// 🤖 Máy chơi Bảy Kỳ Quan: chỉ dùng tay bài của chính nó + những gì cả bàn thấy
// (lá đã xây, xu, khiên, tầng Kỳ quan của người khác). Không nhìn tay bài của ai.
import { ALL, WONDERS } from './cards.js?v=1';
import { Cd, LEFT, RIGHT, stagesOf, shields, count, has, canBuild, sciScore, scoreOf, applyAction } from './engine.js?v=1';
const RAW = ['W', 'S', 'C', 'O'];
const sciN = p => { const n = { c: 0, g: 0, t: 0 }; for (const id of p.built) { const e = Cd(id).eff; if (e.sci && e.sci !== '*') n[e.sci]++; } return n; };
/* Giá trị 1 lá nếu xây (máy tự chấm, không phải luật). */
function val(s, i, id) {
  const p = s.players[i], c = Cd(id), e = c.eff, lv = s.opts.level;
  const me = p, L = s.players[LEFT(s, i)], R = s.players[RIGHT(s, i)];
  let v = 0;
  if (c.col === 'br' || c.col === 'gy') {
    /* tài nguyên: càng thiếu loại đó càng quý; trùng loại đã có thì rẻ dần */
    const types = new Set();
    for (const b of me.built) { const r = Cd(b).eff.res; if (r) for (const ch of r.replace('/', '')) types.add(ch); }
    types.add(WONDERS[me.w].res);
    const res = (e.res || '').replace('/', '');
    let fresh = 0; for (const ch of res) if (!types.has(ch)) fresh++;
    v += 2.2 + fresh * 2.2 + (s.age === 1 ? 1.2 : 0);
    if (e.any) v += 3.5;
  }
  if (c.col === 'bl') v += (e.vp || 0) * 1.6 + 0.4;
  if (c.col === 'ye') {
    if (e.coin && !e.per) v += 1.6; /* Quán rượu */
    if (e.trade) v += 2.0;
    if (e.any) v += 3.0;
    if (e.per) { /* xu ngay + điểm cuối ván */
      const n = e.per === 'wonder' ? me.stages : e.who === 'self' ? count(me, e.per) : e.who === 'nb' ? count(L, e.per) + count(R, e.per) : count(me, e.per) + count(L, e.per) + count(R, e.per);
      v += e.coin * n * 0.55 + (e.vp || 0) * n * 1.4;
    }
  }
  if (c.col === 'rd') {
    const mySh = shields(me), lSh = shields(L), rSh = shields(R), W = [1, 3, 5][s.age - 1];
    let war = 0;
    if (mySh + (e.sh || 0) > lSh && mySh <= lSh) war += W + 1;
    if (mySh + (e.sh || 0) > rSh && mySh <= rSh) war += W + 1;
    if (mySh + (e.sh || 0) <= lSh || mySh + (e.sh || 0) <= rSh) war -= 0.5;
    v += (e.sh || 0) * 0.9 + war;
  }
  if (c.col === 'gn') {
    const n = sciN(me), cur = sciScore(me);
    const after = { ...n }; after[e.sci]++;
    const f = (a, b, cc) => a * a + b * b + cc * cc + 7 * Math.min(a, b, cc);
    const gain = f(after.c, after.g, after.t) - cur;
    const wild = stagesOf(me).slice(0, me.stages).filter(x => x[1].sci === '*').length + (has(me, 'g_sci') ? 1 : 0);
    v += gain * 1.1 + (wild ? 0.3 : 0) + (Object.values(n).some(x => x >= 2) ? 0.5 : 0);
  }
  if (c.col === 'pu') {
    if (e.guild === 'sci') v += 5;
    else if (e.guild === 'decor') v += me.stages >= stagesOf(me).length - 1 ? 6 : 1;
    else {
      const g = e.guild;
      const n = g === 'gy2' ? 2 * (count(L, 'gy') + count(R, 'gy'))
        : g === 'wonder' ? me.stages + L.stages + R.stages
        : g === 'ship' ? count(me, 'br') + count(me, 'gy') + count(me, 'pu')
        : count(L, g) + count(R, g);
      v += n * 1.5 + 0.5;
    }
  }
  /* Trả phí: trừ theo xu phải trả (mua tài nguyên đắt thì bớt quý). */
  const r = canBuild(s, i, id, 'build');
  if (r.ok && !r.free) v -= (r.coins + r.L + r.R) * 0.45;
  if (r.ok && r.free) v += 0.8; /* xây miễn phí nhờ chuỗi */
  if (lv >= 3 && s.age === 3) v += 0.3; /* kỷ III: giữ điểm, đừng bán lá ngon */
  return v;
}
function wonderVal(s, i) {
  const p = s.players[i], st = stagesOf(p);
  if (p.stages >= st.length) return -99;
  const e = st[p.stages][1];
  let v = (e.vp || 0) * 1.7 + (e.coin || 0) * 0.5 + (e.sh || 0) * 1.1 + (e.any ? 3 : 0) + (e.sci ? 4 : 0) + (e.dig ? 2.5 : 0) + (e.free ? 2 : 0) + (e.last ? 2 : 0) + (e.copy ? 3 : 0) + (e.trade ? 1.5 : 0);
  const r = canBuild(s, i, null, 'wonder');
  if (!r.ok) return -99;
  v -= (r.L + r.R) * 0.45;
  if (s.age === 3 && p.stages === st.length - 1) v += 1.5; /* xây xong kỳ quan */
  return v;
}
export function botAction(s, pid, _p, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const i = s.players.findIndex(p => p.id === pid), me = s.players[i];
  if (!me || s.phase === 'ended') return null;
  const lv = s.opts.level || 2;
  if (s.phase === 'dig') {
    if (s.dig[0] !== pid) return null;
    const c = s.disc.filter(id => !has(me, Cd(id).k)).sort((a, b) => val(s, i, b) - val(s, i, a))[0];
    return { type: 'dig', id: c ?? null };
  }
  if (s.phase !== 'pick' || me.pick) return null;
  const noise = lv === 1 ? 5 : lv === 2 ? 1.2 : 0.3;
  let best = null, bv = -1e9;
  const consider = (a, v) => { const x = v + rnd() * noise; if (x > bv) { bv = x; best = a; } };
  me.hand.forEach((id, k) => {
    const b = canBuild(s, i, id, 'build');
    if (b.ok) consider({ type: 'pick', i: k, how: 'build' }, val(s, i, id));
    const f = canBuild(s, i, id, 'free');
    if (f.ok) consider({ type: 'pick', i: k, how: 'free' }, val(s, i, id) + 1);
    const w = canBuild(s, i, id, 'wonder');
    if (w.ok) consider({ type: 'pick', i: k, how: 'wonder' }, wonderVal(s, i) + (lv === 1 ? 0 : 0.5));
    consider({ type: 'pick', i: k, how: 'sell' }, 1.1 + (me.coins < 2 ? 0.8 : 0) + (s.age === 3 && (Cd(id).col === 'br' || Cd(id).col === 'gy') ? -0.6 : 0));
  });
  /* Babylon Đêm, lượt cuối: chơi thêm lá thứ hai nếu còn lá ngon. */
  if (best && best.how !== 'sell' && s.turn === 6 && me.hand.length === 2 && stagesOf(me).slice(0, me.stages).some(x => x[1].last)) {
    const other = me.hand.findIndex((_, k) => k !== best.i);
    const id2 = me.hand[other];
    if (canBuild(s, i, id2, 'build').ok && val(s, i, id2) > 1.5) best = { ...best, i2: other, how2: 'build' };
  }
  return best || { type: 'pick', i: 0, how: 'sell' };
}
export const botDelay = () => 700 + Math.random() * 900;
