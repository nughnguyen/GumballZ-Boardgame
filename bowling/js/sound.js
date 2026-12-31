// 🔊 Âm thanh Bowling — tổng hợp bằng Web Audio API, không cần
// file ngoài. Bật/tắt lưu ở localStorage gumballz-bowling-sound.
const KEY = 'gumballz-bowling-sound';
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
function noise(vol, dur, delay = 0, freq = 1800) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const len = Math.max(1, Math.floor(a.sampleRate * dur));
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
}
/* bóng lăn trên đường băng: ù ù trầm */
export function roll() { if (on) { tone(90, 0.14, 0.9, 'sawtooth', 0, 60); noise(0.05, 0.9, 0, 300); } }
/* pin đổ: rầm + lách cách, đổ càng nhiều càng rộn */
export function pins(count = 0) {
  if (!on) return;
  if (count === 0) { tone(196, 0.1, 0.35, 'sine', 0, 130); return; }
  noise(0.22, 0.35, 0, 1400);
  for (let i = 0; i < Math.min(count, 6); i++) tone(900 + Math.random() * 900, 0.06, 0.09, 'triangle', 0.05 + i * 0.07);
  if (count === 10) [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.12, 0.3, 'triangle', 0.25 + i * 0.1));
}
export function lose() { if (on) [392, 330, 262].forEach((f, i) => tone(f, 0.13, 0.22, 'sine', i * 0.15)); }
export function winJingle() {
  if (!on) return;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.16, 0.4, 'sine', i * 0.1));
}
