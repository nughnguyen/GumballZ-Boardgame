// Test luật Đoán Thợ Săn Khổng Lồ — chạy: node test/rules.mjs
import {
  ATTRS, ROSTER, MAX_GUESSES, compareGuess, consistentCandidates,
  searchRoster, findEntry, dailyTarget, dailyIndex,
  createGame, applyAction, viewFor, actors,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));

/* dữ liệu */
ok(ROSTER.length === 40, 'danh sách 40 nhân vật');
ok(new Set(ROSTER.map(r => r.name)).size === ROSTER.length, 'tên không trùng');
ok(ROSTER.every(r => ATTRS.every(a => r[a.key] !== undefined && r[a.key] !== '')), 'mọi nhân vật đủ thuộc tính');
ok(MAX_GUESSES === 8, '8 lượt đoán');

/* phản hồi */
{
  const t = ROSTER[10];
  const same = compareGuess(t, t);
  ok(same.every(f => f.result === 'eq'), 'đoán đúng người: mọi thuộc tính khớp');
  for (const a of ATTRS.filter(x => x.type === 'num')) {
    const hi = { ...t, [a.key]: t[a.key] + 50 };
    const lo = { ...t, [a.key]: t[a.key] - 50 };
    ok(compareGuess(hi, t).find(f => f.key === a.key).result === 'down', a.label + ': đoán cao hơn đáp án thì ↓');
    ok(compareGuess(lo, t).find(f => f.key === a.key).result === 'up', a.label + ': đoán thấp hơn đáp án thì ↑');
    const near = { ...t, [a.key]: t[a.key] + 1 };
    ok(compareGuess(near, t).find(f => f.key === a.key).close === true, a.label + ': lệch 1 là gần đúng');
  }
  for (const a of ATTRS.filter(x => x.type === 'cat')) {
    const other = ROSTER.find(r => r[a.key] !== t[a.key]);
    ok(compareGuess(other, t).find(f => f.key === a.key).result === 'ne', a.label + ': khác thì ≠');
  }
}
/* tìm kiếm không dấu + ứng viên khớp */
ok(findEntry(ROSTER[0].name.toUpperCase()) === ROSTER[0], 'tìm tên không phân biệt hoa thường');
ok(searchRoster(ROSTER[3].name.split(' ')[0]).some(r => r.name === ROSTER[3].name), 'gợi ý tìm theo tên');
ok(!findEntry('Người Không Có Thật XYZ'), 'tên lạ không có trong danh sách');
{
  const target = ROSTER[7];
  const g = ROSTER[0].name === target.name ? ROSTER[1] : ROSTER[0];
  const guesses = [{ name: g.name, feedback: compareGuess(g, target) }];
  const cands = consistentCandidates(guesses);
  ok(cands.some(c => c.name === target.name), 'ứng viên khớp luôn chứa đáp án');
  ok(!cands.some(c => c.name === g.name), 'ứng viên khớp loại người đã đoán');
  ok(cands.length < ROSTER.length, 'một lượt đoán đã thu hẹp ứng viên: ' + cands.length);
}
/* nhân vật hôm nay */
ok(dailyTarget('2026-12-31').name === dailyTarget('2026-12-31').name, 'cùng ngày cùng đề');
ok(dailyIndex('2026-12-31') >= 0 && dailyIndex('2026-12-31') < ROSTER.length, 'chỉ số hôm nay hợp lệ');
{
  const s = createGame(P(1), { daily: '2026-12-31', seed: 5, now: 0 });
  ok(s.roundsTotal === 1, 'hôm nay chỉ 1 vòng');
  ok(ROSTER[s.targetIndex].name === dailyTarget('2026-12-31').name, 'đáp án hôm nay khớp dailyTarget');
}

/* đoán đúng / sai / trùng / lạ */
{
  const s = createGame(P(2), { rounds: '3', seconds: '150', seed: 42, now: 0 });
  const target = ROSTER[s.targetIndex];
  const wrong = ROSTER.find(r => r.name !== target.name);
  ok(!applyAction(s, 'p0', { type: 'guess', name: 'Ai Đó Lạ Hoắc', now: 1000 }).ok, 'đoán tên lạ bị chặn');
  const r1 = applyAction(s, 'p0', { type: 'guess', name: wrong.name, now: 1000 });
  ok(r1.ok && !r1.correct && s.prog.p0.guesses.length === 1, 'đoán sai tính 1 lượt');
  ok(s.prog.p0.guesses[0].feedback.length === ATTRS.length, 'phản hồi đủ thuộc tính');
  ok(!applyAction(s, 'p0', { type: 'guess', name: wrong.name, now: 1000 }).ok, 'đoán trùng bị chặn');
  const v = viewFor(s, 'p0');
  ok(v.target === null && v.reveal === null, 'view giấu đáp án khi đang đoán');
  ok(v.players.every(p => !('guesses' in p)), 'view giấu lượt đoán người khác');
  ok(v.you.candidatesLeft >= 1, 'đếm ứng viên còn khớp');
  const r2 = applyAction(s, 'p0', { type: 'guess', name: target.name, now: 2000 });
  ok(r2.ok && r2.correct && s.prog.p0.solvedIn === 2, 'đoán đúng ở lượt 2');
  ok(!applyAction(s, 'p0', { type: 'guess', name: wrong.name, now: 2000 }).ok, 'xong vòng rồi không đoán nữa');
  ok(s.phase === 'guessing', 'chưa lật khi còn người chưa xong');
  /* p1 đoán đúng lượt 1 nhưng sau p0: p0 vẫn là người đầu tiên */
  applyAction(s, 'p1', { type: 'guess', name: target.name, now: 3000 });
  ok(s.phase === 'reveal', 'cả phòng xong thì lật kết quả');
  ok(viewFor(s, 'p0').target.name === target.name, 'lật kết quả hiện đáp án');
  const rows = Object.fromEntries(s.reveal.rows.map(r => [r.id, r]));
  ok(rows.p0.points === 80 + 10, 'đúng lượt 2 + thưởng đầu tiên = 90: ' + rows.p0.points);
  ok(rows.p1.points === 90, 'đúng lượt 1 không thưởng = 90: ' + rows.p1.points);
  ok(applyAction(s, 'p0', { type: 'next', now: 4000 }).ok && s.round === 2, 'sang vòng 2');
  ok(ROSTER[s.targetIndex].name !== target.name, 'vòng mới đáp án khác (không lặp)');
}
/* hết 8 lượt / bỏ cuộc */
{
  const s = createGame(P(2), { rounds: '1', seed: 7, now: 0 });
  const target = ROSTER[s.targetIndex];
  const wrongs = ROSTER.filter(r => r.name !== target.name).slice(0, 8);
  for (const w of wrongs) applyAction(s, 'p0', { type: 'guess', name: w.name, now: 1000 });
  ok(s.prog.p0.done && !s.prog.p0.solved, 'hết 8 lượt chưa ra thì xong vòng');
  ok(applyAction(s, 'p1', { type: 'giveup', now: 1000 }).ok, 'bỏ cuộc được');
  ok(s.phase === 'reveal', 'cả phòng xong thì lật');
  ok(s.reveal.rows.every(r => r.points === 0), 'không đoán ra: 0 điểm');
  applyAction(s, 'p0', { type: 'next', now: 2000 });
  ok(s.phase === 'ended' && actors(s).length === 0, 'hết vòng thì kết thúc ván');
  ok(s.final.summary.p0.solved === 0 && s.final.summary.p0.rounds === 1, 'summary đúng');
}
/* hết giờ */
{
  const s = createGame(P(2), { rounds: '1', seconds: '90', seed: 9, now: 0 });
  const r = applyAction(s, 'p0', { type: 'guess', name: ROSTER[0].name, now: 91000 });
  ok(r.ok && r.timeup && s.phase === 'reveal', 'hết giờ tự lật kết quả');
  ok(s.reveal.reason === 'timeup', 'lý do hết giờ');
}
/* solo điểm tối đa + giới hạn người */
{
  const s = createGame(P(1), { rounds: '1', seed: 11, now: 0 });
  applyAction(s, 'p0', { type: 'guess', name: ROSTER[s.targetIndex].name, now: 1000 });
  ok(s.phase === 'reveal' && s.reveal.rows[0].points === 90, 'solo đúng lượt 1 = 90 (không thưởng đua)');
  ok(s.final === null, 'chưa kết thúc trước next');
  applyAction(s, 'p0', { type: 'next', now: 2000 });
  ok(s.winnerIds.includes('p0') && s.final.summary.p0.bestGuesses === 1, 'solo thắng + bestGuesses');
}
ok(createGame(P(16), { seed: 1, now: 0 }).players.length === 16, 'tối đa 16 người');
try { createGame(P(17), { seed: 1, now: 0 }); ok(false, '17 người phải bị chặn'); } catch (e) { ok(true, '17 người bị chặn'); }

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
