// Test luật Gấp Giấy — chạy: node test/rules.mjs
import {
  SHAPES, foldScore, createGame, applyAction, viewFor, actors, shapeOf,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));

/* hình + bước */
ok(SHAPES.length >= 6, 'ít nhất 6 hình gấp');
ok(SHAPES.every(sh => sh.steps.length >= 5 && sh.steps.length <= 7), 'mỗi hình 5–7 bước');
ok(SHAPES.every(sh => sh.steps.every(st => st.label && st.from.every(v => v >= 0 && v <= 100) && st.to.every(v => v >= 0 && v <= 100))), 'toạ độ bước trong tờ giấy 0–100');
ok(['meo', 'tho', 'maybay', 'hac', 'thuyen', 'hoa'].every(id => SHAPES.some(sh => sh.id === id)), 'đủ mèo/thỏ/máy bay/hạc/thuyền/hoa');

/* điểm nếp gấp */
ok(foldScore(0) === 100 && foldScore(2) === 100, 'lệch <=2 được 100');
ok(foldScore(12) === 80, 'lệch 12 được 80');
ok(foldScore(52) === 0 && foldScore(200) === 0, 'lệch quá xa 0 điểm');
ok(foldScore(5) > foldScore(20), 'càng chính xác càng nhiều điểm');

/* gấp đúng thứ tự + hoàn thành + lật kết quả */
{
  const s = createGame(P(2), { rounds: '5', seconds: '60', seed: 7, now: 0 });
  const sh = shapeOf(s.shapeId);
  ok(s.phase === 'folding' && s.round === 1, 'bắt đầu vòng 1 đang gấp');
  ok(!applyAction(s, 'p0', { type: 'fold', step: 1, x: 50, y: 50, now: 1000 }).ok, 'nhảy bước bị chặn');
  ok(!applyAction(s, 'p0', { type: 'fold', step: 0, x: NaN, y: 50, now: 1000 }).ok, 'điểm gấp NaN bị chặn');
  /* p0 gấp hoàn hảo mọi bước, hoàn thành lúc 10s/60s */
  sh.steps.forEach((st, i) => {
    const r = applyAction(s, 'p0', { type: 'fold', step: i, x: st.to[0], y: st.to[1], now: 1000 + i * 1000 });
    ok(r.ok && r.score === 100, 'bước ' + i + ' gấp trúng đích 100');
  });
  ok(!applyAction(s, 'p0', { type: 'fold', step: sh.steps.length, x: 50, y: 50, now: 9000 }).ok, 'gấp thừa bước bị chặn');
  ok(applyAction(s, 'p0', { type: 'finish', now: 10000 }).ok, 'hoàn thành');
  ok(!applyAction(s, 'p0', { type: 'finish', now: 11000 }).ok, 'hoàn thành hai lần bị chặn');
  ok(s.phase === 'folding', 'chưa lật khi còn người chưa xong');
  ok(applyAction(s, 'p1', { type: 'finish', now: 12000 }).ok, 'p1 nộp giấy trắng');
  ok(s.phase === 'reveal', 'cả bàn xong thì lật kết quả');
  const row0 = s.reveal.rows.find(r => r.id === 'p0');
  const row1 = s.reveal.rows.find(r => r.id === 'p1');
  ok(row0.accuracy === 100, 'chính xác 100%');
  ok(row0.speedBonus === Math.round(20 * 50000 / 60000), 'thưởng tốc độ theo thời gian còn lại: ' + row0.speedBonus);
  ok(row0.score === 80 + row0.speedBonus, 'điểm vòng = 80% chính xác + tốc độ');
  ok(row1.score === 0 && row1.accuracy === 0, 'giấy trắng 0 điểm, không thưởng tốc độ');
  ok(applyAction(s, 'p0', { type: 'next', now: 20000 }).ok && s.round === 2 && s.phase === 'folding', 'sang vòng 2');
}
/* nộp sớm thiếu bước: bước chưa gấp tính 0, không thưởng tốc độ */
{
  const s = createGame(P(1), { seconds: '60', seed: 3, now: 0 });
  const sh = shapeOf(s.shapeId);
  applyAction(s, 'p0', { type: 'fold', step: 0, x: sh.steps[0].to[0], y: sh.steps[0].to[1], now: 1000 });
  applyAction(s, 'p0', { type: 'finish', now: 2000 });
  ok(s.phase === 'reveal', 'một mình nộp là lật luôn');
  ok(s.reveal.rows[0].accuracy === Math.round(100 / sh.steps.length), 'thiếu bước kéo chính xác xuống');
  ok(s.reveal.rows[0].speedBonus === 0, 'thiếu bước không thưởng tốc độ');
}
/* hết giờ tự chấm phần đã gấp */
{
  const s = createGame(P(2), { seconds: '45', seed: 9, now: 0 });
  const sh = shapeOf(s.shapeId);
  applyAction(s, 'p0', { type: 'fold', step: 0, x: sh.steps[0].to[0], y: sh.steps[0].to[1], now: 1000 });
  const r = applyAction(s, 'p1', { type: 'fold', step: 0, x: 50, y: 50, now: 46000 });
  ok(r.ok && r.timeup && s.phase === 'reveal', 'hết giờ tự lật kết quả');
  ok(s.reveal.rows.find(x => x.id === 'p0').stepsDone === 1, 'chấm phần đã gấp');
  ok(s.reveal.rows.every(x => x.speedBonus === 0), 'hết giờ không thưởng tốc độ');
}
/* view giấu giấy người khác tới lúc lật */
{
  const s = createGame(P(3), { seed: 11, now: 0 });
  const sh = shapeOf(s.shapeId);
  applyAction(s, 'p1', { type: 'fold', step: 0, x: sh.steps[0].to[0], y: sh.steps[0].to[1], now: 1000 });
  const v = viewFor(s, 'p0');
  ok(v.shape.id === s.shapeId && v.shape.steps.length === sh.steps.length, 'đề hình chung ai cũng thấy');
  ok(v.players.every(p => !('folds' in p)), 'view không lộ nếp gấp người khác');
  ok(v.players.find(p => p.id === 'p1').step === 1, 'chỉ thấy người khác gấp tới bước mấy');
  ok(v.reveal === null, 'chưa lật thì không có reveal');
  ok(v.you.folds.length === 0, 'giấy của mình thấy được');
  const spec = viewFor(s, 'khach-xem');
  ok(spec.spec && spec.you === null, 'người xem không có giấy');
}
/* hình không trùng trong 5 vòng + seed xác định */
{
  const a = createGame(P(1), { rounds: '5', seed: 42, now: 0 });
  const b = createGame(P(1), { rounds: '5', seed: 42, now: 0 });
  const shapesA = [], shapesB = [];
  let now = 1000;
  for (let round = 0; round < 5; round++) {
    shapesA.push(a.shapeId); shapesB.push(b.shapeId);
    applyAction(a, 'p0', { type: 'finish', now });
    applyAction(b, 'p0', { type: 'finish', now });
    applyAction(a, 'p0', { type: 'next', now: now += 1000 });
    applyAction(b, 'p0', { type: 'next', now });
  }
  ok(new Set(shapesA).size === 5, '5 vòng 5 hình không trùng: ' + shapesA.join(','));
  ok(JSON.stringify(shapesA) === JSON.stringify(shapesB), 'cùng seed cùng thứ tự hình');
  ok(a.phase === 'ended' && a.winnerIds.includes('p0'), 'hết 5 vòng ván kết thúc');
  ok(actors(a).length === 0, 'hết ván không còn actor');
}
/* thắng = tổng điểm cao nhất */
{
  const s = createGame(P(2), { rounds: '3', seconds: '60', seed: 17, now: 0 });
  let now = 1000;
  for (let round = 0; round < 3; round++) {
    const sh = shapeOf(s.shapeId);
    sh.steps.forEach((st, i) => applyAction(s, 'p0', { type: 'fold', step: i, x: st.to[0], y: st.to[1], now }));
    applyAction(s, 'p0', { type: 'finish', now });
    applyAction(s, 'p1', { type: 'finish', now });
    applyAction(s, 'p0', { type: 'next', now: now += 1000 });
  }
  ok(s.phase === 'ended' && s.winnerIds.length === 1 && s.winnerIds[0] === 'p0', 'gấp đẹp nhất thắng');
  ok(s.final.summary.p0.bestRound > 80, 'summary có bestRound');
  ok(s.final.summary.p0.perfectFolds >= 15, 'summary đếm nếp gấp hoàn hảo');
}
ok(createGame(P(10), { seed: 1, now: 0 }).players.length === 10, 'tối đa 10 người');
try { createGame(P(11), { seed: 1, now: 0 }); ok(false, '11 người phải bị chặn'); } catch (e) { ok(true, '11 người bị chặn'); }
try { createGame([], { seed: 1, now: 0 }); ok(false, '0 người phải bị chặn'); } catch (e) { ok(true, '0 người bị chặn'); }

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
