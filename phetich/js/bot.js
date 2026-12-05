// 🤖 Máy chơi Phế Tích Bí Ẩn: chỉ dùng bản xem của chính nó (viewFor) – không nhìn
// bài trên tay, chồng bài hay trợ lý chưa thuê của ai. Chấm điểm từng việc có thể làm,
// cộng nhiễu theo mức Dễ/Vừa/Khó rồi chọn việc cao điểm nhất.
import { RES, RES_ICON, TRAVEL, TRAVEL_NAME, ROUNDS, WORKERS, DISC_COST, GUARDS, GUARD_PTS, RESEARCH, TOP, LOST_PTS, RES_BONUS, T_STACKS, tCost, IDOL_GAIN, IDOL_SLOTS, SLOT_PTS, cardOf, guardOf, tileOf, asOf, asEff, travelPlan, resCost, viewFor } from './engine.js?v=1';

// giá trị tương đối của mỗi tài nguyên khi chấm điểm
const VAL = { c: 0.6, o: 1.5, t: 2.2, a: 1.7, j: 2.2 };
const valOf = g => Object.entries(g || {}).reduce((a, [k, n]) => a + (VAL[k] || 0) * (RES.includes(k) ? n : 0), 0);
const valE = e => {
  if (!e) return 0;
  let v = valOf(e.g) + (e.d || 0) * 0.9 + (e.f ? 1.4 : 0) + (e.r || 0) * 1.3 + (e.plane || 0) * 1.2 + (e.idol ? 3 : 0) + (e.asst ? 5 : 0) + (e.up ? 1.5 : 0) + (e.disc ? e.disc.n * 0.9 : 0);
  if (e.x) v += valOf(e.x[1]) - valOf(e.x[0]);
  return v;
};
const NOISE = { 1: 4, 2: 1.5, 3: 0.3 };

export function botAction(s, pid, _p, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  return botView(viewFor(s, pid), s.opts.level || 2, rnd);
}

export function botView(v, lv = 2, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (v.phase !== 'play' || !v.me) return null;
  const me = v.players.find(p => p.id === v.me);
  const r = me.r, late = v.round >= 4, last = v.round >= ROUNDS;
  const nz = NOISE[lv] ?? 1.5;
  const has = c => Object.entries(c).every(([k, n]) => k[0] === '_' || (r[k] || 0) >= n);

  // đang chờ chọn trợ lý (thưởng nghiên cứu)
  if (v.pend) {
    if (v.pend.pid !== v.me) return null;
    const ids = v.aOffer.filter(Boolean);
    if (!ids.length) return null;
    ids.sort((x, y) => valE(asOf(y).s) - valE(asOf(x).s));
    return { type: 'asst', id: ids[0] };
  }
  if (v.cur !== v.me) return null;

  // việc phụ: đặt tượng khi thưởng hơn điểm ô bị lấp
  if (me.idols && me.slots < IDOL_SLOTS && !me.idolTurn) {
    const lose = SLOT_PTS[me.slots] || 0;
    const want = r.t < 1 ? 2 : r.a < 1 ? 3 : r.o < 3 ? 1 : 0; // 0:+2 tiền, 1:+2 la bàn, 2:+1 bảng, 3:+1 tên
    if (lv === 1 || valE({ g: IDOL_GAIN[want], d: IDOL_GAIN[want].d, f: IDOL_GAIN[want].f }) * (last ? 0.4 : 1) > lose) return { type: 'idol', k: want };
  }
  // việc phụ: dùng ân huệ quái đã hạ (luôn có lợi)
  if (me.boons.length) return { type: 'boon', id: me.boons[0] };
  // việc phụ: nhờ trợ lý khi hiệu ứng có giá trị
  for (const h of me.as) {
    if (h.used) continue;
    const e = asEff(h);
    if (e.x && !has(e.x[0])) continue;
    if (e.disc || e.plane) continue; // giảm giá dùng lúc mua; vé máy bay giữ lại khi cần đi
    if (valE(e) > 0) return { type: 'help', id: h.id };
  }

  const cands = [];
  const push = (sc, act) => cands.push({ sc: sc + rnd() * nz, act });
  const travelCost = st => {
    const plan = travelPlan(me.hand, r.c, me.planes, st.tc);
    if (!plan) return null;
    return plan.cards.length * (late ? 0.3 : 0.85) + plan.coins * 0.5;
  };

  // ô đền thờ (đã tới Đền Thất Lạc)
  if (me.gl >= TOP) for (const st of T_STACKS) {
    if (v.stacks[st.k] && has(tCost(st))) push(st.p * 3 - valOf(tCost(st)) * (last ? 0.1 : 0.5) + 1, { type: 'temple', k: st.k });
  }
  // hạ quái giữ đền
  for (const st of v.sites) {
    if (st.guard && me.workers.includes(st.id)) {
      const G = guardOf(st.guard);
      if (has(G.cost)) push(GUARD_PTS * 1.2 + valE(G.b) - valOf(G.cost) * (last ? 0.15 : 0.5), { type: 'fight', site: st.id });
    }
  }
  // nghiên cứu kính lúp / sổ tay
  for (const w of ['g', 'n']) {
    const c = resCost(me, w); if (!c || !has(c)) continue;
    const l2 = (w === 'g' ? me.gl : me.nb) + 1, R = RESEARCH[l2];
    const pts = R.rg && R.rg.lost && w === 'g'
      ? (LOST_PTS[v.lost] ?? 8) - (RESEARCH[l2 - 1].pg || 0) + 3
      : (R[w === 'g' ? 'pg' : 'pn'] - (RESEARCH[l2 - 1][w === 'g' ? 'pg' : 'pn'] || 0));
    const rw = R[w === 'g' ? 'rg' : 'rn'] || {}, f = last ? 0.3 : 1;
    push(pts * 3 + (valOf(rw) * 0.6 + (rw.asst ? 5 : 0) + (rw.up ? 1.5 : 0) + (rw.idol ? 3.6 : 0) + (v.rb[l2] != null ? 1.5 : 0)) * f - valOf(c) * (last ? 0.02 : 0.06), { type: 'research', w });
  }
  // đào / khám phá
  if (me.workers.length < WORKERS) for (const st of v.sites) {
    if (st.occ.length >= st.sp) continue;
    const cost = travelCost(st); if (cost == null) continue;
    if (st.open) push(valOf(st.g) * 1.9 * (last ? 0.6 : 1) - cost - (st.guard ? 1.2 : 0), { type: 'dig', site: st.id });
    else if (r.o >= DISC_COST[st.lv] && (st.lv === 1 ? v.tiles1 : v.tiles2)) {
      push(st.idols * 3.1 + (st.lv === 1 ? 2 : 4.2) - cost - DISC_COST[st.lv] * 0.35, { type: 'discover', site: st.id });
    }
  }
  // mua lá (trợ lý giảm giá nếu có)
  const early = (ROUNDS + 1 - v.round) / ROUNDS;
  const discFor = rr => { const h = me.as.find(x => !x.used && asEff(x).disc && asEff(x).disc.r === rr); return h ? [h.id, asEff(h).disc.n] : [null, 0]; };
  const [hc, dc] = discFor('c'), [ho, dn] = discFor('o');
  for (const id of v.mItems) {
    const c = cardOf(id); if (r.c < c.cost - dc) continue;
    push(c.p * 0.55 + valE(c.e) * early * 0.8 - Math.max(0, c.cost - (r.c < c.cost ? dc : 0)) * (last ? 0 : 1.1) + 1,
      hc && r.c < c.cost ? { type: 'buy', k: 'item', id, h: hc } : { type: 'buy', k: 'item', id });
  }
  for (const id of v.mArts) {
    const c = cardOf(id); if (r.o < c.cost - dn) continue;
    push(c.p * 0.9 + valE(c.e) * 0.9 - Math.max(0, c.cost - (r.o < c.cost ? dn : 0)) * (last ? 0 : 0.64) + 1.2,
      ho && r.o < c.cost ? { type: 'buy', k: 'art', id, h: ho } : { type: 'buy', k: 'art', id });
  }
  // đánh lá trên tay
  for (const id of me.hand || []) {
    const c = cardOf(id); if (!c.e) continue;
    const tax = c.k === 'art' ? 1 : 0;
    if (r.t < tax || (c.e.x && !has({ ...c.e.x[0], t: (c.e.x[0].t || 0) + tax }))) continue;
    const sc = valE(c.e) * 1.16 - tax * VAL.t - 0.4;
    if (c.z && sc > 0) return { type: 'play', id };
    push(sc, { type: 'play', id });
  }
  push(0.02, { type: 'pass' });
  cands.sort((a, b) => b.sc - a.sc);
  return cands[0].act;
}
