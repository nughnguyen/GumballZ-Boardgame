// Mô phỏng Tam Sao Thất Bản — chạy: node test/sim.mjs
// Nhiều ván bot đấu bot ở mọi cỡ bàn: ván nào cũng mở album,
// chuỗi nào cũng đủ mục và đi qua tay mọi người đúng một lần.
import { createGame, applyAction, actors, kindAt } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let games = 0, entries = 0, drawings = 0, fail = 0;
for (const k of [2, 3, 4, 5, 6, 8, 10, 12]) {
  for (let trial = 0; trial < 6; trial++) {
    const players = Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'Bot' + i, isBot: true }));
    const s = createGame(players, { seconds: '90', now: trial * 100000 });
    let now = trial * 100000 + 1000, guard = 0;
    while (s.phase !== 'reveal' && guard++ < 1000) {
      for (const pid of actors(s)) {
        const a = botAction(s, pid);
        if (!a || !applyAction(s, pid, { ...a, now }).ok) fail++;
        now += 120;
      }
    }
    games++;
    if (s.phase !== 'reveal') { fail++; console.error('❌ ván không mở album', k, trial); continue; }
    for (const ch of s.chains) {
      if (ch.length !== k || new Set(ch.map(e => e.by)).size !== k) fail++;
      ch.forEach((e, step) => {
        entries++;
        if (e.kind !== kindAt(step)) fail++;
        if (e.kind === 'draw') { drawings++; if (!e.strokes.length) fail++; }
        else if (!e.text) fail++;
      });
    }
    if (!applyAction(s, 'p0', { type: 'finish', now }).ok || s.phase !== 'ended') fail++;
  }
}
console.log(fail
  ? `sim.mjs: ${fail} lỗi trong ${games} ván ❌`
  : `sim.mjs: ${games} ván bot (2–12 người), ${entries} mục chuỗi, ${drawings} tranh — đều hoàn chỉnh ✅`);
process.exit(fail ? 1 : 0);
