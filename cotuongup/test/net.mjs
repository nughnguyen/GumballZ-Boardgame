// Test mạng/serialize Cờ Úp — chạy: node test/net.mjs
import { createGame, applyAction, viewFor, actors, serialize, deserialize } from '../js/engine.js';
import { botAction, botMove } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = lv => [
  { id: 'p0', name: 'Bot Đỏ', isBot: true, level: lv },
  { id: 'p1', name: 'Bot Đen', isBot: true, level: lv },
];

/* host/client áp cùng dãy action qua JSON ra cùng state (ván máy Dễ trọn vẹn) */
{
  const host = createGame(P('easy'), { seed: 2024, now: 0 });
  const client = deserialize(serialize(host));
  let steps = 0;
  while (host.phase === 'playing' && steps < 900) {
    const pid = actors(host)[0];
    const a = botAction(host, pid, 'easy');
    ok(!!a, `bước ${steps}: bot có nước đi`);
    if (!a) break;
    const wire = JSON.parse(JSON.stringify({ ...a, now: steps }));
    const r1 = applyAction(host, pid, wire);
    const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
    ok(r1.ok && r2.ok, `bước ${steps}: host/client cùng nhận nước`);
    steps++;
  }
  ok(host.phase === 'ended', `ván kết thúc sau ${steps} nửa-nước (${host.endReason})`);
  ok(serialize(host) === serialize(client), 'host/client cùng state cuối');
  ok(host.winnerIds.join() === client.winnerIds.join(), 'cùng người thắng');
}

/* view giấu mặt quân úp + quân úp đã ăn, mọi ghế + người xem */
{
  const s = createGame(P('medium'), { seed: 99, now: 0 });
  for (let i = 0; i < 60 && s.phase === 'playing'; i++) {
    const pid = actors(s)[0];
    applyAction(s, pid, { ...botAction(s, pid, 'easy'), now: i });
    for (const viewer of ['p0', 'p1', 'spectator']) {
      const v = viewFor(s, viewer);
      ok(v.pieces.filter(p => !p.faceUp).every(p => p.type === null),
        `nước ${i}: view ${viewer} giấu mặt quân úp trên bàn`);
      ok(v.captured.every(c => !c.wasHidden || c.type === null || c.by === viewer),
        `nước ${i}: view ${viewer} chỉ thấy quân úp mình ăn`);
      const wire = JSON.stringify(v);
      ok(!wire.includes('"seed"'), `nước ${i}: view ${viewer} không lộ seed xáo quân`);
    }
  }
  ok(s.moveNo >= 40, 'đã đi đủ sâu để kiểm tra giấu thông tin');
}

/* bot không nhìn trộm: hoán vị mặt thật các quân úp cùng bên,
   nước bot chọn không đổi (view công khai y hệt) */
for (const lv of ['easy', 'medium', 'hard']) {
  const s = createGame(P(lv), { seed: 777, now: 0 });
  for (let i = 0; i < 24 && s.phase === 'playing'; i++) {
    const pid = actors(s)[0];
    applyAction(s, pid, { ...botAction(s, pid, 'easy'), now: i });
  }
  const pid = actors(s)[0];
  const before = botMove(s, pid, lv);
  const clone = deserialize(serialize(s));
  for (const side of [0, 1]) {
    const hidden = clone.pieces.filter(p => p.side === side && !p.faceUp);
    const types = hidden.map(p => p.type).reverse();
    hidden.forEach((p, i) => { p.type = types[i]; });
  }
  /* quân úp đã ăn mà bot không biết mặt cũng hoán vị */
  const unknownCaps = clone.captured.filter(c => c.wasHidden && c.knownBy !== pid);
  const capTypes = unknownCaps.map(c => c.type).reverse();
  unknownCaps.forEach((c, i) => { c.type = capTypes[i]; });
  ok(JSON.stringify(viewFor(s, pid)) === JSON.stringify(viewFor(clone, pid)),
    `${lv}: view công khai không đổi sau hoán vị mặt úp`);
  const after = botMove(clone, pid, lv);
  ok(JSON.stringify(before) === JSON.stringify(after), `${lv}: bot chọn cùng nước, không nhìn trộm nắp`);
}

/* deserialize từ chối state hỏng */
{
  let threw = 0;
  for (const bad of ['{}', '{"players":[]}', 'null']) {
    try { deserialize(bad); } catch (e) { threw++; }
  }
  ok(threw === 3, 'deserialize từ chối state không hợp lệ');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
