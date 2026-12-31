// Test luật Tam Sao Thất Bản — chạy: node test/rules.mjs
import {
  MIN_PLAYERS, MAX_PLAYERS, MAX_STROKES, MAX_POINTS, kindAt, assigneeOf, chainFor,
  cleanText, cleanStrokes, createGame, applyAction, viewFor, actors,
} from '../js/engine.js';
import { botAction, botDraw, botGuess, SENTENCES } from '../js/bot.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));

ok(MIN_PLAYERS === 2 && MAX_PLAYERS === 12, '2–12 người');
ok(kindAt(0) === 'write' && kindAt(1) === 'draw' && kindAt(2) === 'guess' && kindAt(3) === 'draw' && kindAt(4) === 'guess', 'thứ tự viết→vẽ→đoán→vẽ→đoán');
ok(cleanText('  mèo   lái  xe ') === 'mèo lái xe', 'câu được gọn khoảng trắng');
ok(cleanText('x'.repeat(300)).length === 120, 'câu tối đa 120 ký tự');
{
  const many = Array.from({ length: 80 }, () => ({ c: 99, w: 9, p: Array.from({ length: 200 }, (_, i) => i * 10 - 500) }));
  const clean = cleanStrokes(many);
  ok(clean.length <= MAX_STROKES, 'tranh tối đa số nét');
  ok(clean.reduce((m, s) => m + s.p.length / 2, 0) <= MAX_POINTS, 'tranh tối đa số điểm');
  ok(clean.every(s => s.c >= 0 && s.c < 10 && s.w >= 0 && s.w < 3), 'màu/cỡ bút được kẹp');
  ok(clean.every(s => s.p.every((v, i) => v >= 0 && v <= (i % 2 ? 600 : 800))), 'toạ độ trong khung 800×600');
  ok(cleanStrokes('không phải mảng') === null && cleanStrokes([{ p: [1] }]).length === 0, 'tranh hỏng bị loại');
}

/* xoay chuỗi: mỗi bước là một hoán vị, không ai nhận chuỗi của mình ở bước > 0 */
for (const k of [2, 3, 4, 5, 8, 12]) {
  const s = createGame(P(k), { now: 0 });
  ok(s.totalSteps === k && s.phase === 'write', `${k} người: ${k} bước, mở đầu viết câu`);
  for (let step = 0; step < k; step++) {
    const assignees = s.chains.map((_, c) => assigneeOf(s, c, step));
    ok(new Set(assignees).size === k, `${k} người bước ${step}: mỗi người đúng một chuỗi`);
    if (step > 0) ok(assignees.every((pid, c) => pid !== 'p' + c), `${k} người bước ${step}: không ai giữ chuỗi gốc của mình`);
    for (const p of s.players) ok(s.chains[chainFor(s, p.id, step)] !== undefined, 'chainFor hợp lệ');
  }
}

/* chơi trọn một ván bằng bot: chuỗi hoàn chỉnh, album đủ mục */
for (const k of [2, 3, 4, 6, 12]) {
  const s = createGame(P(k), { seconds: '90', now: 0 });
  let now = 1000, guard = 0;
  while (s.phase !== 'reveal' && guard++ < 500) {
    const ids = actors(s);
    ok(ids.length > 0, `${k} người: luôn có người phải nộp`);
    for (const pid of ids) {
      const a = botAction(s, pid);
      ok(a && a.type === 'submit', `${k} người: bot nộp ở bước ${s.step}`);
      ok(applyAction(s, pid, { ...a, now }).ok, `${k} người: nộp hợp lệ bước ${s.step}`);
    }
    now += 1000;
  }
  ok(s.phase === 'reveal', `${k} người: hết vòng mở album`);
  ok(s.chains.every(ch => ch.length === k && ch.every(e => e && e.by)), `${k} người: mọi chuỗi đủ ${k} mục`);
  ok(s.chains.every(ch => ch.every((e, step) => e.kind === kindAt(step))), `${k} người: loại mục đúng từng bước`);
  ok(s.chains.every(ch => new Set(ch.map(e => e.by)).size === k), `${k} người: mỗi chuỗi đi qua tay mọi người đúng một lần`);
  const v = viewFor(s, 'p0');
  ok(v.album.length === k && v.album.every(a => a.entries.length === k), `${k} người: album đủ chuỗi`);
  /* thả tim + đóng album */
  ok(applyAction(s, 'p1', { type: 'like', chain: 0, now }).ok, 'thả tim');
  ok(viewFor(s, 'p1').album[0].likes === 1 && viewFor(s, 'p1').album[0].likedByMe, 'tim hiện trong album');
  ok(applyAction(s, 'p1', { type: 'like', chain: 0, now }).ok && viewFor(s, 'p1').album[0].likes === 0, 'bấm lại bỏ tim');
  applyAction(s, 'p1', { type: 'like', chain: 2 % k, now });
  ok(!applyAction(s, 'p1', { type: 'finish', now }).ok, 'khách không đóng album được');
  ok(applyAction(s, 'p0', { type: 'finish', now }).ok && s.phase === 'ended', 'chủ phòng đóng album');
  ok(s.final.topChains.includes(2 % k), 'chuỗi nhiều tim nhất được ghi nhận');
  ok(!applyAction(s, 'p0', { type: 'like', chain: 0, now }).ok, 'đóng album rồi không thả tim nữa');
}

/* nộp trùng / sai loại / câu trống bị chặn */
{
  const s = createGame(P(3), { now: 0 });
  ok(!applyAction(s, 'p0', { type: 'submit', text: '   ', now: 10 }).ok, 'câu trống bị chặn');
  ok(applyAction(s, 'p0', { type: 'submit', text: 'Mèo lái xe', now: 10 }).ok, 'viết câu');
  ok(!applyAction(s, 'p0', { type: 'submit', text: 'Câu nữa', now: 10 }).ok, 'nộp trùng bị chặn');
  ok(!applyAction(s, 'khach', { type: 'submit', text: 'x', now: 10 }).ok, 'người xem không nộp được');
  applyAction(s, 'p1', { type: 'submit', text: 'Cá bay', now: 10 });
  applyAction(s, 'p2', { type: 'submit', text: 'Nhà trên cây', now: 10 });
  ok(s.phase === 'draw' && s.step === 1, 'cả bàn viết xong sang bước vẽ');
  const drawer = actors(s)[0];
  ok(!applyAction(s, drawer, { type: 'submit', strokes: [], now: 20 }).ok, 'tranh trống bị chặn');
  ok(!applyAction(s, drawer, { type: 'submit', text: 'viết chữ thay vẽ', now: 20 }).ok, 'bước vẽ không nhận câu chữ');
}

/* hết giờ: nộp hộ phần trống, chuỗi vẫn đi tiếp */
{
  const s = createGame(P(4), { seconds: '60', now: 0 });
  applyAction(s, 'p0', { type: 'submit', text: 'Câu của P0', now: 1000 });
  const r = applyAction(s, 'p1', { type: 'submit', text: 'muộn rồi', now: 61000 });
  ok(r.ok && r.timeup && s.step === 1 && s.phase === 'draw', 'hết giờ tự chuyển bước');
  ok(s.chains[0][0].text === 'Câu của P0', 'câu đã nộp giữ nguyên');
  ok(s.chains.slice(1).every(ch => ch[0].timeout), 'ai chưa nộp bị ghi hết giờ');
  const r2 = applyAction(s, 'p0', { type: 'timeup', now: 200000 });
  ok(r2.ok && r2.timeup && s.step === 2, 'hết giờ bước vẽ chuyển sang đoán');
  ok(s.chains.every(ch => Array.isArray(ch[1].strokes)), 'tranh hết giờ là tranh trống');
}

/* bot: viết/vẽ/đoán đều ra dữ liệu hợp lệ */
ok(SENTENCES.length >= 20, 'ngân hàng câu đủ dùng');
for (const text of [...SENTENCES, 'Một điều gì đó hoàn toàn lạ']) {
  const strokes = botDraw(text);
  ok(strokes.length >= 3 && cleanStrokes(strokes).length === strokes.length, 'bot vẽ được: ' + text.slice(0, 30));
}
ok(botGuess([], Math.random).includes('trắng'), 'bot đoán tranh trắng');
ok(typeof botGuess(botDraw('mèo lái xe'), () => 0.5) === 'string', 'bot đoán ra câu');

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
