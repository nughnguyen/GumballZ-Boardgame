// 🔊 Âm thanh Trại Mùa Đông — tổng hợp bằng Web Audio API, không
// cần file ngoài. Bật/tắt lưu ở localStorage gumballz-traimuadong-sound.
const KEY = 'gumballz-traimuadong-sound';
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
/* lục đồ: sột soạt đi lên */
export function scavenge() { if (on) { tone(500, 0.07, 0.12, 'triangle', 0, 900); tone(700, 0.05, 0.1, 'sine', 0.07, 1100); } }
/* xây rào: cộc cộc */
export function build() { if (on) { tone(180, 0.14, 0.09, 'square'); tone(150, 0.12, 0.09, 'square', 0.11); } }
/* chống zombie: chém xuống */
export function defend() { if (on) tone(900, 0.1, 0.16, 'sawtooth', 0, 220); }
/* chia sẻ / đóng góp: ấm áp */
export function share() { if (on) { tone(523.25, 0.1, 0.14, 'sine'); tone(659.25, 0.1, 0.18, 'sine', 0.09); } }
/* bỏ phiếu: trống trầm */
export function vote() { if (on) tone(140, 0.16, 0.22, 'sine', 0, 90); }
/* báo cáo vòng tốt / xấu */
export function report(good) {
  if (!on) return;
  if (good) [440, 554.37, 659.25].forEach((f, i) => tone(f, 0.1, 0.18, 'triangle', i * 0.1));
  else [330, 262, 196].forEach((f, i) => tone(f, 0.12, 0.22, 'triangle', i * 0.14));
}
export function lose() { if (on) [392, 311, 233, 175].forEach((f, i) => tone(f, 0.13, 0.3, 'sine', i * 0.18)); }
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.15, 0.4, 'sine', i * 0.11));
}
