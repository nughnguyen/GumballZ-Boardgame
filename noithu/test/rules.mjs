// Test luật Nối Thú — chạy: node test/rules.mjs
import {
  ANIMALS, DIFFS, createGame, applyAction, viewFor, actors,
  findPath, findMove, hasMove, generateBoard, reshuffleBoard, tilesLeft,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));
const boardOf = (cols, rows, cells) => {
  const b = new Array(cols * rows).fill(-1);
  for (const [x, y, v] of cells) b[y * cols + x] = v;
  return b;
};

/* 36 loài */
ok(ANIMALS.length === 36, 'đủ 36 loài thú');
ok(new Set(ANIMALS.map(a => a.icon)).size === 36, 'icon 36 loài khác nhau');

/* đường nối: thẳng, 1 rẽ, 2 rẽ, vòng mép, bị chặn */
{
  const b = boardOf(4, 3, [[0, 0, 1], [3, 0, 1]]);
  const p = findPath(b, 4, 3, 0, 3);
  ok(p && p.length === 2, 'nối thẳng hàng trống');
}
{
  const b = boardOf(4, 3, [[0, 0, 1], [3, 2, 1], [1, 0, 2], [2, 0, 2], [0, 1, 3], [0, 2, 3]]);
  const p = findPath(b, 4, 3, 0, 11);
  ok(p && p.length <= 4, 'nối 2 lần rẽ qua ô trống');
}
{
  /* vòng ra ngoài mép bàn */
  const b = boardOf(3, 3, [[0, 1, 1], [2, 1, 1], [1, 1, 2], [1, 0, 2], [1, 2, 2]]);
  const p = findPath(b, 3, 3, 3, 5);
  ok(p && p.some(pt => pt.y === -1 || pt.y === 3), 'đường vòng ra ngoài mép bàn');
}
{
  /* bị vây kín: không nối được */
  const b = boardOf(3, 3, [[1, 1, 1], [0, 0, 1], [1, 0, 2], [0, 1, 2], [2, 1, 2], [1, 2, 2], [0, 2, 2], [2, 0, 2], [2, 2, 2]]);
  ok(findPath(b, 3, 3, 4, 0) === null, 'ô bị vây kín thì không nối được');
  ok(findPath(b, 3, 3, 4, 4) === null, 'không nối ô với chính nó');
  ok(findPath(b, 3, 3, 4, 1) === null, 'khác loài không nối được');
}
{
  /* cần 3 lần rẽ thì bị từ chối: tường chắn so le */
  const cells = [[0, 0, 1], [4, 4, 1]];
  for (let y = 0; y < 4; y++) cells.push([2, y, 2]); /* tường dọc x=2, hở ở y=4 */
  for (let x = 0; x < 5; x++) if (x !== 4) cells.push([x, 3, 3]);
  const b = boardOf(5, 5, cells);
  const p = findPath(b, 5, 5, 0, 24);
  ok(!p || p.length <= 4, 'đường trả về không bao giờ quá 2 lần rẽ');
}

/* sinh bàn: chẵn từng loài, có đường nối mở đầu, đủ cặp */
for (const [key, d] of Object.entries(DIFFS)) {
  for (let seed = 1; seed <= 20; seed++) {
    const s = { seed: seed * 7919 };
    const b = generateBoard(s, d);
    ok(b.length === d.cols * d.rows, `${key} seed ${seed}: đủ ô`);
    const cnt = {};
    b.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; });
    ok(Object.values(cnt).every(c => c % 2 === 0), `${key} seed ${seed}: mỗi loài số ô chẵn`);
    ok(Object.keys(cnt).length <= d.types, `${key} seed ${seed}: không quá ${d.types} loài`);
    ok(hasMove(b, d.cols, d.rows), `${key} seed ${seed}: có đường nối mở đầu`);
  }
}

/* xáo lại giữ nguyên đa tập ô còn lại */
{
  const s = { seed: 12345 };
  const b = generateBoard(s, DIFFS.medium);
  b[0] = -1; b[1] = -1; b[5] = -1;
  const before = b.filter(v => v >= 0).sort((x, y) => x - y).join(',');
  const after = reshuffleBoard(s, b, 10, 7);
  ok(after.filter(v => v >= 0).sort((x, y) => x - y).join(',') === before, 'xáo giữ nguyên các ô còn lại');
  ok(after[0] === -1 && after[1] === -1 && after[5] === -1, 'xáo không lấp ô trống');
}

/* hết đường nối: bàn 2x2 chéo loài */
{
  const b = [0, 1, 1, 0];
  ok(!hasMove(b, 2, 2) || !!findMove(b, 2, 2), 'findMove nhất quán');
  const stuck = boardOf(2, 2, [[0, 0, 0], [1, 0, 1], [0, 1, 1], [1, 1, 0]]);
  /* 2x2 chéo: cặp chéo vòng mép cần 3 lần rẽ nên hết đường nối */
  ok(!hasMove(stuck, 2, 2), 'bàn 2x2 chéo hết đường nối (cần 3 lần rẽ)');
}

/* tạo ván: cùng bố cục, view giấu bàn người khác */
{
  const s = createGame(P(4), { difficulty: 'easy', seed: 42, now: 1000 });
  ok(s.players.length === 4 && s.totalPairs === 24, 'ván dễ 24 cặp');
  ok(JSON.stringify(s.prog.p0.board) === JSON.stringify(s.prog.p3.board), 'cả phòng cùng một bố cục');
  const v = viewFor(s, 'p0');
  ok(v.you.board.length === 48, 'view có bàn của mình');
  ok(v.players.every(p => !('board' in p)), 'view không lộ bàn người khác');
  ok(v.players[1].pct === 0 && v.players[1].score === 0, 'view chỉ có tiến độ người khác');
  ok(actors(s).length === 4, 'actors = mọi người đang đua');
  ok(s.deadline === 1000 + 240 * 1000, 'deadline theo độ khó');
}

/* nối cặp: điểm, combo, gợi ý, xáo, hết lượt */
{
  const s = createGame(P(1), { difficulty: 'easy', seed: 7, now: 0 });
  const mv = findMove(s.prog.p0.board, s.cols, s.rows);
  let r = applyAction(s, 'p0', { type: 'match', a: mv.a, b: mv.b, now: 1000 });
  ok(r.ok && s.prog.p0.cleared === 1 && s.prog.p0.score === 10, 'nối cặp đầu +10 điểm');
  const mv2 = findMove(s.prog.p0.board, s.cols, s.rows);
  r = applyAction(s, 'p0', { type: 'match', a: mv2.a, b: mv2.b, now: 3000 });
  ok(r.ok && s.prog.p0.combo === 2 && s.prog.p0.score === 22, 'combo bậc 2 cộng thêm +2');
  const mv3 = findMove(s.prog.p0.board, s.cols, s.rows);
  r = applyAction(s, 'p0', { type: 'match', a: mv3.a, b: mv3.b, now: 3000 + 6000 });
  ok(r.ok && s.prog.p0.combo === 1, 'quá 5 giây combo về 1');
  r = applyAction(s, 'p0', { type: 'match', a: mv.a, b: mv.b, now: 10000 });
  ok(!r.ok, 'nối lại ô đã trống bị từ chối');
  r = applyAction(s, 'p0', { type: 'hint', now: 11000 });
  ok(r.ok && s.prog.p0.hintsLeft === 2 && s.prog.p0.hint.length === 2, 'gợi ý trừ 1 lượt, chỉ ra 2 ô');
  const [ha, hb] = s.prog.p0.hint;
  ok(s.prog.p0.board[ha] === s.prog.p0.board[hb] && findPath(s.prog.p0.board, s.cols, s.rows, ha, hb), 'gợi ý là cặp nối được thật');
  applyAction(s, 'p0', { type: 'hint', now: 12000 });
  applyAction(s, 'p0', { type: 'hint', now: 13000 });
  r = applyAction(s, 'p0', { type: 'hint', now: 14000 });
  ok(!r.ok, 'hết 3 gợi ý thì bị từ chối');
  r = applyAction(s, 'p0', { type: 'shuffle', now: 15000 });
  ok(r.ok && s.prog.p0.shufflesLeft === 1, 'xáo chủ động trừ 1 lượt');
  applyAction(s, 'p0', { type: 'shuffle', now: 16000 });
  r = applyAction(s, 'p0', { type: 'shuffle', now: 17000 });
  ok(!r.ok, 'hết 2 lượt xáo thì bị từ chối');
}

/* tự xáo miễn phí khi hết đường nối */
{
  const s = createGame(P(1), { difficulty: 'easy', seed: 3, now: 0 });
  /* dựng bàn 4×2: nối cặp 2 xong thì 2×2 chéo bên phải hết đường */
  s.cols = 4; s.rows = 2; s.totalPairs = 4;
  const pr = s.prog.p0;
  pr.board = [2, 2, 0, 1, 9, 10, 1, 0];
  pr.cleared = 1;
  ok(hasMove(pr.board, 4, 2), 'trước khi nối vẫn còn đường');
  const r = applyAction(s, 'p0', { type: 'match', a: 0, b: 1, now: 1000 });
  ok(r.ok, 'nối cặp 2');
  ok(pr.autoShuffles === 1, 'hết đường nối thì tự xáo miễn phí');
  ok(tilesLeft(pr.board) === 6, 'tự xáo không làm mất ô');
}

/* sạch bàn thắng + thưởng thời gian; hết giờ xếp hạng; chia đội */
{
  const s = createGame(P(2), { difficulty: 'easy', seed: 11, now: 0 });
  const pr = s.prog.p1;
  /* để lại đúng 1 cặp kề nhau cho p1 */
  pr.board = new Array(48).fill(-1);
  pr.board[0] = 5; pr.board[1] = 5;
  pr.cleared = s.totalPairs - 1;
  const r = applyAction(s, 'p1', { type: 'match', a: 0, b: 1, now: 60000 });
  ok(r.ok && s.phase === 'ended' && s.winner === 'p1', 'sạch trước thắng cuộc đua');
  ok(s.final.summary.p1.timeLeftSec === 180, 'summary ghi thời gian còn lại');
  ok(pr.score >= 180, 'thưởng thời gian cộng vào điểm');
}
{
  const s = createGame(P(3), { difficulty: 'easy', seed: 12, now: 0 });
  s.prog.p0.cleared = 10; s.prog.p0.score = 100;
  s.prog.p1.cleared = 12; s.prog.p1.score = 90;
  s.prog.p2.cleared = 12; s.prog.p2.score = 95;
  const r = applyAction(s, 'p0', { type: 'timeup', now: s.deadline + 1 });
  ok(r.ok && s.phase === 'ended' && s.winner === 'p2', 'hết giờ: nhiều cặp nhất, hòa cặp so điểm');
}
{
  const s = createGame(P(4), { difficulty: 'easy', seed: 13, now: 0, team: 'team' });
  ok(viewFor(s, 'p0').players.map(p => p.team).join(',') === '0,1,0,1', 'chia đội theo ghế chẵn/lẻ');
  const pr = s.prog.p2;
  pr.board = new Array(48).fill(-1);
  pr.board[0] = 3; pr.board[1] = 3;
  pr.cleared = s.totalPairs - 1;
  applyAction(s, 'p2', { type: 'match', a: 0, b: 1, now: 5000 });
  ok(s.winnerTeam === 0 && s.winnerIds.join(',') === 'p0,p2', 'đội có người sạch trước thắng cả đội');
}
{
  /* xin thua: còn 1 người trong cuộc đua thì người đó thắng */
  const s = createGame(P(2), { difficulty: 'easy', seed: 14, now: 0 });
  applyAction(s, 'p1', { type: 'resign', now: 1000 });
  ok(s.phase === 'ended' && s.winner === 'p0', 'đối thủ xin thua, người còn lại thắng');
  const solo = createGame(P(1), { difficulty: 'easy', seed: 14, now: 0 });
  applyAction(solo, 'p0', { type: 'resign', now: 1000 });
  ok(solo.phase === 'ended' && solo.winner === null, 'chơi đơn xin thua thì không ai thắng');
}
{
  /* optOk + giới hạn người */
  let threw = false;
  try { createGame(P(9), {}); } catch (e) { threw = true; }
  ok(threw, 'quá 8 người bị từ chối');
  const s = createGame(P(2), { difficulty: 'sai', team: 'sai', seed: 1, now: 0 });
  ok(s.opts.difficulty === 'medium' && s.opts.team === 'off', 'opts sai thì về mặc định');
}

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra THẤT BẠI ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
