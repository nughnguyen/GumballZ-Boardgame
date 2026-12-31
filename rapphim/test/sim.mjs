// Mô phỏng Rạp Phim — chạy: node test/sim.mjs
// Nhiều buổi xem 1–30 ghế: chủ rạp chiếu/đề xuất/tua, khán giả máy
// thả reaction/bỏ phiếu theo thời gian giả lập, cuối buổi đóng rạp.
// Kiểm tra đồng bộ mốc phát và đếm reaction khớp summary.
import { createGame, applyAction, actors, positionAt } from '../js/engine.js';
import { botAction, botDelay } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: i === 0 ? 'Chủ rạp' : 'Khán giả ' + i, isBot: i > 0, level: 'hard',
}));
const IDS = ['dQw4w9WgXcQ', 'aqz-KE-bpKQ', 'e-ORhEE9VVg', 'LXb3EKWsInQ', 'jfKfPfyJRdk'];
let sessions = 0, totalReactions = 0, totalPlayed = 0;
for (let trial = 0; trial < 60; trial++) {
  const count = 1 + (trial % 30);
  const control = trial % 2 ? 'all' : 'host';
  const s = createGame(P(count), { control, now: 0 });
  let now = 1000;
  ok(applyAction(s, 'p0', { type: 'setVideo', url: IDS[trial % IDS.length], now }).ok,
    `trial ${trial}: chiếu video đầu`);
  /* khán giả đề xuất vài video */
  for (let i = 1; i < Math.min(count, 4); i++) {
    applyAction(s, 'p' + i, { type: 'queue', url: IDS[(trial + i) % IDS.length], now: now + i });
  }
  /* 40 nhịp khán giả máy, mỗi nhịp cách nhau ~15 giây giả lập */
  for (let step = 0; step < 40; step++) {
    now += 15000;
    for (const pid of actors(s)) {
      if (pid === 'p0') continue;
      const a = botAction(s, pid);
      if (a) applyAction(s, pid, { ...a, now: now + step });
    }
    if (step === 10) applyAction(s, 'p0', { type: 'pause', now });
    if (step === 12) {
      const before = positionAt(s, now);
      applyAction(s, 'p0', { type: 'play', now });
      ok(Math.abs(positionAt(s, now) - before) < 0.001, `trial ${trial}: phát tiếp không nhảy mốc`);
    }
    if (step === 20 && s.queue.length) applyAction(s, 'p0', { type: 'next', now });
    if (step === 30) applyAction(s, 'p0', { type: 'seek', position: 60, now });
    const pos = positionAt(s, now);
    ok(pos >= 0 && Number.isFinite(pos), `trial ${trial}: mốc phát hợp lệ`);
  }
  ok(botDelay() >= 9000 && botDelay() <= 22000, 'botDelay khán giả 9–22 giây');
  const reactionsBefore = s.players.reduce((sum, p) => sum + s.prog[p.id].reactions + s.prog[p.id].phrases, 0);
  ok(applyAction(s, 'p0', { type: 'close', now: now + 1000 }).ok, `trial ${trial}: đóng rạp`);
  sessions++;
  totalPlayed += s.playedCount;
  totalReactions += reactionsBefore;
  ok(s.phase === 'ended', `trial ${trial} (${count} ghế, ${control}): buổi xem kết thúc`);
  const summaryReactions = Object.values(s.final.summary)
    .reduce((sum, x) => sum + x.reactions + x.phrases, 0);
  ok(summaryReactions === reactionsBefore, `trial ${trial}: summary reaction khớp đếm`);
  ok(s.final.playedCount === s.playedCount && s.playedCount >= 1, `trial ${trial}: số video đã chiếu`);
  if (count >= 8) ok(reactionsBefore > 0, `trial ${trial}: khán giả máy có thả reaction`);
}
console.log(`sim.mjs: ${sessions} buổi xem, ${totalPlayed} video đã chiếu, ${totalReactions} reaction/câu mẫu`);
console.log(fail ? `sim.mjs: ${fail} kiểm tra HỎNG ❌` : 'sim.mjs: mọi buổi xem đều đồng bộ + đóng rạp ✅');
process.exit(fail ? 1 : 0);
