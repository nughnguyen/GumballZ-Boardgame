// 🔊 Âm thanh Cờ Úp — tổng hợp bằng Web Audio API, không cần
// file ngoài. Bật/tắt lưu ở localStorage gumballz-cotuongup-sound.
const KEY = 'gumballz-cotuongup-sound';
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
/* đặt quân xuống bàn: cộc gỗ */
export function move() { if (on) tone(220, 0.14, 0.08, 'triangle', 0, 140); }
/* lật quân: xoẹt + nốt sáng */
export function flip() { if (on) { tone(600, 0.07, 0.14, 'triangle', 0, 1200); tone(1046.5, 0.09, 0.16, 'sine', 0.08); } }
/* ăn quân: cộc mạnh + trầm */
export function capture() { if (on) { tone(160, 0.18, 0.12, 'triangle', 0, 90); tone(330, 0.1, 0.14, 'sine', 0.05); } }
/* chiếu tướng: hai nốt căng */
export function check() { if (on) { tone(880, 0.12, 0.14, 'square'); tone(880, 0.12, 0.2, 'square', 0.16); } }
/* chọn quân */
export function select() { if (on) tone(660, 0.05, 0.06, 'sine'); }
/* thua: 3 nốt xuống */
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.12, 0.22, 'sine', i * 0.15)); }
/* thắng ván: arpeggio vui */
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.16, 0.4, 'sine', i * 0.1));
}
