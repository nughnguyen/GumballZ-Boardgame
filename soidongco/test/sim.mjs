// Mô phỏng bot đấu bot Sói Đồng Cỏ: node test/sim.mjs
// Mọi ván phải kết thúc, mạng chỉ giảm dần, không ai kẹt lượt.
import assert from 'node:assert';
import * as E from '../js/engine.js';
import { botAction } from '../js/bot.js';

let games = 0, rounds = 0, challenges = 0;
const wins = {};
for (let seed = 1; seed <= 400; seed++) {
  const k = 2 + (seed % 9); /* 2–10 người */
  const players = Array.from({ length: k }, (_, i) => ({
    id: 'p' + i, name: 'Bot ' + i, isBot: true,
    level: (seed + i) % 2 ? 'easy' : 'hard',
  }));
  const s = E.createGame(players, { seed: seed * 104729 });
  let steps = 0;
  let prevLives = s.players.reduce((t, p) => t + p.lives, 0);
  while (s.phase !== 'ended') {
    assert.ok(++steps < 5000, 'ván seed ' + seed + ' không kết thúc');
    const actors = E.actors(s);
    assert.ok(actors.length > 0, 'luôn có người hành động được');
    const pid = actors[0];
    const p = s.players.find(x => x.id === pid);
    const a = botAction(s, pid, p.level);
    assert.ok(a, 'bot tới lượt phải có hành động');
    const r = E.applyAction(s, pid, a);
    assert.ok(r.ok, 'hành động bot hợp lệ: ' + JSON.stringify(a) + ' (' + (r.reason || '') + ')');
    const lives = s.players.reduce((t, x) => t + x.lives, 0);
    assert.ok(lives <= prevLives, 'tổng mạng không tăng');
    prevLives = lives;
    for (const x of s.players) assert.ok(x.lives >= 0 && x.lives <= 3, 'mạng trong khoảng 0–3');
  }
  games++;
  rounds += s.round;
  challenges += s.players.reduce((t, p) => t + p.challenges, 0);
  assert.ok(s.winner, 'ván seed ' + seed + ' có người thắng');
  const w = s.players.find(p => p.id === s.winner);
  assert.ok(w.lives > 0 && !w.out, 'người thắng còn mạng');
  assert.equal(E.alive(s).length, 1, 'chỉ còn 1 người trong ván');
  wins[s.winner] = (wins[s.winner] || 0) + 1;
}
console.log(`sim.mjs: ${games} ván bot đấu bot đều kết thúc ✅`);
console.log(`  trung bình ${(rounds / games).toFixed(1)} vòng/ván, ${challenges} lần hô SÓI`);
console.log('  thắng theo ghế:', wins);
