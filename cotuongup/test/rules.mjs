// Test luật Cờ Úp — chạy: node test/rules.mjs
import {
  FULL_SET, createGame, applyAction, viewFor, actors,
  pseudoMoves, legalMoves, legalMovesOf, inCheck, positionKey, adjudicateRepeat,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P2 = () => [{ id: 'p0', name: 'Đỏ' }, { id: 'p1', name: 'Đen' }];
let uid = 0;
const pc = (side, type, x, y, faceUp = true, sq = type) =>
  ({ id: 't' + (uid++), side, type, sq, faceUp, x, y });
const kings = () => [pc(0, 'K', 4, 9), pc(1, 'K', 3, 0)];
function state(pieces, turn = 0) {
  const s = createGame(P2(), { seed: 7, now: 0 });
  s.pieces = pieces; s.turn = turn; s.captured = []; s.quietPlies = 0;
  s.history = [{ key: positionKey(pieces, turn), side: null, gaveCheck: false }];
  return s;
}
const has = (moves, x, y) => moves.some(m => m.to.x === x && m.to.y === y);

/* ---------- dựng ván ---------- */
{
  const s = createGame(P2(), { seed: 42, now: 0 });
  ok(s.pieces.length === 32, '32 quân trên bàn');
  for (const side of [0, 1]) {
    const mine = s.pieces.filter(p => p.side === side);
    ok(mine.filter(p => !p.faceUp).length === 15, `bên ${side} có 15 quân úp`);
    const k = mine.find(p => p.type === 'K');
    ok(k.faceUp && k.x === 4 && k.y === (side === 0 ? 9 : 0), `Tướng bên ${side} ngửa giữa cung`);
    const counts = {};
    mine.filter(p => !p.faceUp).forEach(p => { counts[p.type] = (counts[p.type] || 0) + 1; });
    ok(Object.keys(FULL_SET).every(t => counts[t] === FULL_SET[t]), `bộ quân úp bên ${side} đủ 2 Xe 2 Mã 2 Pháo 2 Sĩ 2 Tượng 5 Tốt`);
  }
  ok(s.turn === 0 && actors(s).join() === 'p0', 'Đỏ đi trước');
  ok(legalMoves(s.pieces, 0).length === 46, 'Đỏ có 46 nước mở đầu');
  const v = viewFor(s, 'p0');
  ok(v.pieces.filter(p => !p.faceUp).every(p => p.type === null), 'view giấu mặt mọi quân úp kể cả của mình');
  ok(v.remaining[0].R === 2 && v.remaining[1].P === 5, 'còn úp ban đầu đủ bộ');
  let threw = false;
  try { createGame([{ id: 'x', name: 'X' }], {}); } catch (e) { threw = true; }
  ok(threw, 'không đủ 2 người thì lỗi');
}

/* ---------- quân úp đi theo ô rồi lật ---------- */
{
  /* ô Xe (0,9) là Tốt thật; ô Tốt (0,6) là Xe thật */
  const rigged = [['P','N','B','A','A','B','N','R','C','C','R','P','P','P','P'],
                  ['R','N','B','A','A','B','N','R','C','C','P','P','P','P','P']];
  const s = createGame(P2(), { seed: 1, now: 0, rigged });
  const rookSq = s.pieces.find(p => p.side === 0 && p.x === 0 && p.y === 9);
  ok(rookSq.type === 'P' && !rookSq.faceUp, 'ô Xe đang úp Tốt thật');
  const moves = legalMovesOf(s.pieces, rookSq.id);
  ok(has(moves, 0, 8) && has(moves, 0, 7), 'quân úp ở ô Xe đi dọc như Xe');
  ok(!has(moves, 0, 6), 'ô Xe bị quân mình ở (0,6) chặn');
  const r = applyAction(s, 'p0', { type: 'move', pieceId: rookSq.id, to: { x: 0, y: 8 }, now: 1 });
  const flipped = s.pieces.find(p => p.id === rookSq.id);
  ok(r.ok && flipped.faceUp && flipped.type === 'P' && flipped.y === 8, 'đi xong lật ra Tốt');
  ok(s.lastMove.flipped && s.lastMove.flipType === 'P', 'lastMove ghi lật Tốt');
  const pawnSq = s.pieces.find(p => p.side === 0 && p.x === 0 && p.y === 6);
  ok(pawnSq.type === 'R', 'ô Tốt đang úp Xe thật');
  const pm = legalMovesOf(s.pieces, pawnSq.id);
  ok(has(pm, 0, 5) && !has(pm, 1, 6) && !has(pm, 0, 7), 'quân úp ở ô Tốt chỉ đi thẳng 1 ô như Tốt');
  ok(applyAction(s, 'p0', { type: 'move', pieceId: pawnSq.id, to: { x: 0, y: 5 }, now: 2 }).ok === false, 'chưa tới lượt Đỏ thì không đi được');
}

/* ---------- Sĩ/Tượng đã lật đi khắp bàn ---------- */
{
  const a = pc(0, 'A', 0, 4), b = pc(0, 'B', 4, 4), block = pc(1, 'P', 5, 5);
  const pieces = [...kings(), a, b, block];
  ok(has(legalMovesOf(pieces, a.id), 1, 3) && has(legalMovesOf(pieces, a.id), 1, 5), 'Sĩ lật rồi đi chéo khắp bàn, qua sông');
  const bm = legalMovesOf(pieces, b.id);
  ok(has(bm, 2, 2) && has(bm, 6, 2) && has(bm, 2, 6), 'Tượng lật rồi đi chéo 2 khắp bàn');
  ok(!has(bm, 6, 6), 'Tượng bị cản quân ở giữa (5,5)');
}

/* ---------- Tốt qua sông, Mã cản chân, Pháo ngòi ---------- */
{
  const p1 = pc(0, 'P', 4, 6), p2 = pc(0, 'P', 2, 4), p3 = pc(1, 'P', 6, 3), p4 = pc(1, 'P', 8, 5);
  const pieces = [...kings(), p1, p2, p3, p4];
  ok(has(legalMovesOf(pieces, p1.id), 4, 5) && !has(legalMovesOf(pieces, p1.id), 3, 6), 'Tốt Đỏ chưa qua sông chỉ đi thẳng');
  ok(has(legalMovesOf(pieces, p2.id), 1, 4) && has(legalMovesOf(pieces, p2.id), 2, 3), 'Tốt Đỏ qua sông đi ngang + thẳng');
  ok(!has(legalMovesOf(pieces, p3.id), 5, 3) && has(legalMovesOf(pieces, p4.id), 7, 5), 'Tốt Đen tương tự theo chiều ngược');
}
{
  const horse = pc(0, 'N', 4, 5), leg = pc(1, 'P', 4, 4);
  const pieces = [...kings(), horse, leg];
  const m = legalMovesOf(pieces, horse.id);
  ok(!has(m, 3, 3) && !has(m, 5, 3), 'Mã bị cản chân phía trên');
  ok(has(m, 2, 4) && has(m, 6, 6), 'Mã đi các hướng không bị cản');
}
{
  const cannon = pc(0, 'C', 4, 6), screen = pc(0, 'P', 4, 4), target = pc(1, 'R', 4, 2), noScreen = pc(1, 'N', 1, 6);
  const pieces = [...kings(), cannon, screen, target, noScreen];
  const m = legalMovesOf(pieces, cannon.id);
  ok(has(m, 4, 5) && !has(m, 4, 4), 'Pháo đi thẳng tới trước ngòi');
  ok(has(m, 4, 2), 'Pháo ăn qua ngòi');
  ok(!has(m, 1, 6) && has(m, 2, 6), 'Pháo không ăn khi chưa có ngòi');
}

/* ---------- tướng đối mặt + chiếu bằng quân úp ---------- */
{
  const pieces = [pc(0, 'K', 4, 9), pc(1, 'K', 4, 0), pc(0, 'P', 4, 5)];
  ok(!inCheck(pieces, 0) && !inCheck(pieces, 1), 'có quân giữa thì hai Tướng không chiếu nhau');
  const pawn = pieces[2];
  ok(!has(legalMovesOf(pieces, pawn.id), 3, 5), 'đi Tốt ngang để lộ mặt Tướng là nước cấm');
  ok(has(legalMovesOf(pieces, pawn.id), 4, 4), 'Tốt tiến vẫn che mặt Tướng thì được');
  const open = [pc(0, 'K', 4, 9), pc(1, 'K', 4, 0)];
  ok(inCheck(open, 0) && inCheck(open, 1), 'hai Tướng đối mặt trống là chiếu nhau');
}
{
  /* quân úp ở ô Xe chiếu dọc cột Tướng Đen */
  const hidden = pc(0, 'P', 3, 5, false, 'R');
  const pieces = [pc(0, 'K', 4, 9), pc(1, 'K', 3, 0), hidden];
  ok(inCheck(pieces, 1), 'quân úp chiếu theo kiểu ô đang đứng');
}

/* ---------- ăn quân úp: chỉ người ăn biết ---------- */
{
  const rook = pc(0, 'R', 4, 5);
  const hidden = pc(1, 'C', 4, 3, false, 'P');
  const s = state([...kings(), rook, hidden], 0);
  const r = applyAction(s, 'p0', { type: 'move', pieceId: rook.id, to: { x: 4, y: 3 }, now: 1 });
  ok(r.ok, 'Xe ăn quân úp');
  ok(s.captured.length === 1 && s.captured[0].type === 'C' && s.captured[0].knownBy === 'p0', 'state ghi người ăn biết mặt Pháo');
  ok(viewFor(s, 'p0').captured[0].type === 'C', 'người ăn thấy mặt quân vừa ăn');
  ok(viewFor(s, 'p1').captured[0].type === null, 'đối thủ không biết quân úp của mình bị ăn là gì');
  ok(viewFor(s, 'spectator').captured[0].type === null, 'người xem không biết');
  ok(viewFor(s, 'p0').remaining[1].C === 1, 'còn úp của Đen theo góc người ăn đã trừ Pháo');
  ok(viewFor(s, 'p1').remaining[1].C === 2, 'còn úp của Đen theo góc Đen vẫn đủ 2 Pháo khả thi');
  ok(!s.log.some(l => l.text.includes('ăn Pháo')), 'nhật ký không lộ mặt quân úp bị ăn');
}

/* ---------- chiếu bí / hết nước đi ---------- */
{
  /* Đen Tướng (4,0) bị Xe Đỏ (0,0) chiếu hàng, Xe (0,1) giữ hàng thoát */
  const pieces = [pc(0, 'K', 3, 9), pc(1, 'K', 4, 0), pc(0, 'R', 0, 1), pc(0, 'R', 8, 2)];
  const s = state(pieces, 0);
  const rook = pieces[3];
  const r = applyAction(s, 'p0', { type: 'move', pieceId: rook.id, to: { x: 8, y: 0 }, now: 1 });
  ok(r.ok && s.phase === 'ended' && s.endReason === 'checkmate' && s.winnerIds[0] === 'p0', 'chiếu bí: Đỏ thắng');
  ok(viewFor(s, 'p1').pieces.every(p => p.type !== null), 'hết ván lộ hết mặt quân');
}
{
  /* Đen không bị chiếu nhưng hết nước: Tướng bị 2 Xe khoá cung */
  const pieces = [pc(0, 'K', 3, 9), pc(1, 'K', 4, 0), pc(0, 'R', 3, 1), pc(0, 'R', 5, 1), pc(0, 'P', 4, 2)];
  ok(!inCheck(pieces, 1), 'thế hết nước không bị chiếu');
  ok(legalMoves(pieces, 1).length === 0, 'Đen hết nước đi hợp lệ');
}

/* ---------- lặp thế / chiếu lặp / 60 nước ---------- */
{
  const s = createGame(P2(), { seed: 3, now: 0 });
  const A = 'A', B = 'B';
  s.history = [
    { key: A, side: null, gaveCheck: false },
    { key: B, side: 0, gaveCheck: true },
    { key: A, side: 1, gaveCheck: false },
    { key: B, side: 0, gaveCheck: true },
    { key: A, side: 1, gaveCheck: false },
  ];
  ok(adjudicateRepeat(s) === 0, 'chiếu lặp mãi: bên chiếu (Đỏ) bị xử thua');
  s.history[1].gaveCheck = false; s.history[3].gaveCheck = false;
  ok(adjudicateRepeat(s) === 'draw', 'lặp thế 3 lần không chiếu lặp thì hoà');
  s.history = s.history.slice(0, 3);
  ok(adjudicateRepeat(s) === null, 'mới lặp 2 lần chưa xử');
}
{
  const rook = pc(0, 'R', 0, 5);
  const s = state([...kings(), rook], 0);
  s.quietPlies = 119;
  const r = applyAction(s, 'p0', { type: 'move', pieceId: rook.id, to: { x: 0, y: 4 }, now: 1 });
  ok(r.ok && s.phase === 'ended' && s.endReason === 'quiet60' && s.winnerIds.length === 0, '120 nửa-nước không ăn/lật thì hoà');
}
{
  /* ăn quân hoặc lật quân thì đồng hồ 60 nước đặt lại */
  const hidden = pc(0, 'R', 0, 6, false, 'P');
  const s = state([...kings(), hidden], 0);
  s.quietPlies = 119;
  applyAction(s, 'p0', { type: 'move', pieceId: hidden.id, to: { x: 0, y: 5 }, now: 1 });
  ok(s.phase === 'playing' && s.quietPlies === 0, 'lật quân đặt lại đếm 60 nước');
}

/* ---------- xin thua / nước sai ---------- */
{
  const s = createGame(P2(), { seed: 5, now: 0 });
  ok(applyAction(s, 'p1', { type: 'move', from: { x: 0, y: 0 }, to: { x: 0, y: 1 }, now: 1 }).ok === false, 'Đen đi trước lượt bị từ chối');
  ok(applyAction(s, 'p0', { type: 'move', from: { x: 4, y: 9 }, to: { x: 4, y: 5 }, now: 1 }).ok === false, 'Tướng nhảy khỏi cung bị từ chối');
  ok(applyAction(s, 'khach', { type: 'resign', now: 1 }).ok === false, 'người xem không xin thua được');
  const r = applyAction(s, 'p1', { type: 'resign', now: 2 });
  ok(r.ok && s.phase === 'ended' && s.winnerIds[0] === 'p0' && s.endReason === 'resign', 'xin thua: đối thủ thắng');
  ok(applyAction(s, 'p0', { type: 'resign', now: 3 }).ok === false, 'ván xong không hành động nữa');
}

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
