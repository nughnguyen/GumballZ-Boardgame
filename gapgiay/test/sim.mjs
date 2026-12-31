// Mô phỏng Gấp Giấy — chạy: node test/sim.mjs
// Bot đấu bot 1–10 người: ván nào cũng kết thúc, điểm vòng 0–100,
// tổng khớp cộng dồn, bot Khó gấp đẹp hơn bot Dễ.
import { createGame, applyAction, actors } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));
let games = 0, roundsPlayed = 0;
const avgByLevel = { easy: [0, 0], hard: [0, 0] };
for (let trial = 0; trial < 200; trial++) {
  const count = 1 + (trial % 10);
  const rounds = ['3', '5', '8'][trial % 3];
  const s = createGame(P(count), { rounds, seconds: '90', seed: 777 + trial * 13, now: 0 });
  let now = 1000, steps = 0;
  while (s.phase !== 'ended' && steps < 20000) {
    const ids = actors(s);
    if (!ids.length) break;
    const pid = ids[steps % ids.length];
    const p = s.players.find(x => x.id === pid);
    const a = botAction(s, pid, p.level);
    if (!a) { steps++; continue; }
    applyAction(s, pid, { ...a, now });
    now += p.level === 'hard' ? 700 : 1400;
    steps++;
    if (s.phase === 'folding' && now >= s.deadline) {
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
    avgByLevel[p.level][0] += pr.total;
    avgByLevel[p.level][1] += pr.roundScores.length;
  }
}
console.log(`sim.mjs: ${games} ván bot đấu bot, ${roundsPlayed} lượt vòng`);
for (const [lv, [sum, cnt]] of Object.entries(avgByLevel)) {
  console.log(`  ${lv}: trung bình ${(sum / cnt).toFixed(1)} điểm/vòng`);
}
ok(avgByLevel.hard[0] / avgByLevel.hard[1] > avgByLevel.easy[0] / avgByLevel.easy[1] + 5,
  'bot Khó gấp đẹp hơn bot Dễ rõ rệt');
console.log(fail ? `sim.mjs: ${fail} kiểm tra HỎNG ❌` : 'sim.mjs: mọi ván đều kết thúc ✅');
process.exit(fail ? 1 : 0);
