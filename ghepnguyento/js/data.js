// 🧪 Ghép Nguyên Tố – dữ liệu tự thiết kế từ đầu (không copy dữ liệu của Infinite Craft hay bất kỳ game nào khác).
// 4 nguyên tố gốc: Lửa, Nước, Đất, Gió. Mỗi công thức ghép 2 thứ thành 1 thứ mới.
// Mỗi món (trừ 4 gốc) có đúng 1 công thức duy nhất, mọi món đều tới được từ 4 gốc.
export const STARTERS = ['lua', 'nuoc', 'dat', 'gio'];
export const ITEMS = {
  // --- 4 nguyên tố gốc ---
  lua: ['Lửa', '🔥'], nuoc: ['Nước', '💧'], dat: ['Đất', '🌱'], gio: ['Gió', '🌬️'],
  // --- tầng 1: ghép 2 gốc ---
  nangluong: ['Năng Lượng', '⚡'], hoinuoc: ['Hơi Nước', '💨'], dungnham: ['Dung Nham', '🌋'],
  khoi: ['Khói', '🌫️'], daiduong: ['Đại Dương', '🌊'], bun: ['Bùn', '🟤'], mua: ['Mưa', '🌧️'],
  da: ['Đá', '🪨'], cat: ['Cát', '⏳'], locxoay: ['Lốc Xoáy', '🌪️'],
  // --- tầng 2 ---
  may: ['Mây', '☁️'], suoinguonnong: ['Suối Nước Nóng', '♨️'], nuilua: ['Núi Lửa', '🗻'],
  nui: ['Núi', '⛰️'], gach: ['Gạch', '🧱'], damlay: ['Đầm Lầy', '🐊'], sukysong: ['Sự Sống', '🦠'],
  cay: ['Cây', '🌳'], cauvong: ['Cầu Vồng', '🌈'], bao: ['Bão', '⛈️'], bang: ['Băng', '🧊'],
  kimloai: ['Kim Loại', '🔩'], hangdong: ['Hang Động', '🕳️'], baibien: ['Bãi Biển', '🏖️'],
  samac: ['Sa Mạc', '🏜️'], sieubao: ['Siêu Bão', '🌀'], mattroid: ['Mặt Trời', '☀️'],
  dien: ['Điện', '🔌'], suongmu: ['Sương Mù', '🌁'], songthan: ['Sóng Thần', '🌊'],
  // --- trời / thời tiết ---
  samset: ['Sấm Sét', '🌩️'], tuyet: ['Tuyết', '❄️'], lu: ['Lũ', '🌊'], thong: ['Cây Thông', '🎄'],
  baotuyet: ['Bão Tuyết', '🌨️'], song: ['Sông', '🏞️'], dinh: ['Đỉnh Núi', '🏔️'],
  mattrang: ['Mặt Trăng', '🌙'], dem: ['Đêm', '🌃'], sao: ['Sao', '⭐'], bautroi: ['Bầu Trời', '🌤️'],
  binhminh: ['Bình Minh', '🌅'], hoanghon: ['Hoàng Hôn', '🌇'], saobang: ['Sao Băng', '💫'],
  thoigian: ['Thời Gian', '🕰️'], amnhac: ['Âm Nhạc', '🎵'], thac: ['Thác Nước', '💦'],
  ho: ['Hồ', '💧'], thuytinh: ['Thủy Tinh', '🔮'], dao: ['Đảo', '🏝️'],
  xuongrong: ['Xương Rồng', '🌵'], dua: ['Dừa', '🥥'], chauluc: ['Châu Lục', '🗺️'],
  sanho: ['San Hô', '🪸'],
  // --- cây cối / sự sống ---
  rung: ['Rừng', '🌲'], hoa: ['Hoa', '🌸'], cui: ['Củi', '🪵'], co: ['Cỏ', '🌿'],
  caphe: ['Cà Phê', '☕'], hatlua: ['Lúa', '🌾'], tra: ['Trà', '🍵'], sau: ['Sâu', '🐛'],
  dau: ['Đậu', '🫘'], ca: ['Cá', '🐟'], giun: ['Giun', '🪱'], chim: ['Chim', '🐦'],
  rong: ['Rồng', '🐉'], nguoi: ['Người', '🧍'], kien: ['Kiến', '🐜'], nhen: ['Nhện', '🕷️'],
  ran: ['Rắn', '🐍'], rua: ['Rùa', '🐢'], ga: ['Gà', '🐔'], vit: ['Vịt', '🦆'],
  cho: ['Chó', '🐶'], meo: ['Mèo', '🐱'], ngua: ['Ngựa', '🐴'], bo: ['Bò', '🐄'],
  heo: ['Heo', '🐷'], soi: ['Sói', '🐺'], conho: ['Hổ', '🐯'], sutu: ['Sư Tử', '🦁'],
  voi: ['Voi', '🐘'], khi: ['Khỉ', '🐒'], caheo: ['Cá Heo', '🐬'], camap: ['Cá Mập', '🦈'],
  bachtuoc: ['Bạch Tuộc', '🐙'], cuabien: ['Cua', '🦀'], tom: ['Tôm', '🦐'],
  saobien: ['Sao Biển', '⭐'], huou: ['Hươu', '🦌'], ocsen: ['Ốc Sên', '🐌'],
  domdom: ['Đom Đóm', '🪲'], chuonchuon: ['Chuồn Chuồn', '🪰'], bocap: ['Bọ Cạp', '🦂'],
  casau: ['Cá Sấu', '🐊'], ech: ['Ếch', '🐸'], hama: ['Hà Mã', '🦛'], daibang: ['Đại Bàng', '🦅'],
  cuu: ['Cừu', '🐑'], de: ['Dê', '🐐'], lacda: ['Lạc Đà', '🐫'], gau: ['Gấu', '🐻'],
  tre: ['Tre', '🎋'], gautruc: ['Gấu Trúc', '🐼'], huoucaoco: ['Hươu Cao Cổ', '🦒'],
  tegiac: ['Tê Giác', '🦏'], conbao: ['Báo', '🐆'], chimcanhcut: ['Chim Cánh Cụt', '🐧'],
  haiau: ['Hải Âu', '🕊️'], cavoi: ['Cá Voi', '🐳'], muc: ['Mực', '🦑'], ngao: ['Ngao', '🦪'],
  tho: ['Thỏ', '🐇'],
  // --- con người / xã hội ---
  tinhyeu: ['Tình Yêu', '❤️'], nongdan: ['Nông Dân', '👨‍🌾'], thoho: ['Thợ Hồ', '👷'],
  daubep: ['Đầu Bếp', '👨‍🍳'], ngudan: ['Ngư Dân', '🎣'], thosan: ['Thợ Săn', '🎯'],
  nha: ['Nhà', '🏠'], lang: ['Làng', '🏘️'], thanhpho: ['Thành Phố', '🌆'], den: ['Đèn', '💡'],
  bua: ['Búa', '🔨'], condao: ['Dao', '🔪'], cuoc: ['Cuốc', '⛏️'], cua: ['Cưa', '🪚'],
  daythung: ['Dây Thừng', '🪢'], luoi: ['Lưới', '🕸️'], cung: ['Cung', '🏹'],
  khien: ['Khiên', '🛡️'], thep: ['Thép', '⚙️'], namcham: ['Nam Châm', '🧲'],
  robot: ['Robot', '🤖'], kinhlup: ['Kính Lúp', '🔍'], kinhthienvan: ['Kính Thiên Văn', '🔭'],
  tauvutru: ['Tàu Vũ Trụ', '🚀'], phihanhgia: ['Phi Hành Gia', '👨‍🚀'],
  hanhtinh: ['Hành Tinh', '🪐'], traidat: ['Trái Đất', '🌍'], banhxe: ['Bánh Xe', '🛞'],
  xe: ['Xe Hơi', '🚗'], thuyen: ['Thuyền', '⛵'], tau: ['Tàu', '⛴️'], maybay: ['Máy Bay', '✈️'],
  phicong: ['Phi Công', '👨‍✈️'], tauhoa: ['Tàu Hỏa', '🚂'], cau: ['Cầu', '🌉'],
  duongdi: ['Đường', '🛣️'], vuon: ['Vườn', '🌷'], giay: ['Giấy', '📄'], sach: ['Sách', '📖'],
  truonghoc: ['Trường Học', '🏫'], giadinh: ['Gia Đình', '👨‍👩‍👧'],
  congvien: ['Công Viên', '⛲'], thuvien: ['Thư Viện', '🏛️'], vang: ['Vàng', '🪙'],
  laudai: ['Lâu Đài', '🏰'], vua: ['Vua', '🤴'], vuongmien: ['Vương Miện', '👑'],
  vuongquoc: ['Vương Quốc', '🏯'], kimcuong: ['Kim Cương', '💎'], ngaivang: ['Ngai Vàng', '💺'],
  hocsinh: ['Học Sinh', '📚'], phepthuat: ['Phép Thuật', '✨'], sachphep: ['Sách Phép', '📜'],
  tien: ['Tiền', '💵'], chophien: ['Chợ', '🛒'], ruong: ['Rương', '📦'],
  khobau: ['Kho Báu', '💰'], bando: ['Bản Đồ Kho Báu', '🧭'], cancau: ['Cần Câu', '🪝'],
  ban: ['Bàn', '🪑'], giuong: ['Giường', '🛏️'], denpin: ['Đèn Pin', '🔦'],
  maygiat: ['Máy Giặt', '🫧'], tivi: ['Ti Vi', '📺'], dienthoai: ['Điện Thoại', '📱'],
  maytinh: ['Máy Tính', '💻'], mayanh: ['Máy Ảnh', '📷'], loa: ['Loa', '🔊'],
  piano: ['Piano', '🎹'], trong: ['Trống', '🥁'], ken: ['Kèn', '🎺'], ao: ['Áo', '👕'],
  quan: ['Quần', '👖'], giaydep: ['Giày', '👟'], mu: ['Mũ', '🧢'], vongco: ['Vòng Cổ', '📿'],
  tui: ['Túi', '👜'], o: ['Ô', '☂️'], guong: ['Gương', '🪞'], dongho: ['Đồng Hồ', '⏰'],
  lich: ['Lịch', '📅'], thuoc: ['Thuốc', '💊'], benhvien: ['Bệnh Viện', '🏥'],
  bacsi: ['Bác Sĩ', '👨‍⚕️'], yta: ['Y Tá', '👩‍⚕️'], congan: ['Công An', '👮'],
  cuahang: ['Cửa Hàng', '🏪'], nganhang: ['Ngân Hàng', '🏦'], khachsan: ['Khách Sạn', '🏨'],
  nhahang: ['Nhà Hàng', '🍽️'], rapchieuphim: ['Rạp Chiếu Phim', '🎬'],
  sanvandong: ['Sân Vận Động', '🏟️'], thethao: ['Thể Thao', '🏃'],
  vuonhoa: ['Vườn Hoa', '🌺'], vuonthu: ['Vườn Thú', '🦓'], thuycung: ['Thủy Cung', '🐠'],
  cong: ['Cổng', '⛩️'], cuaso: ['Cửa Sổ', '🪟'], cuachinh: ['Cửa', '🚪'],
  cauthang: ['Cầu Thang', '🪜'],
  // --- món ăn ---
  com: ['Cơm', '🍚'], sushi: ['Sushi', '🍣'], sen: ['Sen', '🪷'], tao: ['Táo', '🍎'],
  chuoi: ['Chuối', '🍌'], nho: ['Nho', '🍇'], cam: ['Cam', '🍊'], duahau: ['Dưa Hấu', '🍉'],
  bia: ['Bia', '🍺'], ruou: ['Rượu', '🍷'], nuocep: ['Nước Ép', '🧃'], duong: ['Đường', '🍭'],
  keo: ['Kẹo', '🍬'], socola: ['Sô Cô La', '🍫'], banh: ['Bánh', '🧁'],
  banhmi: ['Bánh Mì', '🍞'], trung: ['Trứng', '🥚'], thit: ['Thịt', '🥩'],
  thitnuong: ['Thịt Nướng', '🍖'], trungchien: ['Trứng Chiên', '🍳'], sua: ['Sữa', '🥛'],
  phomai: ['Phô Mai', '🧀'], kem: ['Kem', '🍦'], hamburger: ['Hamburger', '🍔'],
  banhkem: ['Bánh Kem', '🍰'], pho: ['Phở', '🍜'], che: ['Chè', '🍮'],
  sinhto: ['Sinh Tố', '🥤'], trasua: ['Trà Sữa', '🧋'], banhran: ['Bánh Rán', '🍩'],
  banhchung: ['Bánh Chưng', '🍙'], nem: ['Nem', '🌯'], rau: ['Rau', '🥬'],
  salad: ['Salad', '🥗'], sup: ['Súp', '🍲'], bap: ['Bắp', '🌽'], baprang: ['Bắp Rang', '🍿'],
  khoai: ['Khoai', '🍠'], khoaichien: ['Khoai Chiên', '🍟'], carot: ['Cà Rốt', '🥕'],
  hanh: ['Hành', '🧅'], ot: ['Ớt', '🌶️'], muoi: ['Muối', '🧂'],
  // --- huyền ảo ---
  duaphep: ['Đũa Phép', '🪄'], phapsu: ['Pháp Sư', '🧙'], tiennu: ['Tiên', '🧚'],
  yeutinh: ['Yêu Tinh', '🧌'], phuonghoang: ['Phượng Hoàng', '🔥'], kylan: ['Kỳ Lân', '🦄'],
  than: ['Thần', '🌞'], thienthan: ['Thiên Thần', '😇'], acquy: ['Ác Quỷ', '😈'],
  anhhung: ['Anh Hùng', '🦸'], trangsuc: ['Trang Sức', '💍'], phuthuy: ['Phù Thủy', '🧙‍♀️'],
  ma: ['Ma', '👻'], xacsong: ['Xác Sống', '🧟'], macarong: ['Ma Cà Rồng', '🧛'],
  thanchet: ['Thần Chết', '💀'], dianguc: ['Địa Ngục', '👹'], thienduong: ['Thiên Đường', '🌌'],
  vutru: ['Vũ Trụ', '🌠'],
  // --- cảm xúc / khác ---
  giacmo: ['Giấc Mơ', '💭'], hanhphuc: ['Hạnh Phúc', '😊'], hyvong: ['Hy Vọng', '🌟'],
  casi: ['Ca Sĩ', '🎤'], dan: ['Đàn', '🎸'], bongda: ['Bóng Đá', '⚽'],
  boilo: ['Bơi Lội', '🏊'], neo: ['Neo', '⚓'], acmong: ['Ác Mộng', '😱'],
  canhhoa: ['Cánh Hoa', '🍃'], kiem: ['Kiếm', '⚔️'],
};
export const ITEM_IDS = Object.keys(ITEMS);
export const TOTAL = ITEM_IDS.length;
export const nameOf = id => (ITEMS[id] || [id])[0];
export const emojiOf = id => (ITEMS[id] || [id, '❓'])[1];

// [a, b, kết quả] — thứ tự a/b không quan trọng; mỗi cặp chỉ có 1 kết quả, mỗi món chỉ có 1 công thức.
export const RECIPES = [
  // tầng 1: 2 gốc
  ['lua', 'lua', 'nangluong'], ['lua', 'nuoc', 'hoinuoc'], ['lua', 'dat', 'dungnham'],
  ['lua', 'gio', 'khoi'], ['nuoc', 'nuoc', 'daiduong'], ['nuoc', 'dat', 'bun'],
  ['nuoc', 'gio', 'mua'], ['dat', 'dat', 'da'], ['dat', 'gio', 'cat'], ['gio', 'gio', 'locxoay'],
  // tầng 2
  ['hoinuoc', 'gio', 'may'], ['hoinuoc', 'dat', 'suoinguonnong'], ['dungnham', 'nuoc', 'nuilua'],
  ['dungnham', 'dat', 'nui'], ['bun', 'lua', 'gach'], ['bun', 'nuoc', 'damlay'],
  ['bun', 'nangluong', 'sukysong'], ['mua', 'dat', 'cay'], ['mua', 'lua', 'cauvong'],
  ['mua', 'gio', 'bao'], ['da', 'nuoc', 'bang'], ['da', 'lua', 'kimloai'], ['da', 'gio', 'hangdong'],
  ['cat', 'nuoc', 'baibien'], ['cat', 'gio', 'samac'], ['locxoay', 'gio', 'sieubao'],
  ['nangluong', 'lua', 'mattroid'], ['nangluong', 'gio', 'dien'], ['khoi', 'nuoc', 'suongmu'],
  ['locxoay', 'daiduong', 'songthan'],
  // trời / thời tiết
  ['may', 'nangluong', 'samset'], ['may', 'bang', 'tuyet'], ['bao', 'dat', 'lu'],
  ['tuyet', 'cay', 'thong'], ['may', 'tuyet', 'baotuyet'], ['nui', 'nuoc', 'song'],
  ['nui', 'tuyet', 'dinh'], ['bang', 'gio', 'mattrang'], ['mattrang', 'gio', 'dem'],
  ['dem', 'nangluong', 'sao'], ['may', 'mattroid', 'bautroi'], ['mattroid', 'dem', 'binhminh'],
  ['mattroid', 'song', 'hoanghon'], ['sao', 'mattrang', 'saobang'], ['cat', 'nangluong', 'thoigian'],
  ['gio', 'chim', 'amnhac'], ['song', 'nui', 'thac'], ['song', 'dat', 'ho'],
  ['cat', 'lua', 'thuytinh'], ['cat', 'daiduong', 'dao'], ['samac', 'cay', 'xuongrong'],
  ['baibien', 'cay', 'dua'], ['dao', 'dao', 'chauluc'], ['daiduong', 'da', 'sanho'],
  // cây cối / sự sống
  ['cay', 'cay', 'rung'], ['cay', 'nangluong', 'hoa'], ['cay', 'lua', 'cui'], ['cay', 'gio', 'co'],
  ['cay', 'dat', 'caphe'], ['cay', 'nuoc', 'tra'], ['cay', 'co', 'sau'],
  ['co', 'mattroid', 'hatlua'], ['co', 'hoa', 'dau'], ['dat', 'co', 'khoai'],
  ['sukysong', 'nuoc', 'ca'], ['sukysong', 'dat', 'giun'], ['sukysong', 'gio', 'chim'],
  ['sukysong', 'lua', 'rong'], ['bun', 'sukysong', 'nguoi'], ['sukysong', 'da', 'kien'],
  ['cay', 'sukysong', 'nhen'], ['damlay', 'sukysong', 'ran'], ['daiduong', 'sukysong', 'rua'],
  ['sukysong', 'hatlua', 'ga'], ['song', 'sukysong', 'vit'], ['nguoi', 'sukysong', 'cho'],
  ['ca', 'sukysong', 'meo'], ['samac', 'sukysong', 'ngua'], ['rung', 'co', 'bo'],
  ['bun', 'co', 'heo'], ['rung', 'cho', 'soi'], ['rung', 'meo', 'conho'],
  ['samac', 'meo', 'sutu'], ['rung', 'nuoc', 'voi'], ['rung', 'hoa', 'khi'],
  ['daiduong', 'ca', 'caheo'], ['ca', 'song', 'camap'], ['daiduong', 'nhen', 'bachtuoc'],
  ['baibien', 'sukysong', 'cuabien'], ['daiduong', 'giun', 'tom'], ['daiduong', 'cay', 'saobien'],
  ['rung', 'sukysong', 'huou'], ['cay', 'mua', 'ocsen'], ['co', 'nangluong', 'domdom'],
  ['song', 'co', 'chuonchuon'], ['samac', 'da', 'bocap'], ['song', 'ran', 'casau'],
  ['ca', 'damlay', 'ech'], ['song', 'ech', 'hama'], ['chim', 'nui', 'daibang'],
  ['co', 'tuyet', 'cuu'], ['co', 'nui', 'de'], ['samac', 'bo', 'lacda'], ['rung', 'cay', 'gau'],
  ['cay', 'song', 'tre'], ['tre', 'gau', 'gautruc'], ['rung', 'conho', 'huoucaoco'],
  ['samac', 'voi', 'tegiac'], ['rung', 'soi', 'conbao'], ['bang', 'chim', 'chimcanhcut'],
  ['song', 'chim', 'haiau'], ['daiduong', 'voi', 'cavoi'], ['daiduong', 'bachtuoc', 'muc'],
  ['baibien', 'da', 'ngao'], ['co', 'sukysong', 'tho'],
  // con người / xã hội
  ['nguoi', 'nguoi', 'tinhyeu'], ['nguoi', 'cay', 'nongdan'], ['nguoi', 'gach', 'thoho'],
  ['nguoi', 'lua', 'daubep'], ['nguoi', 'nuoc', 'ngudan'], ['nguoi', 'rung', 'thosan'],
  ['gach', 'gach', 'nha'], ['nha', 'nha', 'lang'], ['lang', 'lang', 'thanhpho'],
  ['nha', 'dien', 'den'], ['cui', 'da', 'bua'], ['thep', 'cui', 'condao'],
  ['cui', 'kimloai', 'cuoc'], ['kimloai', 'cay', 'cua'], ['co', 'co', 'daythung'],
  ['daythung', 'daythung', 'luoi'], ['cui', 'daythung', 'cung'], ['gach', 'kimloai', 'khien'],
  ['kimloai', 'kimloai', 'thep'], ['kimloai', 'nangluong', 'namcham'], ['dien', 'thep', 'robot'],
  ['thuytinh', 'mattroid', 'kinhlup'], ['thuytinh', 'mattrang', 'kinhthienvan'],
  ['kimloai', 'sao', 'tauvutru'], ['tauvutru', 'mattrang', 'phihanhgia'],
  ['da', 'sao', 'hanhtinh'], ['hanhtinh', 'dat', 'traidat'], ['da', 'kimloai', 'banhxe'],
  ['banhxe', 'kimloai', 'xe'], ['cui', 'nuoc', 'thuyen'], ['thuyen', 'gio', 'tau'],
  ['kimloai', 'gio', 'maybay'], ['maybay', 'nguoi', 'phicong'], ['kimloai', 'lua', 'tauhoa'],
  ['cui', 'song', 'cau'], ['dat', 'da', 'duongdi'], ['nha', 'hoa', 'vuon'],
  ['cay', 'da', 'giay'], ['giay', 'cay', 'sach'], ['nha', 'sach', 'truonghoc'],
  ['nha', 'nguoi', 'giadinh'], ['thanhpho', 'cay', 'congvien'], ['truonghoc', 'sach', 'thuvien'],
  ['dat', 'nangluong', 'vang'], ['da', 'vang', 'laudai'], ['laudai', 'nguoi', 'vua'],
  ['laudai', 'vang', 'vuongmien'], ['vua', 'thanhpho', 'vuongquoc'],
  ['bang', 'nangluong', 'kimcuong'], ['laudai', 'kimcuong', 'ngaivang'],
  ['sach', 'nguoi', 'hocsinh'], ['rong', 'nangluong', 'phepthuat'],
  ['sach', 'phepthuat', 'sachphep'], ['vang', 'giay', 'tien'], ['tien', 'lang', 'chophien'],
  ['cui', 'vang', 'ruong'], ['ruong', 'vang', 'khobau'], ['giay', 'khobau', 'bando'],
  ['cay', 'daythung', 'cancau'], ['cui', 'cay', 'ban'], ['cui', 'co', 'giuong'],
  ['thuytinh', 'kimloai', 'denpin'], ['dien', 'nuoc', 'maygiat'], ['dien', 'kimloai', 'tivi'],
  ['dien', 'amnhac', 'dienthoai'], ['dienthoai', 'dien', 'maytinh'],
  ['thuytinh', 'nangluong', 'mayanh'], ['kimloai', 'amnhac', 'loa'],
  ['cui', 'amnhac', 'piano'], ['da', 'co', 'trong'], ['cui', 'gio', 'ken'],
  ['co', 'daythung', 'ao'], ['ao', 'co', 'quan'], ['da', 'daythung', 'giaydep'],
  ['co', 'gio', 'mu'], ['vang', 'daythung', 'vongco'], ['giay', 'daythung', 'tui'],
  ['giay', 'gio', 'o'], ['thuytinh', 'bang', 'guong'], ['thuytinh', 'thoigian', 'dongho'],
  ['giay', 'thoigian', 'lich'], ['sen', 'nuoc', 'thuoc'], ['nha', 'thuoc', 'benhvien'],
  ['benhvien', 'nguoi', 'bacsi'], ['benhvien', 'hoa', 'yta'], ['thanhpho', 'nguoi', 'congan'],
  ['nha', 'tien', 'cuahang'], ['cuahang', 'tien', 'nganhang'], ['thanhpho', 'nha', 'khachsan'],
  ['com', 'nha', 'nhahang'], ['tivi', 'nha', 'rapchieuphim'], ['nguoi', 'nangluong', 'thethao'],
  ['thethao', 'thanhpho', 'sanvandong'], ['hoa', 'hoa', 'vuonhoa'], ['vuon', 'voi', 'vuonthu'],
  ['daiduong', 'nha', 'thuycung'], ['da', 'gach', 'cong'], ['thuytinh', 'nha', 'cuaso'],
  ['gach', 'cui', 'cuachinh'], ['nha', 'da', 'cauthang'], ['thep', 'da', 'kiem'],
  // món ăn
  ['hatlua', 'nuoc', 'com'], ['com', 'ca', 'sushi'], ['damlay', 'nuoc', 'sen'],
  ['hoa', 'mattroid', 'tao'], ['cay', 'mattroid', 'chuoi'], ['hoa', 'nuoc', 'nho'],
  ['cay', 'cauvong', 'cam'], ['cay', 'ho', 'duahau'], ['hatlua', 'nangluong', 'bia'],
  ['nho', 'nangluong', 'ruou'], ['cam', 'nuoc', 'nuocep'], ['hatlua', 'mattroid', 'duong'],
  ['duong', 'nuoc', 'keo'], ['duong', 'caphe', 'socola'], ['hatlua', 'com', 'banhmi'],
  ['ga', 'dat', 'trung'], ['banhmi', 'trung', 'banh'], ['bo', 'condao', 'thit'],
  ['thit', 'lua', 'thitnuong'], ['trung', 'lua', 'trungchien'], ['bo', 'co', 'sua'],
  ['sua', 'hatlua', 'phomai'], ['sua', 'bang', 'kem'], ['banhmi', 'thit', 'hamburger'],
  ['banhmi', 'sua', 'banhkem'], ['com', 'thit', 'pho'], ['duong', 'sua', 'che'],
  ['tao', 'sua', 'sinhto'], ['tra', 'sua', 'trasua'], ['banh', 'lua', 'banhran'],
  ['com', 'cay', 'banhchung'], ['thit', 'cay', 'nem'], ['co', 'nuoc', 'rau'],
  ['rau', 'ca', 'salad'], ['rau', 'nuoc', 'sup'], ['co', 'mua', 'bap'],
  ['bap', 'lua', 'baprang'], ['dat', 'hoa', 'carot'], ['cay', 'hoa', 'hanh'],
  ['hoa', 'lua', 'ot'], ['daiduong', 'mattroid', 'muoi'], ['khoai', 'lua', 'khoaichien'],
  // huyền ảo
  ['phepthuat', 'cui', 'duaphep'], ['phepthuat', 'nguoi', 'phapsu'],
  ['phepthuat', 'cay', 'tiennu'], ['phepthuat', 'dat', 'yeutinh'],
  ['chim', 'lua', 'phuonghoang'], ['ngua', 'phepthuat', 'kylan'],
  ['mattroid', 'phepthuat', 'than'], ['than', 'chim', 'thienthan'], ['than', 'lua', 'acquy'],
  ['nguoi', 'rong', 'anhhung'], ['vang', 'kimcuong', 'trangsuc'], ['phapsu', 'cay', 'phuthuy'],
  ['dem', 'phepthuat', 'ma'], ['ma', 'dat', 'xacsong'], ['ma', 'dem', 'macarong'],
  ['ma', 'kiem', 'thanchet'], ['acquy', 'hangdong', 'dianguc'],
  ['thienthan', 'dem', 'thienduong'], ['sao', 'hanhtinh', 'vutru'],
  // cảm xúc / khác
  ['dem', 'nguoi', 'giacmo'], ['tinhyeu', 'giadinh', 'hanhphuc'],
  ['tinhyeu', 'thoigian', 'hyvong'], ['amnhac', 'nguoi', 'casi'], ['amnhac', 'cay', 'dan'],
  ['thethao', 'co', 'bongda'], ['thethao', 'nuoc', 'boilo'], ['daiduong', 'kimloai', 'neo'],
  ['giacmo', 'dem', 'acmong'], ['hoa', 'gio', 'canhhoa'],
];

export const keyOf = (a, b) => (a < b ? a + '+' + b : b + '+' + a);
const RMAP = new Map(RECIPES.map(([a, b, r]) => [keyOf(a, b), r]));
export const combine = (a, b) => RMAP.get(keyOf(a, b)) || null;
// công thức tạo ra món r (mỗi món đúng 1 công thức), dùng để tính chuỗi chế tạo
const BY_RESULT = new Map(RECIPES.map(([a, b, r]) => [r, [a, b]]));
export const recipeOf = id => BY_RESULT.get(id) || null;

// độ sâu: số bước ít nhất từ 4 gốc tới món (gốc = 0). Tính bằng lặp tới khi ổn định.
export function depthMap() {
  const d = Object.fromEntries(STARTERS.map(s => [s, 0]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const [a, b, r] of RECIPES) {
      if (d[r] === undefined && d[a] !== undefined && d[b] !== undefined) {
        d[r] = 1 + Math.max(d[a], d[b]); changed = true;
      }
    }
  }
  return d;
}
export const DEPTH = depthMap();
// mục tiêu thi đấu: đủ sâu để phải chế vài bước, không quá sâu để vòng đấu không kéo dài
export const TARGETS = ITEM_IDS.filter(id => DEPTH[id] >= 2 && DEPTH[id] <= 6);
export const pickTarget = (rng = Math.random) => TARGETS[Math.floor(rng() * TARGETS.length)];

// chuỗi bước [a,b,r] ngắn nhất từ 4 gốc tới target (mỗi món 1 công thức nên chuỗi là duy nhất)
export function chainTo(target) {
  if (!ITEMS[target] || STARTERS.includes(target)) return null;
  const steps = [], made = new Set(STARTERS);
  const need = id => {
    if (made.has(id)) return true;
    const rec = recipeOf(id); if (!rec) return false;
    if (!need(rec[0]) || !need(rec[1])) return false;
    steps.push([rec[0], rec[1], id]); made.add(id); return true;
  };
  return need(target) ? steps : null;
}
// bước tiếp theo trên chuỗi tới target mà người chơi có thể làm ngay với kho đồ hiện có
export function nextStep(found, target) {
  const have = new Set(found);
  const chain = chainTo(target); if (!chain) return null;
  for (const [a, b, r] of chain) {
    if (!have.has(r) && have.has(a) && have.has(b)) return [a, b];
  }
  // dự phòng: món chưa có, độ sâu nhỏ nhất, đủ nguyên liệu
  let best = null, bestD = 99;
  for (const [a, b, r] of RECIPES) {
    if (!have.has(r) && have.has(a) && have.has(b) && DEPTH[r] < bestD) { best = [a, b]; bestD = DEPTH[r]; }
  }
  return best;
}
