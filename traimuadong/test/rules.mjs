// Test luật Trại Mùa Đông — chạy: node test/rules.mjs
import {
  ITEMS, OBJECTIVES, CRISES, createGame, applyAction, viewFor, actors,
  objectiveDone, objectiveProgress, optOk,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));
const passAll = s => { let g = 0; while (s.phase === 'action' && g++ < 50) applyAction(s, s.turn, { type: 'pass' }); };

/* tạo ván + tùy chọn */
ok(optOk('rounds', '6') && optOk('traitor', 'always') && !optOk('rounds', '5') && !optOk('x', 'y'), 'optOk');
try { createGame(P(1), {}); ok(false, '1 người phải bị chặn'); } catch (e) { ok(true, '1 người bị chặn'); }
try { createGame(P(7), {}); ok(false, '7 người phải bị chặn'); } catch (e) { ok(true, '7 người bị chặn'); }
{
  const s = createGame(P(4), { rounds: '6', traitor: 'never', seed: 42, now: 0 });
  ok(s.phase === 'action' && s.round === 1 && s.morale === 6 && s.food === 8, 'khởi tạo trại 4 người');
  ok(s.players.every(p => s.prog[p.id].hand.length === 3), 'mỗi người 3 lá đầu ván');
  ok(s.players.every(p => s.prog[p.id].dice.length === 2), 'trại 4 người: 2 xúc xắc');
  ok(!s.players.some(p => s.prog[p.id].isTraitor), 'traitor=never: không kẻ phản bội');
  ok(s.crisisNeed === 2 && CRISES.includes(s.crisis), 'khủng hoảng cần 2 lá với 4 người');
  ok(actors(s).length === 1 && actors(s)[0] === s.turn, 'actors = người tới lượt');
  const s2 = createGame(P(2), { traitor: 'always', seed: 42, now: 0 });
  ok(s2.players.every(p => s2.prog[p.id].dice.length === 3), 'trại 2 người: 3 xúc xắc');
  ok(!s2.players.some(p => s2.prog[p.id].isTraitor), '2 người: không kẻ phản bội kể cả always');
  const s3 = createGame(P(5), { traitor: 'always', seed: 7, now: 0 });
  ok(s3.players.filter(p => s3.prog[p.id].isTraitor).length === 1, 'always 5 người: đúng 1 kẻ phản bội');
  ok(Object.keys(OBJECTIVES).length === 6 && Object.keys(ITEMS).length === 4, '6 mục tiêu, 4 loại lá');
}

/* hành động trong lượt */
{
  const s = createGame(P(4), { traitor: 'never', seed: 11, now: 0 });
  const me = s.turn, pr = s.prog[me];
  const other = s.players.find(p => p.id !== me).id;
  ok(!applyAction(s, other, { type: 'pass' }).ok, 'chưa tới lượt không hành động được');
  ok(!applyAction(s, 'khach', { type: 'pass' }).ok, 'người xem không hành động được');
  pr.dice = [6, 1];
  const handBefore = pr.hand.length;
  ok(applyAction(s, me, { type: 'scavenge', die: 0 }).ok, 'lục đồ xúc xắc 6');
  ok(pr.hand.length === Math.min(6, handBefore + 2), 'xúc xắc 6 lục 2 lá');
  const pressureBefore = s.pressure;
  pr.hand = ['food'];
  ok(applyAction(s, me, { type: 'scavenge', die: 0 }).ok, 'lục đồ xúc xắc 1');
  ok(s.pressure === pressureBefore + 1, 'xúc xắc 1 gây tiếng động, áp lực +1');
  ok(pr.dice.length === 0, 'tiêu hết xúc xắc');
  ok(!applyAction(s, me, { type: 'build', die: 0 }).ok, 'hết xúc xắc không xây được');
  ok(applyAction(s, me, { type: 'pass' }).ok && s.turn !== me, 'pass sang lượt người khác');
}
{
  const s = createGame(P(4), { traitor: 'never', seed: 12, now: 0 });
  const me = s.turn, pr = s.prog[me];
  pr.dice = [4, 5];
  const barBefore = s.barricade;
  applyAction(s, me, { type: 'build', die: 0 });
  ok(s.barricade === barBefore + 2, 'xây xúc xắc 4: hàng rào +2');
  applyAction(s, me, { type: 'defend', die: 0 });
  ok(s.killsThisRound === 2 && pr.stats.kills === 2, 'chống đỡ xúc xắc 5: hạ 2 zombie');
}
{
  const s = createGame(P(4), { traitor: 'never', seed: 13, now: 0 });
  const me = s.turn, pr = s.prog[me];
  const friend = s.players.find(p => p.id !== me);
  pr.dice = [2, 2, 2, 2];
  pr.hand = ['food', 'medicine', 'tool', 'weapon'];
  const foodBefore = s.food, moraleBefore = s.morale, barBefore = s.barricade;
  applyAction(s, me, { type: 'share', die: 0, card: 0 });
  ok(s.food === foodBefore + 2, 'chia sẻ lương thực: kho +2');
  applyAction(s, me, { type: 'share', die: 0, card: 0 });
  ok(s.morale === moraleBefore + 1, 'chia sẻ thuốc: tinh thần +1');
  applyAction(s, me, { type: 'share', die: 0, card: 0 });
  ok(s.barricade === barBefore + 2, 'chia sẻ dụng cụ: hàng rào +2');
  pr.hand = ['food'];
  const friendHand = s.prog[friend.id].hand.length;
  applyAction(s, me, { type: 'share', die: 0, card: 0, target: friend.id });
  ok(s.prog[friend.id].hand.length === friendHand + 1 && pr.stats.shares === 4, 'đưa lá cho bạn');
  ok(!applyAction(s, me, { type: 'share', die: 0, target: friend.id }).ok, 'đưa lá mà không chọn lá bị chặn');
}

/* đóng góp úp + mở bài khủng hoảng */
{
  const s = createGame(P(4), { traitor: 'never', seed: 21, now: 0 });
  s.crisis = CRISES.find(c => c.id === 'flu'); /* cần medicine */
  s.crisisNeed = 2;
  s.pressure = 0; s.food = 10;
  const moraleBefore = s.morale;
  for (const p of s.players) s.prog[p.id].hand = ['medicine', 'food'];
  /* hai người đầu góp đúng, hai người sau không góp */
  let contributed = 0;
  let g = 0;
  while (s.phase === 'action' && g++ < 20) {
    if (contributed < 2) { applyAction(s, s.turn, { type: 'contribute', card: 0 }); contributed++; }
    applyAction(s, s.turn, { type: 'pass' });
  }
  ok(s.phase === 'vote', 'hết lượt sang bỏ phiếu');
  ok(s.report.crisisOk && s.report.good === 2 && s.report.bad === 0, 'khủng hoảng đủ lá đúng loại');
  ok(s.morale === moraleBefore, 'qua khủng hoảng không mất tinh thần');
  ok(s.food === 8, 'cả trại ăn 2 lương thực');
  const v = viewFor(s, 'p0');
  ok(v.report.contributed.length === 2, 'mở bài thấy lá đã góp');
}
{
  const s = createGame(P(4), { traitor: 'always', seed: 22, now: 0 });
  s.crisis = CRISES.find(c => c.id === 'flu');
  s.crisisNeed = 2; s.pressure = 0; s.food = 10;
  const traitor = s.players.find(p => s.prog[p.id].isTraitor);
  for (const p of s.players) s.prog[p.id].hand = ['food', 'medicine'];
  let g = 0;
  while (s.phase === 'action' && g++ < 20) {
    /* kẻ phản bội góp lá sai (food), một người tốt góp đúng, còn lại bỏ mặc */
    if (s.turn === traitor.id) applyAction(s, s.turn, { type: 'contribute', card: 0 });
    else if (s.contributions.length < 2 && s.turn !== traitor.id && !s.contributions.some(c => c.card === 'medicine')) {
      applyAction(s, s.turn, { type: 'contribute', card: 1 });
    }
    applyAction(s, s.turn, { type: 'pass' });
  }
  ok(s.report.good === 1 && s.report.bad === 1 && !s.report.crisisOk, 'lá sai không tính, khủng hoảng vỡ');
  ok(s.prog[traitor.id].sabotage === 1, 'góp lá sai tính 1 lần phá hoại');
  ok(s.morale === 4, 'khủng hoảng vỡ mất 2 tinh thần');
  /* đóng góp 2 lần trong vòng bị chặn đã kiểm ở vòng sau */
}

/* zombie lọt lưới + thiếu lương thực */
{
  const s = createGame(P(2), { rounds: '4', seed: 31, now: 0 });
  s.crisisNeed = 0; s.pressure = 10; s.barricade = 0; s.killsThisRound = 0; s.food = 0; s.morale = 10;
  passAll(s);
  ok(s.phase === 'report', '2 người: không bỏ phiếu, sang báo cáo');
  ok(s.report.breach === 10, 'zombie lọt lưới 10');
  ok(s.morale === 10 - 5 - 1, 'mất tinh thần vì lọt lưới + thiếu ăn');
}

/* bỏ phiếu trục xuất */
{
  const s = createGame(P(4), { traitor: 'always', seed: 41, now: 0 });
  s.crisisNeed = 0; s.pressure = 0; s.food = 10;
  const traitor = s.players.find(p => s.prog[p.id].isTraitor);
  passAll(s);
  ok(s.phase === 'vote' && actors(s).length === 4, 'cả trại bỏ phiếu');
  ok(!applyAction(s, traitor.id, { type: 'vote', target: traitor.id }).ok, 'không tự bầu mình');
  for (const p of s.players) {
    applyAction(s, p.id, { type: 'vote', target: p.id === traitor.id ? null : traitor.id });
  }
  ok(s.phase === 'report', 'bầu xong sang báo cáo');
  ok(s.prog[traitor.id].exiled && s.report.exiledWasTraitor, 'quá nửa phiếu: kẻ phản bội bị trục xuất');
  ok(s.morale === 7, 'đuổi đúng kẻ phản bội tinh thần +1');
  ok(s.players.filter(p => p.id !== traitor.id).every(p => s.prog[p.id].exposedTraitor), 'người bầu đúng được ghi công');
  const v = viewFor(s, s.players.find(p => p.id !== traitor.id).id);
  ok(v.players.find(p => p.id === traitor.id).isTraitor === true, 'người bị đuổi lật thân phận');
  ok(applyAction(s, actors(s)[0], { type: 'next' }).ok && s.round === 2, 'sang vòng 2');
  ok(s.prog[traitor.id].dice.length === 0, 'người bị đuổi không có xúc xắc');
}
{
  /* đuổi oan + phiếu hòa không ai bị đuổi */
  const s = createGame(P(4), { traitor: 'never', seed: 42, now: 0 });
  s.crisisNeed = 0; s.pressure = 0; s.food = 10;
  passAll(s);
  applyAction(s, 'p0', { type: 'vote', target: 'p1' });
  applyAction(s, 'p1', { type: 'vote', target: 'p0' });
  applyAction(s, 'p2', { type: 'vote', target: null });
  applyAction(s, 'p3', { type: 'vote', target: null });
  ok(s.phase === 'report' && !s.players.some(p => s.prog[p.id].exiled), 'phiếu chia đều: không ai bị đuổi');
}

/* mục tiêu + kết thúc */
{
  const s = createGame(P(2), { rounds: '4', seed: 51, now: 0 });
  s.prog.p0.objective = 'builder'; s.prog.p0.stats.builds = 3;
  s.prog.p1.objective = 'hunter'; s.prog.p1.stats.kills = 2;
  ok(objectiveDone(s, 'p0') && !objectiveDone(s, 'p1'), 'mục tiêu xong/chưa xong');
  ok(objectiveProgress(s, 'p1') === 2, 'tiến độ mục tiêu');
  s.round = 4; s.phase = 'report'; s.report = { round: 4 };
  applyAction(s, 'p0', { type: 'next', now: 9999 });
  ok(s.phase === 'ended' && s.endReason === 'survived', 'sống sót hết vòng: ván kết thúc');
  ok(JSON.stringify(s.winnerIds) === JSON.stringify(['p0']), 'chỉ người xong mục tiêu thắng cá nhân');
  ok(s.final.summary.p0.objectiveDone && !s.final.summary.p1.objectiveDone, 'summary mục tiêu');
  ok(!applyAction(s, 'p0', { type: 'pass' }).ok, 'ván xong không hành động được');
}
{
  const s = createGame(P(4), { traitor: 'always', seed: 52, now: 0 });
  s.morale = 1; s.crisisNeed = 99; s.pressure = 0; s.food = 10;
  passAll(s);
  ok(s.phase === 'ended' && s.endReason === 'morale', 'tinh thần về 0: trại sụp');
  const traitor = s.players.find(p => s.prog[p.id].isTraitor);
  ok(JSON.stringify(s.winnerIds) === JSON.stringify([traitor.id]), 'trại sụp: kẻ phản bội thắng');
}
{
  /* trại sống sót nhưng kiệt quệ + phá hoại đủ: kẻ phản bội thắng kèm */
  const s = createGame(P(4), { rounds: '4', traitor: 'always', seed: 53, now: 0 });
  const traitor = s.players.find(p => s.prog[p.id].isTraitor);
  s.prog[traitor.id].sabotage = 3;
  s.morale = 2; s.round = 4; s.phase = 'report'; s.report = { round: 4 };
  applyAction(s, s.players.find(p => p.id !== traitor.id).id, { type: 'next' });
  ok(s.winnerIds.includes(traitor.id), 'tinh thần ≤2 + phá hoại 3: kẻ phản bội thắng kèm');
}

/* view giấu thông tin */
{
  const s = createGame(P(4), { traitor: 'always', seed: 61, now: 0 });
  const v = viewFor(s, 'p0');
  ok(v.you.hand.length === 3 && v.you.objective, 'thấy bài + mục tiêu của mình');
  ok(v.players.filter(p => p.id !== 'p0').every(p => p.objective === null && p.isTraitor === null && !('hand' in p)), 'giấu bài/mục tiêu/thân phận người khác');
  ok(v.players.every(p => !('goodContrib' in p.stats)), 'không lộ ai góp đúng loại');
  ok(!('deck' in v) && !('contributions' in v), 'giấu chồng bài + lá đóng góp');
  const spec = viewFor(s, 'khach-xem');
  ok(spec.spec && spec.you === null, 'người xem không có bài');
  /* góp úp: view chỉ thấy số lá */
  const me = s.turn;
  applyAction(s, me, { type: 'contribute', card: 0 });
  ok(!applyAction(s, me, { type: 'contribute', card: 0 }).ok, 'góp 2 lần một vòng bị chặn');
  const v2 = viewFor(s, s.players.find(p => p.id !== me).id);
  ok(v2.contributionsCount === 1 && v2.report === null, 'chỉ thấy số lá đã góp, chưa mở bài');
}

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
