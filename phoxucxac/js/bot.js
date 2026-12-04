// 🤖 Máy chơi Phố Xúc Xắc: chỉ dùng bài của chính nó + những gì cả bàn thấy (chợ, xu, địa danh).
// Không đọc thứ tự chồng bài. Mức 1: ngẫu nhiên nhiều · mức 2: tính tiền kỳ vọng · mức 3: như mức 2 + để dành xu cho địa danh sắp mua được.
import { EST, LM, ORDER, canBuild, lmCost, estCost, nEst, has } from './engine.js?v=1';
const P = (s, id) => s.players.find(p => p.id === id);
const cur = s => s.players[s.turn];
// Xác suất ra tổng n với nd xúc xắc (1 xúc xắc: đều 1/6; 2 xúc xắc: tam giác 2–12).
const P2 = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map(x => x / 36);
const prob = (n, nd) => nd === 1 ? (n >= 1 && n <= 6 ? 1 / 6 : 0) : P2[n] || 0;
const hits = (k, n) => n >= EST[k].a[0] && n <= EST[k].a[1];
function rollValue(s, p, nd) { // tiền kỳ vọng của người đổ p khi đổ nd xúc xắc
  let ev = 0;
  for (let n = 1; n <= 12; n++) {
    const pr = prob(n, nd); if (!pr) continue; let x = 0;
    for (const key of ORDER) {
      const d = EST[key], c = p.est[key]; if (!hits(key, n)) continue;
      if (c && (d.c === 'blue' || d.c === 'green')) x += c * (d.fx === 'per' ? d.v * d.per.reduce((a, q) => a + (p.est[q] || 0), 0) : d.fx === 'reds' ? d.v * ORDER.filter(q => EST[q].c === 'red').reduce((a, q) => a + (p.est[q] || 0), 0) : d.v);
      if (c && d.c === 'purple') x += c * (d.fx === 'each' ? d.v * (s.players.length - 1) : d.fx === 'half' ? s.players.filter(o => o !== p && o.coins > 10).reduce((a, o) => a + o.coins / 2, 0) : 1.5);
      if (d.c === 'red') for (const o of s.players) if (o !== p && o.est[key]) x -= o.est[key] * d.v;
    }
    ev += pr * x;
  }
  if (nd === 2) { // địa danh chỉ chạy khi đổ 2 xúc xắc (đôi) hoặc ra 12
    if (has(s, 'congvien')) ev += 2.5 / 6;
    if (has(s, 'chua')) ev += 2 * (s.players.length - 1) / 6;
    if (has(s, 'khoinghiep')) ev += 8 / 36;
    if (has(s, 'chuyennha')) ev -= 1.5 / 6;
  }
  return ev;
}
function estValue(s, p, k, nd) { // giá trị 1 công trình: tiền kỳ vọng mỗi vòng bàn
  const d = EST[k], N = s.players.length; let pOwn = 0, pAny = 0;
  for (let n = d.a[0]; n <= d.a[1]; n++) { pOwn += prob(n, nd); pAny += (prob(n, 1) + prob(n, 2)) / 2; }
  let per = d.v || 0;
  if (d.fx === 'per') per = d.v * (d.per.reduce((a, q) => a + (p.est[q] || 0), 0) + .6);
  if (d.fx === 'reds') per = d.v * (ORDER.filter(q => EST[q].c === 'red').reduce((a, q) => a + (p.est[q] || 0), 0) + .4);
  if (d.fx === 'each') per = d.v * (N - 1);
  if (d.fx === 'half') per = s.players.filter(o => o !== p).reduce((a, o) => a + (o.coins >= 8 ? o.coins / 2 : 1), 0);
  if (d.fx === 'trade') per = 2;
  if (d.c === 'blue') return pOwn * per + (N - 1) * pAny * per;
  if (d.c === 'red') return (N - 1) * pAny * per * .8;
  let syn = 0; // cộng hưởng: lá này nuôi lá 'per' mình đã có (Vườn hoa nuôi Sạp hoa…)
  for (const q of ORDER) { const e = EST[q]; if (e.fx === 'per' && e.per.includes(k) && p.est[q]) syn += e.v * p.est[q] * (prob(e.a[0], nd) || prob(e.a[0], 2)); }
  return pOwn * per + syn;
}
function lmValue(s, p, k) { // giá trị 1 địa danh (ước lượng, chưa tính giá)
  const N = s.players.length, mine = q => p.est[q] || 0;
  const reds = ORDER.filter(q => EST[q].c === 'red').reduce((a, q) => a + mine(q), 0);
  const v = { congvien: 2, daiphat: 4, sanbay: 3, nhatro: 1.5,
    chonong: (mine('lua') + mine('ngo')) * .8, loren: (mine('rung') + mine('mo')) * 1.2,
    ttm: (mine('banhmi') + mine('taphoa') + mine('saphoa')) * 1.1, nuocngot: reds * 1.1,
    chua: 2, khoinghiep: 1, chuyennha: -1, nhphap: 2 * (N - 1) * .6,
    baotang: s.players.reduce((a, o) => a + (o !== p ? 3 * o.lm.length : 0), 0) * .6, congvienxanh: 0,
    nxb: 1, daitv: 1, trienlam: s.players.reduce((a, o) => a + (o !== p && o.coins > 10 ? o.coins / 2 : 0), 0) * .6,
    thienvan: 1, quytd: 5, bephong: 50, thichinh: 1.5,
    clbrieng: s.players.filter(o => o !== p && o.lm.length === 2).length * 5 * .6, suanha: reds * .5 }[k] || 0;
  if (k === 'congvienxanh') { const avg = s.players.reduce((a, o) => a + o.coins, 0) / N; return (avg - (p.coins - lmCost(p, k, s))) * .5; }
  return v;
}
export const botDelay = s => s.phase === 'roll' ? 900 + Math.random() * 600 : 1400 + Math.random() * 900;
export function botAction(s, pid, auto = false) {
  const me = P(s, pid), lv = auto ? 2 : s.opts.level || 2;
  if (!me || cur(s) !== me) return null;
  const nd = Object.keys(me.est).some(k => EST[k].d === 'hi') ? 2 : 1;
  if (s.phase === 'roll') {
    if (lv === 1) return { type: 'roll', n: Math.random() < .5 ? 1 : 2 };
    const e1 = rollValue(s, me, 1), e2 = rollValue(s, me, 2);
    return { type: 'roll', n: e2 > e1 + .05 ? 2 : 1 };
  }
  if (s.phase === 'pend') {
    const val = (p, k) => estValue(s, p, k, nd) / (EST[k].cost || 1) + EST[k].cost * .3;
    if (s.pend.k === 'move') { const ks = Object.keys(me.est).sort((a, b) => val(me, a) - val(me, b)); return { type: 'give', k: ks[0] }; }
    if (s.pend.k === 'trade') {
      const give = Object.keys(me.est).sort((a, b) => val(me, a) - val(me, b))[0]; let best = null;
      for (const o of s.players) { if (o === me) continue; for (const k of Object.keys(o.est)) { const g = val(me, k) - val(me, give); if (!best || g > best.g) best = { g, pid: o.id, take: k }; } }
      return best && best.g > .2 ? { type: 'trade', give, pid: best.pid, take: best.take } : { type: 'skip' };
    }
  }
  if (s.phase === 'setup' || s.phase === 'build') {
    if (s.phase === 'build') { // địa danh: xây được là xây (cái thứ 3 = thắng)
      const lms = Object.keys(s.market.lm).filter(k => canBuild(s, me, k));
      if (lms.includes('bephong')) return { type: 'build', k: 'bephong' };
      if (lms.length) { lms.sort((a, b) => lmValue(s, me, b) - lmValue(s, me, a)); if (me.lm.length === 2 || lmValue(s, me, lms[0]) > -1) return { type: 'build', k: lms[0] }; }
    }
    const opts = [...Object.keys(s.market.lo), ...Object.keys(s.market.hi)].filter(k => canBuild(s, me, k) && !(EST[k].fx === 'trade' && (me.est.sangd || 0) >= 1));
    if (!opts.length) return { type: 'pass' };
    if (lv === 1 && Math.random() < .5) return { type: 'build', k: opts[Math.floor(Math.random() * opts.length)] };
    const nd2 = s.phase === 'setup' ? 1 : nd, sc = k => estValue(s, me, k, EST[k].d === 'hi' ? 2 : nd2) / Math.sqrt(estCost(s, me, k)) + Math.random() * .05;
    opts.sort((a, b) => sc(b) - sc(a)); const k = opts[0];
    if (s.phase === 'build' && lv === 3) { // để dành xu cho địa danh sắp mua được
      const need = Math.min(...Object.keys(s.market.lm).filter(q => q !== 'quytd' && q !== 'bephong').map(q => lmCost(me, q, s)), 99);
      if (me.coins < need && me.coins + 6 >= need && nEst(me) >= 5 && sc(k) < .9) return { type: 'pass' };
    }
    if (s.phase === 'setup' && me.coins - estCost(s, me, k) < 0) return { type: 'pass' };
    return { type: 'build', k };
  }
  return null;
}
export { LM };
