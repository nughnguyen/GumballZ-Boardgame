// Test mạng Gấp Giấy — chạy: node test/net.mjs
// Serialize/deserialize, host/client áp cùng dãy action (qua JSON)
// ra cùng state, view giấu giấy người khác, bot không nhìn trộm.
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
  const sh = s.shapeId;
  applyAction(s, 'p0', { type: 'fold', step: 0, x: 50, y: 50, now: 1000 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  ok(back.shapeId === sh, 'giữ hình vòng hiện tại');
  try { deserialize('{"players":[]}'); ok(false, 'state hỏng phải bị chặn'); } catch (e) { ok(true, 'state hỏng bị chặn'); }
}

/* host/client cùng dãy action -> cùng state */
for (let trial = 0; trial < 6; trial++) {
  const count = [1, 2, 4, 6, 10, 3][trial];
  const opts = { rounds: '5', seconds: '90', seed: 500 + trial * 31, now: 0 };
  const host = createGame(P(count), opts);
  const client = deserialize(serialize(createGame(P(count), opts)));
  host.gid = client.gid = 'g-test';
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
    ok(r1.ok === r2.ok, `trial ${trial}: host/client cùng kết quả action`);
    now += 900;
    steps++;
    if (now >= host.deadline && host.phase === 'folding') {
      applyAction(host, pid, { type: 'timeup', now });
      applyAction(client, pid, { type: 'timeup', now });
    }
  }
  ok(host.phase === 'ended', `trial ${trial} (${count} người): ván kết thúc`);
  ok(JSON.stringify(host) === JSON.stringify(client), `trial ${trial}: host/client cùng state cuối`);
}

/* view giấu giấy người khác */
{
  const s = createGame(P(4), { seed: 21, now: 0 });
  applyAction(s, 'p1', { type: 'fold', step: 0, x: 50, y: 50, now: 1000 });
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    ok(v.reveal === null, `view ${p.id} chưa lật kết quả`);
    ok(v.players.every(q => !('folds' in q) && !('accuracy' in q)), `view ${p.id} không lộ giấy người khác`);
    ok(v.players.every(q => q.roundScore === null), `view ${p.id} không lộ điểm vòng đang gấp`);
  }
  const spec = viewFor(s, 'khach-xem');
  ok(spec.spec && spec.you === null, 'người xem không có giấy');
}

/* bot không nhìn trộm: đổi giấy/điểm người khác, quyết định giữ nguyên */
{
  const s = createGame(P(4), { seed: 33, now: 0 });
  const before = botAction(s, 'p2', 'hard');
  s.prog.p0.folds = [{ step: 0, x: 1, y: 1, dist: 0, score: 100, at: 0 }];
  s.prog.p1.total = 999;
  s.prog.p3.step = 5;
  const after = botAction(s, 'p2', 'hard');
  ok(JSON.stringify(before) === JSON.stringify(after), 'bot không đọc giấy/điểm người khác');
  ok(before.type === 'fold' && before.step === 0, 'bot gấp đúng bước hiện tại');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
