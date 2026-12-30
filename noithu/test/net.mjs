// Test lớp mạng Nối Thú — chạy: node test/net.mjs
// serialize/deserialize, host/client áp cùng dãy action (qua JSON)
// ra cùng state, view giấu bàn người khác, bot không nhìn trộm.
import { createGame, applyAction, viewFor, serialize, deserialize, findMove, actors } from '../js/engine.js';
import { botAction, botDelay } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0, level: i % 2 ? 'easy' : 'hard' }));

/* serialize vòng tròn */
{
  const s = createGame(P(3), { difficulty: 'medium', seed: 99, now: 0 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  let threw = false;
  try { deserialize('{"players":[]}'); } catch (e) { threw = true; }
  ok(threw, 'deserialize state hỏng thì ném lỗi');
}

/* host/client cùng dãy action qua JSON -> cùng state */
for (let trial = 0; trial < 12; trial++) {
  const players = P(2 + (trial % 4));
  const host = createGame(players, { difficulty: ['easy', 'medium', 'hard'][trial % 3], seed: 1000 + trial, now: 0 });
  const client = deserialize(serialize(host));
  let now = 0;
  for (let step = 0; step < 120 && host.phase === 'playing'; step++) {
    now += 1500;
    const ids = actors(host);
    if (!ids.length) break;
    const pid = ids[step % ids.length];
    let a;
    if (step % 17 === 5) a = { type: 'hint', now };
    else if (step % 23 === 7) a = { type: 'shuffle', now };
    else {
      const mv = findMove(host.prog[pid].board, host.cols, host.rows);
      if (!mv) continue;
      a = { type: 'match', a: mv.a, b: mv.b, now };
    }
    const wire = JSON.parse(JSON.stringify(a));
    const r1 = applyAction(host, pid, wire);
    const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
    ok(r1.ok === r2.ok, `trial ${trial} bước ${step}: host/client cùng kết quả action`);
  }
  /* gid/startedAt giống nhau vì client chép từ host; so phần luật */
  const strip = s => JSON.stringify({ ...s, log: undefined });
  ok(strip(host) === strip(client), `trial ${trial}: host/client cùng state sau dãy action`);
}

/* view giấu bàn + gợi ý của người khác, chỉ lộ tiến độ */
{
  const s = createGame(P(3), { difficulty: 'easy', seed: 5, now: 0 });
  applyAction(s, 'p1', { type: 'hint', now: 1000 });
  const v = viewFor(s, 'p0');
  ok(v.you.board.length === 48, 'view có bàn của mình');
  ok(v.players.every(p => !('board' in p) && !('hint' in p)), 'view không chứa bàn/gợi ý của ai trong players');
  ok(!JSON.stringify(v.players).includes(JSON.stringify(s.prog.p1.hint)), 'gợi ý của p1 không lộ trong view của p0');
  const spec = viewFor(s, 'khach');
  ok(spec.spec === true && spec.you === null, 'người xem không có bàn riêng');
  ok(spec.players.length === 3, 'người xem vẫn thấy tiến độ mọi người');
}

/* bot chỉ dùng bàn của mình: đổi bàn người khác, quyết định không đổi */
for (let trial = 0; trial < 10; trial++) {
  const s = createGame(P(4), { difficulty: 'medium', seed: 50 + trial, now: 0 });
  const before = botAction(s, 'p2', 'hard');
  /* phá bàn của mọi người khác */
  for (const p of s.players) {
    if (p.id === 'p2') continue;
    s.prog[p.id].board = s.prog[p.id].board.map(() => -1);
    s.prog[p.id].cleared = 999;
    s.prog[p.id].score = 99999;
  }
  const after = botAction(s, 'p2', 'hard');
  ok(JSON.stringify(before) === JSON.stringify(after), `trial ${trial}: bot không nhìn bàn người khác`);
  ok(before && before.type === 'match', `trial ${trial}: bot nối được một cặp`);
  const pr = s.prog.p2;
  ok(pr.board[before.a] === pr.board[before.b] && pr.board[before.a] >= 0, `trial ${trial}: cặp bot chọn cùng loài`);
}
{
  const s = createGame(P(2), { difficulty: 'easy', seed: 8, now: 0 });
  ok(botDelay(s, 'p1') > 0, 'botDelay dương');
  s.phase = 'ended';
  ok(botAction(s, 'p1') === null, 'ván xong bot không hành động');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra THẤT BẠI ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
