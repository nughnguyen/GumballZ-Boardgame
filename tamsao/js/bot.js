// 🤖 Bot Tam Sao Thất Bản — thuần logic, chơi được cả trên server
// (Node) lẫn trình duyệt. Bot chỉ dùng phần việc của chính nó
// (câu được giao để vẽ / tranh được giao để đoán), không nhìn
// chuỗi của người khác. Viết câu từ ngân hàng câu tự soạn, vẽ
// bằng hình khối đơn giản theo từ khoá trong câu, đoán câu từ
// ngân hàng theo "cảm nhận" về tranh (số nét, màu, khung tranh)
// nên đoán sai buồn cười như người thật.
import { assignmentFor } from './engine.js?v=1';

export const BOT_NAMES = ['Bút Chì', 'Mực Tím', 'Giấy Trắng', 'Cọ Nhỏ', 'Bảng Vẽ', 'Tẩy Hồng', 'Thước Kẻ', 'Màu Nước', 'Phấn Trắng', 'Sổ Tay', 'Kẹo Giấy', 'Nét Cong'];

/* ngân hàng câu mở đầu — tự soạn, lành mạnh, "có hình" để dễ vẽ */
export const SENTENCES = [
  'Một chú mèo đội mũ bảo hiểm lái xe máy đi mua cá',
  'Tên lửa chở một cây kem khổng lồ bay lên mặt trăng',
  'Con cá vàng nhảy qua cầu vồng lúc hoàng hôn',
  'Ngôi nhà trên cây có cầu trượt xuống hồ bơi',
  'Chú chó đeo kính râm chơi đàn ghi ta dưới gốc cây',
  'Bánh sinh nhật cao như tháp với một quả dâu trên đỉnh',
  'Thuyền giấy chở một đàn vịt qua sông',
  'Người tuyết cầm ô che nắng giữa bãi biển',
  'Con rùa đeo ba lô leo lên ngọn núi tuyết',
  'Cây hoa hướng dương cao hơn cả ngôi nhà',
  'Chim cánh cụt trượt ván trên đường phố',
  'Mặt trăng uống trà cùng các vì sao',
  'Xe đạp có bánh xe là hai chiếc bánh donut',
  'Con ong khổng lồ chở một bông hoa về tổ',
  'Cá voi phun nước thành hình trái tim',
  'Lâu đài cát có cờ bay trên tháp cao nhất',
  'Chú thỏ nhảy dây bằng sợi mì dài',
  'Máy bay giấy bay vòng quanh ngọn hải đăng',
  'Con gấu trúc ăn kem dưới mưa bong bóng',
  'Cây nấm khổng lồ làm nhà cho một gia đình sóc',
  'Robot tưới nước cho vườn hoa trên sân thượng',
  'Con bướm đậu trên mũi của một chú voi',
  'Đoàn tàu chở đầy bóng bay qua cây cầu',
  'Chú ếch đội vương miện ngồi trên lá sen',
];
/* câu đoán dự phòng khi nhìn tranh không ra gì */
const GUESSES = [
  'Một con vật gì đó đang đi chơi xa',
  'Ai đó đang ăn mừng dưới bầu trời đầy sao',
  'Một ngôi nhà kỳ lạ giữa thiên nhiên',
  'Chuyến phiêu lưu bắt đầu từ một nơi rất cao',
  'Một bữa tiệc ngoài trời thật là vui',
  'Ai đó đang bay lên trời bằng cách không ngờ tới',
  'Một người bạn nhỏ đang khám phá thế giới',
  'Cảnh đẹp nhất của một ngày nắng',
  'Một chiếc xe chở đầy những thứ dễ thương',
  'Nhân vật chính đang làm điều gì đó rất oai',
];

function rngFor(s, pid, salt) {
  const key = [s.gid, s.step, pid, salt].join('|');
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 10000) / 10000; };
}
export function botDelay(s, pid) {
  if (s.phase === 'reveal') return 30000; /* chủ phòng là người thật đóng album; bot chỉ đi thay khi chủ rớt mạng */
  return s.phase === 'draw' ? 2200 + Math.random() * 2200 : 1100 + Math.random() * 1500;
}

/* ---------- vẽ hình khối đơn giản (khung 800×600) ---------- */
const line = (c, w, pts) => ({ c, w, p: pts.flatMap(p => [Math.round(p[0]), Math.round(p[1])]) });
function circle(c, w, cx, cy, r, ry = r) {
  const pts = [];
  for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI * 2; pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * ry]); }
  return line(c, w, pts);
}
const rect = (c, w, x, y, rw, rh) => line(c, w, [[x, y], [x + rw, y], [x + rw, y + rh], [x, y + rh], [x, y]]);
const tri = (c, w, a, b, d) => line(c, w, [a, b, d, a]);
const sun = (x, y) => [circle(3, 1, x, y, 42),
  ...[0, 45, 90, 135, 180, 225, 270, 315].map(deg => { const t = deg * Math.PI / 180; return line(2, 1, [[x + Math.cos(t) * 56, y + Math.sin(t) * 56], [x + Math.cos(t) * 82, y + Math.sin(t) * 82]]); })];
const ground = () => line(4, 2, [[40, 520], [760, 520]]);
const stick = (x, y, c = 0) => [circle(c, 1, x, y - 90, 34), line(c, 1, [[x, y - 56], [x, y + 40]]),
  line(c, 1, [[x - 52, y - 10], [x, y - 34], [x + 52, y - 10]]),
  line(c, 1, [[x, y + 40], [x - 42, y + 110]]), line(c, 1, [[x, y + 40], [x + 42, y + 110]])];
const star = (x, y, r, c = 3) => {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]); }
  return line(c, 1, pts);
};
const heart = (x, y, r, c = 1) => {
  const pts = [];
  for (let i = 0; i <= 28; i++) { const t = (i / 28) * Math.PI * 2; pts.push([x + r * 0.9 * Math.sin(t) ** 3, y - r * (0.75 * Math.cos(t) - 0.3 * Math.cos(2 * t) - 0.15 * Math.cos(3 * t))]); }
  return line(c, 1, pts);
};

/* cảnh vẽ theo từ khoá — mỗi cảnh vài nét nhận ra được */
const SCENES = [
  [/mèo/, () => [circle(0, 1, 400, 300, 110), tri(0, 1, [315, 235], [340, 140], [385, 215]), tri(0, 1, [485, 235], [460, 140], [415, 215]),
    circle(0, 1, 362, 285, 10), circle(0, 1, 438, 285, 10), line(1, 1, [[385, 340], [415, 340]]),
    line(0, 0, [[300, 325], [215, 310]]), line(0, 0, [[300, 345], [220, 355]]), line(0, 0, [[500, 325], [585, 310]]), line(0, 0, [[500, 345], [580, 355]]), ground()]],
  [/chó|gấu trúc/, () => [circle(9, 1, 400, 290, 105), circle(9, 1, 300, 300, 42, 80), circle(9, 1, 500, 300, 42, 80),
    circle(0, 1, 362, 275, 10), circle(0, 1, 438, 275, 10), circle(1, 1, 400, 330, 22, 16), line(1, 1, [[400, 346], [400, 385]]), ground()]],
  [/tên lửa|máy bay|bay/, () => [line(6, 2, [[400, 70], [470, 230], [470, 400], [330, 400], [330, 230], [400, 70]]),
    circle(5, 1, 400, 250, 42), tri(1, 1, [330, 400], [255, 500], [330, 500]), tri(1, 1, [470, 400], [545, 500], [470, 500]),
    line(2, 2, [[365, 430], [400, 540], [435, 430]]), star(150, 130, 34), star(650, 110, 28), star(610, 300, 22)]],
  [/cá voi|cá/, () => [line(6, 2, [[180, 330], [330, 230], [560, 250], [650, 330], [560, 420], [330, 440], [180, 330]]),
    tri(6, 1, [190, 330], [110, 250], [120, 420]), circle(0, 1, 540, 315, 11),
    line(5, 1, [[60, 500], [180, 470], [300, 500], [420, 470], [540, 500], [660, 470], [760, 500]]), heart(400, 140, 44)]],
  [/nhà|lâu đài|nấm/, () => [rect(9, 2, 280, 300, 240, 220), tri(1, 2, [250, 300], [400, 170], [550, 300]),
    rect(6, 1, 368, 410, 64, 110), rect(3, 1, 310, 340, 52, 52), rect(3, 1, 440, 340, 52, 52),
    ...sun(660, 120), line(4, 1, [[140, 520], [140, 400]]), circle(4, 1, 140, 350, 62), ground()]],
  [/bánh|kem|sinh nhật/, () => [rect(8, 2, 250, 380, 300, 140), rect(3, 2, 300, 270, 200, 110),
    line(1, 1, [[400, 270], [400, 190]]), circle(2, 1, 400, 165, 22), circle(1, 1, 330, 330, 16), circle(6, 1, 470, 330, 16), ground()]],
  [/thuyền|tàu|hải đăng/, () => [line(9, 2, [[220, 420], [580, 420], [520, 510], [290, 510], [220, 420]]),
    line(0, 1, [[400, 420], [400, 170]]), tri(5, 1, [400, 180], [400, 400], [540, 400]), tri(1, 1, [400, 210], [400, 400], [295, 400]),
    line(6, 1, [[60, 550], [190, 525], [320, 550], [450, 525], [580, 550], [700, 525], [770, 550]])]],
  [/cây|hoa|hướng dương|vườn/, () => [line(9, 2, [[400, 520], [400, 330]]), circle(4, 2, 400, 240, 105),
    circle(1, 1, 340, 210, 15), circle(1, 1, 460, 260, 15), circle(8, 1, 405, 300, 15),
    ...sun(130, 110), ground(), star(640, 420, 26, 8), star(170, 450, 22, 1)]],
  [/mặt trăng|sao|đêm/, () => [line(3, 2, Array.from({ length: 25 }, (_, i) => { const t = Math.PI * 0.35 + (i / 24) * Math.PI * 1.3; return [430 + Math.cos(t) * 150, 280 + Math.sin(t) * 150]; })),
    line(3, 2, Array.from({ length: 25 }, (_, i) => { const t = Math.PI * 0.5 + (i / 24) * Math.PI; return [480 + Math.cos(t) * 118, 280 + Math.sin(t) * 138]; })),
    star(180, 130, 36), star(650, 150, 30), star(600, 400, 24), star(150, 420, 26)]],
  [/xe|đạp|đường/, () => [circle(0, 2, 270, 450, 72), circle(0, 2, 550, 450, 72),
    line(1, 2, [[270, 450], [400, 300], [550, 450], [360, 450], [430, 300], [270, 450]]),
    line(0, 1, [[400, 300], [385, 272]]), line(0, 1, [[430, 300], [455, 268]]), ground(), ...sun(680, 110)]],
  [/rùa|núi|leo/, () => [tri(7, 2, [120, 520], [400, 140], [680, 520]), tri(5, 1, [330, 245], [400, 140], [470, 245]),
    circle(4, 1, 250, 470, 58, 40), circle(4, 1, 318, 455, 20), ground()]],
  [/chim|bướm|ong|cánh cụt/, () => [circle(5, 1, 330, 300, 70, 95), circle(8, 1, 490, 300, 70, 95),
    line(0, 2, [[410, 190], [410, 430]]), circle(0, 1, 410, 165, 26),
    line(0, 0, [[398, 145], [365, 105]]), line(0, 0, [[422, 145], [455, 105]]), star(140, 130, 28), star(670, 440, 24, 4)]],
  [/thỏ|ếch|sóc|vịt|voi/, () => [circle(4, 1, 400, 360, 105, 85), circle(4, 1, 330, 255, 34), circle(4, 1, 470, 255, 34),
    circle(0, 1, 330, 255, 12), circle(0, 1, 470, 255, 12), line(1, 1, [[350, 395], [400, 425], [450, 395]]), ground()]],
  [/robot/, () => [rect(2, 2, 300, 180, 200, 170), rect(6, 2, 330, 380, 140, 120),
    circle(1, 1, 360, 250, 15), circle(1, 1, 440, 250, 15), line(0, 1, [[355, 310], [445, 310]]),
    line(0, 1, [[400, 180], [400, 110]]), circle(3, 1, 400, 95, 17),
    line(0, 1, [[300, 410], [225, 480]]), line(0, 1, [[500, 410], [575, 480]]), ground()]],
  [/tuyết|người tuyết|biển/, () => [circle(5, 2, 400, 430, 95), circle(5, 2, 400, 285, 68), circle(5, 2, 400, 180, 46),
    circle(0, 1, 383, 170, 6), circle(0, 1, 417, 170, 6), tri(2, 1, [400, 185], [452, 196], [400, 205]),
    line(9, 1, [[340, 300], [245, 240]]), line(9, 1, [[460, 300], [555, 240]]), ground()]],
];
export function botDraw(text, rnd = Math.random) {
  const t = String(text || '').toLowerCase();
  for (const [re, make] of SCENES) if (re.test(t)) return make();
  /* không khớp từ khoá: người que + mặt trời + sao, vẫn có hình để đoán */
  return [...stick(400, 380), ...sun(140, 115), star(660, 150, 34), heart(640, 380, 38), ground()];
}

/* đoán câu: "đọc" tranh bằng số nét/màu/khung rồi chọn câu gần cảnh */
export function botGuess(strokes, rnd) {
  const list = Array.isArray(strokes) ? strokes : [];
  if (!list.length) return '(tranh trắng trơn — chắc là tuyết rơi!)';
  const colors = new Set(list.map(s => s.c));
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (const s of list) for (let i = 0; i + 1 < s.p.length; i += 2) {
    minX = Math.min(minX, s.p[i]); maxX = Math.max(maxX, s.p[i]);
    minY = Math.min(minY, s.p[i + 1]); maxY = Math.max(maxY, s.p[i + 1]);
  }
  const tall = (maxY - minY) > (maxX - minX) * 1.15;
  const pool = [];
  if (colors.has(4)) pool.push('Một khu vườn xanh mướt dưới nắng vàng', 'Cây cối và hoa lá đang mở tiệc');
  if (colors.has(6) || colors.has(5)) pool.push('Một chuyến đi biển đầy sóng nước', 'Ai đó đang bơi giữa trời xanh');
  if (colors.has(1) || colors.has(8)) pool.push('Một bữa tiệc sinh nhật thật rực rỡ', 'Trái tim bay khắp nơi trong ngày vui');
  if (colors.has(3)) pool.push('Mặt trời và các vì sao cùng nhau tỏa sáng');
  if (tall) pool.push('Một ngọn tháp cao vút chạm tới mây');
  if (list.length >= 14) pool.push('Cả một thế giới đông vui trong một bức tranh');
  if (list.length <= 4) pool.push('Một điều bí ẩn chỉ có vài nét vẽ');
  const all = pool.length && rnd() < 0.75 ? pool : GUESSES;
  return all[Math.floor(rnd() * all.length)];
}

export function botAction(s, pid) {
  if (!s) return null;
  if (s.phase === 'reveal') return pid === s.players[0].id ? { type: 'finish' } : null;
  if (s.phase === 'ended') return null;
  const a = assignmentFor(s, pid);
  if (!a || a.done) return null;
  const rnd = rngFor(s, pid, a.kind);
  if (a.kind === 'write') {
    const i = s.players.findIndex(p => p.id === pid);
    return { type: 'submit', text: SENTENCES[(Math.floor(rnd() * SENTENCES.length) + i * 5) % SENTENCES.length] };
  }
  if (a.kind === 'draw') return { type: 'submit', strokes: botDraw(a.promptText, rnd) };
  return { type: 'submit', text: botGuess(a.promptStrokes, rnd) };
}
