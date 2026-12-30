// 🔊 Âm thanh Nối Thú — tổng hợp bằng Web Audio API, không cần file
// ngoài. Bật/tắt lưu ở localStorage gumballz-noithu-sound.
const KEY = 'gumballz-noithu-sound';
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
/* chạm chọn 1 ô: tiếng "tích" nhẹ */
export function select() { if (on) tone(880, 0.06, 0.06, 'triangle'); }
/* nối trúng: hai nốt đi lên, combo càng cao càng cao giọng */
export function match(combo = 1) {
  if (!on) return;
  const base = 660 + Math.min(combo - 1, 10) * 40;
  tone(base, 0.12, 0.1, 'triangle');
  tone(base * 1.335, 0.12, 0.14, 'triangle', 0.07);
}
/* nối hụt / khác loài: tiếng trầm ngắn */
export function error() { if (on) tone(220, 0.1, 0.14, 'sawtooth', 0, 170); }
/* gợi ý: chuông nhỏ */
export function hint() { if (on) { tone(1318, 0.1, 0.16, 'sine'); tone(1760, 0.08, 0.2, 'sine', 0.09); } }
/* xáo bàn: xoẹt lên */
export function shuffle() { if (on) tone(420, 0.1, 0.22, 'triangle', 0, 940); }
/* thua / hết giờ: 3 nốt xuống */
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.13, 0.22, 'sine', i * 0.15)); }
/* thắng ván / qua màn: arpeggio vui */
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.16, 0.4, 'sine', i * 0.1));
}
