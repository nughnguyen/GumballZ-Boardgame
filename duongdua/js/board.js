// 🗺️ Đường Đua Kỳ Ảo – vẽ đường đua rắn lượn (SVG tự vẽ): cỏ, khán đài, ô đặc biệt, vạch xuất phát, cổng đích.
// layout() → { vw, vh, pts[31] ({x, y, a}) } · boardSvg(L, track, theme) → chuỗi <svg> · slot() → vị trí quân khi chung ô.
import { LEN, SQ } from './racers.js?v=1';

const VW = 600, VH = 560, CW = 70; /* bề rộng 1 ô */
const ROW_Y = [100, 220, 340, 460];

/* 31 ô xếp rắn lượn: hàng 1 trái→phải (0–7), hàng 2 phải→trái (8–15),
   hàng 3 trái→phải (16–23), hàng 4 trái→phải (24–30) */
export function layout() {
  const pts = [];
  for (let i = 0; i <= LEN; i++) {
    let x, y;
    if (i < 8) { x = 60 + i * CW; y = ROW_Y[0]; }
    else if (i < 16) { x = 550 - (i - 8) * CW; y = ROW_Y[1]; }
    else if (i < 24) { x = 60 + (i - 16) * CW; y = ROW_Y[2]; }
    else { x = 60 + (i - 24) * CW; y = ROW_Y[3]; }
    const nx = i < LEN ? null : x;
    pts.push({ x, y, a: 0 });
  }
  // góc chạy của từng ô (để cổng xuất phát / đích nghiêng theo đường)
  for (let i = 0; i <= LEN; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(LEN, i + 1)];
    pts[i].a = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
  }
  const path = 'M' + pts.map(p => p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join('L');
  return { vw: VW, vh: VH, pts, path, step: CW };
}

export const THEME = {
  co: { g1: '#9ee26f', g2: '#7fcf58', stand: '#ff5f6d', stand2: '#d93c4e', trim: '#ffd447', deco: 'tree' },
  nam: { g1: '#8fd8a0', g2: '#6fc287', stand: '#9b6bff', stand2: '#6f45d6', trim: '#ffcf5a', deco: 'nam' },
  bien: { g1: '#ffe7a6', g2: '#f8d684', stand: '#16b3ad', stand2: '#0d8a85', trim: '#ff8c5a', deco: 'palm' },
  keo: { g1: '#ffd3ea', g2: '#fbb9dc', stand: '#ff5aa5', stand2: '#d93b85', trim: '#7fe0ff', deco: 'keo' },
};
const INK = '#2b2140';
const SQC = { gio: ['#5fe0f0', '#1aa7c4', '💨'], nhun: ['#c39bff', '#8248e0', '⬆️'], bun: ['#c08a52', '#7a4a1e', '💩'] };
const f1 = n => (+n).toFixed(1);

function deco(kind, x, y, s) {
  const t = `transform="translate(${f1(x)} ${f1(y)}) scale(${f1(s)})"`;
  if (kind === 'nam') return `<g ${t}><ellipse cx="0" cy="14" rx="18" ry="5" fill="#1d3a12" opacity=".2"/><path d="M-6 0Q-7 13 0 15Q7 13 6 0Z" fill="#fff4e0" stroke="${INK}" stroke-width="2.2"/><path d="M-19 3Q-17 -19 0 -19Q17 -19 19 3Q0 8 -19 3Z" fill="#ff5d5d" stroke="${INK}" stroke-width="2.4"/><circle cx="-8" cy="-8" r="3" fill="#fff"/><circle cx="7" cy="-11" r="2.4" fill="#fff"/></g>`;
  if (kind === 'palm') return `<g ${t}><ellipse cx="0" cy="14" rx="18" ry="5" fill="#1d3a12" opacity=".2"/><path d="M-2 14Q3 0 0 -14" stroke="#b07a46" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M0 -14Q-18 -22 -26 -6M0 -14Q18 -22 26 -6M0 -14Q-8 -30 -22 -28M0 -14Q8 -30 22 -28" stroke="#33b25a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  if (kind === 'keo') return `<g ${t}><ellipse cx="0" cy="14" rx="18" ry="5" fill="#1d3a12" opacity=".2"/><path d="M0 14V-2" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M0 14V-2" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cy="-12" r="13" fill="#ff7ab6" stroke="${INK}" stroke-width="2.4"/><circle cx="-5" cy="-18" r="2.6" fill="#fff" opacity=".8"/></g>`;
  return `<g ${t}><ellipse cx="0" cy="14" rx="18" ry="5" fill="#1d3a12" opacity=".2"/><rect x="-4" y="-2" width="8" height="16" rx="2" fill="#9a6a3a" stroke="${INK}" stroke-width="2.2"/><circle cy="-13" r="16" fill="#3fae4f" stroke="${INK}" stroke-width="2.4"/><circle cx="9" cy="-4" r="8" fill="#3fae4f" stroke="${INK}" stroke-width="2.2"/><circle cx="-10" cy="-5" r="7" fill="#3fae4f" stroke="${INK}" stroke-width="2.2"/></g>`;
}
function stand(x, y, w, h, th) {
  const cols = ['#ff6b6b', '#ffd447', '#4dabf7', '#69db7c', '#b197fc', '#ffa94d', '#f783ac', '#63e6be'];
  let fans = '';
  const n = Math.max(8, Math.floor(w / 24));
  for (let i = 0; i < n; i++) {
    const cx = x + 16 + i * (w - 32) / (n - 1), cy = y + h * .62 + (i % 2 ? -4 : 3);
    fans += `<g transform="translate(${f1(cx)} ${f1(cy)})"><circle cy="-6" r="7" fill="#ffe0c2" stroke="${INK}" stroke-width="2"/><path d="M-9 14Q-9 0 0 0Q9 0 9 14Z" fill="${cols[i % cols.length]}" stroke="${INK}" stroke-width="2"/><path d="M-6 4L-12 -8M6 4L12 -8" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g>`;
  }
  return `<g><rect x="${f1(x + 6)}" y="${f1(y + 8)}" width="${f1(w - 4)}" height="${f1(h)}" rx="12" fill="#1d3a12" opacity=".18"/><rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="12" fill="${th.stand}" stroke="${INK}" stroke-width="3"/><rect x="${f1(x)}" y="${f1(y + h - 12)}" width="${f1(w)}" height="12" fill="${th.trim}" stroke="${INK}" stroke-width="2"/>${fans}</g>`;
}

export function boardSvg(L, track, theme) {
  const th = THEME[theme] || THEME.co, tw = 58;
  const P = (st, w, ex = '') => `<path d="${L.path}" fill="none" stroke="${st}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
  let o = `<svg class="board" viewBox="0 0 ${L.vw} ${L.vh}" preserveAspectRatio="xMidYMid meet" aria-label="Đường đua ${track.name}">`;
  o += `<defs><linearGradient id="dd-grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.g1}"/><stop offset="1" stop-color="${th.g2}"/></linearGradient></defs>`;
  o += `<rect width="${L.vw}" height="${L.vh}" fill="url(#dd-grass)"/>`;
  // khán đài trên + dưới
  o += stand(16, 14, L.vw - 32, 52, th) + stand(16, L.vh - 66, L.vw - 32, 52, th);
  // cây trang trí giữa các hàng
  for (let r = 0; r < 3; r++) {
    const y = (ROW_Y[r] + ROW_Y[r + 1]) / 2;
    for (let i = 0; i < 4; i++) o += deco(th.deco, 100 + i * 140 + (r % 2 ? 30 : 0), y + 8, 0.85);
  }
  // đường đua: viền → nền đất → vạch giữa
  o += P(INK, tw + 12) + P('#fff', tw + 6) + P('#ff4d5e', tw + 6, 'stroke-dasharray="13 13"') + P('#e49a55', tw - 2) + P('#f7c48c', tw - 16) + P('#fff', 2.4, 'stroke-opacity=".85" stroke-dasharray="10 12"');
  // các ô
  L.pts.forEach((p, i) => {
    if (i === 0 || i === LEN) return;
    const k = track.sq[i], s = 46;
    o += `<g class="sq${k ? ' sp sp-' + k : ''}" data-i="${i}" transform="translate(${f1(p.x)} ${f1(p.y)})">` +
      (k ? `<circle r="${f1(s * .72)}" fill="${SQC[k][0]}" opacity=".5"/>` : '') +
      `<rect x="${f1(-s / 2)}" y="${f1(-s / 2)}" width="${f1(s)}" height="${f1(s)}" rx="10" fill="${k ? SQC[k][1] : '#fffaf0'}" stroke="${INK}" stroke-width="2.4"/>` +
      (k ? `<text y="8" text-anchor="middle" font-size="20">${SQC[k][2]}</text>` : `<text y="7" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="17" fill="#b0703a">${i}</text>`) + '</g>';
  });
  // cổng xuất phát + đích
  const a = L.pts[0], z = L.pts[LEN];
  const arch = (p, label, col) => `<g transform="translate(${f1(p.x)} ${f1(p.y - 52)})"><rect x="-46" y="-14" width="92" height="28" rx="9" fill="${col}" stroke="${INK}" stroke-width="2.6"/><text y="6" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="14" fill="#fff" stroke="${INK}" stroke-width="2.6" paint-order="stroke">${label}</text></g>`;
  o += arch(a, 'XUẤT PHÁT', '#3a86ff') + arch(z, '🏁 ĐÍCH', '#ff4d5e');
  return o + '</svg>';
}
/* vị trí quân khi nhiều quân chung một ô (lệch nhau cho khỏi đè) */
export function slot(L, pos, k, n) {
  const p = L.pts[Math.max(0, Math.min(LEN, pos))], d = 13;
  const off = n <= 1 ? [[0, 0]] : n === 2 ? [[-d, 0], [d, 0]] : n === 3 ? [[-d, 8], [d, 8], [0, -10]] : n === 4 ? [[-d, -9], [d, -9], [-d, 9], [d, 9]] : [[-d, -9], [d, -9], [-d, 9], [d, 9], [0, 0]];
  const [ox, oy] = off[k % off.length];
  return { x: p.x + ox, y: p.y + oy - 6 };
}
export const SQ_ICON = { gio: '💨', nhun: '⬆️', bun: '💩' };
