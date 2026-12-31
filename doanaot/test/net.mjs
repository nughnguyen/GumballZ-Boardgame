// Test mạng Đoán Thợ Săn Khổng Lồ — chạy: node test/net.mjs
// Serialize/deserialize, host/client áp cùng dãy action (qua JSON)
// ra cùng state, view giấu đáp án/lượt đoán người khác, bot không
// đọc đáp án (đổi đáp án + lượt người khác, quyết định giữ nguyên).
import { ROSTER, createGame, applyAction, viewFor, actors, serialize, deserialize } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));

/* serialize vòng tròn */
{
  const s = createGame(P(4), { seed: 99, now: 0 });
  applyAction(s, 'p0', { type: 'guess', name: ROSTER[0].name, now: 1000 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  try { deserialize('{"players":[]}'); ok(false, 'state hỏng phải bị chặn'); } catch (e) { ok(true, 'state hỏng bị chặn'); }
}

/* host/client cùng dãy action -> cùng state */
for (let trial = 0; trial < 6; trial++) {
  const count = [1, 2, 4, 8, 12, 16][trial];
  const opts = { rounds: '3', seconds: '240', seed: 500 + trial * 31, now: 0 };
  const host = createGame(P(count), opts);
  const client = deserialize(serialize(createGame(P(count), opts)));
  host.gid = client.gid = 'g-test';
  let now = 1000, steps = 0;
  while (host.phase !== 'ended' && steps < 3000) {
    const ids = actors(host);
    if (!ids.length) break;
    const pid = ids[steps % ids.length];
    const p = host.players.find(x => x.id === pid);
    const a = botAction(host, pid, p.level);
    if (!a) { steps++; continue; }
    const wire = JSON.parse(JSON.stringify({ ...a, now }));
    const r1 = applyAction(host, pid, wire);
    const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
    ok(r1.ok === r2.ok, `trial ${trial}: host/client cùng kết quả action`);
    now += 700;
    steps++;
    if (now >= host.deadline && host.phase === 'guessing') {
      applyAction(host, pid, { type: 'timeup', now });
      applyAction(client, pid, { type: 'timeup', now });
    }
  }
  ok(host.phase === 'ended', `trial ${trial} (${count} người): ván kết thúc`);
  ok(JSON.stringify(host) === JSON.stringify(client), `trial ${trial}: host/client cùng state cuối`);
}

/* view giấu thông tin */
{
  const s = createGame(P(4), { seed: 21, now: 0 });
  applyAction(s, 'p1', { type: 'guess', name: ROSTER[0].name, now: 1000 });
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    ok(v.target === null && v.reveal === null, `view ${p.id} giấu đáp án`);
    ok(v.players.every(q => !('guesses' in q)), `view ${p.id} giấu lượt đoán người khác`);
    ok(!JSON.stringify(v).includes('"targetIndex"'), `view ${p.id} không lộ targetIndex`);
  }
  const spec = viewFor(s, 'khach-xem');
  ok(spec.spec && spec.you === null && spec.target === null, 'người xem không thấy đáp án');
}

/* bot công bằng: đổi đáp án + dữ liệu người khác, quyết định giữ nguyên */
{
  const s = createGame(P(4), { seed: 33, now: 0 });
  applyAction(s, 'p2', { type: 'guess', name: ROSTER[5].name, now: 1000 });
  const before = botAction(s, 'p2', 'hard');
  s.targetIndex = (s.targetIndex + 7) % ROSTER.length;
  s.order = s.order.slice().reverse();
  s.prog.p0.guesses = [{ name: ROSTER[1].name, feedback: [], correct: false }];
  s.prog.p1.total = 999;
  s.firstSolverId = 'p1';
  const after = botAction(s, 'p2', 'hard');
  ok(JSON.stringify(before) === JSON.stringify(after), 'bot không đọc đáp án/lượt người khác');
  const beforeEasy = botAction(s, 'p3', 'easy');
  s.targetIndex = (s.targetIndex + 3) % ROSTER.length;
  ok(JSON.stringify(beforeEasy) === JSON.stringify(botAction(s, 'p3', 'easy')), 'bot Dễ cũng không đọc đáp án');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
