// Mô phỏng Baccarat — chạy: node test/sim.mjs
// Bot đấu bot 1–8 người: ván nào cũng kết thúc, bảo toàn xu
// (người chơi + nhà cái − cứu trợ = 1.000 × số người), phân bố
// Con/Cái/Hoà hợp lý trên nhiều tay bài.
import { createGame, applyAction, actors, START_XU } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));
let games = 0, hands = 0;
const dist = { con: 0, cai: 0, hoa: 0 };
for (let trial = 0; trial < 200; trial++) {
  const count = 1 + (trial % 8);
  const rounds = ['10', '20', '30'][trial % 3];
  const s = createGame(P(count), { rounds, seconds: '60', seed: 4242 + trial * 17, now: 0 });
  let now = 1000, steps = 0;
  while (s.phase !== 'ended' && steps < 20000) {
    const ids = actors(s);
    if (!ids.length) break;
    const pid = ids[steps % ids.length];
    const p = s.players.find(x => x.id === pid);
    const a = botAction(s, pid, p.level);
    if (!a) { steps++; continue; }
    const before = s.phase;
    applyAction(s, pid, { ...a, now });
    if (before === 'betting' && s.phase === 'reveal') { hands++; dist[s.hand.result]++; }
    now += 500; steps++;
    if (s.phase === 'betting' && now >= s.deadline) {
      applyAction(s, pid, { type: 'timeup', now });
      hands++; dist[s.hand.result]++;
      now += 1000;
    }
    if (s.phase === 'reveal') now += 500;
  }
  games++;
  ok(s.phase === 'ended', `trial ${trial} (${count} người, ${rounds} lượt): ván kết thúc`);
  ok(s.winnerIds.length >= 1, `trial ${trial}: có người thắng`);
  ok(s.road.length === +rounds, `trial ${trial}: đủ ${rounds} lượt trên bảng cầu`);
  const sumXu = s.players.reduce((x, p) => x + s.prog[p.id].xu, 0);
  ok(sumXu + s.house - s.reliefTotal === START_XU * count,
    `trial ${trial}: bảo toàn xu (${sumXu} + nhà ${s.house} − cứu trợ ${s.reliefTotal} ≠ ${START_XU * count})`);
  ok(s.players.every(p => s.prog[p.id].xu >= 0), `trial ${trial}: không ai âm xu`);
}
const pct = k => (100 * dist[k] / hands).toFixed(1);
console.log(`sim.mjs: ${games} ván bot đấu bot, ${hands} tay bài — Con ${pct('con')}% · Cái ${pct('cai')}% · Hoà ${pct('hoa')}%`);
ok(dist.cai / hands > 0.40 && dist.cai / hands < 0.52, 'tỉ lệ Cái hợp lý (~46%)');
ok(dist.con / hands > 0.38 && dist.con / hands < 0.50, 'tỉ lệ Con hợp lý (~44,6%)');
ok(dist.hoa / hands > 0.05 && dist.hoa / hands < 0.14, 'tỉ lệ Hoà hợp lý (~9,5%)');
console.log(fail ? 'sim.mjs: CÓ LỖI ❌' : 'sim.mjs: mọi ván đều kết thúc ✅');
if (fail) process.exit(1);
