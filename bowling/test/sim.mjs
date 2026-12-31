// Mô phỏng Bowling — chạy: node test/sim.mjs
// Bot đấu bot 1–6 người, cả hai đường băng: ván nào cũng kết thúc
// đủ 10 frame, điểm 0–300, bot Khó ném điểm cao hơn bot Dễ.
import { createGame, applyAction, actors, totalScore } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));
let games = 0, throws = 0, strikes = 0;
const avgByLevel = { easy: [0, 0], hard: [0, 0] };
const avgByLane = { thuong: [0, 0], kho: [0, 0] };
for (let trial = 0; trial < 200; trial++) {
  const count = 1 + (trial % 6);
  const lane = trial % 2 ? 'kho' : 'thuong';
  const s = createGame(P(count), { lane, seed: 777 + trial * 13, now: 0 });
  let now = 1000, steps = 0;
  while (s.phase !== 'ended' && steps < 5000) {
    const ids = actors(s);
    if (!ids.length) break;
    const pid = ids[0];
    const p = s.players.find(x => x.id === pid);
    const a = botAction(s, pid, p.level);
    if (!a) { steps++; continue; }
    const r = applyAction(s, pid, { ...a, now });
    if (a.type === 'throw' && r.ok) { throws++; if (r.count === 10) strikes++; }
    now += 1000;
    steps++;
  }
  games++;
  ok(s.phase === 'ended', `trial ${trial} (${lane}, ${count} người): ván kết thúc`);
  ok(s.winnerIds.length >= 1, `trial ${trial}: có người thắng`);
  for (const p of s.players) {
    const pr = s.prog[p.id];
    const total = totalScore(pr.rolls);
    ok(total >= 0 && total <= 300, `trial ${trial}: điểm 0–300 (${total})`);
    ok(pr.rolls.length >= 11 && pr.rolls.length <= 21, `trial ${trial}: số bóng hợp lệ (${pr.rolls.length})`);
    ok(s.final.summary[p.id].total === total, `trial ${trial}: summary khớp bảng điểm`);
    avgByLevel[p.level][0] += total;
    avgByLevel[p.level][1]++;
    avgByLane[lane][0] += total;
    avgByLane[lane][1]++;
  }
}
console.log(`sim.mjs: ${games} ván bot đấu bot, ${throws} cú ném, ${strikes} strike`);
for (const [lv, [sum, cnt]] of Object.entries(avgByLevel)) {
  console.log(`  ${lv}: trung bình ${(sum / cnt).toFixed(1)} điểm/ván`);
}
for (const [lane, [sum, cnt]] of Object.entries(avgByLane)) {
  console.log(`  đường ${lane}: trung bình ${(sum / cnt).toFixed(1)} điểm/ván`);
}
ok(avgByLevel.hard[0] / avgByLevel.hard[1] > avgByLevel.easy[0] / avgByLevel.easy[1] + 15,
  'bot Khó ném điểm cao hơn bot Dễ rõ rệt');
console.log(fail ? `sim.mjs: ${fail} kiểm tra HỎNG ❌` : 'sim.mjs: mọi ván đều kết thúc ✅');
process.exit(fail ? 1 : 0);
