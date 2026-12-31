// 🔊 Âm thanh Rạp Phim — tổng hợp bằng Web Audio API, không cần
// file ngoài. Chỉ là tiếng giao diện nhỏ (reaction, bỏ phiếu,
// chiếu phim) — tiếng phim do trình phát YouTube lo.
// Bật/tắt lưu ở localStorage gumballz-rapphim-sound.
const KEY = 'gumballz-rapphim-sound';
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
/* thả reaction: "bốp" nhẹ đi lên */
export function react() { if (on) tone(700, 0.06, 0.1, 'sine', 0, 1200); }
/* bỏ phiếu: hai nốt ngắn */
export function vote() { if (on) { tone(659.25, 0.07, 0.1, 'triangle'); tone(880, 0.07, 0.14, 'triangle', 0.08); } }
/* bắt đầu chiếu: chuông rạp */
export function showtime() { if (on) [392, 523.25, 659.25].forEach((f, i) => tone(f, 0.1, 0.3, 'sine', i * 0.12)); }
/* đóng rạp: nốt xuống êm */
export function close() { if (on) [523.25, 392, 261.63].forEach((f, i) => tone(f, 0.09, 0.3, 'sine', i * 0.14)); }
