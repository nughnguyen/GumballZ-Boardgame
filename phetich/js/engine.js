// 🏺 Phế Tích Bí Ẩn (Lost Ruins of Arnak) – luật thuần logic, 1–4 người, 5 vòng.
// Đảo hoang: cử 2 nhà khảo cổ đi đào địa điểm, khám phá vùng mới, hạ quái giữ đền,
// mua đồ vật / cổ vật, nghiên cứu lên Đền Thiêng. Nhiều điểm nhất sau 5 vòng thì thắng.
// Tài nguyên: c 🪙 tiền · o 🧭 la bàn · t 🪨 bảng đá · a 🏹 mũi tên đá · j 💎 ngọc.
// Đi lại: b 👣 đi bộ · r 🚙 xe · s ⛵ thuyền · p ✈️ máy bay. Mỗi lá trên tay mang 1 biểu
// tượng đi lại – bỏ lá để trả phí (✈️ trả mọi loại, 🚙/⛵ trả được 👣), hoặc 2 tiền = 1 ✈️.
// Sợ hãi: lá Sợ hãi −1 điểm cuối ván; đốt được bằng vài hiệu ứng. Lá trên tay cuối vòng
// tự bỏ xuống, xào lại cùng khu đã dùng. Chơi 1 người có Đối thủ Bóng Đêm (rút thẻ hành động).
export const RES = ['c', 'o', 't', 'a', 'j'];
export const RES_NAME = { c: 'Tiền', o: 'La bàn', t: 'Bảng đá', a: 'Mũi tên đá', j: 'Ngọc' };
export const RES_ICON = { c: '🪙', o: '🧭', t: '🪨', a: '🏹', j: '💎' };
export const TRAVEL = { b: '👣', r: '🚙', s: '⛵', p: '✈️' };
export const TRAVEL_NAME = { b: 'đi bộ', r: 'xe', s: 'thuyền', p: 'máy bay' };
export const ROUNDS = 5, HAND = 5, WORKERS = 2;

/* ---------- lá bài ---------- */
// e (hiệu ứng): g = nhận tài nguyên · x = [trả, nhận] · d = rút lá · f = đốt 1 Sợ hãi
// r = nghiên cứu sổ tay lần tới bớt bảng đá · plane = vé máy bay · disc = giảm giá khi mua
// z = hành động phụ (dùng không mất lượt)
const mk = (k, id, n, cost, tv, p, e, z) => ({ id, k, n, cost, tv, p, e, ...(z ? { z: 1 } : {}) });
export const START = [
  { id: 's1', k: 'start', n: 'Túi tiền', tv: 'b', p: 0, e: { g: { c: 1 } } },
  { id: 's2', k: 'start', n: 'Túi tiền', tv: 'b', p: 0, e: { g: { c: 1 } } },
  { id: 's3', k: 'start', n: 'Bản đồ cũ', tv: 's', p: 0, e: { g: { o: 1 } } },
  { id: 's4', k: 'start', n: 'Bản đồ cũ', tv: 's', p: 0, e: { g: { o: 1 } } },
  { id: 'f', k: 'fear', n: 'Sợ hãi', tv: 'b', p: -1, e: null },
  { id: 'f', k: 'fear', n: 'Sợ hãi', tv: 'b', p: -1, e: null },
];
export const FEAR = { id: 'f', k: 'fear', n: 'Sợ hãi', tv: 'b', p: -1, e: null };
export const ITEMS = [
  mk('item', 'i1', 'Dao rựa', 1, 'r', 1, { g: { c: 1, o: 1 } }),
  mk('item', 'i2', 'Ống nhòm', 2, 'p', 1, { g: { o: 2 } }),
  mk('item', 'i3', 'Bản đồ da', 2, 's', 1, { g: { o: 1 }, d: 1 }),
  mk('item', 'i4', 'Xẻng', 2, 'b', 1, { g: { t: 1 } }),
  mk('item', 'i5', 'Đuốc', 1, 'b', 1, { f: 1, g: { c: 1 } }, 1),
  mk('item', 'i6', 'Ba lô', 3, 'r', 1, { d: 2 }),
  mk('item', 'i7', 'Cuốc chim', 3, 'b', 2, { g: { a: 1 } }),
  mk('item', 'i8', 'La bàn đồng', 3, 's', 2, { g: { o: 3 } }),
  mk('item', 'i9', 'Máy ảnh', 3, 'p', 2, { x: [{ c: 1 }, { t: 2 }] }),
  mk('item', 'i10', 'Sổ phác hoạ', 2, 'b', 1, { r: 1 }),
  mk('item', 'i11', 'Thuyền độc mộc', 3, 's', 2, { g: { c: 2 } }),
  mk('item', 'i12', 'Dây thừng', 1, 'r', 1, { d: 1 }, 1),
  mk('item', 'i13', 'Kính lúp vàng', 4, 'p', 2, { g: { t: 1, a: 1 } }),
  mk('item', 'i14', 'Bình nước', 1, 'b', 1, { g: { c: 2 } }, 1),
  mk('item', 'i15', 'Xe jeep cũ', 4, 'r', 3, { g: { o: 2, c: 1 } }),
  mk('item', 'i16', 'Lều bạt', 2, 'b', 1, { f: 1, d: 1 }),
  mk('item', 'i17', 'Búa địa chất', 4, 'b', 2, { x: [{ o: 2 }, { j: 1 }] }),
  mk('item', 'i18', 'Chổi lông', 2, 'b', 1, { g: { t: 1 }, f: 1 }),
  mk('item', 'i19', 'Đèn bão', 3, 'r', 2, { g: { a: 1 }, d: 1 }),
  mk('item', 'i20', 'Thuỷ phi cơ', 5, 'p', 3, { g: { o: 3, c: 1 } }),
  mk('item', 'i21', 'Nhật ký', 3, 's', 2, { r: 2 }),
  mk('item', 'i22', 'Túi đá lửa', 2, 'r', 1, { x: [{ c: 2 }, { a: 1 }] }),
  mk('item', 'i23', 'Kẹp gắp', 3, 'b', 2, { g: { t: 2 } }),
  mk('item', 'i24', 'Mũ cối', 1, 'b', 1, { g: { o: 1 } }, 1),
];
export const ARTS = [
  mk('art', 'a1', 'Bùa hộ mệnh', 2, 'p', 2, { g: { j: 1 } }),
  mk('art', 'a2', 'Mặt nạ gỗ', 2, 'b', 2, { f: 1, g: { t: 1 } }),
  mk('art', 'a3', 'Bình gốm cổ', 3, 's', 3, { g: { t: 2 } }),
  mk('art', 'a4', 'Lưỡi rìu đá', 3, 'r', 3, { g: { a: 2 } }),
  mk('art', 'a5', 'Đồng xu cổ', 1, 'b', 1, { g: { c: 3 } }, 1),
  mk('art', 'a6', 'Tượng chim', 3, 'p', 3, { g: { o: 2, a: 1 } }),
  mk('art', 'a7', 'Vòng cổ ngọc', 4, 's', 4, { g: { j: 1, t: 1 } }),
  mk('art', 'a8', 'Trống đồng', 4, 'r', 4, { d: 2, g: { a: 1 } }),
  mk('art', 'a9', 'Sáo xương', 2, 'b', 2, { r: 1, d: 1 }),
  mk('art', 'a10', 'Bản khắc sao', 3, 'p', 3, { r: 2 }),
  mk('art', 'a11', 'Chén thánh', 5, 's', 5, { g: { j: 2 } }),
  mk('art', 'a12', 'Gương đồng', 2, 'r', 2, { x: [{ t: 1 }, { j: 1 }] }),
  mk('art', 'a13', 'Dao găm ngọc', 3, 'b', 3, { g: { a: 1, j: 1 } }),
  mk('art', 'a14', 'Vương miện vỡ', 4, 'p', 4, { g: { c: 2, o: 2, t: 1 } }),
  mk('art', 'a15', 'Ấn đá', 1, 'b', 1, { g: { t: 1 } }, 1),
  mk('art', 'a16', 'Hộp nhạc đá', 3, 'r', 3, { f: 1, d: 2 }),
  mk('art', 'a17', 'Mắt rắn', 5, 'p', 5, { g: { j: 1, a: 2 } }),
  mk('art', 'a18', 'Lư hương', 2, 's', 2, { g: { o: 3 } }),
];
export const ART_TAX = { t: 1 }; // dùng cổ vật từ trên tay trả thêm 1 bảng đá
const CARD_BY = Object.fromEntries([...START, FEAR, ...ITEMS, ...ARTS].map(c => [c.id, c]));
export const cardOf = id => CARD_BY[id];

/* ---------- trợ lý: 3 chồng, mỗi vòng nhờ 1 lần (việc phụ); mặt bạc / mặt vàng ---------- */
export const ASSISTS = [
  { id: 'h1', n: 'Thợ Đào Già', s: { g: { t: 1 } }, gd: { g: { t: 1, c: 1 } } },
  { id: 'h2', n: 'Cô Dẫn Đường', s: { g: { o: 1 } }, gd: { g: { o: 2 } } },
  { id: 'h3', n: 'Bà Chủ Chợ', s: { disc: { r: 'c', n: 1 } }, gd: { disc: { r: 'c', n: 2 } } },
  { id: 'h4', n: 'Thợ Săn', s: { x: [{ c: 1 }, { a: 1 }] }, gd: { g: { a: 1 } } },
  { id: 'h5', n: 'Nhà Sưu Tầm', s: { disc: { r: 'o', n: 1 } }, gd: { disc: { r: 'o', n: 2 } } },
  { id: 'h6', n: 'Bà Thầy Cúng', s: { f: 1 }, gd: { f: 1, g: { c: 1 } } },
  { id: 'h7', n: 'Cậu Đưa Thư', s: { d: 1 }, gd: { d: 1, g: { o: 1 } } },
  { id: 'h8', n: 'Học Giả', s: { r: 1 }, gd: { r: 1, g: { t: 1 } } },
  { id: 'h9', n: 'Thuyền Trưởng', s: { x: [{ c: 2 }, { t: 1 }] }, gd: { g: { t: 1 } } },
  { id: 'h10', n: 'Phiên Dịch', s: { x: [{ t: 1 }, { a: 1 }] }, gd: { x: [{ a: 1 }, { j: 1 }] } },
  { id: 'h11', n: 'Phi Công', s: { plane: 1 }, gd: { plane: 1, g: { c: 1 } } },
  { id: 'h12', n: 'Chị Hái Thuốc', s: { g: { c: 1, o: 1 } }, gd: { g: { c: 1, o: 1, t: 1 } } },
];
export const MAX_AS = 2;
export const asOf = id => ASSISTS.find(h => h.id === id);
export const asEff = h => h.gold ? asOf(h.id).gd : asOf(h.id).s;

/* ---------- địa điểm ---------- */
// 5 trại có sẵn (mỗi trại 2 chỗ – ít người thì chặn bớt), 5 ô vùng I (3 la bàn), 3 ô vùng II (6 la bàn)
export const BASE_SITES = [
  { id: 'b0', tc: ['b'], g: { c: 2 } }, { id: 'b1', tc: ['b'], g: { o: 2 } }, { id: 'b2', tc: ['r'], g: { t: 1 } },
  { id: 'b3', tc: ['s'], g: { a: 1 } }, { id: 'b4', tc: ['b', 'b'], g: { c: 1, o: 1 } },
];
export const SLOTS1 = [{ id: 'u0', tc: ['b'] }, { id: 'u1', tc: ['s'] }, { id: 'u2', tc: ['r'] }, { id: 'u3', tc: ['b', 's'] }, { id: 'u4', tc: ['r', 'b'] }];
export const SLOTS2 = [{ id: 'v0', tc: ['p'] }, { id: 'v1', tc: ['s', 's'] }, { id: 'v2', tc: ['r', 'r'] }];
export const DISC_COST = { 1: 3, 2: 6 };
export const TILES1 = [
  { id: 't10', n: 'Suối Đá Đen', g: { t: 1, c: 1 } }, { id: 't11', n: 'Hang Dơi', g: { a: 1, o: 1 } },
  { id: 't12', n: 'Tháp Rêu', g: { o: 3 } }, { id: 't13', n: 'Cổng Rắn', g: { t: 2 } },
  { id: 't14', n: 'Bãi Xương', g: { a: 1, c: 1 } }, { id: 't15', n: 'Thác Ngọc', g: { j: 1 } },
  { id: 't16', n: 'Rừng Tượng Đá', g: { t: 1, o: 1 } }, { id: 't17', n: 'Giếng Cổ', g: { c: 3 } },
  { id: 't18', n: 'Đền Khỉ', g: { a: 1, t: 1 } }, { id: 't19', n: 'Hồ Sen Đá', g: { o: 2, c: 1 } },
];
export const TILES2 = [
  { id: 't20', n: 'Đền Mặt Trời', g: { j: 1, t: 1 } }, { id: 't21', n: 'Kim Tự Tháp Xanh', g: { a: 2, t: 1 } },
  { id: 't22', n: 'Thành Cổ Sương Mù', g: { j: 1, a: 1 } }, { id: 't23', n: 'Lăng Vua Báo', g: { j: 2 } },
  { id: 't24', n: 'Hồ Tế Thần', g: { t: 2, o: 2 } }, { id: 't25', n: 'Đài Thiên Văn', g: { a: 1, j: 1, c: 1 } },
];
// quái giữ đền: cost = trả để hạ (thợ phải đang ở đó), b = ân huệ dùng 1 lần, 5 điểm
export const GUARDS = [
  { id: 'q0', n: 'Báo Đá', cost: { c: 2, a: 1 }, b: { g: { j: 1 } } },
  { id: 'q1', n: 'Rắn Hai Đầu', cost: { t: 2 }, b: { d: 2 } },
  { id: 'q2', n: 'Khỉ Đột Rêu', cost: { o: 3, c: 1 }, b: { g: { a: 1, t: 1 } } },
  { id: 'q3', n: 'Cá Sấu Cổ', cost: { a: 2 }, b: { r: 1 } },
  { id: 'q4', n: 'Đại Bàng Đồng', cost: { j: 1, c: 1 }, b: { g: { o: 3 } } },
  { id: 'q5', n: 'Nhện Khổng Lồ', cost: { t: 1, a: 1 }, b: { f: 1, g: { c: 2 } } },
  { id: 'q6', n: 'Hồn Ma Đền', cost: { o: 2, t: 1 }, b: { g: { j: 1 } } },
  { id: 'q7', n: 'Bò Mộng Đá', cost: { c: 3, t: 1 }, b: { d: 1, g: { a: 1 } } },
  { id: 'q8', n: 'Rồng Đất', cost: { j: 1, a: 1 }, b: { g: { t: 2, o: 1 } } },
  { id: 'q9', n: 'Ếch Độc', cost: { c: 2, o: 2 }, b: { f: 1, d: 1 } },
  { id: 'q0b', n: 'Báo Đen', cost: { a: 1, o: 2 }, b: { plane: 1, g: { c: 1 } } },
  { id: 'q2b', n: 'Khỉ Đá Già', cost: { t: 1, c: 2 }, b: { g: { a: 1 } } },
  { id: 'q4b', n: 'Chim Lửa', cost: { j: 1, t: 1 }, b: { g: { j: 1 } } },
  { id: 'q7b', n: 'Trâu Đá', cost: { c: 4 }, b: { g: { t: 1, o: 1 } } },
  { id: 'q8b', n: 'Rồng Rêu', cost: { a: 2, c: 1 }, b: { d: 2 } },
];
export const GUARD_PTS = 5;
// tượng thần: mỗi tượng 3 điểm; 4 ô tượng, đặt vào ô trái nhất còn trống để chọn 1 trong 5 thưởng
export const IDOL_GAIN = [{ c: 2 }, { o: 2 }, { t: 1 }, { a: 1 }, { f: 1, d: 1 }];
export const IDOL_SLOTS = 4, IDOL_PTS = 3, SLOT_PTS = [0, 1, 2, 3];
// thẻ tượng: mặt ngửa cho thưởng nhỏ lúc khám phá
export const IDOL_TILES = [{ c: 2 }, { c: 2 }, { c: 2 }, { o: 2 }, { o: 2 }, { o: 2 }, { t: 1 }, { t: 1 }, { t: 1 }, { a: 1 }, { a: 1 }, { j: 1 }, { d: 1 }, { d: 1 }, { c: 1, o: 1 }, { c: 1, o: 1 }];

/* ---------- đường nghiên cứu ---------- */
// bậc 1..6: cả kính lúp (g) lẫn sổ tay (n); bậc 7 = Đền Thất Lạc (chỉ kính lúp). Sổ tay không vượt kính lúp.
export const RESEARCH = [
  {},
  { g: { t: 1 }, n: { t: 1 }, rg: { c: 1 }, rn: { o: 1 }, pg: 1, pn: 1 },
  { g: { a: 1 }, n: { t: 1 }, rg: { idol: 1 }, rn: { asst: 1 }, pg: 2, pn: 2 },
  { g: { t: 2 }, n: { a: 1 }, rg: { d: 1, f: 1 }, rn: { up: 1 }, pg: 4, pn: 3 },
  { g: { t: 1, a: 1 }, n: { t: 2 }, rg: { a: 1, c: 1 }, rn: { asst: 1 }, pg: 6, pn: 5 },
  { g: { j: 1 }, n: { a: 1, t: 1 }, rg: { idol: 1 }, rn: { up: 1 }, pg: 9, pn: 7 },
  { g: { a: 2 }, n: { j: 1 }, rg: { j: 1 }, rn: { d: 2 }, pg: 12, pn: 9 },
  { g: { j: 1, a: 1 }, rg: { lost: 1 } },
];
export const TOP = RESEARCH.length - 1;
export const LOST_PTS = [16, 13, 10, 8]; // tới Đền Thất Lạc thứ 1, 2, 3, 4
// thẻ thưởng nghiên cứu: bậc 1..6 mỗi bậc 1 thẻ (ai tới trước lấy), Đền Thất Lạc có chồng úp = số người
export const RES_BONUS = [{ c: 2 }, { o: 2 }, { t: 1 }, { a: 1 }, { j: 1 }, { d: 1, f: 1 }, { c: 1, o: 1 }, { t: 1, c: 1 }, { plane: 1, c: 1 }, { o: 1, a: 1 }, { c: 3 }, { o: 3 }];
// ô đền thờ: 11 = cả ba giá, 6 = hai giá, 2 = một giá; mỗi chồng = số người
export const T_COST = { X: { t: 1 }, Y: { a: 1 }, Z: { j: 1 } };
export const T_STACKS = [
  { k: 'g', p: 11, c: 'XYZ' }, { k: 's1', p: 6, c: 'XY' }, { k: 's2', p: 6, c: 'YZ' },
  { k: 'b1', p: 2, c: 'X' }, { k: 'b2', p: 2, c: 'Y' }, { k: 'b3', p: 2, c: 'Z' },
];
export const tCost = st => { const o = {}; for (const ch of st.c) for (const [k, n] of Object.entries(T_COST[ch])) o[k] = (o[k] || 0) + n; return o; };

export const DEFAULT_OPTS = { level: 2, rival: 1 };
export const CHOICES = { level: [1, 2, 3], rival: [0, 1] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);

/* ---------- đối thủ ảo khi chơi 1 người ---------- */
export const RIVAL_NAME = 'Đối thủ Bóng Đêm';
export const RIVAL_TILES = {
  1: ['dig', 'dig', 'buyI', 'buyA', 'res', 'disc'],
  2: ['dig', 'dig', 'buyI', 'buyA', 'res', 'disc', 'guard'],
  3: ['dig', 'dig', 'dig', 'buyI', 'buyA', 'res', 'disc', 'guard'],
};
export const RIVAL_TXT = { dig: '⛏️ chiếm 1 chỗ đào', buyI: '🛒 giành đồ vật sát gậy', buyA: '🏺 giành cổ vật sát gậy', res: '🔍 đi nghiên cứu', disc: '🧭 khám phá vùng mới', guard: '⚔️ hạ 1 quái' };
export const rivalScore = R0 => (R0.gl >= TOP ? LOST_PTS[R0.lostRank] ?? 8 : RESEARCH[R0.gl].pg || 0) + R0.pts;

/* ---------- tiện ích ---------- */
const shuffle = (arr, rnd) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const P = (s, id) => s.players.find(p => p.id === id);
const hasRes = (p, cost) => Object.entries(cost).every(([k, n]) => k[0] === '_' || (p.r[k] || 0) >= n);
const spend = (p, cost) => { for (const [k, n] of Object.entries(cost)) if (k[0] !== '_') p.r[k] -= n; };
const gain = (p, g) => { for (const [k, n] of Object.entries(g || {})) if (RES.includes(k)) p.r[k] = Math.min(99, p.r[k] + n); };
export const fmt = o => Object.entries(o || {}).filter(([k]) => RES.includes(k)).map(([k, n]) => (n > 1 ? n : '') + RES_ICON[k]).join(' ');
const log = (s, t) => { s.log.push(t); if (s.log.length > 40) s.log.shift(); };
function drawCards(s, p, n) { for (let i = 0; i < n && p.deck.length; i++) p.hand.push(p.deck.pop()); }
const tileOf = id => [...TILES1, ...TILES2].find(t => t.id === id);
const guardOf = id => GUARDS.find(g => g.id === id);
export { tileOf, guardOf };
export const siteName = st => st.n || ({ b0: 'Bãi Tiền', b1: 'Đồi La Bàn', b2: 'Mỏ Đá Phiến', b3: 'Bến Mũi Tên', b4: 'Làng Thổ Dân' })[st.id] || 'Phế tích';
export function sites(s) {
  const out = BASE_SITES.map(b => ({ id: b.id, lv: 0, tc: b.tc, g: b.g, open: true, n: null, sp: s.block.includes(b.id) ? 1 : 2 }));
  for (const [arr, lv] of [[SLOTS1, 1], [SLOTS2, 2]]) for (const sl of arr) {
    const st = s.site[sl.id];
    out.push({ id: sl.id, lv, tc: sl.tc, open: !!st, g: st ? tileOf(st.tile).g : null, n: st ? tileOf(st.tile).n : null, tile: st && st.tile, guard: st && st.guard, sp: 1, idols: st ? 0 : s.idolAt[sl.id] });
  }
  return out;
}
const occ = (s, id) => [...s.players.flatMap(q => q.workers.filter(w => w === id).map(() => q.id)), ...(s.rival ? s.rival.workers.filter(w => w === id).map(() => 'rv') : [])];

/* trả phí đi lại: ✈️ trả mọi loại, 🚙/⛵ trả được 👣; thiếu thì vé máy bay, rồi 2 tiền = 1 ✈️.
   hand = mảng id lá trên tay, coins/planes = tiền và vé đang có. Trả về {cards:[chỉ số], coins, planes} hoặc null. */
const canTravel = (have, need) => have === 'p' || have === need || ((have === 'r' || have === 's') && need === 'b');
export function travelPlan(hand, coins, planes, tc) {
  const need = [...tc].sort((a, b) => 'psrb'.indexOf(a) - 'psrb'.indexOf(b));
  const worth = i => { const c = cardOf(hand[i]); if (!c) return 99; if (c.k === 'fear') return -1; if (c.k === 'start') return 0; return 1 + (c.p || 0); };
  const used = []; let coinNeed = 0, planeNeed = 0;
  for (const t of need) {
    const cand = hand.map((_, i) => i).filter(i => !used.includes(i) && canTravel(cardOf(hand[i]).tv, t))
      .sort((x, y) => worth(x) - worth(y) || ('bsrp'.indexOf(cardOf(hand[x]).tv) - 'bsrp'.indexOf(cardOf(hand[y]).tv)));
    if (cand.length) used.push(cand[0]);
    else if (planes > planeNeed) planeNeed++;
    else if (coins - coinNeed >= 2) coinNeed += 2;
    else return null;
  }
  return { cards: used, coins: coinNeed, planes: planeNeed };
}
function payTravel(s, p, plan) {
  const ids = plan.cards.sort((a, b) => b - a).map(i => p.hand.splice(i, 1)[0]);
  p.play.push(...ids); p.r.c -= plan.coins; p.planes -= plan.planes; return ids;
}

/* ---------- chợ: gậy mặt trăng – vòng r có r cổ vật + (6 − r) đồ vật; phần tử [0] sát gậy ---------- */
function refill(s) {
  const ni = 6 - s.round, na = s.round;
  while (s.mItems.length < ni && s.items.length) s.mItems.push(s.items.pop());
  while (s.mArts.length < na && s.arts.length) s.mArts.push(s.arts.pop());
}

/* ---------- tạo ván ---------- */
const START_RES = [{ c: 2 }, { c: 1, o: 1 }, { c: 2, o: 1 }, { c: 1, o: 2 }];
export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const ps = players.slice(0, 4), n = ps.length;
  const idolIdx = shuffle([...IDOL_TILES.keys()], rnd);
  const s = {
    gid: Math.floor(rnd() * 1e9), seq: 0, opts: o, phase: 'play', round: 1, turn: 0, first: 0,
    items: shuffle(ITEMS.map(c => c.id), rnd), arts: shuffle(ARTS.map(c => c.id), rnd), mItems: [], mArts: [], exiled: [],
    tiles1: shuffle(TILES1.map(t => t.id), rnd), tiles2: shuffle(TILES2.map(t => t.id), rnd), guards: shuffle(GUARDS.map(g => g.id), rnd),
    site: {}, idolAt: {}, idolBonus: {}, pend: null, last: null, log: [], winner: null, fx: 0, lost: 0,
    block: n >= 4 ? [] : n === 3 ? shuffle(BASE_SITES.map(b => b.id), rnd).slice(0, 3) : BASE_SITES.map(b => b.id),
    stacks: Object.fromEntries(T_STACKS.map(t => [t.k, n])),
    asst: [[], [], []], rb: {}, lostBonus: [],
    players: ps.map(p => ({
      id: p.id, name: p.name, isBot: !!p.isBot, r: { c: 0, o: 0, t: 0, a: 0, j: 0 }, planes: 0,
      deck: shuffle(START.map(c => c.id), rnd), hand: [], play: [], workers: [], passed: false,
      idols: 0, slots: 0, idolTurn: false, guards: [], boons: [], gl: 0, nb: 0, lostRank: null, exiled: 0, as: [], tt: [],
    })),
  };
  for (const sl of SLOTS1) s.idolAt[sl.id] = 1;
  for (const sl of SLOTS2) s.idolAt[sl.id] = 2;
  for (const sl of [...SLOTS1, ...SLOTS2]) s.idolBonus[sl.id] = idolIdx.pop();
  shuffle(ASSISTS.map(h => h.id), rnd).forEach((id, i) => s.asst[i % 3].push(id));
  const rb = shuffle([...RES_BONUS.keys()], rnd);
  for (let lv = 1; lv < TOP; lv++) s.rb[lv] = rb.pop();
  s.lostBonus = rb.slice(0, n);
  refill(s);
  if (n === 1 && o.rival) s.rival = { pts: 0, gl: 0, workers: [], deck: [], passed: false, lostRank: null, lv: o.level || 2, log: [] };
  rivalDeal(s, rnd);
  s.first = s.turn = Math.floor(rnd() * n);
  s.players.forEach((p, i) => gain(p, START_RES[(i - s.first + n) % n]));
  for (const p of s.players) drawCards(s, p, HAND);
  log(s, `Vòng 1 bắt đầu – ${s.players[s.turn].name} đi trước.`);
  return s;
}

/* ---------- hiệu ứng ---------- */
function applyEff(s, p, e) {
  if (!e) return true;
  if (e.x) { if (!hasRes(p, e.x[0])) return false; spend(p, e.x[0]); gain(p, e.x[1]); }
  if (e.g) gain(p, e.g);
  if (e.f) exileFear(p);
  if (e.d) drawCards(s, p, e.d);
  if (e.r) p.freeRes = (p.freeRes || 0) + e.r;
  if (e.plane) p.planes += e.plane;
  if (e.idol) p.idols++;
  if (e.asst) { if (p.as.length < MAX_AS && s.asst.some(x => x.length)) s.pend = { pid: p.id, k: 'asst' }; else upgradeAsst(p); }
  if (e.up) upgradeAsst(p);
  return true;
}
function upgradeAsst(p) { const h = p.as.find(x => !x.gold); if (h) { h.gold = true; h.used = false; } else p.r.c++; }
// đốt: bỏ hẳn 1 lá Sợ hãi trên tay hoặc khu đã dùng
function exileFear(p) {
  for (const z of [p.hand, p.play]) { const i = z.indexOf('f'); if (i >= 0) { z.splice(i, 1); p.exiled++; return true; } }
  return false;
}
export const effText = e => {
  if (!e) return 'Không có tác dụng (−1 điểm cuối ván).';
  const t = [];
  if (e.x) t.push(`Trả ${fmt(e.x[0])} → nhận ${fmt(e.x[1])}`);
  if (e.g) t.push(`Nhận ${fmt(e.g)}`);
  if (e.plane) t.push(`Nhận ${e.plane} vé ✈️ (dùng trong lượt)`);
  if (e.f) t.push('Đốt 1 lá Sợ hãi');
  if (e.d) t.push(`Rút ${e.d} lá`);
  if (e.r) t.push(`Nghiên cứu sắp tới bớt ${e.r} 🪨`);
  if (e.disc) t.push(`Mua ${e.disc.r === 'c' ? 'đồ vật' : 'cổ vật'} rẻ hơn ${e.disc.n}${RES_ICON[e.disc.r]} (dùng khi mua)`);
  if (e.idol) t.push('Nhận 1 tượng thần');
  if (e.asst) t.push('Thuê 1 trợ lý');
  if (e.up) t.push('Nâng 1 trợ lý lên mặt vàng');
  return t.join(' · ');
};

/* ---------- nghiên cứu ---------- */
export function resCost(p, which) {
  const nx = (which === 'g' ? p.gl : p.nb) + 1;
  if (which === 'g' && p.gl >= TOP) return null;
  if (which === 'n' && (nx > p.gl || nx >= TOP)) return null; // sổ tay không vượt kính lúp, không vào Đền Thất Lạc
  const c = { ...RESEARCH[nx][which] };
  if (p.freeRes && c.t) { const k = Math.min(c.t, p.freeRes); c.t -= k; if (!c.t) delete c.t; c._free = k; }
  return c;
}

/* ---------- lượt ---------- */
export function actors(s) {
  if (s.phase !== 'play') return [];
  if (s.pend) return [s.pend.pid];
  return [s.players[s.turn].id];
}
const cur = s => s.players[s.turn];
function rivalDeal(s, rnd = Math.random) {
  const R0 = s.rival; if (!R0) return;
  R0.deck = shuffle([...(RIVAL_TILES[R0.lv] || RIVAL_TILES[2])], rnd);
  if (s.round >= 4) R0.deck.push(R0.lv >= 2 ? 'res' : 'dig');
  R0.passed = false; R0.workers = [];
}
// đối thủ ảo đi 1 việc: thẻ trên cùng; việc không làm được thì lấy 1 điểm
function rivalStep(s, rnd = Math.random) {
  const R0 = s.rival; if (!R0 || R0.passed) return;
  const t = R0.deck.pop(); if (!t) { R0.passed = true; return; }
  let did = '';
  const open = sites(s).filter(st => st.open && occ(s, st.id).length < st.sp);
  if (t === 'dig' && open.length) {
    const st = open[Math.floor(rnd() * open.length)]; R0.workers.push(st.id); R0.pts += 1;
    did = `chiếm chỗ đào ở ${siteName(st)} (+1)`;
  } else if ((t === 'buyI' && s.mItems.length) || (t === 'buyA' && s.mArts.length)) {
    const row = t === 'buyI' ? s.mItems : s.mArts, id = row.shift(), c = cardOf(id);
    s.exiled.push(id); const g = c.p + (t === 'buyA' ? 2 : 1); R0.pts += g;
    did = `giành ${c.n} ở chợ (+${g})`;
  } else if (t === 'res' && R0.gl < TOP) {
    const lv = ++R0.gl;
    if (s.rb[lv] != null) s.rb[lv] = null;
    if (lv === TOP) { R0.lostRank = s.lost++; if (s.lostBonus.length) s.lostBonus.pop(); }
    did = lv === TOP ? `tới ĐỀN THẤT LẠC (hạng ${R0.lostRank + 1})` : `lên bậc nghiên cứu ${lv}`;
  } else if (t === 'disc') {
    const sl = [...SLOTS1.map(x => [x, 1]), ...SLOTS2.map(x => [x, 2])].find(([x, lv]) => !s.site[x.id] && (lv === 1 ? s.tiles1 : s.tiles2).length);
    if (sl) {
      const [slot, lv] = sl, tile = (lv === 1 ? s.tiles1 : s.tiles2).pop(), guard = s.guards.pop() || null, k = s.idolAt[slot.id];
      s.idolAt[slot.id] = 0; s.site[slot.id] = { tile, guard, by: 'rv' }; R0.workers.push(slot.id); R0.pts += k * IDOL_PTS;
      did = `khám phá ${tileOf(tile).n}, lấy ${k} tượng (+${k * IDOL_PTS})${guard ? ` – ${guardOf(guard).n} thức giấc` : ''}`;
    }
  } else if (t === 'guard') {
    const id = Object.keys(s.site).find(k => s.site[k].guard);
    if (id) { const g = guardOf(s.site[id].guard); s.site[id].guard = null; R0.pts += GUARD_PTS; did = `hạ ${g.n} (+${GUARD_PTS})`; }
  }
  if (!did) { R0.pts += 1; did = 'lục lọi được ít đồ (+1)'; }
  R0.last = { t, did }; s.fx++; log(s, `🌑 ${RIVAL_NAME} ${did}.`);
  if (!R0.deck.length) R0.passed = true;
}
function endTurn(s, p, rnd = Math.random) {
  p.idolTurn = false; p.planes = 0; s.seq++;
  if (s.rival) { if (p.passed) while (!s.rival.passed) rivalStep(s, rnd); else rivalStep(s, rnd); }
  refill(s);
  const n = s.players.length;
  if (s.players.every(q => q.passed)) return endRound(s, rnd);
  for (let k = 1; k <= n; k++) { const i = (s.turn + k) % n; if (!s.players[i].passed) { s.turn = i; return; } }
}
function endRound(s, rnd = Math.random) {
  // thợ rời chỗ có quái → 1 lá Sợ hãi vào khu đã dùng
  for (const p of s.players) for (const w of p.workers) { const st = s.site[w]; if (st && st.guard) { p.play.push('f'); log(s, `😱 ${p.name} hoảng sợ trước ${guardOf(st.guard).n} (+1 Sợ hãi).`); } }
  for (const p of s.players) { p.workers = []; p.passed = false; p.freeRes = 0; p.planes = 0; }
  if (s.round >= ROUNDS) return finish(s);
  for (const p of s.players) {
    // lá trên tay bỏ xuống, cả khu đã dùng xào lại đặt dưới chồng bài (đồ vật mua trong vòng nằm trên chúng)
    p.play.push(...p.hand); p.hand = []; p.deck.unshift(...shuffle(p.play, rnd)); p.play = [];
    for (const h of p.as) h.used = false;
  }
  // chợ: loại 2 lá sát gậy, dời gậy, lấp chỗ
  if (s.mItems.length) s.exiled.push(s.mItems.shift());
  if (s.mArts.length) s.exiled.push(s.mArts.shift());
  s.round++; refill(s);
  rivalDeal(s, rnd);
  s.first = (s.first + 1) % s.players.length; s.turn = s.first;
  for (const p of s.players) drawCards(s, p, Math.max(0, HAND - p.hand.length));
  log(s, `— Vòng ${s.round}: ${s.players[s.turn].name} đi trước.`);
  s.fx++;
}

/* ---------- điểm ---------- */
export function scoreOf(p) {
  const cards = [...p.deck, ...p.hand, ...p.play].map(cardOf);
  const sc = {
    research: p.gl >= TOP ? LOST_PTS[p.lostRank] ?? 8 : RESEARCH[p.gl].pg || 0,
    notebook: RESEARCH[p.nb].pn || 0,
    temple: p.tt.reduce((a, b) => a + b, 0),
    idols: (p.idols + p.slots) * IDOL_PTS + SLOT_PTS.slice(p.slots).reduce((a, b) => a + b, 0),
    guards: p.guards.length * GUARD_PTS,
    cards: cards.filter(c => c.k === 'item' || c.k === 'art').reduce((a, c) => a + c.p, 0),
    fear: -cards.filter(c => c.k === 'fear').length,
  };
  sc.total = Object.values(sc).reduce((a, b) => a + b, 0);
  return sc;
}
function finish(s) {
  s.phase = 'ended'; s.seq++;
  const tot = s.players.map(p => ({ id: p.id, t: scoreOf(p).total, lr: p.lostRank ?? 99, rs: scoreOf(p).research + scoreOf(p).notebook }));
  const best = Math.max(...tot.map(x => x.t));
  let w = tot.filter(x => x.t === best);
  const lr = Math.min(...w.map(x => x.lr));
  if (lr < 99) w = w.filter(x => x.lr === lr); // hoà: ai tới Đền Thất Lạc trước
  else { const rs = Math.max(...w.map(x => x.rs)); w = w.filter(x => x.rs === rs); } // không ai tới: ai nghiên cứu cao hơn
  s.winner = w.map(x => x.id);
  if (s.rival) {
    const rt = rivalScore(s.rival), me = tot[0];
    s.rival.total = rt;
    if (me.t < rt || (me.t === rt && (s.rival.lostRank ?? 99) < me.lr)) { s.winner = []; log(s, `🏁 Hết ván! ${RIVAL_NAME} thắng ${rt} – ${me.t}.`); return; }
  }
  log(s, `🏁 Hết ván! ${s.winner.map(id => P(s, id).name).join(', ')} thắng.`);
}

/* ---------- việc ---------- */
export function applyAction(s, pid, a, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (!a || typeof a !== 'object') return { ok: false, reason: 'Thao tác lạ.' };
  if (s.phase !== 'play') return { ok: false, reason: 'Ván đã xong.' };
  const p = P(s, pid); if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.pend) return pendAct(s, p, a, rnd);
  if (cur(s) !== p) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  const L = (t, x = {}) => { s.last = { by: p.id, t, ...x }; s.fx++; };
  const free = () => { s.seq++; return { ok: true }; };
  switch (a.type) {
    case 'idol': { // việc phụ: đặt tượng vào ô trái nhất còn trống
      const G = IDOL_GAIN[a.k | 0];
      if (!p.idols || p.slots >= IDOL_SLOTS || p.idolTurn || !G) return { ok: false, reason: 'Không đặt tượng được lúc này.' };
      p.idols--; p.slots++; p.idolTurn = true;
      applyEff(s, p, { g: G, d: G.d, f: G.f });
      L('idol', { g: G }); log(s, `🗿 ${p.name} đặt tượng thần: ${effText({ g: G, d: G.d, f: G.f })}.`); return free();
    }
    case 'boon': {
      const i = p.boons.indexOf(a.id); if (i < 0) return { ok: false, reason: 'Không có ân huệ này.' };
      p.boons.splice(i, 1); applyEff(s, p, guardOf(a.id).b);
      L('boon', { id: a.id }); log(s, `✨ ${p.name} dùng ân huệ ${guardOf(a.id).n}.`); return free();
    }
    case 'help': {
      const h = p.as.find(x => x.id === a.id); if (!h || h.used) return { ok: false, reason: 'Trợ lý đã làm việc vòng này.' };
      const e = asEff(h);
      if (e.x && !hasRes(p, e.x[0])) return { ok: false, reason: `Cần ${fmt(e.x[0])}.` };
      if (e.disc) return { ok: false, reason: 'Trợ lý này giảm giá khi bạn mua lá ở chợ – chọn lá rồi bấm mua nhờ trợ lý.' };
      h.used = true; applyEff(s, p, e);
      L('help', { id: h.id }); log(s, `🧑‍🔬 ${p.name} nhờ ${asOf(h.id).n}: ${effText(e)}.`); return free();
    }
    case 'dig': {
      const st = sites(s).find(x => x.id === a.site);
      if (!st || !st.open) return { ok: false, reason: 'Địa điểm chưa mở.' };
      if (p.workers.length >= WORKERS) return { ok: false, reason: 'Hết thợ trong vòng này.' };
      if (occ(s, st.id).length >= st.sp) return { ok: false, reason: 'Hết chỗ ở đó.' };
      const plan = travelPlan(p.hand, p.r.c, p.planes, st.tc);
      if (!plan) return { ok: false, reason: 'Không đủ lá / tiền để trả phí đi lại.' };
      const used = payTravel(s, p, plan); p.workers.push(st.id); gain(p, st.g);
      L('dig', { site: st.id, g: st.g, used, coins: plan.coins }); log(s, `⛏️ ${p.name} đào ở ${siteName(st)}: ${fmt(st.g)}.`);
      endTurn(s, p, rnd); return { ok: true };
    }
    case 'discover': {
      const slot = [...SLOTS1.map(x => [x, 1]), ...SLOTS2.map(x => [x, 2])].find(([x]) => x.id === a.site);
      if (!slot || s.site[a.site]) return { ok: false, reason: 'Chỗ này đã khám phá.' };
      const [sl, lv] = slot;
      if (p.workers.length >= WORKERS) return { ok: false, reason: 'Hết thợ trong vòng này.' };
      if (p.r.o < DISC_COST[lv]) return { ok: false, reason: `Cần ${DISC_COST[lv]} 🧭 để khám phá.` };
      const tiles = lv === 1 ? s.tiles1 : s.tiles2; if (!tiles.length) return { ok: false, reason: 'Hết địa điểm.' };
      const plan = travelPlan(p.hand, p.r.c, p.planes, sl.tc);
      if (!plan) return { ok: false, reason: 'Không đủ lá / tiền để trả phí đi lại.' };
      p.r.o -= DISC_COST[lv]; const used = payTravel(s, p, plan);
      const tile = tiles.pop(), guard = s.guards.pop() || null, ib = IDOL_TILES[s.idolBonus[sl.id]];
      p.idols += s.idolAt[sl.id]; s.idolAt[sl.id] = 0; applyEff(s, p, { g: ib, d: ib.d });
      s.site[sl.id] = { tile, guard, by: p.id };
      p.workers.push(sl.id); gain(p, tileOf(tile).g);
      L('discover', { site: sl.id, tile, guard, used, coins: plan.coins, ib, idols: lv });
      log(s, `🧭 ${p.name} khám phá ${tileOf(tile).n}: ${fmt(tileOf(tile).g)} + 🗿×${lv} (${effText({ g: ib, d: ib.d })}). ${guard ? `👹 ${guardOf(guard).n} thức giấc!` : ''}`);
      endTurn(s, p, rnd); return { ok: true };
    }
    case 'fight': {
      const st = s.site[a.site]; if (!st || !st.guard) return { ok: false, reason: 'Không có quái ở đó.' };
      if (!p.workers.includes(a.site)) return { ok: false, reason: 'Thợ của bạn phải đang ở địa điểm đó.' };
      const G = guardOf(st.guard);
      if (!hasRes(p, G.cost)) return { ok: false, reason: `Cần ${fmt(G.cost)} để hạ ${G.n}.` };
      spend(p, G.cost); p.guards.push(G.id); p.boons.push(G.id); st.guard = null;
      L('fight', { site: a.site, guard: G.id }); log(s, `⚔️ ${p.name} hạ ${G.n} (+${GUARD_PTS} điểm, có ân huệ).`);
      endTurn(s, p, rnd); return { ok: true };
    }
    case 'buy': {
      const art = a.k === 'art', row = art ? s.mArts : s.mItems, i = row.indexOf(a.id);
      if (i < 0) return { ok: false, reason: 'Lá không còn ở chợ.' };
      const c = cardOf(a.id), r = art ? 'o' : 'c';
      let h = null, cost = c.cost;
      if (a.h) {
        h = p.as.find(x => x.id === a.h && !x.used); const d = h && asEff(h).disc;
        if (!d || d.r !== r) return { ok: false, reason: 'Trợ lý này không giảm giá được lá đó.' };
        cost = Math.max(0, cost - d.n);
      }
      if (p.r[r] < cost) return { ok: false, reason: `Cần ${cost} ${RES_ICON[r]}.` };
      if (h) h.used = true;
      p.r[r] -= cost; row.splice(i, 1);
      if (art) { p.play.push(a.id); applyEff(s, p, c.e); } else p.deck.unshift(a.id); // đồ vật vào đầu chồng bài; cổ vật dùng ngay, nằm ở khu đã dùng
      L('buy', { id: a.id, h: h && h.id }); log(s, `🛒 ${p.name} mua ${c.n}${h ? ` (nhờ ${asOf(h.id).n} giảm giá)` : ''}${art ? ` và dùng ngay: ${effText(c.e)}` : ''}.`);
      if (!s.pend) endTurn(s, p, rnd); else s.seq++;
      return { ok: true };
    }
    case 'play': {
      const i = p.hand.indexOf(a.id); if (i < 0) return { ok: false, reason: 'Lá không có trên tay.' };
      const c = cardOf(a.id); if (!c.e) return { ok: false, reason: 'Lá Sợ hãi không có tác dụng – chỉ dùng để trả phí đi lại.' };
      const tax = c.k === 'art' ? ART_TAX.t : 0;
      if (p.r.t < tax) return { ok: false, reason: 'Dùng cổ vật từ trên tay cần trả 1 🪨 bảng đá.' };
      if (c.e.x && !hasRes(p, { ...c.e.x[0], t: (c.e.x[0].t || 0) + tax })) return { ok: false, reason: `Cần ${fmt(c.e.x[0])}${tax ? ' + 1 🪨' : ''} để đổi.` };
      p.r.t -= tax; p.hand.splice(i, 1); p.play.push(a.id); applyEff(s, p, c.e);
      L('play', { id: a.id, z: c.z }); log(s, `${c.z ? '⚡' : '🃏'} ${p.name} dùng ${c.n}${tax ? ' (trả 1 🪨)' : ''}: ${effText(c.e)}.`);
      if (c.z) return free();
      if (!s.pend) endTurn(s, p, rnd); else s.seq++;
      return { ok: true };
    }
    case 'research': {
      const w = a.w === 'n' ? 'n' : 'g', cost = resCost(p, w);
      if (!cost) return { ok: false, reason: w === 'n' ? 'Sổ tay không vượt kính lúp, không vào Đền Thất Lạc.' : 'Kính lúp đã ở Đền Thất Lạc – đổi tài nguyên lấy ô đền thờ.' };
      if (!hasRes(p, cost)) return { ok: false, reason: `Cần ${fmt(cost)}.` };
      spend(p, cost); if (cost._free) p.freeRes -= cost._free;
      const lv = (w === 'g' ? ++p.gl : ++p.nb), rw = RESEARCH[lv][w === 'g' ? 'rg' : 'rn'];
      let bonus = null;
      if (s.rb[lv] != null) { bonus = RES_BONUS[s.rb[lv]]; s.rb[lv] = null; applyEff(s, p, { g: bonus, d: bonus.d, f: bonus.f, plane: bonus.plane }); }
      if (rw.lost) {
        p.lostRank = s.lost++;
        if (s.lostBonus.length) { bonus = RES_BONUS[s.lostBonus.pop()]; applyEff(s, p, { g: bonus, d: bonus.d, f: bonus.f, plane: bonus.plane }); }
      } else applyEff(s, p, { g: rw, d: rw.d, f: rw.f, idol: rw.idol, asst: rw.asst, up: rw.up });
      L('research', { w, lv, rw, bonus }); log(s, `${w === 'g' ? '🔍' : '📓'} ${p.name} nghiên cứu lên bậc ${lv}${rw.lost ? ` – tới ĐỀN THẤT LẠC (hạng ${p.lostRank + 1})` : ''}${bonus ? ` + thẻ thưởng ${effText({ g: bonus, d: bonus.d, f: bonus.f, plane: bonus.plane })}` : ''}.`);
      if (!s.pend) endTurn(s, p, rnd); else s.seq++;
      return { ok: true };
    }
    case 'temple': {
      const st = T_STACKS.find(t => t.k === a.k);
      if (p.gl < TOP) return { ok: false, reason: 'Kính lúp phải ở Đền Thất Lạc.' };
      if (!st || !s.stacks[st.k]) return { ok: false, reason: 'Chồng này hết ô.' };
      const cost = tCost(st);
      if (!hasRes(p, cost)) return { ok: false, reason: `Cần ${fmt(cost)}.` };
      spend(p, cost); s.stacks[st.k]--; p.tt.push(st.p);
      L('temple', { k: st.p }); log(s, `⛩️ ${p.name} lấy ô đền thờ ${st.p} điểm.`);
      endTurn(s, p, rnd); return { ok: true };
    }
    case 'pass': {
      p.passed = true; L('pass'); log(s, `💤 ${p.name} nghỉ vòng này.`);
      endTurn(s, p, rnd); return { ok: true };
    }
  }
  return { ok: false, reason: 'Việc không hợp lệ.' };
}
function pendAct(s, p, a, rnd = Math.random) {
  const P0 = s.pend; if (P0.pid !== p.id) return { ok: false, reason: 'Chờ người khác chọn.' };
  if (P0.k === 'asst' && a.type === 'asst') {
    const st = s.asst.find(x => x.length && x[x.length - 1] === a.id);
    if (!st) return { ok: false, reason: 'Trợ lý không có.' };
    st.pop(); p.as.push({ id: a.id, gold: false, used: false }); s.pend = null;
    s.last = { by: p.id, t: 'asst', id: a.id }; s.fx++;
    log(s, `🧑‍🔬 ${p.name} thuê ${asOf(a.id).n}.`);
    endTurn(s, p, rnd); return { ok: true };
  }
  return { ok: false, reason: 'Đang chờ chọn trợ lý.' };
}

/* ---------- nhìn bàn ---------- */
export function viewFor(s, pid) {
  const me = P(s, pid);
  return {
    gid: s.gid, seq: s.seq, fx: s.fx, phase: s.phase, round: s.round, cur: s.phase === 'play' ? cur(s).id : null, first: s.players[s.first].id, solo: s.players.filter(p => !p.isBot).length <= 1,
    mItems: s.mItems, mArts: s.mArts, itemsN: s.items.length, artsN: s.arts.length, tiles1: s.tiles1.length, tiles2: s.tiles2.length,
    sites: sites(s).map(x => ({ ...x, occ: occ(s, x.id) })), lost: s.lost,
    aOffer: s.asst.map(x => x[x.length - 1] || null), asstN: s.asst.map(x => x.length), stacks: s.stacks, pend: s.pend,
    rb: s.rb, lostLeft: s.lostBonus.length,
    players: s.players.map(p => ({
      id: p.id, name: p.name, isBot: p.isBot, r: p.r, planes: p.planes, handN: p.hand.length, deckN: p.deck.length, play: p.play,
      workers: p.workers, passed: p.passed, idols: p.idols, slots: p.slots, idolTurn: p.idolTurn, guards: p.guards, boons: p.boons,
      gl: p.gl, nb: p.nb, lostRank: p.lostRank, freeRes: p.freeRes || 0, as: p.as, tt: p.tt, score: s.phase === 'ended' ? scoreOf(p) : null,
      fearN: [...p.deck, ...p.hand, ...p.play].filter(x => x === 'f').length,
      hand: p.id === pid ? p.hand : null,
    })),
    rival: s.rival ? { pts: s.rival.pts, gl: s.rival.gl, workers: s.rival.workers, passed: s.rival.passed, left: s.rival.deck.length, last: s.rival.last, lostRank: s.rival.lostRank, total: s.phase === 'ended' ? rivalScore(s.rival) : null } : null,
    me: me ? pid : null, spec: !me, hand: me ? me.hand : null, last: s.last, log: s.log.slice(-12), winner: s.winner,
  };
}
