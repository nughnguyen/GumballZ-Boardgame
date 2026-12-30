// Mô phỏng Pha Màu — chạy: node test/sim.mjs
// Bot đấu bot 1–12 người, đủ 5 chế độ: ván nào cũng kết thúc,
// điểm mỗi vòng trong 0–100, tổng điểm khớp cộng dồn.
import { createGame, applyAction, actors } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));
const MODES = ['look', 'name', 'memory', 'blind', 'hint'];
let games = 0, roundsPlayed = 0, perfect = 0, stickers = 0;
const avgByMode = {};
for (let trial = 0; trial < 200; trial++) {
  const count = 1 + (trial % 12);
  let mode = MODES[trial % MODES.length];
  if (mode === 'hint' && count < 2) mode = 'look';
  const rounds = ['3', '5', '8'][trial % 3];
  const s = createGame(P(count), { mode, rounds, seconds: '90', seed: 777 + trial * 13, now: 0 });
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
    if (s.phase === 'mixing' && now >= s.deadline) {
      applyAction(s, pid, { type: 'timeup', now });
      now += 1000;
    }
    if (s.phase === 'reveal') now += 500;
  }
  games++;
  ok(s.phase === 'ended', `trial ${trial} (${mode}, ${count} người): ván kết thúc`);
  ok(s.winnerIds.length >= 1, `trial ${trial}: có người thắng`);
  for (const p of s.players) {
    const pr = s.prog[p.id];
    ok(pr.roundScores.length === +rounds, `trial ${trial}: đủ ${rounds} vòng điểm`);
    ok(pr.roundScores.every(x => x >= 0 && x <= 100), `trial ${trial}: điểm vòng 0–100`);
    ok(pr.total === pr.roundScores.reduce((a, b) => a + b, 0), `trial ${trial}: tổng điểm khớp`);
    roundsPlayed += pr.roundScores.length;
    perfect += pr.roundScores.filter(x => x === 100).length;
    stickers += pr.stickers.length;
    avgByMode[mode] = avgByMode[mode] || [0, 0];
    avgByMode[mode][0] += pr.total;
    avgByMode[mode][1] += pr.roundScores.length;
  }
}
console.log(`sim.mjs: ${games} ván bot đấu bot, ${roundsPlayed} lượt vòng, ${perfect} vòng 100 điểm, ${stickers} hình dán`);
for (const [m, [sum, cnt]] of Object.entries(avgByMode)) {
  console.log(`  ${m}: trung bình ${(sum / cnt).toFixed(1)} điểm/vòng`);
}
console.log(fail ? `sim.mjs: ${fail} kiểm tra HỎNG ❌` : 'sim.mjs: mọi ván đều kết thúc ✅');
process.exit(fail ? 1 : 0);
