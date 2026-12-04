// 🤖 Máy Bài Tỷ Phú – chỉ dùng tay bài của chính nó + những gì ngửa trên bàn.
// Mức 1 (Dễ): chọn bừa trong các nước tốt · Mức 2 (Vừa): chấm điểm rồi chọn nước tốt nhất
// Mức 3 (Khó): chấm điểm kỹ, ít ngẫu nhiên, ưu tiên hoàn thành bộ và chặn người sắp thắng.
import { viewFor, C, COL_IDS, NEED, full, sets, group, rentOf, worth, payOk } from './engine.js?v=1';

export const botDelay = s => (s.pend ? 1300 + Math.random() * 700 : 900 + Math.random() * 800);

export function botAction(s, pid) {
  return choosePlay(viewFor(s, pid), s.opts.level || 2);
}
const pv = (v, id) => v.players.find(p => p.id === id);

/* chọn lá trả nợ: 1 tờ vừa đủ ít thừa nhất, không thì tiền lớn trước rồi cắt lá thừa */
export function payPick(t, amt) {
  const money = [...t.bank].sort((a, b) => C(a).v - C(b).v);
  const props = t.props.filter(x => C(x.c).v > 0)
    .sort((x, y) => (full(t, x.col) ? 1 : 0) - (full(t, y.col) ? 1 : 0) || C(x.c).v - C(y.c).v)
    .map(x => x.c);
  const one = money.filter(c => C(c).v >= amt).sort((a, b) => C(a).v - C(b).v)[0];
  if (one != null && C(one).v - amt <= 1) return [one];
  const out = [];
  let sum = 0;
  for (const c of [...money.slice().reverse(), ...props]) { if (sum >= amt) break; out.push(c); sum += C(c).v; }
  for (const c of out.slice().sort((a, b) => C(a).v - C(b).v)) {
    if (sum - C(c).v >= amt) { out.splice(out.indexOf(c), 1); sum -= C(c).v; }
  }
  return out;
}

/* giá trị giữ lại khi phải bỏ bài: Không Đời Nào! và Phá Kèo quý nhất, đất giữ theo bộ */
function keepVal(me, c) {
  const d = C(c);
  if (d.k === 'no') return 20;
  if (d.k === 'brk') return 15;
  if (d.t === 'p' || d.t === 'w') return 10 + d.v + group(me, d.cols[0]).length;
  if (d.k === 'sly' || d.k === 'force') return 9;
  if (d.t === 'r') return 6;
  return d.v;
}

export function choosePlay(v, lv = 2) {
  const me = pv(v, v.me);
  if (!me) return null;
  const opp = v.players.filter(p => p.id !== me.id);
  const rnd = Math.random;

  /* ---- đang bị hành động nhắm vào ---- */
  if (v.pend) {
    const q = v.pend;
    if (q.who !== me.id) return null;
    if (q.step === 'pay') return { type: 'pay', cards: payPick(me, q.act.amt) };
    const no = me.hand.find(c => C(c).k === 'no');
    if (no != null && lv > 1) {
      const a = q.act, iAmAttacker = q.by === me.id;
      if (iAmAttacker) {
        if (a.kind === 'brk' || (a.amt || 0) >= 4 || a.kind === 'sly') return { type: 'no', c: no };
      } else {
        const hurt = a.kind === 'brk' ? 10 : a.kind === 'sly' || a.kind === 'force' ? 4 : Math.min(a.amt || 0, worth(me));
        if (hurt >= (lv === 3 ? 3 : 5)) return { type: 'no', c: no };
      }
    }
    return { type: 'ok' };
  }
  if (v.cur !== me.id) return null;
  if (v.phase === 'discard') {
    const need = me.hand.length - 7;
    const order = [...me.hand].sort((a, b) => keepVal(me, a) - keepVal(me, b));
    return { type: 'disc', cards: order.slice(0, need) };
  }
  if (v.plays >= 3) return { type: 'end' };

  const H = me.hand, tries = [];
  const add = (sc, a) => tries.push({ sc, a });
  const danger = opp.some(o => sets(o).length >= 2); // có người sắp thắng → đánh mạnh tay hơn

  /* 1. hạ đất – ưu tiên hoàn thành bộ, rồi tới bộ đang dở */
  for (const c of H) {
    if (C(c).t !== 'p' && C(c).t !== 'w') continue;
    const cols = C(c).all ? COL_IDS : C(c).cols;
    let best = null;
    for (const col of cols) {
      const g = group(me, col).length;
      if (C(c).all && !g) continue; // đất đa sắc đừng mở bộ mới
      const sc = g / NEED[col] + (g + 1 >= NEED[col] ? 1.2 : 0);
      if (!best || sc > best.sc) best = { col, sc };
    }
    if (best) add(5 + best.sc + (danger ? 0.5 : 0), { type: 'prop', c, col: best.col });
  }
  /* 2. phá kèo / mượn / đổi đất */
  for (const c of H) {
    const k = C(c).k;
    if (k === 'brk') for (const o of opp) for (const col of sets(o)) add(9 + NEED[col], { type: 'act', c, tgt: o.id, col });
    if (k === 'sly') for (const o of opp) for (const x of o.props) {
      if (full(o, x.col) || C(x.c).all) continue;
      const mine = group(me, x.col).length;
      add(4 + (mine + 1 >= NEED[x.col] ? 4 : mine) + C(x.c).v / 5, { type: 'act', c, tgt: o.id, pc: x.c });
    }
    if (k === 'force') {
      const give = me.props.filter(x => !full(me, x.col)).sort((a, b) => group(me, a.col).length - group(me, b.col).length)[0];
      if (give) for (const o of opp) for (const x of o.props) {
        if (full(o, x.col) || x.col === give.col) continue;
        if (group(me, x.col).length + 1 >= NEED[x.col]) add(7, { type: 'act', c, tgt: o.id, pc: x.c, mine: give.c });
      }
    }
    if (k === 'house' || k === 'hotel') for (const col of sets(me)) {
      const b = me.bld[col] || {};
      if (col !== 'rr' && col !== 'ut' && (k === 'house' ? b.house == null : b.house != null && b.hotel == null))
        add(4.5, { type: 'act', c, col });
    }
    if (k === 'go') add(3.5, { type: 'act', c });
    if (k === 'debt') {
      const o = [...opp].sort((a, b) => worth(b) - worth(a))[0];
      if (o && worth(o) >= 2) add(3 + Math.min(5, worth(o)) / 2, { type: 'act', c, tgt: o.id });
    }
    if (k === 'bday') {
      const tot = opp.reduce((a, o) => a + Math.min(2, worth(o)), 0);
      if (tot >= 2) add(2.5 + tot / 3, { type: 'act', c });
    }
  }
  /* 3. thu tiền thuê – kèm gấp đôi nếu lời */
  for (const c of H) {
    if (C(c).t !== 'r') continue;
    for (const col of C(c).cols.filter(col => rentOf(me, col))) {
      const base = rentOf(me, col);
      const dbl = me.hand.filter(d => C(d).k === 'dbl').slice(0, Math.max(0, 2 - v.plays));
      const amt = base * 2 ** dbl.length;
      const tg = C(c).all ? [...opp].sort((a, b) => worth(b) - worth(a))[0] : null;
      const gain = C(c).all ? Math.min(amt, worth(tg)) : opp.reduce((a, o) => a + Math.min(amt, worth(o)), 0);
      if (gain >= 2) add(2 + gain / 2, { type: 'act', c, col, tgt: tg && tg.id, dbl: amt >= 4 || lv === 1 ? dbl : [] });
    }
  }
  /* 4. nạp tiền vào ngân hàng */
  const bankVal = me.bank.reduce((a, c) => a + C(c).v, 0);
  for (const c of H) {
    if (C(c).t === 'm') add(bankVal < 6 ? 3 : 1.5, { type: 'bank', c });
    else if ((C(c).t === 'a' || C(c).t === 'r') && C(c).k !== 'no' && bankVal < 3 && lv > 1) add(0.8 + C(c).v / 10, { type: 'bank', c });
  }

  if (lv === 1) tries.forEach(t => (t.sc += rnd() * 3));
  tries.sort((a, b) => b.sc - a.sc);
  for (const t of tries) {
    if (t.sc < 1.2 && v.plays >= 1) break; // nước dở mà đã đánh 1 lá rồi thì dừng
    return t.a;
  }
  return { type: 'end' };
}
