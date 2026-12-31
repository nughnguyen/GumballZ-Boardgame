// 🔊 Âm thanh Tam Sao Thất Bản — tổng hợp bằng Web Audio API,
// không cần file ngoài. Bật/tắt lưu ở localStorage.
const KEY = 'gumballz-tamsao-sound';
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
export function pop() { if (on) tone(520, 0.08, 0.1, 'sine', 0, 760); }
export function submit() { if (on) { tone(523.25, 0.11, 0.12, 'triangle'); tone(783.99, 0.11, 0.16, 'triangle', 0.09); } }
export function step() { if (on) { tone(659.25, 0.1, 0.12, 'triangle'); tone(987.77, 0.1, 0.16, 'triangle', 0.1); } }
export function reveal() { if (on) [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.14, 0.34, 'sine', i * 0.11)); }
export function like() { if (on) tone(880, 0.09, 0.14, 'sine', 0, 1320); }
