// Test mạng Pha Màu — chạy: node test/net.mjs
// Serialize/deserialize, host/client áp cùng dãy action (qua JSON)
// ra cùng state, view giấu công thức/chén người khác/màu mẫu theo
// chế độ, bot không nhìn trộm chén người khác.
import { createGame, applyAction, viewFor, actors, serialize, deserialize } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({
  id: 'p' + i, name: 'Bot' + i, isBot: true, level: i % 2 ? 'easy' : 'hard',
}));

/* serialize vòng tròn */
{
  const s = createGame(P(4), { mode: 'blind', seed: 99, now: 0 });
  applyAction(s, 'p0', { type: 'drop', paint: 0, delta: 1, now: 1000 });
  const back = deserialize(serialize(s));
  ok(JSON.stringify(back) === JSON.stringify(s), 'serialize/deserialize giữ nguyên state');
  try { deserialize('{"players":[]}'); ok(false, 'state hỏng phải bị chặn'); } catch (e) { ok(true, 'state hỏng bị chặn'); }
}

/* host/client cùng dãy action -> cùng state, mọi chế độ */
for (const mode of ['look', 'name', 'memory', 'blind', 'hint']) {
  for (let trial = 0; trial < 3; trial++) {
    const opts = { mode, rounds: '3', seconds: '90', seed: 500 + trial * 31, now: 0 };
    const host = createGame(P(4), opts);
    const client = deserialize(serialize(createGame(P(4), opts)));
    /* gid ngẫu nhiên khác nhau là bình thường, còn lại phải khớp */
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
      ok(r1.ok === r2.ok, `${mode} trial ${trial}: host/client cùng kết quả action`);
      now += 700;
      steps++;
      if (now >= host.deadline && host.phase === 'mixing') {
        applyAction(host, pid, { type: 'timeup', now });
        applyAction(client, pid, { type: 'timeup', now });
      }
    }
    ok(host.phase === 'ended', `${mode} trial ${trial}: ván kết thúc`);
    ok(JSON.stringify(host) === JSON.stringify(client), `${mode} trial ${trial}: host/client cùng state cuối`);
  }
}

/* view giấu thông tin theo chế độ */
for (const mode of ['look', 'name', 'memory', 'blind', 'hint']) {
  const s = createGame(P(4), { mode, seed: 21, now: 5000 });
  applyAction(s, 'p1', { type: 'drop', paint: 0, delta: 1, now: 6000 });
  for (const p of s.players) {
    const v = viewFor(s, p.id);
    ok(!('recipe' in v), `${mode}: view ${p.id} không có công thức`);
    ok(v.reveal === null, `${mode}: view ${p.id} chưa lật kết quả`);
    ok(v.players.every(q => !('bowl' in q) && !('bowlRgb' in q)), `${mode}: view ${p.id} không lộ chén người khác`);
    if (mode === 'name') ok(v.targetRgb === null && v.targetName, 'name: chỉ tên màu');
    if (mode === 'blind') ok(v.you.bowlRgb === null, 'blind: giấu màu chén mình');
    if (mode === 'memory') ok(v.targetShowUntil === 9000, 'memory: mốc giấu mẫu +4s');
    if (mode === 'hint') ok((v.targetRgb !== null) === (p.id === s.hinterId), 'hint: chỉ người gợi ý thấy màu');
    if (mode === 'look') ok(v.targetRgb !== null && v.you.bowlRgb !== null, 'look: thấy mẫu và chén mình');
  }
  const spec = viewFor(s, 'khach-xem');
  ok(spec.spec && spec.you === null, mode + ': người xem không có chén');
}

/* bot không nhìn trộm: đổi chén người khác, quyết định bot giữ nguyên */
{
  const s = createGame(P(4), { mode: 'look', seed: 33, now: 0 });
  const before = botAction(s, 'p2', 'hard');
  s.prog.p0.bowl = [5, 5, 5, 1, 0];
  s.prog.p1.bowl = [0, 0, 0, 0, 9];
  s.prog.p3.total = 999;
  const after = botAction(s, 'p2', 'hard');
  ok(JSON.stringify(before) === JSON.stringify(after), 'bot không đọc chén/điểm người khác');
}

console.log(fail ? `net.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `net.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
