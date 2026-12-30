// 🔊 Âm thanh Sói Đồng Cỏ — tổng hợp bằng Web Audio API, không cần
// file ngoài. Bật/tắt lưu ở localStorage gumballz-soidongco-sound.
const KEY = 'gumballz-soidongco-sound';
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
/* hô số: tiếng "bíp" ngắn */
export function bid() { if (on) tone(740, 0.09, 0.09, 'triangle'); }
/* hô SÓI: tiếng hú trượt lên rồi xuống */
export function howl() {
  if (!on) return;
  tone(520, 0.16, 0.45, 'sine', 0, 980);
  tone(980, 0.13, 0.5, 'sine', 0.42, 620);
}
/* lật bài: tiếng "xoẹt" */
export function flip() { if (on) tone(660, 0.07, 0.07, 'triangle'); }
/* mất mạng: tiếng trầm xuống */
export function hurt() { if (on) tone(300, 0.15, 0.3, 'sawtooth', 0, 150); }
/* bị loại / thua: 3 nốt xuống */
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.13, 0.22, 'sine', i * 0.15)); }
/* thắng ván: arpeggio + hú nhẹ */
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.18, 0.45, 'sine', i * 0.11));
  setTimeout(howl, 500);
}
