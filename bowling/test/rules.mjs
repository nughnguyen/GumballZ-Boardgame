// Test luật Bowling — chạy: node test/rules.mjs
import {
  PINS, scorecard, totalScore, simulateThrow, allStanding,
  createGame, applyAction, viewFor, actors, currentId,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));

ok(PINS.length === 10, '10 pin');
/* chấm điểm chuẩn */
ok(totalScore(Array(12).fill(10)) === 300, '12 strike = 300 điểm');
ok(totalScore(Array(21).fill(5)) === 150, 'toàn spare 5+5 = 150');
ok(totalScore(Array(20).fill(0)) === 0, 'toàn rãnh = 0');
ok(totalScore(Array(20).fill(4)) === 80, 'frame mở 4+4 x10 = 80');
ok(totalScore([10, 7, 3, 9, 0, 10, 0, 8, 8, 2, 0, 6, 10, 10, 10, 8, 1]) === 167, 'ván mẫu kinh điển = 167');
ok(totalScore([5, 5, 5, ...Array(17).fill(0)]) === 20, 'spare cộng bóng kế');
ok(totalScore([10, 3, 4, ...Array(16).fill(0)]) === 24, 'strike cộng 2 bóng kế');
{
  const card = scorecard([10, 10]);
  ok(card.frames[0].cumulative === null, 'strike chưa đủ bóng kế thì chưa chốt điểm frame');
  const card2 = scorecard([3, 4]);
  ok(card2.frames[0].cumulative === 7 && card2.total === 7, 'frame mở chốt điểm ngay');
}

/* vật lý: cú đẹp đổ nhiều, cú bậy đổ ít, xác định theo seed */
{
  const avg = (aim, power, spin, lane) => {
    let tot = 0, strikes = 0; const N = 400;
    for (let t = 0; t < N; t++) {
      const s = createGame(P(1), { seed: 1000 + t, now: 0, lane });
      const k = simulateThrow(s, allStanding(), aim, power, spin);
      tot += k.length; if (k.length === 10) strikes++;
    }
    return { avg: tot / N, strike: strikes / N };
  };
  const good = avg(5, 86, 16), bad = avg(45, 86, 0), weak = avg(0, 35, 0), headOn = avg(0, 86, 0);
  ok(good.avg > 8, 'cú vào túi pin đổ trung bình >8: ' + good.avg.toFixed(2));
  ok(good.strike > 0.15, 'cú đẹp có strike thường xuyên: ' + (good.strike * 100).toFixed(0) + '%');
  ok(bad.avg < good.avg - 3, 'ngắm lệch hẳn đổ ít hơn nhiều: ' + bad.avg.toFixed(2));
  ok(weak.avg < good.avg - 3, 'lực yếu đổ ít hơn nhiều: ' + weak.avg.toFixed(2));
  ok(good.avg >= headOn.avg, 'vào túi pin tốt hơn đâm thẳng giữa');
  const s1 = createGame(P(1), { seed: 99, now: 0 });
  const s2 = createGame(P(1), { seed: 99, now: 0 });
  ok(JSON.stringify(simulateThrow(s1, allStanding(), 5, 86, 16))
    === JSON.stringify(simulateThrow(s2, allStanding(), 5, 86, 16)), 'cùng seed cùng cú ném ra cùng pin đổ');
  const gutter = simulateThrow(createGame(P(1), { seed: 1, now: 0 }), allStanding(), 50, 86, 50);
  ok(gutter.length === 0, 'ngắm + xoáy quá tay rơi rãnh');
}

/* lượt chơi: ném -> thrown -> next mới qua lượt */
{
  const s = createGame(P(2), { seed: 7, now: 0 });
  ok(currentId(s) === 'p0' && s.frame === 1 && s.ball === 1, 'p0 ném trước frame 1');
  ok(!applyAction(s, 'p1', { type: 'throw', aim: 5, power: 86, spin: 16, now: 1000 }).ok, 'chưa tới lượt không ném được');
  ok(!applyAction(s, 'p0', { type: 'next', now: 1000 }).ok, 'chưa ném không next được');
  const r = applyAction(s, 'p0', { type: 'throw', aim: 45, power: 86, spin: 0, now: 1000 });
  ok(r.ok && s.phase === 'thrown', 'ném xong vào pha thrown xem hoạt hình');
  ok(s.lastThrow.pinsBefore.every(Boolean) && s.lastThrow.count === r.count, 'lastThrow có pin trước/sau cho hoạt hình');
  ok(!applyAction(s, 'p0', { type: 'throw', aim: 5, power: 86, spin: 16, now: 2000 }).ok, 'đang thrown không ném tiếp');
  ok(!applyAction(s, 'p1', { type: 'next', now: 2000 }).ok, 'người khác không next hộ được');
  ok(applyAction(s, 'p0', { type: 'next', now: 2000 }).ok, 'người ném bấm next');
  if (r.count === 10) ok(currentId(s) === 'p1' && s.frame === 1, 'strike thì qua người kế');
  else ok(currentId(s) === 'p0' && s.ball === 2, 'chưa strike thì ném bóng 2 cùng frame');
}
/* ép strike/spare bằng cách dựng rolls trực tiếp qua ván thật:
   dùng aim rãnh để kiểm tra qua frame + frame 10 */
{
  const s = createGame(P(1), { seed: 5, now: 0 });
  let now = 1000, throws = 0;
  while (s.phase !== 'ended' && throws < 30) {
    if (s.phase === 'aiming') { applyAction(s, 'p0', { type: 'throw', aim: 50, power: 80, spin: 50, now }); throws++; }
    else applyAction(s, 'p0', { type: 'next', now });
    now += 1000;
  }
  ok(s.phase === 'ended', 'toàn rãnh vẫn kết thúc ván');
  ok(throws === 20, 'frame mở mỗi frame 2 bóng, 10 frame = 20 bóng: ' + throws);
  ok(totalScore(s.prog.p0.rolls) === 0, 'toàn rãnh 0 điểm');
  ok(actors(s).length === 0, 'hết ván không còn actor');
}
/* frame 10: strike được 3 bóng, pin dựng lại đúng luật */
{
  const s = createGame(P(1), { seed: 5, now: 0 });
  /* nhảy tới frame 10 bằng rolls rãnh 9 frame */
  s.prog.p0.rolls = Array(18).fill(0);
  s.frame = 10; s.ball = 1; s.standing = allStanding();
  /* ném trúng tâm cụm: ép bằng simulate qua action thật, thử nhiều seed tới khi strike */
  let struck = false;
  for (let seed = 1; seed < 200 && !struck; seed++) {
    const t = createGame(P(1), { seed, now: 0 });
    t.prog.p0.rolls = Array(18).fill(0); t.frame = 10; t.ball = 1;
    const r = applyAction(t, 'p0', { type: 'throw', aim: 5, power: 88, spin: 16, now: 1000 });
    if (r.count === 10) {
      struck = true;
      applyAction(t, 'p0', { type: 'next', now: 2000 });
      ok(t.phase === 'aiming' && t.ball === 2 && t.standing.every(Boolean), 'frame 10 strike: bóng 2 pin dựng lại đủ 10');
      applyAction(t, 'p0', { type: 'throw', aim: 50, power: 80, spin: 50, now: 3000 });
      applyAction(t, 'p0', { type: 'next', now: 4000 });
      ok(t.ball === 3 && t.phase === 'aiming', 'frame 10 strike được bóng thứ ba');
      applyAction(t, 'p0', { type: 'throw', aim: 50, power: 80, spin: 50, now: 5000 });
      applyAction(t, 'p0', { type: 'next', now: 6000 });
      ok(t.phase === 'ended', 'ném xong bóng 3 frame 10 là hết ván');
      ok(totalScore(t.prog.p0.rolls) === 10, 'chỉ strike frame 10 = 10 điểm');
    }
  }
  ok(struck, 'tìm được seed strike frame 10 để kiểm tra');
}
/* view công khai bảng điểm, không lộ seed */
{
  const s = createGame(P(3), { seed: 11, now: 0 });
  applyAction(s, 'p0', { type: 'throw', aim: 5, power: 86, spin: 16, now: 1000 });
  const v = viewFor(s, 'p1');
  ok(!('seed' in v), 'view không lộ seed');
  ok(v.players[0].rolls.length === 1 && v.players[0].frames.length === 10, 'bảng điểm công khai đủ 10 frame');
  ok(v.lastThrow && v.lastThrow.pid === 'p0', 'lastThrow công khai cho hoạt hình');
  ok(viewFor(s, 'khach-xem').spec, 'người xem là spec');
}
ok(createGame(P(6), { seed: 1, now: 0 }).players.length === 6, 'tối đa 6 người');
try { createGame(P(7), { seed: 1, now: 0 }); ok(false, '7 người phải bị chặn'); } catch (e) { ok(true, '7 người bị chặn'); }

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
