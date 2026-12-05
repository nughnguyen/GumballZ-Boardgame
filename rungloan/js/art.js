// 🎨 Rừng Loạn – tranh vẽ bằng SVG: mặt 4 phe, biểu tượng chất, công trình, mầm, tàn tích, tranh bìa.
// Mọi hình đều là chuỗi SVG để dùng chung cho bản đồ, bảng phe, lá bài và màn hình đầu.
import { FAC } from './data.js?v=1';

/* ---------- mặt các phe (khung -50..50) ---------- */
const HEADS = {
  // Lửng: mặt xám sọc đen trắng, đội mũ bảo hộ cam
  b: `<ellipse cx="0" cy="8" rx="36" ry="33" fill="#8d8f96"/><ellipse cx="0" cy="14" rx="30" ry="27" fill="#a9abb2"/>
    <path d="M-30 2Q-22-6-12 2L-8 26Q-18 30-26 22Z" fill="#26272c"/><path d="M30 2Q22-6 12 2L8 26Q18 30 26 22Z" fill="#26272c"/>
    <path d="M-8-14Q0-18 8-14L6 30Q0 34-6 30Z" fill="#f5f3ee"/>
    <circle cx="-16" cy="12" r="5" fill="#fff"/><circle cx="16" cy="12" r="5" fill="#fff"/><circle cx="-15" cy="13" r="3" fill="#1b1b1f"/><circle cx="15" cy="13" r="3" fill="#1b1b1f"/>
    <ellipse cx="0" cy="30" rx="8" ry="6" fill="#1b1b1f"/><path d="M-6 38Q0 42 6 38" stroke="#1b1b1f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M-38-6Q-36-36 0-38Q36-36 38-6Z" fill="#f2a23a"/><path d="M-42-6H42Q44 0 38 1H-38Q-44 0-42-6Z" fill="#c96f17"/><path d="M-4-37H4V-8H-4Z" fill="#c96f17"/>`,
  // Quạ: đầu chàm đen, mỏ vàng, mào lông, kính một mắt
  c: `<path d="M-6-40Q4-50 8-36Q16-46 18-30" stroke="#20235a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="-2" cy="4" rx="34" ry="36" fill="#2e3270"/><ellipse cx="-6" cy="10" rx="26" ry="26" fill="#3d4290"/>
    <path d="M18 2L50 12 18 22Z" fill="#f2b632"/><path d="M18 12L50 12 18 22Z" fill="#d48f12"/>
    <circle cx="4" cy="0" r="9" fill="#fff"/><circle cx="6" cy="1" r="5" fill="#15172e"/><circle cx="7.5" cy="-1" r="1.6" fill="#fff"/>
    <circle cx="4" cy="0" r="12" fill="none" stroke="#f2c14e" stroke-width="3"/><path d="M-6 6Q-14 22-10 34" stroke="#f2c14e" stroke-width="2" fill="none"/>
    <circle cx="-20" cy="2" r="5" fill="#fff"/><circle cx="-19" cy="3" r="3" fill="#15172e"/>
    <path d="M-28 30Q-6 44 14 30L10 42Q-6 50-24 42Z" fill="#7a3fb0"/><circle cx="-6" cy="40" r="4" fill="#f2c14e"/>`,
  // Ếch: mắt to trên đỉnh, khăn quàng đỏ, má hồng
  f: `<ellipse cx="0" cy="12" rx="40" ry="30" fill="#3fae66"/><ellipse cx="0" cy="20" rx="30" ry="18" fill="#9fdc9a"/>
    <circle cx="-20" cy="-14" r="16" fill="#3fae66"/><circle cx="20" cy="-14" r="16" fill="#3fae66"/>
    <circle cx="-20" cy="-14" r="10" fill="#fff"/><circle cx="20" cy="-14" r="10" fill="#fff"/><circle cx="-18" cy="-13" r="6" fill="#132a1a"/><circle cx="22" cy="-13" r="6" fill="#132a1a"/><circle cx="-16" cy="-16" r="2" fill="#fff"/><circle cx="24" cy="-16" r="2" fill="#fff"/>
    <path d="M-18 16Q0 28 18 16" stroke="#132a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="-26" cy="12" r="5" fill="#f28b82" opacity=".7"/><circle cx="26" cy="12" r="5" fill="#f28b82" opacity=".7"/>
    <path d="M-34 32Q0 46 34 32L30 42Q0 54-30 42Z" fill="#d1453b"/>`,
  // Nhím: lưng gai nâu, mặt kem, nón lá đi đường
  h: `<path d="M-44 20L-48 0-40 2-44-18-32-12-32-32-20-22-14-42-4-28 6-44 12-28 24-40 26-22 38-30 36-12 48-14 40 4 48 12 36 18Z" fill="#6b4329"/>
    <path d="M-36 18L-38 4-28 6-28-12-16-6-10-26 0-12 10-28 16-10 28-18 28 0 38 2 30 18Z" fill="#8a5a36"/>
    <ellipse cx="4" cy="20" rx="28" ry="22" fill="#f3d9b3"/><ellipse cx="24" cy="24" rx="12" ry="9" fill="#f3d9b3"/><circle cx="34" cy="24" r="5" fill="#2b1a10"/>
    <circle cx="2" cy="14" r="5" fill="#2b1a10"/><circle cx="3.5" cy="12.5" r="1.6" fill="#fff"/><circle cx="-8" cy="26" r="5" fill="#f2a0a0" opacity=".7"/>
    <path d="M-30-10Q4-52 38-8Q4-18-30-10Z" fill="#e9c46a"/><path d="M-30-10Q4-18 38-8" stroke="#b88a2e" stroke-width="3" fill="none"/><path d="M2-38L4-14M-12-28L-6-13M16-28L14-12" stroke="#b88a2e" stroke-width="1.6"/>
    <path d="M-20 34Q-10 48 12 42" stroke="#c23f6a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
};
export const headSVG = (f, size = 40, ring = true) => `<svg viewBox="-54 -54 108 108" width="${size}" height="${size}" class="head" aria-hidden="true">${ring ? `<circle r="52" fill="${FAC[f].l}" stroke="${FAC[f].c}" stroke-width="5"/>` : ''}<g transform="scale(.86)">${HEADS[f]}</g></svg>`;
export const headG = f => `<g transform="scale(.86)">${HEADS[f]}</g>`;

/* ---------- biểu tượng chất (khung -20..20) ---------- */
const SUIT = {
  N: `<path d="M-17 2Q-17-17 0-17Q17-17 17 2Z" fill="#d2453b"/><path d="M-17 2Q-17-17 0-17Q17-17 17 2Z" fill="none" stroke="#8e2a22" stroke-width="2"/><circle cx="-7" cy="-8" r="3" fill="#fff"/><circle cx="5" cy="-11" r="2.4" fill="#fff"/><circle cx="9" cy="-3" r="2.6" fill="#fff"/><path d="M-6 2H6L5 16Q0 19-5 16Z" fill="#f6e7c8" stroke="#a5865a" stroke-width="1.6"/>`,
  H: `<path d="M-12-2Q-14 16 0 19Q14 16 12-2Z" fill="#b5733a" stroke="#6e4220" stroke-width="2"/><path d="M-15-2Q-15-14 0-14Q15-14 15-2Z" fill="#7a4a24"/><path d="M-12-6L12-6M-14-2L14-2M-8-12L-4-3M0-14L0-3M8-12L4-3" stroke="#5a3418" stroke-width="1.4"/><path d="M0-14Q2-19 6-19" stroke="#5a3418" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M-6 4Q-6 12-2 14" stroke="#e6b27c" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  L: `<path d="M-14 15Q-20-6 14-17Q18 8-14 15Z" fill="#59a83f" stroke="#2f6b20" stroke-width="2"/><path d="M-14 15Q0 2 12-14M-5 6L-8-4M2-1L1-10M3-2L12-3M-4 7L6 6" stroke="#2f6b20" stroke-width="1.6" fill="none" stroke-linecap="round"/>`,
  W: `<circle r="17" fill="#ffe27a" opacity=".35"/><circle r="11" fill="#ffd84a" opacity=".6"/><ellipse cx="0" cy="4" rx="6" ry="8" fill="#ffe680" stroke="#c99a12" stroke-width="1.5"/><ellipse cx="0" cy="-6" rx="4.5" ry="4" fill="#3a2a10"/><path d="M-3-6Q-14-16-12-4Q-8 0-3-3M3-6Q14-16 12-4Q8 0 3-3" fill="#fff8" stroke="#8a6a12" stroke-width="1"/><path d="M-2-10L-5-15M2-10L5-15" stroke="#3a2a10" stroke-width="1.3"/>`,
};
export const suitG = (s, k = 1) => `<g transform="scale(${k})">${SUIT[s]}</g>`;
export const suitSVG = (s, size = 22) => `<svg viewBox="-21 -21 42 42" width="${size}" height="${size}" class="suit" aria-hidden="true">${SUIT[s]}</svg>`;

/* ---------- công trình / mã thông báo (khung -20..20) ---------- */
const BICON = {
  TG: `<rect x="-13" y="2" width="26" height="8" rx="4" fill="#a86b3c" stroke="#5e3615" stroke-width="1.6"/><rect x="-13" y="-7" width="26" height="8" rx="4" fill="#bf7f47" stroke="#5e3615" stroke-width="1.6"/><rect x="-7" y="-15" width="14" height="8" rx="4" fill="#cf9157" stroke="#5e3615" stroke-width="1.6"/><circle cx="-11" cy="6" r="2.5" fill="#f1d3a2"/><circle cx="-11" cy="-3" r="2.5" fill="#f1d3a2"/><circle cx="-5" cy="-11" r="2.5" fill="#f1d3a2"/>`,
  HL: `<path d="M-15 12Q-15-14 0-14Q15-14 15 12Z" fill="#7b5a3a" stroke="#3e2a16" stroke-width="1.8"/><path d="M-7 12Q-7-3 0-3Q7-3 7 12Z" fill="#2a1a0c"/><path d="M-15 12H15" stroke="#3e2a16" stroke-width="2"/><path d="M8-14L10-20 14-14" fill="#e8d8b8" stroke="#3e2a16" stroke-width="1.2"/>`,
  XU: `<path d="M-14 12V-2L0-14 14-2V12Z" fill="#e7cfa2" stroke="#5e3a1a" stroke-width="1.8"/><path d="M-17-1L0-16 17-1" stroke="#a5452d" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-4" y="2" width="8" height="10" fill="#6b4423"/><circle cx="8" cy="-3" r="4.5" fill="none" stroke="#5e3a1a" stroke-width="2" stroke-dasharray="2.4 1.6"/>`,
  ROOST: `<path d="M-15 2Q0 16 15 2Q14 12 0 14Q-14 12-15 2Z" fill="#8a6a3a" stroke="#4a3418" stroke-width="1.6"/><path d="M-15 2Q-10-2-4 3M15 2Q10-2 4 3M-12 7L12 6M-10 10L9 11" stroke="#4a3418" stroke-width="1.3" fill="none"/><ellipse cx="-3" cy="-1" rx="5" ry="6.5" fill="#dbe7ff" stroke="#6b7bbf" stroke-width="1.2"/><ellipse cx="5" cy="0" rx="4.5" ry="6" fill="#eef3ff" stroke="#6b7bbf" stroke-width="1.2"/>`,
  BASE: `<path d="M-15 12Q0 4 15 12Z" fill="#3a8a4f"/><path d="M-3 12V-16" stroke="#4a3418" stroke-width="2.6" stroke-linecap="round"/><path d="M-2-16Q8-20 15-14Q8-10-2-7Z" fill="#d1453b" stroke="#7d221b" stroke-width="1.4"/>`,
  MAM: `<path d="M0 12V-2" stroke="#2f6b20" stroke-width="3" stroke-linecap="round"/><path d="M0-2Q-14-4-14-14Q-2-14 0-2Z" fill="#6cc04a" stroke="#2f6b20" stroke-width="1.6"/><path d="M0 0Q12-2 13-12Q2-13 0 0Z" fill="#8ad65e" stroke="#2f6b20" stroke-width="1.6"/>`,
  RUIN: `<path d="M-15 13V-4Q-15-15 0-15Q15-15 15-4V13H8V-2Q8-8 0-8Q-8-8-8-2V13Z" fill="#a3a09a" stroke="#5f5c56" stroke-width="1.8"/><path d="M-15 3H-8M8 1H15M-11-10L-6-7M6-12L9-8" stroke="#5f5c56" stroke-width="1.3"/><path d="M-12 13Q-6 8 0 13" stroke="#6aa84f" stroke-width="2" fill="none"/>`,
};
export const bldG = (t, k = 1) => `<g transform="scale(${k})">${BICON[t.startsWith('BASE') ? 'BASE' : t]}</g>`;
export const bldSVG = (t, size = 26) => `<svg viewBox="-20 -20 40 40" width="${size}" height="${size}" aria-hidden="true">${BICON[t.startsWith('BASE') ? 'BASE' : t]}</svg>`;

/* ---------- xúc xắc 4 mặt (0–3 chấm) ---------- */
export const dieFace = n => {
  const P = [[], [[0, 0]], [[-9, -9], [9, 9]], [[-9, -9], [0, 0], [9, 9]]][n] || [];
  return `<svg viewBox="-20 -20 40 40" aria-hidden="true"><rect x="-18" y="-18" width="36" height="36" rx="9" fill="#fff8e6" stroke="#6b4423" stroke-width="2.5"/>${n === 0 ? '<path d="M-6-6L6 6M6-6L-6 6" stroke="#c9b48a" stroke-width="3" stroke-linecap="round"/>' : P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.2" fill="#3b2412"/>`).join('')}</svg>`;
};

/* ---------- tranh bìa màn hình đầu ---------- */
function tree(x, y, k, c1, c2) {
  return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-3" y="-4" width="6" height="22" fill="#5b3a22"/><circle cx="0" cy="-16" r="18" fill="${c1}"/><circle cx="-12" cy="-6" r="12" fill="${c1}"/><circle cx="12" cy="-8" r="13" fill="${c2}"/><circle cx="4" cy="-24" r="10" fill="${c2}"/></g>`;
}
export function coverSVG() {
  const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
  let t = '';
  for (let i = 0; i < 16; i++) t += tree(i * 26 + R() * 10 - 10, 104 + R() * 10, 0.9 + R() * 0.4, '#3f6b3a', '#4e7d43');
  let f = '';
  for (let i = 0; i < 12; i++) f += tree(i * 34 + R() * 14 - 20, 170 + R() * 8, 1.2 + R() * 0.4, '#2f5a2e', '#3c6d36');
  let fl = '';
  for (let i = 0; i < 26; i++) { const x = 20 + R() * 330, y = 196 + R() * 40; fl += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(1.5 + R() * 1.6).toFixed(1)}" fill="${['#ffe08a', '#ffffff', '#f6a6b2'][i % 3]}" opacity=".85"/>`; }
  let ff = '';
  for (let i = 0; i < 9; i++) ff += `<circle class="ff" style="--d:${(i * 0.7).toFixed(1)}s" cx="${(30 + R() * 310).toFixed(0)}" cy="${(40 + R() * 110).toFixed(0)}" r="2.2" fill="#fff3a6"/>`;
  const who = (f2, x, y, k, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})"><ellipse cx="0" cy="58" rx="34" ry="8" fill="#0003"/><path d="M-26 56Q-30 18 0 14Q30 18 26 56Z" fill="${FAC[f2].c}" stroke="${FAC[f2].d}" stroke-width="3"/>${HEADS[f2]}</g>`;
  return `<svg viewBox="0 0 360 240" class="cover" role="img" aria-label="Bốn phe Lửng, Quạ, Ếch, Nhím giữa khu rừng">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf8a"/><stop offset=".55" stop-color="#f4a76a"/><stop offset="1" stop-color="#c9774e"/></linearGradient>
    <radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#ffd78a" stop-opacity="0"/></radialGradient>
    <linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc46a"/><stop offset="1" stop-color="#6f9b45"/></linearGradient></defs>
    <rect width="360" height="240" fill="url(#sky)"/><circle cx="250" cy="70" r="70" fill="url(#sun)"/><circle cx="250" cy="72" r="24" fill="#fff1c0"/>
    <path d="M0 110Q60 84 120 102T240 96T360 104V240H0Z" fill="#7aa35a" opacity=".55"/>${t}
    <path d="M0 160Q90 140 180 152T360 150V240H0Z" fill="#567f3f"/>${f}
    <path d="M0 196Q90 180 180 186T360 192V240H0Z" fill="url(#gr)"/>
    <path d="M150 240Q170 214 200 206Q232 200 250 188" stroke="#d9b37a" stroke-width="16" fill="none" stroke-linecap="round" opacity=".9"/>${fl}
    ${who('h', 54, 150, 0.62, false)}${who('b', 132, 140, 0.74, false)}${who('f', 228, 142, 0.72, true)}${who('c', 306, 146, 0.66, true)}${ff}</svg>`;
}

/* ---------- nền màn hình đầu: rừng lúc hoàng hôn, 4 phe đứng hai bên lối mòn ---------- */
export function homeBgSVG() {
  const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  const row = (n, y0, k0, c1, c2, jit) => { let t = ''; for (let i = 0; i < n; i++) { const x = i * (1700 / n) - 50 + R() * jit; t += tree(x, y0 + R() * 26, k0 * (0.85 + R() * 0.4), c1, c2); } return t; };
  let fl = '';
  for (let i = 0; i < 90; i++) { const x = R() * 1600, y = 760 + R() * 140; fl += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(2 + R() * 2.4).toFixed(1)}" fill="${['#ffe08a', '#ffffff', '#f6a6b2'][i % 3]}" opacity=".9"/>`; }
  let ff = '';
  for (let i = 0; i < 26; i++) ff += `<circle class="ff" style="--d:${(i * 0.43).toFixed(2)}s" cx="${(R() * 1600).toFixed(0)}" cy="${(260 + R() * 460).toFixed(0)}" r="${(2.5 + R() * 2.5).toFixed(1)}" fill="#fff3a6"/>`;
  let lv = '';
  for (let i = 0; i < 12; i++) lv += `<path class="lf" style="--d:${(i * 0.9).toFixed(1)}s;--x:${(R() * 1500).toFixed(0)}px" d="M0 0Q8-10 16 0Q8 10 0 0Z" fill="${['#e6a23c', '#d9822b', '#9cba55'][i % 3]}"/>`;
  const who = (f, x, y, k, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k})"><ellipse cx="0" cy="60" rx="40" ry="9" fill="#0003"/><path d="M-26 58Q-30 18 0 14Q30 18 26 58Z" fill="${FAC[f].c}" stroke="${FAC[f].d}" stroke-width="3"/>${HEADS[f]}</g>`;
  return `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" class="cover wide" aria-hidden="true">
    <defs><linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd59a"/><stop offset=".5" stop-color="#f4a76a"/><stop offset="1" stop-color="#d98a5a"/></linearGradient>
    <radialGradient id="hsun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#ffd78a" stop-opacity="0"/></radialGradient>
    <linearGradient id="hgr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc46a"/><stop offset="1" stop-color="#5e8a3a"/></linearGradient>
    <linearGradient id="hray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6cf" stop-opacity=".35"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></linearGradient></defs>
    <rect width="1600" height="900" fill="url(#hsky)"/><circle cx="800" cy="330" r="260" fill="url(#hsun)"/><circle cx="800" cy="340" r="70" fill="#fff1c0"/>
    <path d="M700 300L520 900H620ZM800 300L760 900H860ZM900 300L1040 900H1140Z" fill="url(#hray)"/>
    <path d="M0 470Q200 400 420 440T820 420T1240 440T1600 420V900H0Z" fill="#a8b56a" opacity=".5"/>
    ${row(26, 470, 2, '#6e8f4c', '#7fa058', 20)}
    <path d="M0 560Q260 520 560 550T1100 540T1600 548V900H0Z" fill="#628a42"/>
    ${row(18, 590, 3.1, '#3f6b3a', '#4e7d43', 30)}
    <path d="M0 690Q300 650 800 670T1600 668V900H0Z" fill="url(#hgr)"/>
    <path d="M800 680Q760 760 700 820Q650 870 640 900H960Q900 860 870 800Q840 740 830 680Z" fill="#dcb680" opacity=".95"/><path d="M800 690Q780 770 740 830" stroke="#f0d7a8" stroke-width="6" stroke-dasharray="3 20" fill="none" stroke-linecap="round"/>
    ${tree(70, 760, 5.2, '#2f5a2e', '#3c6d36')}${tree(1540, 770, 5.6, '#2f5a2e', '#3c6d36')}${tree(220, 820, 3.4, '#355f30', '#43733b')}${tree(1390, 830, 3.2, '#355f30', '#43733b')}
    ${fl}
    ${who('b', 170, 700, 1.5, false)}${who('h', 285, 775, 1.2, false)}${who('f', 1320, 775, 1.25, true)}${who('c', 1440, 700, 1.45, true)}
    ${ff}${lv}</svg>`;
}
