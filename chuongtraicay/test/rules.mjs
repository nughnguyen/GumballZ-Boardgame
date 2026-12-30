// Test luật Chuông Trái Cây: node test/rules.mjs
import assert from 'node:assert';
import * as E from '../js/engine.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const P = (k) => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'Người ' + i, isBot: i > 0, level: 'hard' }));
const totalCards = s => s.players.reduce((t, p) => t + E.cardsOf(p), 0);
/* đặt chồng ngửa giả lập mà vẫn giữ tổng 56 lá */
const setPile = (s, i, cards) => { s.players[i].deck.splice(0, cards.length); s.players[i].pile = cards; };

/* bộ bài 56 lá, mỗi loại 14 lá đúng phân bố 5/3/3/2/1 */
{
  const d = E.buildDeck();
  ok(d.length === 56, 'bộ bài 56 lá');
  for (const f of E.FRUIT_IDS) {
    const cards = d.filter(c => E.cardFruit(c) === f);
    ok(cards.length === 14, f + ' có 14 lá');
    const dist = [1, 2, 3, 4, 5].map(k => cards.filter(c => E.cardCount(c) === k).length);
    assert.deepEqual(dist, [5, 3, 3, 2, 1], f + ' phân bố 5/3/3/2/1'); n++;
  }
}
/* chia bài đều cho 2–6 người, chênh tối đa 1 lá, tổng luôn 56 */
for (let k = 2; k <= 6; k++) {
  const s = E.createGame(P(k), { seed: 42 + k });
  const counts = s.players.map(p => p.deck.length);
  ok(totalCards(s) === 56, k + ' người: tổng 56 lá');
  ok(Math.max(...counts) - Math.min(...counts) <= 1, k + ' người: chia đều');
  ok(s.turn === 'p0' && s.phase === 'playing', k + ' người: p0 lật trước');
}
/* lật bài: chỉ người tới lượt, lá ngửa đè lá trước, lượt chuyển tiếp */
{
  const s = E.createGame(P(3), { seed: 7 });
  ok(!E.applyAction(s, 'p1', { type: 'flip' }).ok, 'chưa tới lượt không lật được');
  const before = s.players[0].deck.length;
  ok(E.applyAction(s, 'p0', { type: 'flip' }).ok, 'p0 lật được');
  ok(s.players[0].pile.length === 1 && s.players[0].deck.length === before - 1, 'lá chuyển từ úp sang ngửa');
  ok(s.turn === 'p1', 'lượt chuyển sang p1');
  E.applyAction(s, 'p1', { type: 'flip' }); E.applyAction(s, 'p2', { type: 'flip' });
  ok(s.turn === 'p0', 'lượt quay vòng về p0');
  E.applyAction(s, 'p0', { type: 'flip' });
  ok(s.players[0].pile.length === 2, 'lá mới đè lên lá ngửa trước');
  const t = E.totals(s);
  const topSum = s.players.reduce((x, p) => x + E.cardCount(p.pile[p.pile.length - 1]), 0);
  ok(Object.values(t).reduce((a, b) => a + b, 0) === topSum, 'totals chỉ tính lá ngửa trên cùng');
}
/* đập chuông đúng khi một loại đủ đúng 5: ăn hết bài ngửa, lật tiếp */
{
  const s = E.createGame(P(3), { seed: 1 });
  setPile(s, 0, ['dau:2', 'chuoi:3']);
  setPile(s, 1, ['man:1', 'chuoi:2']);
  setPile(s, 2, ['chanh:4']);
  s.turn = 'p2';
  ok(E.bellFruit(s) === 'chuoi', 'chuối 3+2=5');
  const deckBefore = s.players[1].deck.length;
  ok(E.applyAction(s, 'p1', { type: 'ring' }).ok, 'p1 đập chuông');
  ok(s.players.every(p => p.pile.length === 0), 'ăn hết bài ngửa trên bàn');
  ok(s.players[1].deck.length === deckBefore + 5, 'p1 nhận đủ 5 lá ngửa');
  ok(s.turn === 'p1', 'người ăn chuông lật bài tiếp theo');
  ok(s.players[1].correctRings === 1 && s.players[1].wonCards === 5, 'ghi nhận đập đúng');
  ok(totalCards(s) === 56, 'tổng bài vẫn 56');
  /* người thứ hai đập ngay sau đó: bàn trống nên thành đập sai */
  const r = E.applyAction(s, 'p2', { type: 'ring' });
  ok(r.ok && s.players[2].falseRings === 1, 'đập sau khi bàn đã bị ăn là đập sai');
}
/* đập sai: đưa 1 lá cho mỗi người khác còn trong ván */
{
  const s = E.createGame(P(4), { seed: 2 });
  setPile(s, 0, ['dau:2']);
  const before = s.players.map(p => p.deck.length);
  ok(E.applyAction(s, 'p0', { type: 'ring' }).ok, 'đập sai vẫn là hành động hợp lệ');
  ok(s.players[0].deck.length === before[0] - 3, 'người đập sai mất 3 lá (3 người khác)');
  for (let i = 1; i < 4; i++) ok(s.players[i].deck.length === before[i] + 1, 'p' + i + ' nhận 1 lá phạt');
  ok(s.players[0].falseRings === 1, 'ghi nhận đập sai');
  ok(totalCards(s) === 56, 'tổng bài vẫn 56');
}
/* tới lượt mà hết bài úp thì bị loại; hết bài úp nhưng chưa tới lượt
   vẫn đập chuông ăn bài sống tiếp được */
{
  const s = E.createGame(P(3), { seed: 3 });
  /* dồn bài: p1 hết bài úp, chỉ còn lá ngửa; p0 lật xong tới lượt p1 */
  s.players[0].deck.push(...s.players[1].deck.splice(0));
  s.players[0].deck.splice(0,1); s.players[1].pile = ['dau:1'];
  s.turn = 'p0';
  E.applyAction(s, 'p0', { type: 'flip' });
  ok(s.players[1].out === true, 'p1 tới lượt hết bài úp nên bị loại');
  ok(s.turn === 'p2', 'lượt bỏ qua người bị loại');
  ok(!E.applyAction(s, 'p1', { type: 'ring' }).ok, 'người bị loại không đập chuông được');
}
{
  const s = E.createGame(P(3), { seed: 4 });
  s.players[0].deck.push(...s.players[1].deck.splice(0));
  setPile(s, 0, ['chuoi:5']);
  s.players[0].deck.splice(0,1); s.players[1].pile = ['dau:1'];
  s.turn = 'p0';
  ok(E.applyAction(s, 'p1', { type: 'ring' }).ok, 'p1 hết bài úp vẫn đập chuông được');
  ok(s.players[1].out === false && s.players[1].deck.length === 2, 'p1 ăn bài ngửa, sống tiếp');
  ok(s.turn === 'p1', 'p1 lật bài tiếp theo');
}
/* người cuối cùng giữ bài thắng; xin thua loại người đó */
{
  const s = E.createGame(P(2), { seed: 5 });
  s.players[0].deck.push(...s.players[1].deck.splice(0));
  setPile(s, 0, ['chuoi:5']);
  s.players[0].deck.splice(0,1); s.players[1].pile = ['dau:1'];
  E.applyAction(s, 'p0', { type: 'ring' });
  ok(s.phase === 'ended' && s.winner === 'p0', 'ôm hết 56 lá là thắng');
  ok(s.final.summary.p0.cards === 56, 'summary ghi đủ bài');
  ok(!E.applyAction(s, 'p1', { type: 'ring' }).ok, 'ván xong không hành động được nữa');
}
{
  const s = E.createGame(P(3), { seed: 6 });
  E.applyAction(s, 'p2', { type: 'resign' });
  ok(s.players[2].out && s.phase === 'playing', 'xin thua bị loại, ván tiếp tục');
  E.applyAction(s, 'p1', { type: 'resign' });
  ok(s.phase === 'ended' && s.winner === 'p0', 'còn 1 người là thắng');
}
/* giới hạn thời gian: hết giờ ai nhiều bài nhất thắng */
{
  const s = E.createGame(P(3), { seed: 8, timeLimit: 180 });
  ok(s.deadline === s.startedAt + 180000, 'deadline = bắt đầu + 180 giây');
  ok(!E.applyAction(s, 'p0', { type: 'timeup', now: s.startedAt + 1000 }).ok, 'chưa hết giờ không kết thúc được');
  s.players[0].deck.push(...s.players[1].deck.splice(0, 5));
  const r = E.applyAction(s, 'p1', { type: 'flip', now: s.deadline + 1 });
  ok(r.ok && s.phase === 'ended' && s.endReason === 'time', 'hết giờ ván kết thúc');
  ok(s.winner === 'p0', 'nhiều bài nhất thắng khi hết giờ');
  ok(E.optOk('timeLimit', 300) && !E.optOk('timeLimit', 999) && !E.optOk('khac', 1), 'optOk kiểm tra giới hạn thời gian');
  const s2 = E.createGame(P(2), { seed: 8, timeLimit: 999 });
  ok(s2.opts.timeLimit === 0 && s2.deadline === null, 'giá trị lạ bị bỏ, mặc định không giới hạn');
}
/* actors: mọi người còn trong ván */
{
  const s = E.createGame(P(4), { seed: 9 });
  assert.deepEqual(E.actors(s), ['p0', 'p1', 'p2', 'p3']); n++;
  E.applyAction(s, 'p3', { type: 'resign' });
  assert.deepEqual(E.actors(s), ['p0', 'p1', 'p2']); n++;
}
console.log('rules.mjs: ' + n + ' kiểm tra đều qua ✅');
