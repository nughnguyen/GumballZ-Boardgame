// 🤖 Bot Đêm Ma Cà Rồng – 3 độ khó. Bot chỉ dùng view của chính nó
// (bài mình + lá đã lật ngửa + lá xem lén + chồng bỏ), không xem trộm bài đối thủ.
import { colOf, valOf, HAND, NDIST, CALL_MIN, viewFor } from './engine.js?v=1';

export const botDelay = s => (s.phase === 'reveal' ? 9000 : 700 + Math.random() * 700);

/* sức lá theo bảng thứ hạng màu: màu chủ +10, rồi số, rồi vị trí trong bảng */
const pow = (rank, c) => (colOf(c) === rank[3] ? 10 : 0) + valOf(c) + rank.indexOf(colOf(c)) * 0.1;

export function botAction(s, pid) {
  const v = viewFor(s, pid);
  return botView(v, s.opts.level || 2);
}

export function botView(v, lv = 2) {
  if (v.phase === 'reveal') return { type: 'next' };
  if (v.phase !== 'play' || v.cur == null) return null;
  const me = v.players.find(p => p.role === v.me);
  const op = v.players.find(p => p.role !== v.me);
  const P = c => pow(v.rank, c);
  const rnd = Math.random;
  const noise = () => (lv === 1 ? rnd() * 6 : lv === 2 ? rnd() * 2 : 0);
  /* khu phố nào quan trọng: Dracula dồn vào chỗ đã có nhiều ma cà rồng;
     Van Helsing phải giữ đúng chỗ đó, các khu khác ngang nhau */
  const imp = i => 1 + v.vamp[i] * (v.me === 'd' ? 0.6 : 0.5) + (v.vamp[i] >= 3 ? 1.5 : 0);
  /* đoán sức lá úp của đối thủ ~ trung bình bộ bài */
  const opP = i => (op.rack[i] != null ? P(op.rack[i]) : 6.5);
  const winChance = i => {
    const d = P(me.rack[i]) - opP(i);
    return op.rack[i] != null ? (d > 0 ? 1 : 0) : Math.max(0, Math.min(1, 0.5 + d / 9));
  };

  if (v.step === 'start') {
    /* gọi kết thúc khi đang thắng đậm ở các khu quan trọng (máy Vừa/Khó mới gọi) */
    if (v.finalBy == null && v.disc.length >= CALL_MIN && lv > 1) {
      let exp = 0, tot = 0;
      for (let i = 0; i < NDIST; i++) { exp += winChance(i) * imp(i); tot += imp(i); }
      if (exp / tot > 0.85 + noise() * 0.03) return { type: 'call' };
    }
    return { type: 'draw' };
  }

  if (v.step === 'place') {
    const c = v.drawn;
    let best = -1, gain = 0.8 + noise();
    for (let i = 0; i < HAND; i++) {
      const out = me.rack[i];
      if (valOf(out) === 8 && v.disc.length < CALL_MIN) continue;
      const g = (P(c) - P(out)) * imp(i);
      if (g > gain) { gain = g; best = i; }
    }
    /* lá 8 bốc lên mà chưa bỏ được: đổi vào chỗ lá yếu nhất (trừ lá 8 khác) */
    if (best < 0 && valOf(c) === 8 && v.disc.length < CALL_MIN) {
      let lo = 1e9;
      for (let i = 0; i < HAND; i++) {
        if (valOf(me.rack[i]) === 8) continue;
        const g = P(me.rack[i]) * imp(i);
        if (g < lo) { lo = g; best = i; }
      }
    }
    /* bỏ lá 8 = kết thúc đêm: chỉ bỏ khi đang có lợi, không thì giấu nó vào hàng */
    if (best < 0 && valOf(c) === 8) {
      let exp = 0, tot = 0;
      for (let i = 0; i < NDIST; i++) { exp += winChance(i) * imp(i); tot += imp(i); }
      if (exp / tot < 0.5) {
        let lo = 1e9;
        for (let i = 0; i < HAND; i++) {
          const g = P(me.rack[i]) * imp(i);
          if (g < lo && valOf(me.rack[i]) !== 8) { lo = g; best = i; }
        }
      }
    }
    return best >= 0 ? { type: 'swap', i: best } : { type: 'toss' };
  }

  if (v.step === 'eff') {
    const hid = (p, i) => !v.shown.includes(p.rack[i]);
    if (v.pend === 1) {
      /* lật lá yếu nhất của mình (lá mạnh cứ để úp) */
      const c = [0, 1, 2, 3, 4].filter(i => hid(me, i));
      let b = c[0], lo = 1e9;
      for (const i of c) if (P(me.rack[i]) < lo) { lo = P(me.rack[i]); b = i; }
      return { type: 'pick', i: b };
    }
    if (v.pend === 3) {
      const c = [0, 1, 2, 3, 4].filter(i => op.rack[i] == null);
      let b = c[0], hi = -1;
      for (const i of c) if (imp(i) + rnd() * 0.3 > hi) { hi = imp(i) + rnd() * 0.3; b = i; }
      return { type: 'pick', i: b };
    }
    if (v.pend === 4) {
      /* lá mạnh nhất về khu quan trọng nhất, lá yếu nhất ra chỗ ít quan trọng */
      let bi = 0, bj = 1, bg = -1e9;
      const w = (x, k) => {
        const d = P(x) - opP(k);
        return op.rack[k] != null ? (d > 0 ? 1 : 0) : Math.max(0, Math.min(1, 0.5 + d / 9));
      };
      for (let i = 0; i < HAND; i++) for (let j = i + 1; j < HAND; j++) {
        const a = me.rack[i], b = me.rack[j];
        const now = winChance(i) * imp(i) + winChance(j) * imp(j);
        const g = w(b, i) * imp(i) + w(a, j) * imp(j) - now;
        if (g > bg) { bg = g; bi = i; bj = j; }
      }
      return { type: 'pick', i: bi, j: bj };
    }
    if (v.pend === 6) {
      /* cướp lá đối thủ ở khu mình đang thua đậm nhất */
      let b = 0, bg = -1e9;
      for (let i = 0; i < HAND; i++) {
        const g = (opP(i) - P(me.rack[i])) * imp(i) + (op.rack[i] != null ? 0.5 : 0) + noise() * 0.3;
        if (g > bg) { bg = g; b = i; }
      }
      return { type: 'pick', i: b };
    }
    if (v.pend === 7) {
      /* màu chủ mới = màu mình mạnh nhất, đối thủ (đã lộ) yếu nhất */
      let b = -1, bg = -1e9;
      for (let c = 0; c < 4; c++) {
        if (c === v.rank[3]) continue;
        let g = 0;
        for (let i = 0; i < HAND; i++) {
          if (colOf(me.rack[i]) === c) g += (5 + valOf(me.rack[i]) / 2) * imp(i);
          if (colOf(me.rack[i]) === v.rank[3]) g -= 4 * imp(i);
          if (op.rack[i] != null && colOf(op.rack[i]) === c) g -= 5 * imp(i);
        }
        g += noise();
        if (g > bg) { bg = g; b = c; }
      }
      return { type: 'pick', c: b };
    }
  }
  return null;
}
