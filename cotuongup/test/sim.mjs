// Mô phỏng bot đấu bot Cờ Úp — chạy: node test/sim.mjs
import { createGame, applyAction, actors, legalMoves } from '../js/engine.js';
import { botAction } from '../js/bot.js';

let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.error('❌', msg); } };
const MATCHES = [
  ['easy', 'easy', 100], ['easy', 'easy', 114],
  ['medium', 'medium', 200],
  ['hard', 'easy', 300],
];
let totalMoves = 0;
const results = [];
for (const [lv0, lv1, seed] of MATCHES) {
  const s = createGame([
    { id: 'p0', name: 'Đỏ', isBot: true, level: lv0 },
    { id: 'p1', name: 'Đen', isBot: true, level: lv1 },
  ], { seed, now: 0 });
  let n = 0;
  while (s.phase === 'playing' && n < 900) {
    const pid = actors(s)[0];
    const lv = s.turn === 0 ? lv0 : lv1;
    const a = botAction(s, pid, lv);
    ok(!!a, `seed ${seed} nước ${n}: bot ${lv} có nước`);
    if (!a) break;
    if (n % 25 === 0) {
      const legal = legalMoves(s.pieces, s.turn);
      ok(legal.some(m => m.pieceId === a.pieceId && m.to.x === a.to.x && m.to.y === a.to.y),
        `seed ${seed} nước ${n}: nước bot hợp lệ`);
    }
    const r = applyAction(s, pid, { ...a, now: n });
    ok(r.ok, `seed ${seed} nước ${n}: engine nhận nước (${r.reason || ''})`);
    if (!r.ok) break;
    ok(s.pieces.filter(p => p.faceUp && p.type === 'K').length === 2,
      `seed ${seed} nước ${n}: hai Tướng còn sống`);
    ok(s.pieces.length + s.captured.length === 32,
      `seed ${seed} nước ${n}: tổng quân trên bàn + đã ăn = 32`);
    n++;
  }
  ok(s.phase === 'ended', `seed ${seed} ${lv0} vs ${lv1}: ván kết thúc (${n} nửa-nước, ${s.endReason})`);
  totalMoves += n;
  results.push(`${lv0}/${lv1} seed${seed}: ${n} nước, ${s.endReason}, ${s.winnerIds[0] || 'hoà'}`);
}
console.log(results.join('\n'));
console.log(fail
  ? `sim.mjs: ${fail} kiểm tra HỎNG ❌`
  : `sim.mjs: ${MATCHES.length} ván bot đấu bot đều kết thúc, trung bình ${Math.round(totalMoves / MATCHES.length)} nửa-nước/ván ✅`);
process.exit(fail ? 1 : 0);
