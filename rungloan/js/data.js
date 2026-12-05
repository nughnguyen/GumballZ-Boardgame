// 🌳 Rừng Loạn – dữ liệu thuần: bản đồ 12 khoảnh rừng, 4 phe, bộ bài, nhiệm vụ Nhím, bảng điểm.
// Không đụng trình duyệt: engine, bot và test đều dùng chung file này.

// Ba chất của khoảnh rừng + Đom Đóm (lá joker, thay được mọi chất)
export const SUITS = {
  N: { n: 'Nấm', c: '#d2453b' },
  H: { n: 'Hạt', c: '#a8672a' },
  L: { n: 'Lá', c: '#4f9a3a' },
  W: { n: 'Đom Đóm', c: '#e0a516' },
};

// Bản đồ: toạ độ trên khung 1000 × 720. s = chất khoảnh, k = số ô công trình, nm = tên khoảnh.
export const CL = [
  { x: 120, y: 120, s: 'N', k: 2, nm: 'Gốc Sồi Già' },
  { x: 385, y: 92, s: 'H', k: 2, nm: 'Đồi Hạt Dẻ' },
  { x: 650, y: 138, s: 'L', k: 2, nm: 'Bãi Lau' },
  { x: 895, y: 108, s: 'N', k: 2, nm: 'Hang Nấm' },
  { x: 225, y: 355, s: 'L', k: 2, nm: 'Suối Rêu' },
  { x: 480, y: 330, s: 'H', k: 3, nm: 'Trảng Giữa' },
  { x: 728, y: 380, s: 'N', k: 3, nm: 'Cối Xay Gió' },
  { x: 915, y: 352, s: 'H', k: 2, nm: 'Vách Đá' },
  { x: 98, y: 600, s: 'H', k: 2, nm: 'Đầm Sậy' },
  { x: 352, y: 602, s: 'N', k: 2, nm: 'Rễ Cổ Thụ' },
  { x: 610, y: 622, s: 'L', k: 2, nm: 'Ao Sen' },
  { x: 880, y: 605, s: 'L', k: 2, nm: 'Thung Đá Mòn' },
];
// Đường mòn nối các khoảnh (đi lại / hành quân chỉ theo đường mòn)
export const PATHS = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [3, 7], [6, 7], [4, 5], [5, 6], [4, 8], [4, 9], [5, 9], [5, 10], [6, 10], [6, 11], [7, 11], [8, 9], [9, 10], [10, 11]];
export const ADJ = CL.map((_, i) => PATHS.filter(p => p.includes(i)).map(p => (p[0] === i ? p[1] : p[0])));
export const RUINS = [1, 6, 7, 9]; // tàn tích: chiếm 1 ô tới khi Nhím khám phá

// Bốn phe – thứ tự lượt cố định: Lửng → Quạ → Ếch → Nhím
export const FACS = ['b', 'c', 'f', 'h'];
export const FAC = {
  b: { id: 'b', n: 'Lửng Thợ Xây', sh: 'Lửng', c: '#d9822b', d: '#7a3f0e', l: '#fbe3c4', war: 25,
    tip: 'Xây trại gỗ, hang lính, xưởng nghề. Mỗi công trình mới cho điểm, càng về sau càng nhiều.', diff: 'Dễ chơi' },
  c: { id: 'c', n: 'Quạ Hội Đồng', sh: 'Quạ', c: '#5865d8', d: '#262c7a', l: '#dfe2ff', war: 20,
    tip: 'Mỗi lượt thêm lá vào Pháp Lệnh rồi PHẢI làm hết. Làm không nổi thì loạn. Tổ càng nhiều, điểm mỗi lượt càng cao.', diff: 'Vừa' },
  f: { id: 'f', n: 'Ếch Nổi Dậy', sh: 'Ếch', c: '#2c9a58', d: '#105a31', l: '#d6f3df', war: 10,
    tip: 'Gieo mầm khắp rừng để ghi điểm, gom người ủng hộ rồi nổi dậy quét sạch một khoảnh.', diff: 'Khó' },
  h: { id: 'h', n: 'Nhím Lang Thang', sh: 'Nhím', c: '#c23f6a', d: '#6e1736', l: '#fbdbe6', war: 0,
    tip: 'Một mình đi khắp rừng: khám tàn tích lấy đồ, làm nhiệm vụ, giúp phe khác để lấy điểm.', diff: 'Vừa' },
};

// Bộ bài 42 lá: mỗi chất 12 lá (11 thường + 1 Phục Kích) + 6 Đom Đóm (5 thường + 1 Phục Kích)
const NAMES = {
  N: ['Nấm Rơm', 'Nấm Mỡ', 'Nấm Đỏ', 'Nấm Hương'],
  H: ['Hạt Dẻ', 'Quả Sồi', 'Hạt Thông', 'Óc Chó'],
  L: ['Lá Phong', 'Lá Sen', 'Lá Me', 'Lá Bàng'],
  W: ['Đom Đóm'],
};
export const CARDS = [];
for (const s of ['N', 'H', 'L']) {
  for (let i = 0; i < 11; i++) CARDS.push({ id: CARDS.length, s, n: NAMES[s][i % 4] });
  CARDS.push({ id: CARDS.length, s, n: 'Phục Kích', amb: 1 });
}
for (let i = 0; i < 5; i++) CARDS.push({ id: CARDS.length, s: 'W', n: 'Đom Đóm' });
CARDS.push({ id: CARDS.length, s: 'W', n: 'Phục Kích', amb: 1 });

// Lửng: 3 loại công trình, mỗi loại tối đa 6 cái (cái đầu dựng sẵn). Giá gỗ + điểm theo cái thứ mấy.
export const BLD = {
  TG: { n: 'Trại Gỗ', d: 'Đầu mỗi lượt cho 1 gỗ.' },
  HL: { n: 'Hang Lính', d: 'Tuyển quân: thêm 1 lính ở mỗi hang.' },
  XU: { n: 'Xưởng Nghề', d: '3 xưởng: rút thêm 1 lá cuối lượt; 5 xưởng: thêm 1 lá nữa.' },
};
export const B_COST = [0, 1, 2, 3, 3, 4];
export const B_VP = [0, 1, 1, 2, 3, 4];
export const B_MAX = 6;
// Quạ: điểm cuối lượt theo số tổ trên bản đồ (0…7 tổ)
export const ROOST_VP = [0, 1, 1, 2, 3, 4, 5, 6];
export const ROOST_MAX = 7;
// Pháp Lệnh của Quạ: 4 cột việc R (Tuyển) – M (Bay) – B (Đánh) – X (Xây Tổ)
export const DECREE = [['R', 'Tuyển', '🪶'], ['M', 'Bay', '💨'], ['B', 'Đánh', '⚔️'], ['X', 'Xây Tổ', '🪺']];
// Ếch: giá gieo mầm (số lá ủng hộ cùng chất) + điểm của mầm thứ mấy
export const MAM_COST = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4];
export const MAM_VP = [0, 1, 1, 1, 1, 2, 2, 2, 3, 3];
export const MAM_MAX = 10;
// Nhím: đồ dùng
export const ITEMS = {
  B: { e: '🥾', n: 'Ủng', d: 'Đi sang khoảnh kề.' },
  S: { e: '🗡️', n: 'Kiếm', d: 'Đánh nhau. Mỗi kiếm còn lành = đánh trúng tối đa 1.' },
  T: { e: '🏮', n: 'Đèn Lồng', d: 'Khám tàn tích.' },
  H: { e: '🔨', n: 'Búa', d: 'Sửa 1 đồ bị hỏng.' },
  C: { e: '🫖', n: 'Ấm Trà', d: 'Mỗi ấm lành: đầu lượt hồi thêm 2 đồ.' },
  X: { e: '🪙', n: 'Túi Xu', d: 'Dùng cho nhiệm vụ.' },
};
export const RUIN_ITEMS = ['S', 'C', 'X', 'B'];
export const QUESTS = [
  { s: 'N', n: 'Hái nấm đêm', need: ['T', 'B'] },
  { s: 'N', n: 'Đuổi sâu ăn nấm', need: ['S', 'S'] },
  { s: 'N', n: 'Đổi nấm lấy xu', need: ['X', 'B'] },
  { s: 'N', n: 'Pha trà nấm', need: ['C', 'T'] },
  { s: 'H', n: 'Vá kho hạt', need: ['H', 'B'] },
  { s: 'H', n: 'Hộ tống xe hạt', need: ['S', 'B'] },
  { s: 'H', n: 'Mua giống tốt', need: ['X', 'X'] },
  { s: 'H', n: 'Soi hang chuột chũi', need: ['T', 'S'] },
  { s: 'L', n: 'Dựng cầu lá', need: ['H', 'H'] },
  { s: 'L', n: 'Đưa thư qua đầm', need: ['B', 'B'] },
  { s: 'L', n: 'Gác hội chợ lá', need: ['S', 'X'] },
  { s: 'L', n: 'Thắp đèn hồ sen', need: ['T', 'C'] },
];
export const HAND_MAX = 6;
export const MAX_ROUNDS = 20;
export const WIN_VP = 30;
