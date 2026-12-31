// Test luật Baccarat — chạy: node test/rules.mjs
import {
  START_XU, DECKS, cardValue, handTotal, isPair, buildShoe, dealHand,
  playerDraws, bankerDraws, settleBets, emptyBets, totalBet,
  createGame, applyAction, viewFor, actors,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));
const C = (r, s = 0) => ({ r, s });

/* điểm bài */
ok(cardValue(C(1)) === 1 && cardValue(C(9)) === 9, 'Át=1, 9=9');
ok(cardValue(C(10)) === 0 && cardValue(C(11)) === 0 && cardValue(C(12)) === 0 && cardValue(C(13)) === 0, '10/J/Q/K=0');
ok(handTotal([C(7), C(8)]) === 5, '7+8=15→5');
ok(handTotal([C(13), C(9)]) === 9, 'K+9=9 tự nhiên');
ok(handTotal([C(9), C(9), C(9)]) === 7, '9+9+9=27→7');
ok(isPair([C(7, 0), C(7, 1)]) && !isPair([C(7), C(8)]), 'đôi = 2 lá đầu cùng số');

/* bảng rút lá thứ ba — toàn bộ ma trận */
for (let t = 0; t <= 7; t++) ok(playerDraws(t) === (t <= 5), `Con ${t} ${t <= 5 ? 'rút' : 'đứng'}`);
for (let b = 0; b <= 7; b++) ok(bankerDraws(b, null) === (b <= 5), `Cái ${b} khi Con đứng`);
const TABLE = {
  0: [0,1,2,3,4,5,6,7,8,9], 1: [0,1,2,3,4,5,6,7,8,9], 2: [0,1,2,3,4,5,6,7,8,9],
  3: [0,1,2,3,4,5,6,7,9], 4: [2,3,4,5,6,7], 5: [4,5,6,7], 6: [6,7], 7: [],
};
for (let b = 0; b <= 7; b++) for (let v = 0; v <= 9; v++) {
  ok(bankerDraws(b, v) === TABLE[b].includes(v), `Cái ${b} gặp lá Con ${v}`);
}

/* chia bài: tự nhiên dừng, rút đúng bảng (dựng shoe tay, pop từ cuối) */
function rigged(cardsInDealOrder) {
  /* deal order: Con, Cái, Con, Cái, [Con3], [Cái3]; shoe pop từ cuối */
  return { seed: 1, shoe: [...cardsInDealOrder].reverse() };
}
{
  const s = rigged([C(7), C(13), C(8), C(9)]); /* Con 5, Cái 9 tự nhiên */
  const h = dealHand(s);
  ok(h.natural && h.result === 'cai' && h.con.length === 2 && h.cai.length === 2, 'tự nhiên 9 dừng luôn');
}
{
  const s = rigged([C(4), C(2), C(5), C(3)]); /* Con 9 tự nhiên, Cái 5 */
  const h = dealHand(s);
  ok(h.natural && h.result === 'con' && h.pairCai === false, 'Con 9 tự nhiên thắng');
}
{
  /* Con 2+3=5 rút lá 4 → 9; Cái 3+3=6, v=4 → đứng. Con thắng, Đôi Cái */
  const s = rigged([C(2), C(3), C(3), C(3, 1), C(4)]);
  const h = dealHand(s);
  ok(h.con.length === 3 && h.cai.length === 2 && h.conTotal === 9 && h.caiTotal === 6 && h.result === 'con', 'Con rút, Cái 6 gặp v=4 đứng');
  ok(h.pairCai === true && h.pairCon === false, 'đôi Cái nhận diện');
}
{
  /* Con 6 đứng; Cái 5 rút lá 4 → 9 thắng */
  const s = rigged([C(6), C(2), C(10), C(3), C(4)]);
  const h = dealHand(s);
  ok(h.con.length === 2 && h.cai.length === 3 && h.result === 'cai', 'Con đứng, Cái 5 rút');
}
{
  /* Con 0 rút lá 8 → 8; Cái 3 gặp v=8 đứng → Con thắng */
  const s = rigged([C(10), C(3), C(10), C(10), C(8)]);
  const h = dealHand(s);
  ok(h.cai.length === 2 && h.conTotal === 8 && h.result === 'con', 'Cái 3 gặp v=8 đứng');
}

/* trả thưởng */
{
  const hand = { result: 'con', pairCon: true, pairCai: false };
  ok(settleBets({ ...emptyBets(), con: 100 }, hand).delta === 100, 'Con 1 ăn 1');
  ok(settleBets({ ...emptyBets(), cai: 100 }, hand).delta === -100, 'thua Cái mất cược');
  ok(settleBets({ ...emptyBets(), hoa: 50 }, hand).delta === -50, 'thua Hoà mất cược');
  ok(settleBets({ ...emptyBets(), doiCon: 10 }, hand).delta === 110, 'Đôi Con 1 ăn 11');
  ok(settleBets({ ...emptyBets(), doiCai: 10 }, hand).delta === -10, 'Đôi Cái hụt');
}
{
  const hand = { result: 'cai', pairCon: false, pairCai: false };
  ok(settleBets({ ...emptyBets(), cai: 100 }, hand).delta === 95, 'Cái 1 ăn 0,95');
  ok(settleBets({ ...emptyBets(), cai: 10 }, hand).delta === 9, 'phí Cái làm tròn xuống: 10→9');
  ok(settleBets({ ...emptyBets(), cai: 25 }, hand).delta === 23, '25→23 (floor 23,75)');
}
{
  const hand = { result: 'hoa', pairCon: false, pairCai: true };
  ok(settleBets({ ...emptyBets(), con: 100, cai: 100 }, hand).delta === 0, 'Hoà trả lại Con/Cái');
  ok(settleBets({ ...emptyBets(), hoa: 100 }, hand).delta === 800, 'Hoà 1 ăn 8');
  ok(settleBets({ ...emptyBets(), doiCai: 10, con: 50 }, hand).delta === 110, 'Hoà + Đôi Cái cộng dồn');
}

/* hộp bài 8 bộ */
{
  const s = { seed: 42 };
  const shoe = buildShoe(s);
  ok(shoe.length === DECKS * 52, 'hộp 416 lá');
  const count = {};
  for (const c of shoe) count[c.r + '-' + c.s] = (count[c.r + '-' + c.s] || 0) + 1;
  ok(Object.values(count).every(v => v === DECKS) && Object.keys(count).length === 52, 'mỗi lá đúng 8 bản');
}

/* ván cơ bản: đặt/chốt/chia/cứu trợ/thắng */
{
  const s = createGame(P(2), { rounds: '10', seconds: '30', seed: 7, now: 0 });
  ok(s.players.every(p => s.prog[p.id].xu === START_XU), 'mỗi người 1.000 xu');
  ok(s.shoe.length === 416, 'hộp bài đủ lúc bắt đầu');
  ok(applyAction(s, 'p0', { type: 'bet', spot: 'con', amount: 100, now: 1000 }).ok, 'đặt Con 100');
  ok(!applyAction(s, 'p0', { type: 'bet', spot: 'cai', amount: 1000, now: 1000 }).ok, 'đặt quá xu bị chặn');
  ok(applyAction(s, 'p0', { type: 'bet', spot: 'con', amount: -50, now: 1000 }).ok, 'rút bớt 50');
  ok(s.prog.p0.bets.con === 50, 'còn 50 cửa Con');
  ok(applyAction(s, 'p0', { type: 'clear', now: 1000 }).ok && totalBet(s.prog.p0.bets) === 0, 'xoá cược');
  applyAction(s, 'p0', { type: 'bet', spot: 'hoa', amount: 10, now: 1000 });
  ok(applyAction(s, 'p0', { type: 'lock', now: 1000 }).ok, 'p0 chốt');
  ok(!applyAction(s, 'p0', { type: 'bet', spot: 'con', amount: 10, now: 1000 }).ok, 'chốt rồi không đặt thêm');
  ok(s.phase === 'betting', 'chưa đủ người chốt thì chưa chia');
  ok(!applyAction(s, 'p1', { type: 'lock', now: 1000 }).ok, 'chưa đặt xu thì không chốt được');
  applyAction(s, 'p1', { type: 'bet', spot: 'cai', amount: 10, now: 1000 });
  applyAction(s, 'p1', { type: 'lock', now: 1000 });
  ok(s.phase === 'reveal' && s.hand && s.road.length === 1, 'cả bàn chốt → chia bài');
  const sumXu = s.players.reduce((x, p) => x + s.prog[p.id].xu, 0);
  ok(sumXu + s.house - s.reliefTotal === 2000, 'bảo toàn xu sau lượt 1');
  ok(actors(s).length === 2, 'reveal: ai cũng bấm lượt tiếp được');
  applyAction(s, 'p0', { type: 'next', now: 2000 });
  ok(s.phase === 'betting' && s.round === 2, 'sang lượt 2');
}
{
  /* hết giờ tự chốt + cứu trợ */
  const s = createGame(P(1), { rounds: '10', seconds: '15', seed: 3, now: 0 });
  s.prog.p0.xu = 5;
  applyAction(s, 'p0', { type: 'bet', spot: 'con', amount: 5, now: 1000 });
  applyAction(s, 'p0', { type: 'lock', now: 1000 });
  ok(s.phase === 'reveal', 'một mình chốt là chia');
  s.prog.p0.xu = 5; /* ép dưới ngưỡng cứu trợ bất kể thắng/thua lượt này */
  applyAction(s, 'p0', { type: 'next', now: 2000 });
  ok(s.prog.p0.xu >= 5 + 200 - 0 && s.reliefTotal === 200, 'dưới 10 xu được cứu trợ 200');
  const r = applyAction(s, 'p0', { type: 'timeup', now: s.deadline + 1 });
  ok(r.ok && s.phase === 'reveal', 'hết giờ tự chia bài');
}
{
  /* xào lại khi hộp gần hết + kết ván */
  const s = createGame(P(2), { rounds: '10', seconds: '15', seed: 9, now: 0 });
  s.shoe = s.shoe.slice(0, 30);
  for (const id of ['p0', 'p1']) { applyAction(s, id, { type: 'bet', spot: 'con', amount: 10, now: 1 }); applyAction(s, id, { type: 'lock', now: 1 }); }
  applyAction(s, 'p0', { type: 'next', now: 2 });
  ok(s.reshuffles === 1 && s.shoe.length === 416, 'hộp dưới 52 lá xào lại');
  for (let i = 0; i < 30 && s.phase !== 'ended'; i++) {
    if (s.phase === 'betting') { for (const id of ['p0', 'p1']) { applyAction(s, id, { type: 'bet', spot: 'con', amount: 10, now: 10 + i }); applyAction(s, id, { type: 'lock', now: 10 + i }); } }
    else applyAction(s, 'p0', { type: 'next', now: 10 + i });
  }
  ok(s.phase === 'ended' && s.winnerIds.length >= 1, 'hết lượt có người thắng');
  ok(s.final && s.final.summary.p0.finalXu === s.prog.p0.xu, 'summary khớp xu cuối');
}
{
  /* xin thua + giới hạn người + opts sai về mặc định */
  const s = createGame(P(3), { rounds: '99', seconds: 'x', seed: 5, now: 0 });
  ok(s.roundsTotal === 20 && s.seconds === 30, 'opts sai về mặc định 20 lượt/30 giây');
  applyAction(s, 'p2', { type: 'bet', spot: 'con', amount: 100, now: 1 });
  applyAction(s, 'p2', { type: 'resign', now: 1 });
  ok(totalBet(s.prog.p2.bets) === 0 && s.prog.p2.xu === START_XU, 'xin thua huỷ cược giữ xu');
  let threw = false;
  try { createGame(P(9), {}); } catch (e) { threw = true; }
  ok(threw, '9 người bị chặn');
  const v = viewFor(s, 'p0');
  ok(v.shoeLeft === s.shoe.length && !('shoe' in v), 'view không lộ hộp bài');
  ok(v.players.find(p => p.id === 'p1').bets === null, 'view giấu cửa cược người khác');
}

console.log(`rules.mjs: ${n - fail}/${n} kiểm tra qua ${fail ? '❌' : '✅'}`);
if (fail) process.exit(1);
