// 🏴‍☠️ Biểu tượng vẽ bằng canvas cho Đua Thuyền Hải Tặc (tự vẽ, không dùng ảnh ngoài).
const TAU = Math.PI * 2;
function rr(x, a, b, w, h, r) {
  x.beginPath();
  x.moveTo(a + r, b);
  x.arcTo(a + w, b, a + w, b + h, r);
  x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r);
  x.arcTo(a, b, a + w, b, r);
  x.closePath();
}
function coin(x, cx, cy, r) {
  x.fillStyle = '#f7c948';
  x.beginPath(); x.arc(cx, cy, r * 0.9, 0, TAU); x.fill();
  x.strokeStyle = '#a86f00'; x.lineWidth = r * 0.12; x.stroke();
  x.fillStyle = '#a86f00';
  x.font = `800 ${r * 1.1}px sans-serif`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('G', cx, cy + r * 0.05);
}
function food(x, cx, cy, r) {
  x.fillStyle = '#e07840';
  x.beginPath(); x.arc(cx, cy, r * 0.72, 0, TAU); x.fill();
  x.strokeStyle = '#7a3c14'; x.lineWidth = r * 0.1; x.stroke();
  x.strokeStyle = '#4caf50'; x.lineWidth = r * 0.14;
  x.beginPath(); x.moveTo(cx, cy - r * 0.6); x.quadraticCurveTo(cx + r * 0.5, cy - r * 1.1, cx + r * 0.85, cy - r * 0.7); x.stroke();
}
function bomb(x, cx, cy, r) {
  x.fillStyle = '#3a3a44';
  x.beginPath(); x.arc(cx, cy + r * 0.12, r * 0.72, 0, TAU); x.fill();
  x.strokeStyle = '#ff9f1c'; x.lineWidth = r * 0.12;
  x.beginPath(); x.moveTo(cx + r * 0.3, cy - r * 0.5); x.quadraticCurveTo(cx + r * 0.8, cy - r * 1.05, cx + r * 0.35, cy - r * 1.05); x.stroke();
  x.fillStyle = '#ffe66d';
  x.beginPath(); x.arc(cx + r * 0.35, cy - r * 1.05, r * 0.16, 0, TAU); x.fill();
}
function arrow(x, cx, cy, r, back) {
  x.fillStyle = back ? '#8fa8ff' : '#2ec4b6';
  x.beginPath();
  const d = back ? -1 : 1;
  x.moveTo(cx - d * r * 0.9, cy - r * 0.45);
  x.lineTo(cx + d * r * 0.35, cy - r * 0.45);
  x.lineTo(cx + d * r * 0.35, cy - r * 0.9);
  x.lineTo(cx + d * r * 0.95, cy);
  x.lineTo(cx + d * r * 0.35, cy + r * 0.9);
  x.lineTo(cx + d * r * 0.35, cy + r * 0.45);
  x.lineTo(cx - d * r * 0.9, cy + r * 0.45);
  x.closePath(); x.fill();
}
function skull(x, cx, cy, r) {
  x.fillStyle = '#f5f0e6';
  x.beginPath(); x.arc(cx, cy - r * 0.1, r * 0.7, 0, TAU); x.fill();
  x.fillRect(cx - r * 0.45, cy + r * 0.25, r * 0.9, r * 0.5);
  x.fillStyle = '#222';
  x.beginPath(); x.arc(cx - r * 0.28, cy - r * 0.12, r * 0.16, 0, TAU); x.fill();
  x.beginPath(); x.arc(cx + r * 0.28, cy - r * 0.12, r * 0.16, 0, TAU); x.fill();
  x.beginPath(); x.moveTo(cx, cy + r * 0.15); x.lineTo(cx - r * 0.12, cy + r * 0.4); x.lineTo(cx + r * 0.12, cy + r * 0.4); x.closePath(); x.fill();
}
function star(x, cx, cy, r) {
  x.fillStyle = '#ffd447';
  x.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rad = i % 2 ? r * 0.45 : r * 0.95;
    const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
    if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
  }
  x.closePath(); x.fill();
}
function sun(x, cx, cy, r) {
  x.strokeStyle = '#ffb703'; x.lineWidth = r * 0.14; x.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    x.beginPath();
    x.moveTo(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62);
    x.lineTo(cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * r * 0.95);
    x.stroke();
  }
  x.fillStyle = '#ffd60a';
  x.beginPath(); x.arc(cx, cy, r * 0.5, 0, TAU); x.fill();
}
function moon(x, cx, cy, r) {
  x.fillStyle = '#8fa8ff';
  x.beginPath(); x.arc(cx, cy, r * 0.72, 0, TAU); x.fill();
  x.globalCompositeOperation = 'destination-out';
  x.beginPath(); x.arc(cx + r * 0.34, cy - r * 0.22, r * 0.62, 0, TAU); x.fill();
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = '#ffe9a8';
  for (const [dx, dy, rad] of [[0.5, 0.35, 0.1], [0.62, -0.55, 0.07], [0.15, -0.75, 0.05]]) {
    x.beginPath(); x.arc(cx + dx * r, cy + dy * r, rad * r, 0, TAU); x.fill();
  }
}
function chest(x, cx, cy, r) {
  x.fillStyle = '#8a4b1f'; x.strokeStyle = '#3f1f0b'; x.lineWidth = r * 0.08;
  rr(x, cx - r * 0.8, cy - r * 0.15, r * 1.6, r * 0.85, r * 0.08); x.fill(); x.stroke();
  x.fillStyle = '#a65d27';
  x.beginPath();
  x.moveTo(cx - r * 0.8, cy - r * 0.15);
  x.quadraticCurveTo(cx, cy - r * 0.95, cx + r * 0.8, cy - r * 0.15);
  x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f7c948';
  x.fillRect(cx - r * 0.8, cy - r * 0.2, r * 1.6, r * 0.14);
  x.fillRect(cx - r * 0.1, cy - r * 0.3, r * 0.2, r * 0.45);
  x.fillStyle = '#ffe28a';
  x.beginPath(); x.arc(cx, cy + r * 0.1, r * 0.1, 0, TAU); x.fill();
}
export const ICON = {
  g: coin, f: food, p: bomb,
  F: (x, a, b, r) => arrow(x, a, b, r, false),
  B: (x, a, b, r) => arrow(x, a, b, r, true),
  skull, star, sun, moon, chest,
};
// chữ cái hành động trên lá → biểu tượng
export const ACT_ICON = { F: 'F', B: 'B', G: 'g', O: 'f', P: 'p' };
export function drawIcon(x, k, cx, cy, r) {
  const f = ICON[k];
  if (f) { x.save(); f(x, cx, cy, r); x.restore(); }
}
const cache = {};
export function iconURL(k, size = 64) {
  const key = k + size;
  if (cache[key]) return cache[key];
  try {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    drawIcon(x, k, size / 2, size / 2, size * 0.42);
    return (cache[key] = c.toDataURL());
  } catch (e) { return ''; }
}
export const ic = (k, cls = '') => `<img class="ic ${cls}" src="${iconURL(k)}" alt="" draggable="false">`;
