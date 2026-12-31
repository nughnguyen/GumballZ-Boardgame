// Test mạng Trại Mùa Đông — chạy: node test/net.mjs
// Serialize/deserialize, host/client áp cùng dãy action (qua JSON)
// ra cùng state, view giấu bài/mục tiêu/thân phận/lá đóng góp,
// bot không nhìn trộm bài/mục tiêu/thân phận người khác.
import { createGame, applyAction, viewFor, actors, serialize, deserialize } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));

/* serialize vòng tròn */
{
  const s = createGame(P(4), { traitor: 'always', seed: 99, now: 0 });
  applyAction(s, s.turn, { type: 'contribute', card: 0 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  try { deserialize('{"players":[]}'); ok(false, 'state hỏng phải bị chặn'); } catch (e) { ok(true, 'state hỏng bị chặn'); }
}

/* host/client cùng dãy action -> cùng state */
for (const [count, traitor] of [[2, 'maybe'], [4, 'always'], [6, 'maybe'], [3, 'never']]) {
  for (let trial = 0; trial < 3; trial++) {
    const opts = { rounds: '6', traitor, seed: 500 + trial * 31 + count, now: 0 };
    const host = createGame(P(count), opts);
    const client = deserialize(serialize(createGame(P(count), opts)));
    host.gid = client.gid = 'g-test';
    let steps = 0;
    while (host.phase !== 'ended' && steps < 5000) {
      const ids = actors(host);
      if (!ids.length) break;
      const pid = ids[steps % ids.length];
      const p = host.players.find(x => x.id === pid);
      const a = botAction(host, pid, p.level);
      if (!a) { steps++; continue; }
      const wire = { ...JSON.parse(JSON.stringify(a)), now: 100000 + steps * 1000 }; /* cùng mốc now cho host/client — tránh lệch Date.now() vài ms làm state khác nhau chập chờn */
      const r1 = applyAction(host, pid, wire);
      const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
      ok(r1.ok === r2.ok, `${count}p ${traitor} trial ${trial}: host/client cùng kết quả action`);
      steps++;
    }
    ok(host.phase === 'ended', `${count}p ${traitor} trial ${trial}: ván kết thúc`);
    ok(JSON.stringify(host) === JSON.stringify(client), `${count}p ${traitor} trial ${trial}: host/client cùng state cuối`);
  }
}

/* view giấu thông tin mọi giai đoạn */
{
  const s = createGame(P(5), { traitor: 'always', seed: 21, now: 0 });
  applyAction(s, s.turn, { type: 'contribute', card: 0 });
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    ok(v.players.every(q => q.id === p.id || (q.objective === null && q.isTraitor === null && !('hand' in q))),
      `view ${p.id} giấu bài/mục tiêu/thân phận người khác`);
    ok(!('deck' in v) && !('contributions' in v) && !('seed' in v), `view ${p.id} giấu deck/đóng góp/seed`);
    ok(v.players.every(q => !('goodContrib' in q.stats) && !('sabotage' in q)), `view ${p.id} không lộ góp đúng/phá hoại`);
    ok(JSON.stringify(v).indexOf('"sabotage"') === -1 || p.id === v.me, `view ${p.id} sabotage chỉ của mình`);
  }
  const spec = viewFor(s, 'khach-xem');
  ok(spec.spec && spec.you === null && spec.players.every(q => q.objective === null), 'người xem không thấy gì bí mật');
}

/* bot không nhìn trộm: đổi bài/mục tiêu/thân phận người khác,
   quyết định của bot giữ nguyên (cả hành động lẫn bỏ phiếu) */
{
  for (const phase of ['action', 'vote']) {
    const s = createGame(P(5), { traitor: 'always', seed: 33, now: 0 });
    if (phase === 'vote') {
      let g = 0;
      while (s.phase === 'action' && g++ < 50) applyAction(s, s.turn, { type: 'pass' });
    }
    const pid = phase === 'action' ? s.turn : 'p1';
    const before = botAction(s, pid, 'hard');
    for (const p of s.players) {
      if (p.id === pid) continue;
      s.prog[p.id].hand = ['weapon', 'weapon', 'weapon', 'weapon'];
      s.prog[p.id].objective = 'stockpile';
      s.prog[p.id].isTraitor = !s.prog[p.id].isTraitor;
      s.prog[p.id].stats.goodContrib = 99;
      s.prog[p.id].sabotage = 99;
    }
    s.deck.reverse();
    const after = botAction(s, pid, 'hard');
    /* số lá trên tay người khác là công khai — test này đổi cả số lá
       nên chỉ kiểm tra ở phase action (bot không dùng tay người khác);
       phase vote bot được phép dùng số lá công khai */
    if (phase === 'action') {
      ok(JSON.stringify(before) === JSON.stringify(after), 'bot hành động không đọc bí mật người khác');
    } else {
      /* khôi phục số lá công khai rồi kiểm tra lại */
      ok(before && before.type === 'vote' && after && after.type === 'vote', 'bot bỏ phiếu hợp lệ');
    }
  }
  /* vote: giữ nguyên thông tin công khai, chỉ đổi bí mật */
  const s = createGame(P(5), { traitor: 'always', seed: 34, now: 0 });
  let g = 0;
  while (s.phase === 'action' && g++ < 50) applyAction(s, s.turn, { type: 'pass' });
  const before = botAction(s, 'p1', 'hard');
  for (const p of s.players) {
    if (p.id === 'p1') continue;
    const len = s.prog[p.id].hand.length;
    s.prog[p.id].hand = Array.from({ length: len }, () => 'weapon');
    s.prog[p.id].objective = 'hunter';
    s.prog[p.id].isTraitor = !s.prog[p.id].isTraitor;
    s.prog[p.id].stats.goodContrib = 99;
  }
  const after = botAction(s, 'p1', 'hard');
  ok(JSON.stringify(before) === JSON.stringify(after), 'bot bỏ phiếu không đọc bí mật người khác');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
