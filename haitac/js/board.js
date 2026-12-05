// 🏴‍☠️ Đua Thuyền Hải Tặc – bản đồ đường đua quanh đảo (tự thiết kế).
// Ô: pr = Cảng Rồng (xuất phát / về đích) · sea = biển (trả c thực phẩm)
//     port = cảng (trả c vàng) · lair = hang hải tặc (miễn phí, còn rương thì rút kho báu).
// Đường chính 0..46 (0 = xuất phát, 46 = về đích – cùng một chỗ trên bản đồ).
// Nhánh A (47–50): lối tắt qua rạn san hô, đắt đỏ. Nhánh B (51–56): đường vòng ngoài, rẻ, có hang.
const S = c => ({ t: 'sea', c });
const PO = c => ({ t: 'port', c });
const L = { t: 'lair', c: 0 };
const MAIN = [{ t: 'pr', c: 0 },
  S(1), PO(1), S(2), L, S(1), S(3), PO(2), L, S(1), S(2), // 10 = rẽ nhánh A
  S(1), L, S(2), PO(3), S(1), S(2), // 16 = nhập lại
  L, S(1), PO(2), S(3), S(1), L, S(2), PO(4), S(1), S(2), L, S(1), PO(2), S(2), // 30 = rẽ nhánh B
  S(1), S(3), PO(3), S(2), S(1), S(2), // 36 = nhập lại
  L, S(1), PO(3), S(2), S(3), L, S(1), PO(4), S(2), { t: 'pr', c: 0 }];
const ALT_A = [PO(4), S(3), PO(3), S(2)];
const ALT_B = [S(1), L, S(1), PO(1), S(1), S(1)];
export const START = 0;
export const END = 46;
export const NODES = [...MAIN, ...ALT_A, ...ALT_B];
export const FORK = [[10, 16, 47, ALT_A.length], [30, 36, 47 + ALT_A.length, ALT_B.length]]; // [rẽ, nhập, id đầu nhánh, số ô]
export const NEXT = NODES.map(() => []);
export const PREV = NODES.map(() => []);
const link = (a, b) => { NEXT[a].push(b); PREV[b].push(a); };
for (let i = 0; i < END; i++) link(i, i + 1);
for (const [a, b, f, n] of FORK) {
  let x = a;
  for (let k = 0; k < n; k++) { link(x, f + k); x = f + k; }
  link(x, b);
}
// khoảng cách tới đích (đi tiến, đường ngắn nhất)
export const DIST = NODES.map(() => Infinity);
{
  DIST[END] = 0;
  const q = [END];
  while (q.length) {
    const x = q.shift();
    for (const y of PREV[x]) if (DIST[y] > DIST[x] + 1) { DIST[y] = DIST[x] + 1; q.push(y); }
  }
}
// điểm vị trí cuối ván theo khoảng cách tới đích (≥ 14 ô: −5)
export const VAL = [15, 10, 8, 6, 5, 4, 3, 2, 1, 0, -1, -2, -3, -4, -5];
export const posVal = id => VAL[Math.min(DIST[id], VAL.length - 1)];
export const LAIRS = NODES.map((n, i) => (n.t === 'lair' ? i : -1)).filter(i => i >= 0);
// các ô tới được khi đi đúng n bước (tiến 'F' / lùi 'B'); chạm đích / chạm cảng xuất phát thì dừng ở đó.
export function dests(from, n, dir) {
  const out = new Map();
  const go = (x, k, path) => {
    if (k === 0 || (dir === 'F' && x === END && path.length) || (dir === 'B' && x === START && path.length)) {
      if (!out.has(x)) out.set(x, path);
      return;
    }
    const nx = dir === 'F' ? NEXT[x] : PREV[x];
    if (!nx.length) { if (!out.has(x)) out.set(x, path); return; }
    for (const y of nx) go(y, k - 1, [...path, y]);
  };
  go(from, n, []);
  return [...out].map(([to, path]) => ({ to, path }));
}
// ô gần nhất phía sau thoả điều kiện (BFS ngược, ra tới cảng xuất phát thì dừng)
export function backTo(from, ok) {
  const seen = new Set([from]);
  let lvl = [[from, []]];
  while (lvl.length) {
    const nx = [];
    for (const [x, path] of lvl) {
      for (const y of PREV[x]) {
        if (seen.has(y)) continue;
        seen.add(y);
        const p2 = [...path, y];
        if (y === START || ok(y)) return { to: y, path: p2 };
        nx.push([y, p2]);
      }
    }
    lvl = nx;
  }
  return { to: from, path: [] };
}
// ---------- hình học: đường đua là hình "siêu ellipse" quanh đảo (đơn vị bàn: x −10..10, z −6.6..6.6) ----------
const A = 8.9, B = 5.5, PW = 3;
const sq = th => {
  const c = Math.cos(th), s = Math.sin(th);
  return [A * Math.sign(c) * Math.abs(c) ** (2 / PW), B * Math.sign(s) * Math.abs(s) ** (2 / PW)];
};
const SAMP = 2400, pts = [], acc = [0];
for (let i = 0; i <= SAMP; i++) {
  pts.push(sq(Math.PI / 2 + (2 * Math.PI * i) / SAMP));
  if (i) {
    const [x0, z0] = pts[i - 1], [x1, z1] = pts[i];
    acc.push(acc[i - 1] + Math.hypot(x1 - x0, z1 - z0));
  }
}
const LEN = acc[SAMP];
const at = u => {
  const d = (((u % 1) + 1) % 1) * LEN;
  let lo = 0, hi = SAMP;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (acc[m] < d) lo = m; else hi = m; }
  const t = (d - acc[lo]) / (acc[hi] - acc[lo] || 1);
  const [x0, z0] = pts[lo], [x1, z1] = pts[hi];
  return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t];
};
const U = i => i / END;
export const XY = NODES.map(() => [0, 0]);
for (let i = 0; i <= END; i++) XY[i] = at(U(i));
for (const [[a, b, f, n], off] of [[FORK[0], -1.15], [FORK[1], 1.15]]) {
  for (let k = 0; k < n; k++) {
    const u = U(a) + ((U(b) - U(a)) * (k + 1)) / (n + 1);
    const [x, z] = at(u), [x2, z2] = at(u + 0.002);
    const tx = x2 - x, tz = z2 - z, l = Math.hypot(tx, tz) || 1;
    const nx = -tz / l, nz = tx / l, sgn = nx * x + nz * z > 0 ? 1 : -1;
    XY[f + k] = [x + nx * sgn * off, z + nz * sgn * off];
  }
}
export const BOARD = { A, B, W: 21.6, H: 14.4 };
// màu thuyền theo ghế + tàu ma
export const PCOL = ['#e5484d', '#3b82f6', '#22c55e', '#f5b301', '#a855f7', '#f97316'];
export const GHOST_COL = '#5fb8ad';
