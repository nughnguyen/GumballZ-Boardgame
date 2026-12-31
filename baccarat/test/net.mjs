// Test mạng/serialize Baccarat — chạy: node test/net.mjs
import { createGame, applyAction, viewFor, actors, serialize, deserialize } from '../js/engine.js';
import { botAction, botPlan } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));

/* host/client áp cùng dãy action qua JSON ra cùng state */
for (let trial = 0; trial < 12; trial++) {
  const count = 1 + (trial % 8);
  const opts = { rounds: '10', seconds: '60', seed: 1000 + trial * 31, now: 0 };
  const host = createGame(P(count), opts);
  const client = deserialize(serialize(host));
  let now = 1000, steps = 0;
  while (host.phase !== 'ended' && steps < 5000) {
    const ids = actors(host);
    if (!ids.length) break;
    const pid = ids[steps % ids.length];
    const p = host.players.find(x => x.id === pid);
    const a = botAction(host, pid, p.level);
    if (!a) { steps++; continue; }
    const wire = JSON.parse(JSON.stringify({ ...a, now }));
    const r1 = applyAction(host, pid, wire);
    const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
    ok(r1.ok === r2.ok, `trial ${trial} bước ${steps}: host/client cùng kết quả action`);
    now += 400; steps++;
    if (host.phase === 'betting' && now >= host.deadline) {
      applyAction(host, pid, { type: 'timeup', now });
      applyAction(client, pid, { type: 'timeup', now });
      now += 1000;
    }
    if (host.phase === 'reveal') now += 500;
  }
  ok(host.phase === 'ended', `trial ${trial}: ván kết thúc`);
  ok(serialize(host) === serialize(client), `trial ${trial}: host/client cùng state cuối`);
  ok(host.winnerIds.join() === client.winnerIds.join(), `trial ${trial}: cùng người thắng`);
}

/* view giấu hộp bài + cửa cược người khác */
{
  const s = createGame(P(4), { rounds: '10', seconds: '30', seed: 77, now: 0 });
  applyAction(s, 'p1', { type: 'bet', spot: 'hoa', amount: 100, now: 100 });
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    ok(!('shoe' in v) && v.hand === null, `view ${p.id}: không lộ hộp/bài chưa chia`);
    for (const q of v.players) {
      if (q.id !== p.id) ok(q.bets === null && q.betTotal === (q.id === 'p1' ? 100 : 0), `view ${p.id}: giấu cửa của ${q.id}, chỉ hiện tổng`);
    }
    ok(v.you && v.you.bets, `view ${p.id}: thấy cược của mình`);
  }
  const spec = viewFor(s, 'khach');
  ok(spec.spec && spec.you === null && spec.players.every(q => q.bets === null), 'người xem không thấy cửa ai');
  /* lật bài xong mới thấy hết */
  for (const p of s.players) { if (p.id !== 'p1') applyAction(s, p.id, { type: 'bet', spot: 'con', amount: 10, now: 200 }); applyAction(s, p.id, { type: 'lock', now: 200 }); }
  const v = viewFor(s, 'p0');
  ok(v.hand && v.players.every(q => q.bets && q.roundDetail !== null), 'reveal: hiện bài + cược + chi tiết');
}

/* bot không nhìn trộm hộp bài: đổi thứ tự hộp, kế hoạch cược không đổi */
{
  const s = createGame(P(4), { rounds: '20', seconds: '30', seed: 123, now: 0 });
  const before = s.players.map(p => JSON.stringify(botPlan(s, p.id, p.level)));
  s.shoe.reverse();
  const after = s.players.map(p => JSON.stringify(botPlan(s, p.id, p.level)));
  ok(before.join() === after.join(), 'bot đổi kế hoạch khi hộp bài đổi = nhìn trộm');
  ok(s.players.every(p => {
    const plan = botPlan(s, p.id, p.level);
    return Object.values(plan).reduce((a, b) => a + b, 0) <= s.prog[p.id].xu;
  }), 'bot không đặt quá xu');
}

/* deserialize chặn state hỏng */
{
  let threw = 0;
  for (const bad of ['{}', '{"players":[]}', 'null']) {
    try { deserialize(bad); } catch (e) { threw++; }
  }
  ok(threw === 3, 'deserialize chặn state hỏng');
}

console.log(`net.mjs: ${n - fail}/${n} kiểm tra qua ${fail ? '❌' : '✅'}`);
if (fail) process.exit(1);
