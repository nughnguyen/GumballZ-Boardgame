// Test mạng Bowling — chạy: node test/net.mjs
// Serialize/deserialize, host/client áp cùng dãy action (qua JSON)
// ra cùng state (kể cả pin đổ theo seed), view không lộ seed,
// bot không nhìn trộm điểm người khác.
import { createGame, applyAction, viewFor, actors, serialize, deserialize } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));

/* serialize vòng tròn */
{
  const s = createGame(P(4), { seed: 99, now: 0 });
  applyAction(s, 'p0', { type: 'throw', aim: 5, power: 86, spin: 16, now: 1000 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  try { deserialize('{"players":[]}'); ok(false, 'state hỏng phải bị chặn'); } catch (e) { ok(true, 'state hỏng bị chặn'); }
}

/* host/client cùng dãy action -> cùng state, cả hai đường băng */
for (const lane of ['thuong', 'kho']) {
  for (let trial = 0; trial < 4; trial++) {
    const count = [1, 2, 4, 6][trial];
    const opts = { lane, seed: 500 + trial * 31, now: 0 };
    const host = createGame(P(count), opts);
    const client = deserialize(serialize(createGame(P(count), opts)));
    host.gid = client.gid = 'g-test';
    let now = 1000, steps = 0;
    while (host.phase !== 'ended' && steps < 5000) {
      const ids = actors(host);
      if (!ids.length) break;
      const pid = ids[0];
      const p = host.players.find(x => x.id === pid);
      const a = botAction(host, pid, p.level);
      if (!a) { steps++; continue; }
      const wire = JSON.parse(JSON.stringify({ ...a, now }));
      const r1 = applyAction(host, pid, wire);
      const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
      ok(r1.ok === r2.ok, `${lane} trial ${trial}: host/client cùng kết quả action`);
      if (a.type === 'throw') ok(r1.count === r2.count, `${lane} trial ${trial}: cùng số pin đổ`);
      now += 1000;
      steps++;
    }
    ok(host.phase === 'ended', `${lane} trial ${trial} (${count} người): ván kết thúc`);
    ok(JSON.stringify(host) === JSON.stringify(client), `${lane} trial ${trial}: host/client cùng state cuối`);
  }
}

/* view công khai nhưng không lộ seed */
{
  const s = createGame(P(3), { seed: 21, now: 0 });
  applyAction(s, 'p0', { type: 'throw', aim: 5, power: 86, spin: 16, now: 1000 });
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    ok(!('seed' in v), `view ${p.id} không lộ seed`);
    ok(v.players.every(q => q.frames.length === 10), `view ${p.id} thấy bảng điểm 10 frame`);
    ok(v.standing.length === 10 && v.lastThrow, `view ${p.id} thấy pin + cú ném vừa rồi`);
  }
  ok(viewFor(s, 'khach-xem').spec, 'người xem là spec');
}

/* bot không nhìn trộm: đổi điểm người khác, quyết định giữ nguyên */
{
  const s = createGame(P(4), { seed: 33, now: 0 });
  const before = botAction(s, 'p0', 'hard');
  s.prog.p1.rolls = [10, 10, 10];
  s.prog.p2.rolls = [0, 0, 0, 0];
  const after = botAction(s, 'p0', 'hard');
  ok(JSON.stringify(before) === JSON.stringify(after), 'bot không đọc điểm người khác');
  ok(before.type === 'throw', 'bot ném khi tới lượt');
  ok(botAction(s, 'p1', 'hard') === null, 'bot không ném khi chưa tới lượt');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
