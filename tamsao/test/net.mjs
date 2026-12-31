// Test mạng Tam Sao Thất Bản — chạy: node test/net.mjs
// Serialize/deserialize, host/client áp cùng dãy action (qua JSON)
// ra cùng state, view giấu chuỗi người khác, ghế cùng máy chỉ lộ
// cho chủ phòng, bot chỉ dùng phần việc của mình.
import { createGame, applyAction, viewFor, actors, serialize, deserialize, assignmentFor } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'Bot' + i, isBot: i > 0, local: i === 1 }));

{
  const s = createGame(P(4), { now: 0 });
  applyAction(s, 'p0', { type: 'submit', text: 'Mèo lái xe', now: 100 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  try { deserialize('{"players":[]}'); ok(false, 'state hỏng phải bị chặn'); } catch (e) { ok(true, 'state hỏng bị chặn'); }
}

/* host/client cùng dãy action -> cùng state cuối (kể cả tranh bot) */
for (const k of [3, 5, 8]) {
  const opts = { seconds: '150', now: 0 };
  const host = createGame(P(k), opts);
  const client = deserialize(serialize(createGame(P(k), opts)));
  host.gid = client.gid = 'g-test';
  let now = 1000, guard = 0;
  while (host.phase !== 'ended' && guard++ < 300) {
    const ids = actors(host);
    if (!ids.length) break;
    for (const pid of ids) {
      const a = botAction(host, pid);
      if (!a) continue;
      const wire = JSON.parse(JSON.stringify({ ...a, now }));
      const r1 = applyAction(host, pid, wire);
      const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
      ok(r1.ok === r2.ok, `${k} người: host/client cùng kết quả action`);
      now += 300;
    }
    if (host.phase === 'reveal') {
      const wire = { type: 'finish', now };
      applyAction(host, 'p0', wire); applyAction(client, 'p0', { ...wire });
    }
  }
  ok(host.phase === 'ended', `${k} người: ván kết thúc`);
  ok(JSON.stringify(host) === JSON.stringify(client), `${k} người: host/client cùng state cuối`);
}

/* view giấu thông tin: chỉ thấy phần việc của mình */
{
  const s = createGame(P(4), { now: 0 });
  for (const p of s.players) applyAction(s, p.id, { type: 'submit', text: 'Câu bí mật của ' + p.id, now: 100 });
  ok(s.phase === 'draw', 'sang bước vẽ');
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    const mine = assignmentFor(s, p.id);
    ok(v.you.promptText === 'Câu bí mật của p' + mine.chain, p.id + ' chỉ thấy câu mình phải vẽ');
    ok(!('chains' in v) && v.album === null, p.id + ' không thấy chuỗi/alb­um sớm');
    const json = JSON.stringify({ ...v, you: null, localAssignments: [] });
    ok(!json.includes('Câu bí mật'), p.id + ' view không lộ câu người khác');
  }
  /* ghế cùng máy (p1 local): chỉ view chủ phòng (p0) mới kèm phần việc của p1 */
  ok(viewFor(s, 'p0').localAssignments.length === 1 && viewFor(s, 'p0').localAssignments[0].pid === 'p1', 'chủ phòng nhận phần việc ghế cùng máy');
  ok(viewFor(s, 'p2').localAssignments.length === 0, 'khách online không nhận phần việc ghế cùng máy');
  const spec = viewFor(s, 'khach-xem');
  ok(spec.spec && spec.you === null && spec.album === null, 'người xem không thấy bài');
  /* bước đoán: chỉ thấy tranh, không thấy câu gốc */
  for (const pid of actors(s)) applyAction(s, pid, { ...botAction(s, pid), now: 200 });
  ok(s.phase === 'guess', 'sang bước đoán');
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    ok(Array.isArray(v.you.promptStrokes) && v.you.promptText === null, p.id + ' đoán chỉ thấy tranh');
    ok(!JSON.stringify({ ...v, localAssignments: [] }).includes('Câu bí mật'), p.id + ' không thấy câu gốc khi đoán');
  }
}

/* bot không nhìn trộm: đổi chuỗi người khác, quyết định bot giữ nguyên */
{
  const s = createGame(P(4), { now: 0 });
  for (const p of s.players) applyAction(s, p.id, { type: 'submit', text: 'Câu của ' + p.id, now: 100 });
  const before = botAction(s, 'p2');
  s.chains[0][0].text = 'Câu đã bị đổi hoàn toàn khác';
  s.chains[3][0].text = 'Tên lửa chở kem'; /* chuỗi 1 là phần việc của p2, không đụng */
  const after = botAction(s, 'p2');
  ok(JSON.stringify(before) === JSON.stringify(after), 'bot vẽ không đọc chuỗi người khác');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
