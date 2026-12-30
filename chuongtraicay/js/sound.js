// 🔊 Âm thanh Chuông Trái Cây — tổng hợp bằng Web Audio API, không
// cần file ngoài. Bật/tắt lưu ở localStorage gumballz-chuongtraicay-sound.
const KEY = 'gumballz-chuongtraicay-sound';
let ctx = null, on = true;
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}
export const isSoundOn = () => on;
export function setSound(v) { on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} }
function ac() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function tone(freq, vol, dur = 0.12, type = 'sine', delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(); o.type = type; o.frequency.value = freq;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
/* lật bài: tiếng "xoẹt" ngắn */
export function flip() { if (on) tone(660, 0.07, 0.06, 'triangle'); }
/* đập chuông: chuông kim loại vang (2 hài âm) */
export function bell() {
  if (!on) return;
  tone(1568, 0.22, 0.7, 'sine');
  tone(2093, 0.12, 0.5, 'sine');
  tone(2637, 0.06, 0.35, 'sine');
}
/* đập sai: tiếng "bụp" trầm */
export function wrong() { if (on) tone(150, 0.16, 0.22, 'sawtooth'); }
/* bị loại / thua: 3 nốt xuống */
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.13, 0.22, 'sine', i * 0.15)); }
/* thắng ván: arpeggio trưởng + chuông */
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.18, 0.45, 'sine', i * 0.11));
  setTimeout(bell, 480);
}
