// Mô phỏng bot đấu bot Chuông Trái Cây: node test/sim.mjs
// Mọi ván phải kết thúc, tổng bài luôn 56, không ai kẹt lượt.
import assert from 'node:assert';
import * as E from '../js/engine.js';
import { botAction } from '../js/bot.js';

let games = 0, flips = 0, correct = 0, falseRings = 0, caps = 0;
const wins = {};
for (let seed = 1; seed <= 300; seed++) {
  const k = 2 + (seed % 5); /* 2–6 người */
  const players = Array.from({ length: k }, (_, i) => ({
    id: 'p' + i, name: 'Bot ' + i, isBot: true,
    level: (seed + i) % 2 ? 'easy' : 'hard',
  }));
  const s = E.createGame(players, { seed: seed * 7919 });
  let steps = 0;
  while (s.phase === 'playing') {
    assert.ok(++steps < 20000, 'ván seed ' + seed + ' không kết thúc');
    assert.equal(s.players.reduce((t, p) => t + E.cardsOf(p), 0), 56, 'tổng bài luôn 56');
    /* một "nhịp" phản xạ: người thấy chuông trước thì đập; mô phỏng
       bằng cách hỏi bot theo thứ tự ghế xoay vòng, ai đập được thì đập */
    let acted = false;
    if (E.bellFruit(s)) {
      for (let i = 0; i < k && !acted; i++) {
        const p = s.players[(seed + steps + i) % k];
        const a = botAction(s, p.id, p.level);
        if (a && a.type === 'ring') { E.applyAction(s, p.id, a); acted = true; }
      }
    }
    if (!acted) {
      const turnP = s.players.find(p => p.id === s.turn);
      assert.ok(turnP && !turnP.out && turnP.deck.length > 0, 'người tới lượt phải lật được');
      /* bot Dễ có thể đập nhầm trước khi lật */
      let falseRung = false;
      for (const p of s.players) {
        if (p.out || p.level !== 'easy') continue;
        const a = botAction(s, p.id, p.level);
        if (a && a.type === 'ring' && !E.bellFruit(s)) { E.applyAction(s, p.id, a); falseRung = true; break; }
      }
      if (!falseRung && s.phase === 'playing') {
        const a = botAction(s, s.turn, turnP.level);
        assert.ok(a && (a.type === 'flip' || a.type === 'ring'), 'tới lượt thì bot lật bài (hoặc đập nhầm nếu máy Dễ)');
        E.applyAction(s, s.turn, a);
      }
    }
  }
  games++;
  flips += s.flips;
  if (s.endReason === 'cap') caps++;
  assert.ok(s.winner, 'ván seed ' + seed + ' có người thắng');
  wins[s.winner] = (wins[s.winner] || 0) + 1;
  for (const p of s.players) { correct += p.correctRings; falseRings += p.falseRings; }
}
console.log(`sim.mjs: ${games} ván bot đấu bot đều kết thúc ✅`);
console.log(`  trung bình ${(flips / games).toFixed(1)} lượt lật/ván, đập đúng ${correct}, đập sai ${falseRings}, chạm trần lật bài ${caps} ván`);
console.log('  thắng theo ghế:', wins);
