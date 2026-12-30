// Test luật Sói Đồng Cỏ: node test/rules.mjs
import assert from 'node:assert';
import * as E from '../js/engine.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'Người ' + i, isBot: i > 0, level: 'hard' }));
/* gán lá cố định cho vòng hiện tại để test tính tổng */
const setCards = (s, cards) => { s.players.forEach((p, i) => { p.card = cards[i] ?? null; }); };

/* bộ bài 36 lá đúng phân bố */
{
  const d = E.buildDeck();
  ok(d.length === 36 && E.DECK_SIZE === 36, 'bộ bài 36 lá');
  const counts = {};
  for (const c of d) counts[c] = (counts[c] || 0) + 1;
  assert.deepEqual(counts, { '20': 1, '15': 2, '10': 3, '5': 4, '4': 4, '3': 4, '2': 4, '1': 4, '0': 4, '-5': 2, '-10': 1, '?': 1, moon: 1, x2: 1 }); n++;
}
/* tạo ván 2–10 người: 3 mạng, mỗi người 1 lá, chồng bài còn lại đúng */
for (let k = 2; k <= 10; k++) {
  const s = E.createGame(P(k), { seed: 42 + k });
  ok(s.players.every(p => p.lives === 3 && p.card != null), k + ' người: 3 mạng + 1 lá trên trán');
  ok(s.deck.length === 36 - k, k + ' người: chồng bài còn ' + (36 - k) + ' lá');
  ok(s.phase === 'bidding' && s.round === 1 && s.bid === null, k + ' người: vòng 1 chờ hô');
  ok(s.players.some(p => p.id === s.turn), k + ' người: có người hô trước');
}
{
  const s = E.createGame(P(3), { seed: 1, lives: 5 });
  ok(s.players.every(p => p.lives === 5), 'tuỳ chọn 5 mạng');
  ok(E.optOk('lives', 2) && E.optOk('lives', 3) && !E.optOk('lives', 4) && !E.optOk('khac', 3), 'optOk kiểm tra số mạng');
  const s2 = E.createGame(P(3), { seed: 1, lives: 99 });
  ok(s2.opts.lives === 3, 'giá trị lạ bị bỏ, mặc định 3 mạng');
}
/* hô số: đúng lượt, phải cao dần, hô âm được */
{
  const s = E.createGame(P(3), { seed: 7 });
  const first = s.turn;
  const other = s.players.find(p => p.id !== first).id;
  ok(!E.applyAction(s, other, { type: 'bid', value: 5 }).ok, 'chưa tới lượt không hô được');
  ok(!E.applyAction(s, first, { type: 'challenge' }).ok, 'chưa ai hô thì không hô SÓI được');
  ok(!E.applyAction(s, first, { type: 'bid', value: 2.5 }).ok, 'số hô phải là số nguyên');
  ok(E.applyAction(s, first, { type: 'bid', value: -3 }).ok, 'hô âm được');
  ok(s.bid.value === -3 && s.bid.pid === first, 'ghi nhận số hô');
  const second = s.turn;
  ok(second !== first, 'lượt chuyển sang người kế tiếp');
  ok(!E.applyAction(s, second, { type: 'bid', value: -3 }).ok, 'hô bằng số trước không được');
  ok(!E.applyAction(s, second, { type: 'bid', value: -4 }).ok, 'hô thấp hơn không được');
  ok(E.applyAction(s, second, { type: 'bid', value: 0 }).ok, 'hô cao hơn được');
}
/* hô SÓI bắt đúng: tổng nhỏ hơn số hô, người hô mất mạng, hô trước vòng sau */
{
  const s = E.createGame(P(3), { seed: 2 });
  setCards(s, ['10', '5', '-5']); /* tổng 10 */
  s.turn = 'p0';
  E.applyAction(s, 'p0', { type: 'bid', value: 18 });
  ok(E.applyAction(s, 'p1', { type: 'challenge' }).ok, 'p1 hô SÓI');
  ok(s.phase === 'reveal' && s.reveal.total === 10, 'lật bài tổng 10');
  ok(s.reveal.loser === 'p0' && s.players[0].lives === 2, 'người hô lố mất 1 mạng');
  ok(s.players[1].challengeWins === 1, 'ghi nhận bắt đúng');
  ok(E.applyAction(s, 'p2', { type: 'next' }).ok, 'ai còn trong ván cũng qua vòng mới được');
  ok(s.phase === 'bidding' && s.round === 2 && s.turn === 'p0', 'người mất mạng hô trước vòng sau');
  ok(s.players.every(p => p.card != null) && s.deck.length === 33, 'phát bài vòng mới, xào lại cả bộ');
}
/* hô SÓI bắt sai: tổng bằng/lớn hơn số hô, người bắt mất mạng */
{
  const s = E.createGame(P(3), { seed: 3 });
  setCards(s, ['10', '5', '3']); /* tổng 18 */
  s.turn = 'p0';
  E.applyAction(s, 'p0', { type: 'bid', value: 18 });
  E.applyAction(s, 'p1', { type: 'challenge' });
  ok(s.reveal.total === 18 && s.reveal.loser === 'p1', 'tổng bằng số hô thì người bắt mất mạng');
  ok(s.players[1].lives === 2 && s.players[0].lives === 3, 'chỉ người bắt mất mạng');
}
/* lá đặc biệt: ❓ bốc thay, 🌙 lớn nhất = 0, ✖2 nhân đôi sau cùng */
{
  const r = E.resolveTotal({ a: '?', b: '5', c: '3' }, ['x2', 'moon', '10']);
  ok(r.drawn.a === '10' && r.total === 18, '❓ bốc lá số thay thế, bỏ qua lá đặc biệt bốc phải');
  const r2 = E.resolveTotal({ a: 'moon', b: '20', c: '5', d: '-5' }, []);
  ok(r2.moonZeroed.pid === 'b' && r2.moonZeroed.value === 20 && r2.total === 0, '🌙 lá lớn nhất 20 thành 0');
  const r3 = E.resolveTotal({ a: 'x2', b: '10', c: '-5' }, []);
  ok(r3.sum === 5 && r3.total === 10, '✖2 nhân đôi tổng');
  const r4 = E.resolveTotal({ a: '?', b: 'moon', c: 'x2', d: '15' }, ['20']);
  ok(r4.drawn.a === '20' && r4.moonZeroed.value === 20 && r4.sum === 15 && r4.total === 30,
    'kết hợp ❓+🌙+✖2: bốc 20, trăng xoá 20, tổng 15 nhân đôi 30');
  const r5 = E.resolveTotal({ a: 'moon', b: '-5', c: '-10' }, []);
  ok(r5.total === -10, '🌙 bàn toàn âm: lá lớn nhất -5 thành 0');
  const r6 = E.resolveTotal({ a: '?', b: '5' }, []);
  ok(r6.drawn.a === null && r6.total === 5, '❓ hết chồng bài thì tính 0');
}
/* đặc biệt trong ván thật + chi tiết lật bài cho giao diện */
{
  const s = E.createGame(P(4), { seed: 4 });
  setCards(s, ['?', 'moon', 'x2', '15']);
  s.deck = ['20'];
  s.turn = 'p0';
  E.applyAction(s, 'p0', { type: 'bid', value: 31 });
  E.applyAction(s, 'p1', { type: 'challenge' });
  ok(s.reveal.total === 30 && s.reveal.loser === 'p0', 'tổng 30 < 31, người hô mất mạng');
  ok(s.reveal.drawn.p0 === '20' && s.reveal.doubled && s.reveal.moon, 'chi tiết lật bài đầy đủ');
}
/* hết mạng bị loại, người kế tiếp hô trước, còn 1 người thắng */
{
  const s = E.createGame(P(3), { seed: 5, lives: 2 });
  s.players[0].lives = 1;
  setCards(s, ['1', '2', '3']); /* tổng 6 */
  s.turn = 'p0';
  E.applyAction(s, 'p0', { type: 'bid', value: 99 });
  E.applyAction(s, 'p1', { type: 'challenge' });
  ok(s.players[0].out && s.players[0].lives === 0, 'hết mạng bị loại');
  E.applyAction(s, 'p1', { type: 'next' });
  ok(s.turn === 'p1' && s.players[0].card === null, 'người bị loại không được phát bài, người kế tiếp hô trước');
  ok(!E.applyAction(s, 'p0', { type: 'bid', value: 1 }).ok, 'người bị loại không hô được');
  /* p1, p2 đấu tiếp tới khi còn 1 người */
  s.players[1].lives = 1; s.players[2].lives = 1;
  setCards(s, [null, '20', '0']);
  s.turn = 'p1';
  E.applyAction(s, 'p1', { type: 'bid', value: 21 });
  E.applyAction(s, 'p2', { type: 'challenge' });
  ok(s.reveal.loser === 'p1', 'p1 hô lố mất mạng cuối');
  E.applyAction(s, 'p2', { type: 'next' });
  ok(s.phase === 'ended' && s.winner === 'p2', 'người cuối cùng còn lại thắng');
  ok(s.final.summary.p2.lives === 1 && s.losers.includes('p0'), 'summary + danh sách thua');
  ok(!E.applyAction(s, 'p2', { type: 'bid', value: 1 }).ok, 'ván xong không hành động được');
}
/* xin thua: huỷ số hô của mình, chuyển lượt, còn 1 người thắng */
{
  const s = E.createGame(P(3), { seed: 6 });
  s.turn = 'p0';
  E.applyAction(s, 'p0', { type: 'bid', value: 10 });
  E.applyAction(s, 'p0', { type: 'resign' });
  ok(s.players[0].out && s.bid === null, 'xin thua bị loại, số hô bị huỷ');
  ok(s.turn === 'p1', 'lượt vẫn ở người kế tiếp');
  E.applyAction(s, 'p1', { type: 'resign' });
  ok(s.phase === 'ended' && s.winner === 'p2', 'còn 1 người là thắng');
}
/* actors theo giai đoạn */
{
  const s = E.createGame(P(4), { seed: 8 });
  assert.deepEqual(E.actors(s), [s.turn]); n++;
  setCards(s, ['1', '1', '1', '1']);
  const t = s.turn;
  E.applyAction(s, t, { type: 'bid', value: 99 });
  E.applyAction(s, s.turn, { type: 'challenge' });
  ok(E.actors(s).length === 4, 'lúc lật bài mọi người còn trong ván đều qua vòng được');
}
console.log('rules.mjs: ' + n + ' kiểm tra đều qua ✅');
