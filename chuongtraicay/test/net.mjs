// Test mạng/serialize Chuông Trái Cây: node test/net.mjs
import assert from 'node:assert';
import * as E from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'Người ' + i, isBot: i > 0, level: i % 2 ? 'easy' : 'hard' }));

/* serialize/deserialize giữ nguyên trạng thái và chơi tiếp được */
{
  const s = E.createGame(P(4), { seed: 123 });
  for (let i = 0; i < 12; i++) {
    const pid = s.turn;
    E.applyAction(s, pid, { type: 'flip' });
    if (E.bellFruit(s)) E.applyAction(s, 'p1', { type: 'ring' });
  }
  const restored = E.deserialize(E.serialize(s));
  assert.deepEqual(restored, s); n++;
  ok(E.applyAction(restored, restored.turn, { type: 'flip' }).ok, 'khôi phục xong lật bài tiếp được');
  assert.throws(() => E.deserialize('{"players":[]}'), /không hợp lệ/); n++;
  assert.throws(() => E.deserialize('null'), /không hợp lệ/); n++;
}
/* host và client áp cùng dãy hành động (kể cả qua JSON) cho cùng
   trạng thái — điều kiện để phòng online đồng bộ */
{
  const host = E.createGame(P(5), { seed: 999 });
  const client = E.deserialize(E.serialize(host));
  let steps = 0;
  while (host.phase === 'playing' && steps < 400) {
    steps++;
    /* chọn hành động như một ván thật: ai thấy chuông thì đập,
       không thì người tới lượt lật bài */
    let pid = host.turn, action = { type: 'flip' };
    if (E.bellFruit(host)) { pid = host.players.find(p => !p.out).id; action = { type: 'ring' }; }
    const wire = JSON.parse(JSON.stringify(action));
    const r1 = E.applyAction(host, pid, wire);
    const r2 = E.applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
    assert.equal(r1.ok, r2.ok, 'host/client cùng chấp nhận hành động'); n++;
    if (steps % 25 === 0) { assert.deepEqual(client, host); n++; }
  }
  assert.deepEqual(client, host); n++;
  ok(steps > 20, 'đã áp đủ nhiều hành động (' + steps + ')');
}
/* view giấu bài úp: chỉ thấy số lá + lá ngửa trên cùng */
{
  const s = E.createGame(P(3), { seed: 55 });
  E.applyAction(s, 'p0', { type: 'flip' });
  const v = E.viewFor(s, 'p1');
  ok(v.me === 'p1' && v.spec === false, 'view biết mình là ai');
  for (const p of v.players) {
    ok(!('deck' in p) && !('pile' in p), 'view không lộ chồng bài của ' + p.id);
    ok(typeof p.deckCount === 'number' && typeof p.pileCount === 'number', 'view chỉ cho số lá');
  }
  ok(v.players[0].pileTop === s.players[0].pile[0], 'lá ngửa trên cùng thì công khai');
  const json = JSON.stringify(v);
  for (const p of s.players) for (const c of p.deck) {
    /* lá úp không xuất hiện trong view trừ khi trùng lá ngửa trên cùng */
    if (c !== v.players[0].pileTop) ok(!json.includes('"' + c + '"'), 'bài úp ' + c + ' không lộ trong view');
  }
  const spec = E.viewFor(s, 'khach-la');
  ok(spec.spec === true, 'người ngoài là người xem');
  ok(!E.applyAction(s, 'khach-la', { type: 'ring' }).ok, 'người xem không đập chuông được');
}
/* bot chỉ dùng thông tin công khai: đổi bài úp của người khác mà
   bot vẫn quyết định như cũ */
{
  const s = E.createGame(P(4), { seed: 77 });
  s.players[0].pile = ['chuoi:3'];
  s.players[1].pile = ['chuoi:2'];
  const a1 = botAction(s, 'p2', 'hard');
  s.players[0].deck.reverse();
  s.players[3].deck = s.players[3].deck.slice().reverse();
  const a2 = botAction(s, 'p2', 'hard');
  assert.deepEqual(a1, { type: 'ring' }); n++;
  assert.deepEqual(a2, a1); n++;
}
console.log('net.mjs: ' + n + ' kiểm tra đều qua ✅');
