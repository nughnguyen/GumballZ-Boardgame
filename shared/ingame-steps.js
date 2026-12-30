// 🧭 Dữ liệu hướng dẫn trong ván từng game (dùng bởi shared/ui/ingame-guide.js), đủ 130 game.
// steps: [{sel|txt, t: tiêu đề, d: chữ ngắn}] – chỉ từng chỗ cần bấm cho người lần đầu.
// glow: selector hoặc chữ của nút hành động chính (sáng lên khi tới lượt). ownTour: game đã có tour riêng.
import { STEPS_A } from './ingame-steps-a.js?v=1';
import { STEPS_B } from './ingame-steps-b.js?v=1';
import { STEPS_C } from './ingame-steps-c.js?v=1';
import { STEPS_D } from './ingame-steps-d.js?v=1';
export const STEPS = { ...STEPS_A, ...STEPS_B, ...STEPS_C, ...STEPS_D };
