// Mô phỏng Trại Mùa Đông — chạy: node test/sim.mjs
// Bot đấu bot 2–6 người, đủ chế độ kẻ phản bội/số vòng: ván nào
// cũng kết thúc, chỉ số trong biên, người thắng hợp lệ. In tỉ lệ
// trại sống sót để theo dõi cân bằng.
import { createGame, applyAction, actors } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));
let games = 0;
const stats = {};
for (let trial = 0; trial < 300; trial++) {
  const count = 2 + (trial % 5);
  const rounds = ['4', '6', '8'][trial % 3];
  const traitor = ['maybe', 'always', 'never'][Math.floor(trial / 3) % 3];
  const s = createGame(P(count), { rounds, traitor, seed: 777 + trial * 13, now: 0 });
  let steps = 0;
  while (s.phase !== 'ended' && steps < 5000) {
    const ids = actors(s);
    if (!ids.length) break;
    const pid = ids[steps % ids.length];
    const p = s.players.find(x => x.id === pid);
    const a = botAction(s, pid, p.level);
    if (!a) { steps++; continue; }
    const r = applyAction(s, pid, a);
    ok(r.ok, `trial ${trial}: bot action ${a.type} bị từ chối: ${r.reason}`);
    steps++;
  }
  games++;
  ok(s.phase === 'ended', `trial ${trial} (${count}p, ${rounds} vòng, ${traitor}): ván kết thúc`);
  ok(s.morale >= 0 && s.morale <= 10 && s.food >= 0 && s.barricade >= 0, `trial ${trial}: chỉ số trong biên`);
  ok(s.winnerIds.every(id => s.players.some(p => p.id === id)), `trial ${trial}: người thắng hợp lệ`);
  ok(s.winnerIds.every(id => !s.losers.includes(id)), `trial ${trial}: thắng/thua không trùng`);
  ok(!!s.final && Object.keys(s.final.summary).length === count, `trial ${trial}: summary đủ người`);
  const key = `${count}p/${rounds}v/${traitor}`;
  stats[key] = stats[key] || { games: 0, survived: 0, traitorWins: 0, winners: 0 };
  stats[key].games++;
  if (s.endReason === 'survived') stats[key].survived++;
  const tr = s.players.find(p => s.prog[p.id].isTraitor);
  if (tr && s.winnerIds.includes(tr.id)) stats[key].traitorWins++;
  stats[key].winners += s.winnerIds.length;
}
console.log(`sim.mjs: ${games} ván bot đấu bot`);
for (const [k, v] of Object.entries(stats).sort()) {
  console.log(`  ${k}: sống sót ${v.survived}/${v.games}, kẻ phản bội thắng ${v.traitorWins}, trung bình ${(v.winners / v.games).toFixed(2)} người thắng/ván`);
}
console.log(fail ? `sim.mjs: ${fail} kiểm tra HỎNG ❌` : 'sim.mjs: mọi ván đều kết thúc ✅');
process.exit(fail ? 1 : 0);
