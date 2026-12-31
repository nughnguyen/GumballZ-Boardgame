// Test mạng Rạp Phim — chạy: node test/net.mjs
// Serialize/deserialize, host/client áp cùng dãy action (qua JSON,
// kèm mốc now) ra cùng state đồng bộ, view công khai, bot khán giả
// chỉ react/say/vote (không bịa video, không điều khiển chiếu).
import { createGame, applyAction, viewFor, positionAt, serialize, deserialize } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: i > 0, level: 'hard',
}));
const ID = 'dQw4w9WgXcQ', ID2 = 'aqz-KE-bpKQ';

/* serialize vòng tròn */
{
  const s = createGame(P(4), { now: 0 });
  applyAction(s, 'p0', { type: 'setVideo', url: ID, now: 1000 });
  applyAction(s, 'p1', { type: 'queue', url: ID2, now: 2000 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  try { deserialize('{"players":[]}'); ok(false, 'state hỏng phải bị chặn'); } catch (e) { ok(true, 'state hỏng bị chặn'); }
}

/* host/client cùng dãy action -> cùng state + cùng mốc đồng bộ */
for (const control of ['host', 'all']) {
  const opts = { control, now: 0 };
  const host = createGame(P(6), opts);
  const client = deserialize(serialize(createGame(P(6), opts)));
  host.gid = client.gid = 'g-test';
  const script = [
    ['p0', { type: 'setVideo', url: ID, title: 'Phim một', now: 1000 }],
    ['p1', { type: 'queue', url: ID2, title: 'Phim hai', now: 2000 }],
    ['p2', { type: 'react', emoji: '🍿', now: 3000 }],
    ['p3', { type: 'say', phrase: 1, now: 4000 }],
    ['p0', { type: 'pause', now: 11000 }],
    ['p0', { type: 'seek', position: 120, now: 12000 }],
    ['p0', { type: 'play', now: 13000 }],
    ['p4', { type: 'vote', queueId: 'q1', now: 14000 }],
    ['p0', { type: 'next', now: 20000 }],
    ['p5', { type: 'react', emoji: '🔥', now: 21000 }],
    ['p0', { type: 'close', now: 30000 }],
  ];
  for (const [pid, a] of script) {
    const wire = JSON.parse(JSON.stringify(a));
    const r1 = applyAction(host, pid, wire);
    const r2 = applyAction(client, pid, JSON.parse(JSON.stringify(wire)));
    ok(r1.ok === r2.ok && r1.ok, `${control}: action ${a.type} cùng kết quả`);
    ok(positionAt(host, 25000) === positionAt(client, 25000), `${control}: mốc đồng bộ khớp sau ${a.type}`);
  }
  ok(JSON.stringify(host) === JSON.stringify(client), `${control}: host/client cùng state cuối`);
  ok(host.phase === 'ended' && host.playedCount === 2, `${control}: đã chiếu 2 video rồi đóng rạp`);
}

/* view công khai, không lộ nội bộ */
{
  const s = createGame(P(3), { now: 0 });
  applyAction(s, 'p0', { type: 'setVideo', url: ID, now: 0 });
  const v = viewFor(s, 'p1');
  ok(v.videoId === ID && v.hostId === 'p0' && v.players.length === 3, 'view có video/chủ rạp/ghế');
  ok(!('prog' in v) && !('seed' in v), 'view không lộ prog/seed nội bộ');
  ok(v.queue.length === 0 && Array.isArray(v.feed), 'view có hàng chờ + feed');
}

/* bot khán giả: chỉ react/say/vote/null, không bao giờ chiếu/đề xuất */
{
  for (const withVideo of [false, true]) {
    const s = createGame(P(8), { now: 0 });
    if (withVideo) {
      applyAction(s, 'p0', { type: 'setVideo', url: ID, now: 0 });
      applyAction(s, 'p1', { type: 'queue', url: ID2, now: 1000 });
    }
    let now = 10000;
    for (let step = 0; step < 300; step++) {
      const pid = 'p' + (1 + (step % 7));
      const a = botAction(s, pid);
      if (!a) continue;
      ok(['react', 'say', 'vote'].includes(a.type), `bot chỉ react/say/vote (thấy ${a.type})`);
      const r = applyAction(s, pid, { ...a, now });
      ok(r.ok || /chậm/.test(r.reason || ''), `bot action hợp lệ: ${a.type} ${r.reason || ''}`);
      now += 15000;
    }
    ok(s.videoId === (withVideo ? ID : null), 'bot không tự đổi video');
    ok(s.phase === 'watching', 'bot không đóng rạp');
  }
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
