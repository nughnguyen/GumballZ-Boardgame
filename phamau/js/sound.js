// 🔊 Âm thanh Pha Màu — tổng hợp bằng Web Audio API, không cần
// file ngoài. Bật/tắt lưu ở localStorage gumballz-phamau-sound.
const KEY = 'gumballz-phamau-sound';
let ctx = null, on = true;
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}
export const isSoundOn = () => on;
export function setSound(v) { on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} }
function ac() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function tone(freq, vol, dur = 0.12, type = 'sine', delay = 0, slideTo = null) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(); o.type = type; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
/* nhỏ một giọt: "tõm" trầm xuống, mỗi hũ một cao độ */
export function drop(paint = 0) { if (on) tone(620 + paint * 90, 0.1, 0.13, 'sine', 0, 320 + paint * 50); }
/* bớt giọt: tõm ngược nhẹ */
export function undrop() { if (on) tone(340, 0.07, 0.1, 'sine', 0, 520); }
/* rửa chén: xoẹt nước */
export function wash() { if (on) { tone(900, 0.07, 0.25, 'triangle', 0, 300); tone(1200, 0.05, 0.2, 'sine', 0.08, 500); } }
/* chốt màu: hai nốt chắc */
export function lock() { if (on) { tone(523.25, 0.12, 0.12, 'triangle'); tone(783.99, 0.12, 0.18, 'triangle', 0.09); } }
/* lật kết quả: chuông nhỏ đi lên theo điểm */
export function reveal(score = 50) {
  if (!on) return;
  const base = 440 + Math.min(100, score) * 4;
  tone(base, 0.1, 0.16, 'sine'); tone(base * 1.25, 0.1, 0.2, 'sine', 0.1);
  if (score >= 90) tone(base * 1.5, 0.12, 0.3, 'sine', 0.2);
}
/* thua / hết giờ: 3 nốt xuống */
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.13, 0.22, 'sine', i * 0.15)); }
/* thắng ván: arpeggio vui */
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.16, 0.4, 'sine', i * 0.1));
}
