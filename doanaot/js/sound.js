// 🔊 Âm thanh Đoán Thợ Săn Khổng Lồ — tổng hợp bằng Web Audio API, không cần
// file ngoài. Bật/tắt lưu ở localStorage gumballz-doanaot-sound.
const KEY = 'gumballz-doanaot-sound';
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
/* gõ/chọn gợi ý: tíc nhẹ */
export function tick() { if (on) tone(880, 0.05, 0.06, 'sine'); }
/* đoán sai: trầm xuống */
export function wrong() { if (on) tone(320, 0.1, 0.18, 'triangle', 0, 210); }
/* đoán đúng: chuông đi lên */
export function correct() { if (on) { tone(659.25, 0.12, 0.14, 'triangle'); tone(987.77, 0.12, 0.22, 'triangle', 0.1); } }
/* lật kết quả */
export function reveal() { if (on) { tone(523.25, 0.1, 0.14, 'sine'); tone(783.99, 0.1, 0.2, 'sine', 0.09); } }
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.13, 0.22, 'sine', i * 0.15)); }
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.16, 0.4, 'sine', i * 0.1));
}
