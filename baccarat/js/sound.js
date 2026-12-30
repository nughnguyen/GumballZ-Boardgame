// 🔊 Âm thanh Baccarat — tổng hợp bằng Web Audio API, không cần
// file ngoài. Bật/tắt lưu ở localStorage gumballz-baccarat-sound.
const KEY = 'gumballz-baccarat-sound';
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
/* đặt chip: leng keng xu */
export function chip() { if (on) { tone(1568, 0.09, 0.09, 'triangle'); tone(2093, 0.07, 0.12, 'triangle', 0.05); } }
/* rút chip / xoá cược */
export function unchip() { if (on) tone(1175, 0.06, 0.09, 'triangle', 0, 880); }
/* chốt cược: hai nốt chắc */
export function lock() { if (on) { tone(523.25, 0.12, 0.12, 'triangle'); tone(783.99, 0.12, 0.18, 'triangle', 0.09); } }
/* chia/lật bài: xoẹt giấy */
export function deal() { if (on) { tone(700, 0.06, 0.16, 'triangle', 0, 1400); tone(900, 0.05, 0.14, 'triangle', 0.12, 1600); } }
/* ăn xu: chuông đi lên theo mức ăn */
export function win(delta = 0) {
  if (!on) return;
  const base = 660 + Math.min(400, Math.max(0, delta));
  tone(base, 0.11, 0.16, 'sine'); tone(base * 1.25, 0.11, 0.2, 'sine', 0.1);
  if (delta >= 200) tone(base * 1.5, 0.12, 0.3, 'sine', 0.2);
}
/* thua xu / hết giờ: 3 nốt xuống */
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.12, 0.22, 'sine', i * 0.15)); }
/* thắng ván: arpeggio vui */
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.16, 0.4, 'sine', i * 0.1));
}
