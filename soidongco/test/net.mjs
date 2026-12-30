// Test mạng/serialize Sói Đồng Cỏ: node test/net.mjs
import assert from 'node:assert';
import * as E from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'Người ' + i, isBot: i > 0, level: i % 2 ? 'easy' : 'hard' }));

/* serialize/deserialize giữ nguyên trạng thái và chơi tiếp được */
{
  const s = E.createGame(P(5), { seed: 123 });
  for (let i = 0; i < 30 && s.phase !== 'ended'; i++) {
    const pid = E.actors(s)[0];
    const a = botAction(s, pid, 'hard') || { type: 'next' };
    E.applyAction(s, pid, a);
  }
  const restored = E.deserialize(E.serialize(s));
  assert.deepEqual(restored, s); n++;
  assert.throws(() => E.deserialize('{"players":[]}'), /không hợp lệ/); n++;
  assert.throws(() => E.deserialize('null'), /không hợp lệ/); n++;
}
/* host và client áp cùng dãy hành động (kể cả qua JSON) cho cùng
   trạng thái — điều kiện để phòng online đồng bộ */
{
  const host = E.createGame(P(6), { seed: 999 });
  const client = E.deserialize(E.serialize(host));
  let steps = 0;
  while (host.phase !== 'ended' && steps < 500) {
    steps++;
    const pid = E.actors(host)[0];
    const action = botAction(host, pid, host.players.find(p => p.id === pid).level) || { type: 'next' };
    const r1 = E.applyAction(host, pid, JSON.parse(JSON.stringify(action)));
    const r2 = E.applyAction(client, pid, JSON.parse(JSON.stringify(action)));
    assert.equal(r1.ok, r2.ok, 'host/client cùng chấp nhận hành động'); n++;
    if (steps % 10 === 0) { assert.deepEqual(client, host); n++; }
  }
  assert.deepEqual(client, host); n++;
  ok(host.phase === 'ended' && steps > 20, 'ván chạy tới kết thúc qua ' + steps + ' hành động');
}
/* view giấu lá trên trán của chính mình + thứ tự chồng bài */
{
  const s = E.createGame(P(4), { seed: 55 });
  for (const p of s.players) {
    const v = E.viewFor(s, p.id);
    const mine = v.players.find(x => x.id === p.id);
    ok(mine.card === null, 'view của ' + p.id + ' giấu lá của chính mình');
    for (const q of v.players) {
      if (q.id !== p.id) ok(q.card === s.players.find(x => x.id === q.id).card, p.id + ' thấy lá của ' + q.id);
    }
    ok(!('deck' in v) && typeof v.deckCount === 'number', 'view chỉ cho số lá chồng bài');
    ok(v.reveal === null, 'chưa lật bài thì không có chi tiết tổng');
  }
  const spec = E.viewFor(s, 'khach-la');
  ok(spec.spec === true, 'người ngoài là người xem');
  ok(!E.applyAction(s, 'khach-la', { type: 'bid', value: 1 }).ok, 'người xem không hô được');
  /* lật bài xong thì thấy hết */
  s.players.forEach((p, i) => { p.card = ['10', '5', '3', '1'][i]; });
  s.turn = 'p0';
  E.applyAction(s, 'p0', { type: 'bid', value: 99 });
  E.applyAction(s, 'p1', { type: 'challenge' });
  const v = E.viewFor(s, 'p0');
  ok(v.players[0].card === '10' && v.reveal.total === 19, 'lật bài xong thấy lá mình + tổng');
}
/* chơi chung máy: view chứa đủ lá để giao diện che theo lượt
   (ngoại lệ đã ghi trong engine) */
{
  const players = P(3);
  players[1].local = true;
  const s = E.createGame(players, { seed: 56 });
  const v = E.viewFor(s, 'p0');
  ok(v.players.every(p => p.card != null), 'chung máy: view có đủ lá để che/mở theo lượt');
}
/* bot không nhìn trộm lá của mình: đổi lá của bot, quyết định y hệt */
{
  for (const level of ['hard', 'easy']) {
    const s = E.createGame(P(5), { seed: 77 });
    s.players.forEach((p, i) => { p.card = ['10', '5', '3', '-5', 'moon'][i]; });
    s.turn = 'p2';
    s.bid = { value: 12, pid: 'p1' };
    const a1 = botAction(s, 'p2', level);
    s.players[2].card = '20';
    const a2 = botAction(s, 'p2', level);
    s.players[2].card = '-10';
    const a3 = botAction(s, 'p2', level);
    assert.deepEqual(a2, a1, level + ': đổi lá bot thành 20, quyết định không đổi'); n++;
    assert.deepEqual(a3, a1, level + ': đổi lá bot thành -10, quyết định không đổi'); n++;
  }
  /* bot thấy bàn toàn lá to thì hô cao; bàn toàn lá âm thì hô thấp/bắt */
  const s = E.createGame(P(4), { seed: 78 });
  s.players.forEach((p, i) => { p.card = ['0', '20', '15', '10'][i]; });
  s.turn = 'p0'; s.bid = null;
  const a = botAction(s, 'p0', 'hard');
  ok(a.type === 'bid' && a.value >= 40, 'thấy 20+15+10 thì hô cao (' + a.value + ')');
  s.players.forEach((p, i) => { p.card = ['0', '-10', '-5', '0'][i]; });
  s.bid = { value: 10, pid: 'p3' };
  const b = botAction(s, 'p0', 'hard');
  ok(b.type === 'challenge', 'thấy toàn lá âm mà bị hô 10 thì hô SÓI');
}
console.log('net.mjs: ' + n + ' kiểm tra đều qua ✅');
