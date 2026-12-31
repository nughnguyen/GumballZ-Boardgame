// Mô phỏng Đoán Thợ Săn Khổng Lồ — chạy: node test/sim.mjs
// Bot đấu bot 1–16 người: ván nào cũng kết thúc, điểm vòng trong
// 0–100, tổng khớp cộng dồn, bot Khó đoán ra gần như mọi vòng.
import { createGame, applyAction, actors } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));
let games = 0, roundsPlayed = 0;
const stat = { hard: [0, 0, 0], easy: [0, 0, 0] }; /* đoán ra, tổng vòng, tổng lượt khi ra */
for (let trial = 0; trial < 160; trial++) {
  const count = 1 + (trial % 16);
  const rounds = ['1', '3', '5'][trial % 3];
  const s = createGame(P(count), { rounds, seconds: '240', seed: 777 + trial * 13, now: 0 });
  let now = 1000, steps = 0;
  while (s.phase !== 'ended' && steps < 20000) {
    const ids = actors(s);
    if (!ids.length) break;
    const pid = ids[steps % ids.length];
    const p = s.players.find(x => x.id === pid);
    const a = botAction(s, pid, p.level);
    if (!a) { steps++; continue; }
    applyAction(s, pid, { ...a, now });
    now += 650;
    steps++;
    if (s.phase === 'guessing' && now >= s.deadline) {
      applyAction(s, pid, { type: 'timeup', now });
      now += 1000;
    }
    if (s.phase === 'reveal') now += 500;
  }
  games++;
  ok(s.phase === 'ended', `trial ${trial} (${count} người): ván kết thúc`);
  ok(s.winnerIds.length >= 1, `trial ${trial}: có người thắng`);
  for (const p of s.players) {
    const pr = s.prog[p.id];
    ok(pr.roundScores.length === +rounds, `trial ${trial}: đủ ${rounds} vòng điểm`);
    ok(pr.roundScores.every(x => x >= 0 && x <= 100), `trial ${trial}: điểm vòng 0–100`);
    ok(pr.total === pr.roundScores.reduce((a, b) => a + b, 0), `trial ${trial}: tổng điểm khớp`);
    roundsPlayed += pr.roundScores.length;
    const st = stat[p.level];
    st[1] += +rounds;
    st[0] += pr.solvedCount;
  }
}
/* đo riêng số lượt bot Khó cần để đoán ra (solo) */
let hardGuesses = 0, hardSolved = 0;
for (let trial = 0; trial < 120; trial++) {
  const s = createGame([{ id: 'p0', name: 'Bot', isBot: true, level: 'hard' }],
    { rounds: '1', seconds: '240', seed: 31337 + trial * 17, now: 0 });
  let now = 1000, steps = 0;
  while (s.phase === 'guessing' && steps < 50) {
    applyAction(s, 'p0', { ...botAction(s, 'p0', 'hard'), now });
    now += 650; steps++;
  }
  if (s.prog.p0.solved) { hardSolved++; hardGuesses += s.prog.p0.solvedIn; }
}
console.log(`sim.mjs: ${games} ván bot đấu bot, ${roundsPlayed} lượt vòng`);
for (const [lv, [solved, total]] of Object.entries(stat)) {
  console.log(`  máy ${lv === 'hard' ? 'Khó' : 'Dễ'}: đoán ra ${solved}/${total} vòng (${(100 * solved / total).toFixed(1)}%)`);
}
console.log(`  máy Khó solo: đoán ra ${hardSolved}/120, trung bình ${hardSolved ? (hardGuesses / hardSolved).toFixed(2) : '-'} lượt`);
ok(hardSolved >= 110, 'máy Khó đoán ra ít nhất 110/120 ván solo');
console.log(fail ? `sim.mjs: ${fail} kiểm tra HỎNG ❌` : 'sim.mjs: mọi ván đều kết thúc ✅');
process.exit(fail ? 1 : 0);
