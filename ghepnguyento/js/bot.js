// 🤖 Máy chơi Ghép Nguyên Tố: biết chuỗi chế tạo tới mục tiêu, nhưng độ khó quyết định
// nó đi đúng chuỗi bao nhiêu phần và nhanh hay chậm. Dễ hay ghép bừa, Khó gần như đi thẳng tới đích.
import { nextStep } from './data.js?v=1';
const LV_OK = { 1: 0.6, 2: 0.85, 3: 0.97 };
export function botAction(s, pid) {
  const p = s.players.find(x => x.id === pid);
  if (!p || s.phase !== 'q') return null;
  const m = s.st[pid]; if (!m || m.done) return null;
  const target = s.list[s.i];
  const step = nextStep(m.found, target);
  const lv = p.level || 2;
  if (step && Math.random() < (LV_OK[lv] || 0.85)) return { type: 'combine', a: step[0], b: step[1] };
  // ghép bừa 2 thứ đang có (có thể không ra gì – giống người chơi đoán mò)
  const f = m.found;
  const a = f[Math.floor(Math.random() * f.length)];
  const b = f[Math.floor(Math.random() * f.length)];
  return { type: 'combine', a, b };
}
