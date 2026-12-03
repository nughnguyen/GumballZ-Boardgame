// 🏁 Đường Đua Kỳ Ảo – dữ liệu tay đua + đường đua (thuần dữ liệu, không đụng trình duyệt).
// 20 con vật, mỗi con một khả năng riêng. tier: sức mạnh ước lượng (1 yếu – 3 mạnh), bot dùng để chọn.
export const RACERS = [
  { id: 'tho', name: 'Thỏ Gió', emoji: '🐇', bg: '#8fd3ff', ab: 'Nước rút', txt: 'Còn cách đích 10 ô trở xuống: mỗi lượt đi thêm 2 ô.', say: 'Về đích tới nơi rồi! +2', tier: 3 },
  { id: 'rua', name: 'Rùa Bền Bỉ', emoji: '🐢', bg: '#ffe08a', ab: 'Chậm mà chắc', txt: 'Tung ra 1, 2 hoặc 3: đi thêm 1 ô.', say: 'Chậm mà chắc! +1', tier: 2 },
  { id: 'ech', name: 'Ếch Nhảy Cóc', emoji: '🐸', bg: '#ffb3c7', ab: 'Nhảy cóc', txt: 'Mỗi tay đua bị Ếch nhảy qua trong lượt của mình: đi thêm 1 ô (tối đa 3).', say: 'Ộp ộp! Nhảy qua đầu nè', tier: 3 },
  { id: 'khi', name: 'Khỉ Láu Lỉnh', emoji: '🐒', bg: '#b8f0a8', ab: 'Cù lét', txt: 'Ai dừng đúng ô của Khỉ thì bị cù lét lùi 2 ô, còn Khỉ đu dây lên 1 ô.', say: 'Cù lét nè! Lùi 2 ô', tier: 2 },
  { id: 'cao', name: 'Cáo Đi Ké', emoji: '🦊', bg: '#a9c6ff', ab: 'Bám đuôi', txt: 'Đầu lượt, có tay đua đứng phía trước trong vòng 2 ô: đi thêm 2 ô.', say: 'Bám đuôi hưởng gió! +2', tier: 3 },
  { id: 'cu', name: 'Cú Tinh Mắt', emoji: '🦉', bg: '#c9b8ff', ab: 'Mắt cú', txt: 'Tung 2 xúc xắc, lấy số cao hơn (ra 6 thì chỉ tính 5).', say: 'Nhìn kỹ rồi mới đi', tier: 2 },
  { id: 'heo', name: 'Heo Lăn Tròn', emoji: '🐷', bg: '#b9f3e4', ab: 'Lăn tròn', txt: 'Tung ra 6: tung thêm một lần nữa và cộng dồn.', say: 'Lăn tròn lông lốc!', tier: 2 },
  { id: 'meo', name: 'Mèo Chín Mạng', emoji: '🐱', bg: '#ffd1a6', ab: 'Chín mạng', txt: 'Không bao giờ bị lùi: miễn mọi ô bùn, cù lét, gai, húc…', say: 'Hông có lùi đâu nha!', tier: 2 },
  { id: 'voi', name: 'Voi Ủn Ỉn', emoji: '🐘', bg: '#ffcbe4', ab: 'Húc vòi', txt: 'Dừng ở ô có tay đua khác: húc tất cả họ lùi 3 ô, rồi tiến thêm 1 ô.', say: 'Tránh ra nào! Lùi 3 ô', tier: 2 },
  { id: 'oc', name: 'Ốc Sên Bóng Loáng', emoji: '🐌', bg: '#d8f7c5', ab: 'Vệt nhớt', txt: 'Tung ra số lẻ thì trườn thêm 1 ô. Rời ô nào để lại vệt nhớt ở đó: tay đua khác dừng trên vệt nhớt bị trượt lùi 2 ô.', say: 'Trơn trượt chưa!', tier: 1 },
  { id: 'chuot', name: 'Chuột Lẻn Hàng', emoji: '🐭', bg: '#ffef9a', ab: 'Lẻn hàng', txt: 'Mỗi khi bị tay đua khác vượt qua: Chuột lẻn lên 1 ô.', say: 'Cho ké một ô!', tier: 2 },
  { id: 'cong', name: 'Công Sân Khấu', emoji: '🦚', bg: '#fff0b3', ab: 'Tỏa sáng', txt: 'Đầu lượt đang đứng chót một mình: đi thêm 3 ô.', say: 'Sân khấu là của tui! +3', tier: 2 },
  { id: 'gau', name: 'Gấu Mật Ong', emoji: '🐻', bg: '#c8f2ff', ab: 'No bụng', txt: 'Tung ra 1 hoặc 2: vẫn đi được 4 ô.', say: 'No bụng có sức! Đi 4 ô', tier: 2 },
  { id: 'bao', name: 'Báo Tia Chớp', emoji: '🐆', bg: '#ffb3a7', ab: 'Tốc biến', txt: 'Tung 5 hoặc 6: đi thêm 2 ô. Tung 1 hoặc 2: hụt hơi, đứng yên.', say: 'Tốc biến! +2', tier: 3 },
  { id: 'vit', name: 'Vịt Lội Bùn', emoji: '🦆', bg: '#9be7c4', ab: 'Mê bùn', txt: 'Dừng ở ô bùn: không bị lùi mà còn lướt tới 3 ô.', say: 'Bùn là nhà tui! +3', tier: 1 },
  { id: 'nhim', name: 'Nhím Xù Gai', emoji: '🦔', bg: '#ffd9f0', ab: 'Xù gai', txt: 'Ai nhảy vượt qua Nhím trong lượt của mình thì bị gai đâm, lùi 2 ô.', say: 'Á à, gai đó! Lùi 2', tier: 1 },
  { id: 'soc', name: 'Sóc Tráo Đổi', emoji: '🐿️', bg: '#cfe8ff', ab: 'Tráo đổi', txt: 'Một lần mỗi chặng: tung ra 1 thì đổi chỗ với tay đua đang dẫn đầu.', say: 'Đổi chỗ cái nào!', tier: 2 },
  { id: 'de', name: 'Dê Leo Núi', emoji: '🐐', bg: '#e8d5b5', ab: 'Leo đầu', txt: 'Dừng ở ô có tay đua khác: trèo qua đầu họ, đi thêm 3 ô.', say: 'Mượn vai cái! +3', tier: 2 },
  { id: 'ga', name: 'Gà Gáy Sớm', emoji: '🐔', bg: '#ffe3a3', ab: 'Dậy sớm', txt: 'Mỗi chặng xuất phát sẵn ở ô số 4.', say: 'Ò ó o! Đi trước 4 ô', tier: 2 },
  { id: 'hama', name: 'Hà Mã Đều Đều', emoji: '🦛', bg: '#d9c2ff', ab: 'Đều đều', txt: 'Không tung xúc xắc: lượt nào cũng đi đúng 4 ô.', say: 'Đều đều 4 ô', tier: 3 },
];
export const RACER = Object.fromEntries(RACERS.map(r => [r.id, r]));

export const LEN = 30; /* ô 0 = vạch xuất phát, ô 30 = đích */
export const SQ = {
  gio: { name: 'Gió xuôi', d: 2, txt: 'Dừng ở đây: đi thêm 2 ô.' },
  nhun: { name: 'Bệ nhún', d: 3, txt: 'Dừng ở đây: bật tới 3 ô.' },
  bun: { name: 'Vũng bùn', d: -2, txt: 'Dừng ở đây: trượt lùi 2 ô.' },
};
/* 4 chặng, mỗi chặng bày ô đặc biệt khác nhau + khung cảnh riêng */
export const TRACKS = [
  { name: 'Đồi Cỏ Xanh', theme: 'co', sq: { 4: 'gio', 8: 'bun', 12: 'nhun', 16: 'bun', 19: 'gio', 23: 'bun', 26: 'nhun' } },
  { name: 'Rừng Nấm Ngủ', theme: 'nam', sq: { 3: 'bun', 6: 'gio', 10: 'bun', 14: 'nhun', 18: 'bun', 21: 'gio', 25: 'bun', 27: 'gio' } },
  { name: 'Bờ Biển Nắng', theme: 'bien', sq: { 5: 'nhun', 9: 'bun', 13: 'gio', 17: 'bun', 20: 'nhun', 24: 'bun', 28: 'bun' } },
  { name: 'Núi Kẹo Bông', theme: 'keo', sq: { 2: 'gio', 7: 'bun', 11: 'gio', 15: 'nhun', 19: 'bun', 22: 'bun', 25: 'nhun', 28: 'bun' } },
];
export const RACES = 4, HAND = 4, PTS = [4, 2]; /* về nhất 4 điểm, về nhì 2 điểm */
export const BOT_LEVELS = { de: 'Dễ', vua: 'Vừa', kho: 'Khó' };
