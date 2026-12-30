// Mô phỏng Nối Thú — chạy: node test/sim.mjs
// Bot đấu bot 1–8 người, mọi độ khó, cả chia đội: ván nào cũng kết
// thúc (sạch bàn hoặc hết giờ), bàn luôn dọn được bằng solver tham
// lam + gợi ý/xáo trong giới hạn.
import { createGame, applyAction, actors, tilesLeft } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));

let games = 0, clears = 0, timeups = 0, totalMatches = 0;
for (let trial = 0; trial < 160; trial++) {
  const count = 1 + (trial % 8);
  const difficulty = ['easy', 'medium', 'hard'][trial % 3];
  const team = trial % 4 === 3 && count > 1 ? 'team' : 'off';
  const s = createGame(P(count), { difficulty, team, seed: 31337 + trial * 17, now: 0 });
  let steps = 0;
  /* nhịp bot mô phỏng song song: mỗi bot một đồng hồ riêng (Khó nối
     ~2,6 giây/cặp, Dễ ~6,5 giây/cặp), luôn lấy bot tới nhịp sớm nhất */
  const nextAt = {};
  for (const p of s.players) nextAt[p.id] = p.level === 'hard' ? 2600 : 6500;
  while (s.phase === 'playing' && steps < 4000) {
    const ids = actors(s);
    if (!ids.length) break;
    const pid = ids.slice().sort((x, y) => nextAt[x] - nextAt[y])[0];
    const p = s.players.find(x => x.id === pid);
    const now = nextAt[pid];
    nextAt[pid] += p.level === 'hard' ? 2600 : 6500;
    if (now >= s.deadline) {
      applyAction(s, pid, { type: 'timeup', now });
      break;
    }
    const a = botAction(s, pid, p.level);
    if (!a) { steps++; continue; }
    const r = applyAction(s, pid, { ...a, now });
    if (a.type === 'match' && r.ok) totalMatches++;
    steps++;
  }
  games++;
  ok(s.phase === 'ended', `ván ${trial} (${count} người, ${difficulty}, ${team}) kết thúc`);
  ok(steps < 4000, `ván ${trial} không kẹt vòng lặp`);
  if (s.endReason === 'clear') clears++;
  if (s.endReason === 'timeup') timeups++;
  for (const p of s.players) {
    const pr = s.prog[p.id];
    ok(pr.cleared <= s.totalPairs, `ván ${trial}: cặp đã dọn không vượt tổng`);
    ok(tilesLeft(pr.board) === (s.totalPairs - pr.cleared) * 2, `ván ${trial}: ô còn lại khớp cặp đã dọn`);
    ok(pr.hintsUsed <= 3 && pr.shufflesUsed <= 2, `ván ${trial}: gợi ý/xáo trong giới hạn`);
  }
  if (s.endReason === 'clear' && team === 'off') {
    ok(s.winner && s.prog[s.winner].cleared === s.totalPairs, `ván ${trial}: người thắng dọn sạch bàn`);
  }
}
console.log(`sim.mjs: ${games} ván bot đấu bot, ${clears} ván sạch bàn, ${timeups} ván hết giờ, ${totalMatches} cặp đã nối`);
console.log(fail ? `sim.mjs: ${fail} kiểm tra THẤT BẠI ❌` : 'sim.mjs: mọi ván đều kết thúc ✅');
process.exit(fail ? 1 : 0);
