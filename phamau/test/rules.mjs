// Test luật Pha Màu — chạy: node test/rules.mjs
import {
  PAINTS, MODES, MAX_DROPS, STICKERS, mixColor, scoreMix, colorName,
  hintOk, dailyColors, createGame, applyAction, viewFor, actors,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));
const hue = rgb => {
  const [r, g, b] = rgb.map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx === mn) return 0;
  let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
  return (h * 60 + 360) % 360;
};

/* trộn màu cơ bản */
ok(PAINTS.length === 5, '5 hũ màu');
ok(STICKERS.length === 16, '16 bạn dán hình');
{
  const orange = mixColor([1, 1, 0, 0, 0]);
  ok(hue(orange) > 10 && hue(orange) < 55, 'đỏ+vàng ra cam: ' + orange);
  const green = mixColor([0, 1, 1, 0, 0]);
  ok(hue(green) > 80 && hue(green) < 170, 'vàng+xanh ra xanh lá: ' + green);
  const purple = mixColor([1, 0, 1, 0, 0]);
  ok(hue(purple) > 240 && hue(purple) < 330, 'đỏ+xanh ra tím: ' + purple);
  const light = mixColor([1, 1, 0, 4, 0]), plain = mixColor([1, 1, 0, 0, 0]);
  ok(light[0] + light[1] + light[2] > plain[0] + plain[1] + plain[2], 'thêm trắng nhạt đi');
  const dark = mixColor([1, 1, 0, 0, 1]);
  ok(dark[0] + dark[1] + dark[2] < plain[0] + plain[1] + plain[2], 'thêm đen tối lại');
  const brown = mixColor([2, 2, 2, 0, 0]);
  ok(brown[0] > brown[2] && Math.max(...brown) < 170, 'ba màu chính ra nâu trầm: ' + brown);
}
/* tỉ lệ + điểm */
ok(JSON.stringify(mixColor([1, 1, 0, 0, 0])) === JSON.stringify(mixColor([3, 3, 0, 0, 0])), '1+1 giống hệt 3+3');
ok(scoreMix([2, 1, 0, 3, 0], [2, 1, 0, 3, 0]) === 100, 'đúng công thức 100 điểm');
ok(scoreMix([4, 2, 0, 6, 0], [2, 1, 0, 3, 0]) === 100, 'đúng tỉ lệ nhân đôi vẫn 100');
{
  const recipe = [2, 2, 0, 2, 0];
  const near = scoreMix([2, 2, 0, 3, 0], recipe);
  const far = scoreMix([0, 0, 4, 0, 2], recipe);
  const empty = scoreMix([0, 0, 0, 0, 0], recipe);
  ok(near > far && near > empty, `càng giống càng nhiều điểm (${near} > ${far}, ${empty})`);
  ok(near >= 80, 'lệch 1 giọt trắng vẫn điểm cao: ' + near);
  ok(far >= 0 && far <= 100, 'điểm trong 0–100');
}
ok(colorName([240, 130, 30]).includes('cam'), 'gọi tên cam');
ok(colorName([250, 250, 250]) === 'trắng', 'gọi tên trắng');
ok(colorName([20, 20, 20]) === 'đen', 'gọi tên đen');
ok(hintOk('trời chiều') && hintOk('lá non mơn') && !hintOk('màu cam') && !hintOk('một hai ba bốn') && !hintOk(''), 'gợi ý 1–3 chữ, cấm tên màu');

/* màu hôm nay */
{
  const a = dailyColors('2026-12-30'), b = dailyColors('2026-12-30'), c = dailyColors('2026-12-31');
  ok(a.length === 5, 'mỗi ngày 5 màu');
  ok(JSON.stringify(a) === JSON.stringify(b), 'cùng ngày cùng đề');
  ok(JSON.stringify(a) !== JSON.stringify(c), 'khác ngày khác đề');
  ok(a.every(x => x.recipe.reduce((p, q) => p + q, 0) <= MAX_DROPS), 'công thức hôm nay pha được');
}

/* tạo ván + nhỏ giọt/chốt */
for (const mode of Object.keys(MODES)) {
  const s = createGame(P(mode === 'hint' ? 3 : 2), { mode, seed: 42, now: 0 });
  ok(s.phase === 'mixing' && s.round === 1, mode + ': bắt đầu vòng 1');
  ok(s.recipe.reduce((a, b) => a + b, 0) <= 12, mode + ': công thức mẫu pha được');
}
{
  const s = createGame(P(2), { mode: 'look', rounds: '3', seconds: '60', seed: 7, now: 0 });
  ok(applyAction(s, 'p0', { type: 'drop', paint: 0, delta: 1, now: 1000 }).ok, 'nhỏ giọt');
  ok(applyAction(s, 'p0', { type: 'drop', paint: 0, delta: -1, now: 1000 }).ok, 'bớt giọt');
  ok(!applyAction(s, 'p0', { type: 'drop', paint: 0, delta: -1, now: 1000 }).ok, 'bớt khi chưa có giọt bị chặn');
  for (let i = 0; i < MAX_DROPS; i++) applyAction(s, 'p0', { type: 'drop', paint: 1, delta: 1, now: 1000 });
  ok(!applyAction(s, 'p0', { type: 'drop', paint: 1, delta: 1, now: 1000 }).ok, 'tối đa 16 giọt');
  ok(applyAction(s, 'p0', { type: 'wash', now: 1000 }).ok && s.prog.p0.bowl.every(v => v === 0), 'rửa chén sạch');
  /* pha đúng công thức -> 100 */
  s.recipe.forEach((v, i) => { for (let k = 0; k < v; k++) applyAction(s, 'p0', { type: 'drop', paint: i, delta: 1, now: 1000 }); });
  ok(applyAction(s, 'p0', { type: 'lock', now: 1000 }).ok, 'chốt');
  ok(!applyAction(s, 'p0', { type: 'drop', paint: 0, delta: 1, now: 1000 }).ok, 'chốt rồi không sửa được');
  ok(s.phase === 'mixing', 'chưa lật khi còn người chưa chốt');
  applyAction(s, 'p1', { type: 'lock', now: 1000 });
  ok(s.phase === 'reveal', 'cả bàn chốt thì lật kết quả');
  ok(s.reveal.rows.find(r => r.id === 'p0').score === 100, 'pha đúng công thức được 100');
  ok(s.reveal.rows.find(r => r.id === 'p0').sticker, '>=90 được dán hình');
  ok(JSON.stringify(s.reveal.recipe) === JSON.stringify(s.recipe), 'lật kết quả hiện công thức');
  ok(applyAction(s, 'p0', { type: 'next', now: 2000 }).ok && s.round === 2 && s.phase === 'mixing', 'sang vòng 2');
}
/* hết giờ tự chốt chén đang có */
{
  const s = createGame(P(2), { mode: 'look', seconds: '30', seed: 9, now: 0 });
  applyAction(s, 'p0', { type: 'drop', paint: 0, delta: 1, now: 1000 });
  const r = applyAction(s, 'p1', { type: 'drop', paint: 1, delta: 1, now: 31000 });
  ok(r.ok && r.timeup && s.phase === 'reveal', 'hết giờ tự lật kết quả');
  ok(s.reveal.rows.find(x => x.id === 'p0').bowl[0] === 1, 'tính màu đang có trong chén');
}
/* pha mù: 3 lần thử lấy lần giống nhất */
{
  const s = createGame(P(1), { mode: 'blind', rounds: '3', seed: 11, now: 0 });
  const v = viewFor(s, 'p0');
  ok(v.you.bowlRgb === null, 'pha mù không thấy màu chén mình');
  ok(v.targetRgb !== null, 'pha mù vẫn thấy màu mẫu');
  /* lần 1 pha bậy, lần 2 đúng công thức, lần 3 bậy */
  applyAction(s, 'p0', { type: 'drop', paint: 4, delta: 1, now: 1000 });
  applyAction(s, 'p0', { type: 'lock', now: 1000 });
  ok(s.phase === 'mixing' && s.prog.p0.tries.length === 1, 'thử lần 1 xong pha tiếp');
  s.recipe.forEach((cnt, i) => { for (let k = 0; k < cnt; k++) applyAction(s, 'p0', { type: 'drop', paint: i, delta: 1, now: 1000 }); });
  applyAction(s, 'p0', { type: 'lock', now: 1000 });
  applyAction(s, 'p0', { type: 'drop', paint: 4, delta: 1, now: 1000 });
  applyAction(s, 'p0', { type: 'lock', now: 1000 });
  ok(s.phase === 'reveal', 'đủ 3 lần thử thì lật');
  ok(s.reveal.rows[0].score === 100, 'tính lần giống nhất (100)');
  ok(s.reveal.rows[0].tries.length === 3, 'ghi đủ 3 lần thử');
}
/* gợi ý: người gợi ý điểm trung bình */
{
  const s = createGame(P(3), { mode: 'hint', rounds: '3', seed: 13, now: 0 });
  const hinter = s.hinterId;
  ok(hinter === 'p0', 'vòng 1 ghế đầu gợi ý');
  ok(viewFor(s, hinter).targetRgb !== null, 'người gợi ý thấy màu');
  ok(viewFor(s, 'p1').targetRgb === null, 'người pha không thấy màu');
  ok(!applyAction(s, hinter, { type: 'drop', paint: 0, delta: 1, now: 1000 }).ok, 'người gợi ý không pha');
  ok(!applyAction(s, hinter, { type: 'hint', text: 'màu cam', now: 1000 }).ok, 'cấm gợi ý tên màu');
  ok(applyAction(s, hinter, { type: 'hint', text: 'trời chiều', now: 1000 }).ok, 'gợi ý hợp lệ');
  ok(viewFor(s, 'p1').hintText === 'trời chiều', 'cả bàn thấy gợi ý');
  /* p1 pha đúng (100), p2 để trống */
  s.recipe.forEach((cnt, i) => { for (let k = 0; k < cnt; k++) applyAction(s, 'p1', { type: 'drop', paint: i, delta: 1, now: 1000 }); });
  applyAction(s, 'p1', { type: 'lock', now: 1000 });
  applyAction(s, 'p2', { type: 'lock', now: 1000 });
  ok(s.phase === 'reveal', 'gợi ý: cả bàn chốt thì lật');
  const rows = Object.fromEntries(s.reveal.rows.map(r => [r.id, r.score]));
  ok(rows.p1 === 100, 'người pha đúng 100');
  ok(rows[hinter] === Math.round((rows.p1 + rows.p2) / 2), 'người gợi ý điểm trung bình cả bàn');
  applyAction(s, 'p0', { type: 'next', now: 2000 });
  ok(s.hinterId === 'p1', 'vòng 2 luân phiên người gợi ý');
}
/* nghe tên / nhớ màu: view giấu đúng luật */
{
  const s1 = createGame(P(2), { mode: 'name', seed: 3, now: 0 });
  const v1 = viewFor(s1, 'p0');
  ok(v1.targetRgb === null && typeof v1.targetName === 'string' && v1.targetName.length, 'nghe tên: chỉ thấy tên màu');
  const s2 = createGame(P(2), { mode: 'memory', seed: 3, now: 10000 });
  const v2 = viewFor(s2, 'p0');
  ok(v2.targetRgb !== null && v2.targetShowUntil === 14000, 'nhớ màu: hiện 4 giây rồi giấu');
  const v3 = viewFor(s1, 'p1');
  ok(!('recipe' in v3) && v3.reveal === null, 'view không lộ công thức trước khi lật');
  ok(v3.players.every(p => !('bowl' in p)), 'view không lộ chén người khác');
}
/* hết ván + thắng */
{
  const s = createGame(P(2), { mode: 'look', rounds: '3', seed: 17, now: 0 });
  let now = 1000;
  for (let round = 0; round < 3; round++) {
    s.recipe.forEach((cnt, i) => { for (let k = 0; k < cnt; k++) applyAction(s, 'p0', { type: 'drop', paint: i, delta: 1, now }); });
    applyAction(s, 'p0', { type: 'lock', now });
    applyAction(s, 'p1', { type: 'lock', now });
    applyAction(s, 'p0', { type: 'next', now: now += 1000 });
  }
  ok(s.phase === 'ended' && s.winnerIds.includes('p0'), 'hết 3 vòng, điểm cao nhất thắng');
  ok(s.prog.p0.total === 300, '3 vòng đúng công thức = 300 điểm');
  ok(actors(s).length === 0, 'hết ván không còn actor');
}
ok(createGame(P(12), { seed: 1, now: 0 }).players.length === 12, 'tối đa 12 người');
try { createGame(P(13), { seed: 1, now: 0 }); ok(false, '13 người phải bị chặn'); } catch (e) { ok(true, '13 người bị chặn'); }

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
