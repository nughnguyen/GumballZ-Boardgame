// 📚 Danh mục game cho "Đổi game trong phòng" (patch goto).
//   import { GAME_CATALOG, gameById, fitting, tooSmall, tooBig } from './game-catalog.js?v=10'
// Nguồn min/max (đọc từ code ở origin/main -187, KHÔNG đoán):
//   • makeNet({min, max}) trong <game>/js/main.js — 62 game.
//   • makeNet KHÔNG khai min/max → mặc định của simplenet (MIN = cfg.min || 2,
//     MAX = cfg.max || 8): giandiep, lieng, maubinh, xito, domino.
//   • <game>/js/def.js {game, min, max, bot} — 12 game: sam, baucua, noitu,
//     xuyenviet, khaihoang, daochinh, cuuho, xiecthu, dovui, hoisanquai,
//     lansau, vuatiengviet.
//   • net riêng (js/net.js + js/host.js + engine): bang 4–7 ("Cần 4–7 người chơi"),
//     uno 2–10 (MAX = 10, "Cần ít nhất 2"), typhu 2–8 (MAX = 8),
//     tamquoc 2–9 (MAX = 9, MIN = 2), meono 2–8 (MAX = 8),
//     masoi 5–16 (MIN_PLAYERS = 5, MAX_PLAYERS = 16), tienlen 2–4,
//     poker 2–9 (MAX_PLAYERS = 9), xidach 2–8, catte 2–6, bacao 2–8,
//     cangua 2–4 (MAX = 4), camel 2–8 (MIN/MAX_PLAYERS = 2/8),
//     scribble 2–12 (MAX_NORMAL = 12; chế độ Đông vui tới 30 —
//     catalog lấy 12 của chế độ thường; min 2 suy ra: cần người vẽ +
//     người đoán, trong code không có kiểm tra min).
// Tên hiển thị: shared/ui/stats.js GAME_NAMES (93/93 game trong GAMES đều có).
// Danh sách game: server/src/lobby.js GAMES (93 game — KHÔNG gồm 'solitaire'
// vì nó chỉ có trong GAME_NAMES chứ không mở phòng được).
// hasBot: true ở mọi game trừ scribble (không có bot.js / addBot).
// KHÔNG sửa đăng ký game hay số lượng game — file này chỉ đọc.
// mins: phút/ván điển hình, ước lượng theo thể loại + tag phút trên tile (duyệt lại khi có dữ liệu ván thật); khớp data-mins trên tile trang chủ.
export const GAME_CATALOG = [
  { id: 'bang', name: 'CÀ ĐÙNG!', min: 4, max: 7, hasBot: true , mins: [20, 40] },
  { id: 'uno', name: 'UNÔ', min: 2, max: 10, hasBot: true , mins: [5, 15] },
  { id: 'typhu', name: 'Cờ Tỷ Phú', min: 2, max: 8, hasBot: true , mins: [30, 60] },
  { id: 'tamquoc', name: 'Tam Quốc Sát', min: 2, max: 9, hasBot: true , mins: [20, 40] },
  { id: 'meono', name: 'Mèo Nổ', min: 2, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'masoi', name: 'Ma Sói', min: 5, max: 16, hasBot: true , mins: [15, 30] },
  { id: 'scribble', name: 'Scribble it!', min: 2, max: 12, hasBot: false , mins: [10, 20] },
  { id: 'tienlen', name: 'Tiến Lên', min: 2, max: 4, hasBot: true , mins: [5, 15] },
  { id: 'poker', name: 'Poker', min: 2, max: 9, hasBot: true , mins: [5, 15] },
  { id: 'xidach', name: 'Xì dách', min: 2, max: 8, hasBot: true , mins: [5, 15] },
  { id: 'catte', name: 'Cát tê', min: 2, max: 6, hasBot: true , mins: [5, 15] },
  { id: 'bacao', name: 'Ba Cào', min: 2, max: 8, hasBot: true , mins: [5, 15] },
  { id: 'cangua', name: 'Cờ cá ngựa', min: 2, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'camel', name: 'Đua Lạc Đà', min: 2, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'cotuong', name: 'Cờ tướng', min: 2, max: 2, hasBot: true , mins: [15, 30] },
  { id: 'thathaythach', name: 'Thật hay Thách', min: 2, max: 12, hasBot: true , mins: [10, 20] },
  { id: 'bantau', name: 'Bắn Tàu', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'baitan', name: 'Bài Tấn', min: 2, max: 6, hasBot: true , mins: [10, 20] },
  { id: 'loto', name: 'Lô tô', min: 2, max: 16, hasBot: true , mins: [10, 20] },
  { id: 'covua', name: 'Cờ vua', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'tala', name: 'Tá lả', min: 2, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'cholon', name: 'Chợ Lớn', min: 3, max: 5, hasBot: true , mins: [30, 45] },
  { id: 'tusac', name: 'Tứ sắc', min: 2, max: 4, hasBot: true , mins: [10, 15] },
  { id: 'oanquan', name: 'Ô Ăn Quan', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'caro', name: 'Cờ Caro', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'tictactoe', name: 'TicTacToe', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'memory', name: 'Memory', min: 2, max: 2, hasBot: true , mins: [5, 15] },
  { id: 'covay', name: 'Cờ Vây', min: 2, max: 2, hasBot: true , mins: [20, 40] },
  { id: 'cothu', name: 'Cờ Thú', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'ranvathang', name: 'Rắn và Thang', min: 2, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'sam', name: 'Sâm lốc', min: 2, max: 5, hasBot: true , mins: [5, 10] },
  { id: 'baucua', name: 'Bầu cua', min: 1, max: 8, hasBot: true , mins: [5, 10] },
  { id: 'noitu', name: 'Nối từ', min: 2, max: 8, hasBot: true , mins: [5, 10] },
  { id: 'xuyenviet', name: 'Tàu Xuyên Việt', min: 2, max: 5, hasBot: true , mins: [20, 30] },
  { id: 'khaihoang', name: 'Đảo Khai Hoang', min: 2, max: 4, hasBot: true , mins: [30, 45] },
  { id: 'daochinh', name: 'Đảo Chính', min: 2, max: 6, hasBot: true , mins: [5, 10] },
  { id: 'cuuho', name: 'Đội Cứu Hộ', min: 2, max: 4, hasBot: true , mins: [30, 45] },
  { id: 'xiecthu', name: 'Gánh Xiếc Thú', min: 2, max: 5, hasBot: true , mins: [15, 25] },
  { id: 'giandiep', name: 'Ai là Gián Điệp', min: 2, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'codam', name: 'Cờ Đam', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'lieng', name: 'Liêng', min: 2, max: 8, hasBot: true , mins: [5, 15] },
  { id: 'maubinh', name: 'Mậu Binh', min: 2, max: 8, hasBot: true , mins: [5, 15] },
  { id: 'xito', name: 'Xì Tố', min: 2, max: 8, hasBot: true , mins: [5, 15] },
  { id: 'colat', name: 'Cờ Lật', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'domino', name: 'Domino', min: 2, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'connect4', name: 'Connect 4', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'matthu', name: 'Mật Thư', min: 2, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'avalon', name: 'Avalon', min: 5, max: 10, hasBot: true , mins: [20, 40] },
  { id: 'spyfall', name: 'Spyfall', min: 3, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'sudoku', name: 'Sudoku', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'wordle', name: 'Wordle', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'domi', name: 'Dò Mìn', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 's2048', name: '2048', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'matchu', name: 'Mạt Chược', min: 1, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'loveletter', name: 'Love Letter', min: 2, max: 4, hasBot: true , mins: [5, 15] },
  { id: 'sushigo', name: 'Sushi Go', min: 2, max: 5, hasBot: true , mins: [5, 15] },
  { id: 'lay6', name: 'Lấy 6', min: 2, max: 10, hasBot: true , mins: [5, 15] },
  { id: 'saboteur', name: 'Saboteur', min: 3, max: 10, hasBot: true , mins: [5, 15] },
  { id: 'skull', name: 'Skull', min: 3, max: 6, hasBot: true , mins: [5, 15] },
  { id: 'hanabi', name: 'Hanabi', min: 2, max: 5, hasBot: true , mins: [5, 15] },
  { id: 'chan', name: 'Chắn', min: 2, max: 4, hasBot: true , mins: [15, 30] },
  { id: 'totom', name: 'Tổ Tôm', min: 4, max: 5, hasBot: true , mins: [20, 40] },
  { id: 'carcassonne', name: 'Carcassonne', min: 2, max: 5, hasBot: true , mins: [30, 45] },
  { id: 'azul', name: 'Azul', min: 2, max: 4, hasBot: true , mins: [30, 45] },
  { id: 'splendor', name: 'Splendor', min: 2, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'conhay', name: 'Cờ Nhảy', min: 2, max: 6, hasBot: true , mins: [10, 20] },
  { id: 'backgammon', name: 'Backgammon', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'rummikub', name: 'Rummikub', min: 2, max: 4, hasBot: true , mins: [20, 30] },
  { id: 'quoridor', name: 'Quoridor', min: 2, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'blokus', name: 'Blokus', min: 2, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'scrabble', name: 'Scrabble', min: 2, max: 4, hasBot: true , mins: [20, 40] },
  { id: 'mastermind', name: 'Mastermind', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'ailatrieuphu', name: 'Ai Là Triệu Phú', min: 1, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'haithat1gia', name: '2 Thật 1 Giả', min: 1, max: 6, hasBot: true , mins: [10, 20] },
  { id: 'doanhdong', name: 'Đoán Hành Động', min: 1, max: 6, hasBot: true , mins: [10, 20] },
  { id: 'wavelength', name: 'Wavelength', min: 1, max: 6, hasBot: true , mins: [10, 20] },
  { id: 'resistance', name: 'The Resistance', min: 1, max: 10, hasBot: true , mins: [20, 30] },
  { id: 'vetruyentin', name: 'Vẽ Truyền Tin', min: 1, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'tetris', name: 'Tetris', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'ransanmoi', name: 'Rắn Săn Mồi', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'xepkeo', name: 'Xếp Kẹo', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'banbong', name: 'Bắn Bóng', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'nonogram', name: 'Nonogram', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'ghephinh', name: 'Ghép Hình', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'nhen', name: 'Nhện', min: 1, max: 4, hasBot: true , mins: [3, 10] },
  { id: 'bida8', name: 'Bida 8-ball', min: 1, max: 2, hasBot: true , mins: [3, 10] },
  { id: 'dapenalty', name: 'Đá Penalty', min: 2, max: 2, hasBot: true , mins: [3, 10] },
  { id: 'phitieu', name: 'Phi Tiêu', min: 2, max: 2, hasBot: true , mins: [3, 10] },
  { id: 'keobuabao', name: 'Kéo Búa Bao', min: 2, max: 2, hasBot: true , mins: [3, 10] },
  { id: 'dovui', name: 'Đố Vui', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'hoisanquai', name: 'Hội Săn Quái', min: 2, max: 6, hasBot: true , mins: [20, 40] },
  { id: 'lansau', name: 'Lặn Sâu', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'vuatiengviet', name: 'Vua Tiếng Việt', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'doannhac', name: 'Đoán Nhạc', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'honkem', name: 'Hơn Hay Kém', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'nganha', name: 'Săn Thú Ngân Hà', min: 2, max: 6, hasBot: true , mins: [10, 20] },
  { id: 'doanop', name: 'Đoán One Piece', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'doandb', name: 'Đoán Dragon Ball', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'doanninja', name: 'Đoán Naruto', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'ghepnguyento', name: 'Ghép Nguyên Tố', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'netrau', name: 'Né Trâu', min: 2, max: 10, hasBot: true , mins: [5, 15] },
  { id: 'sansao', name: 'Săn Sao', min: 2, max: 5, hasBot: true , mins: [5, 15] },
  { id: 'matdanh', name: 'Mật Danh', min: 2, max: 16, hasBot: true , mins: [10, 20] },
  { id: 'boba', name: 'Bộ Ba', min: 3, max: 6, hasBot: true , mins: [5, 15] },
  { id: 'baysac', name: 'Bảy Sắc', min: 2, max: 4, hasBot: true , mins: [5, 15] },
  { id: 'noidoi', name: 'Bài Nói Dối', min: 2, max: 6, hasBot: true , mins: [5, 15] },
  { id: 'duongdua', name: 'Đường Đua Kỳ Ảo', min: 2, max: 5, hasBot: true , mins: [20, 30] },
  { id: 'nayso', name: 'Nảy Số', min: 3, max: 8, hasBot: true , mins: [3, 10] },
  { id: 'vuadaulau', name: 'Vua Đầu Lâu', min: 2, max: 8, hasBot: true , mins: [5, 15] },
  { id: 'upmo', name: 'Úp Mở', min: 2, max: 5, hasBot: true , mins: [5, 15] },
  { id: 'bangxx', name: 'CÀ ĐÙNG! Xúc Xắc', min: 4, max: 8, hasBot: true , mins: [10, 20] },
  { id: 'bingo', name: 'Bingo Siêu Tốc', min: 1, max: 16, hasBot: true , mins: [10, 20] },
  { id: 'loandau', name: 'Loạn Đấu Hầm Ngục', min: 2, max: 4, hasBot: true , mins: [5, 15] },
  { id: 'baityphu', name: 'Bài Tỷ Phú', min: 2, max: 5, hasBot: true , mins: [5, 15] },
  { id: 'macarong', name: 'Đêm Ma Cà Rồng', min: 2, max: 2, hasBot: true , mins: [10, 20] },
  { id: 'phoxucxac', name: 'Phố Xúc Xắc', min: 2, max: 5, hasBot: true , mins: [10, 20] },
  { id: 'thapdongho', name: 'Đêm Tháp Đồng Hồ', min: 5, max: 12, hasBot: true , mins: [30, 60] },
  { id: 'kyquan', name: 'Bảy Kỳ Quan', min: 3, max: 7, hasBot: true , mins: [30, 45] },
  { id: 'huyetno', name: 'Huyết Nộ Viking', min: 2, max: 5, hasBot: true , mins: [45, 60] },
  { id: 'haitac', name: 'Đua Thuyền Hải Tặc', min: 2, max: 6, hasBot: true , mins: [20, 30] },
  { id: 'rungloan', name: 'Rừng Loạn', min: 2, max: 4, hasBot: true , mins: [45, 60] },
  { id: 'phetich', name: 'Phế Tích Bí Ẩn', min: 1, max: 4, hasBot: true , mins: [10, 20] },
  { id: 'phaan', name: 'Hồ Sơ Phá Án', min: 1, max: 16, hasBot: false , mins: [20, 40] },
  { id: 'chuongtraicay', name: 'Chuông Trái Cây', min: 2, max: 6, hasBot: true , mins: [5, 10] },
  { id: 'soidongco', name: 'Sói Đồng Cỏ', min: 2, max: 10, hasBot: true , mins: [8, 15] },
  { id: 'noithu', name: 'Nối Thú', min: 1, max: 8, hasBot: true , mins: [4, 8] },
  { id: 'phamau', name: 'Pha Màu', min: 1, max: 12, hasBot: true , mins: [5, 8] },
  { id: 'baccarat', name: 'Baccarat', min: 1, max: 8, hasBot: true , mins: [10, 15] },
  { id: 'cotuongup', name: 'Cờ Úp', min: 2, max: 2, hasBot: true , mins: [15, 30] },
  { id: 'gapgiay', name: 'Gấp Giấy', min: 1, max: 10, hasBot: true , mins: [5, 10] },
  { id: 'bowling', name: 'Bowling', min: 1, max: 6, hasBot: true , mins: [5, 15] },
  { id: 'doanbongro', name: 'Đoán Bóng Rổ', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'doanaot', name: 'Đoán Thợ Săn Khổng Lồ', min: 1, max: 16, hasBot: true , mins: [3, 10] },
  { id: 'traimuadong', name: 'Trại Mùa Đông', min: 2, max: 6, hasBot: true , mins: [15, 30] },
  { id: 'rapphim', name: 'Rạp Phim', min: 1, max: 30, hasBot: true , mins: [15, 60] },
];

export const gameById = id => GAME_CATALOG.find(g => g.id === id) || null;
/** Game chứa được đúng n người (tính cả bot). */
export const fitting = n => GAME_CATALOG.filter(g => g.min <= n && n <= g.max);
/** Game cần thêm người: n < min (cần thêm min − n người nữa mới chơi được). */
export const tooSmall = n => GAME_CATALOG.filter(g => n < g.min);
/** Game bị thừa người: n > max (thừa n − max người — người thừa thành người xem). */
export const tooBig = n => GAME_CATALOG.filter(g => n > g.max);
/** Thiếu bao nhiêu người để chơi được game g với n người (0 nếu đủ). */
export const needFor = (g, n) => Math.max(0, g.min - n);
/** Thừa bao nhiêu người nếu chơi game g với n người (0 nếu vừa). */
export const extraFor = (g, n) => Math.max(0, n - g.max);
/** Chia cả danh mục theo n người hiện tại: { fit, need, extra }. */
export const classify = n => ({ fit: fitting(n), need: tooSmall(n), extra: tooBig(n) });

// ⏱️ Lọc theo thời lượng: bucket '0-5'|'5-10'|'10-20'|'20-999', khớp khoảng giao nhau
export const byDuration = bucket => {
  if (!bucket || bucket === 'all') return GAME_CATALOG.slice();
  const [a, b] = bucket.split('-').map(Number);
  return GAME_CATALOG.filter(g => g.mins && g.mins[0] <= b && g.mins[1] >= a);
};
