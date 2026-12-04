// 🎲 Phố Xúc Xắc – bộ lá (luật Machi Koro 2, Masao Suganuma – Pandasaurus Games).
// Số kích hoạt / giá / xu theo bản gốc ở những lá đã đối chiếu được; tên tiếng Việt do GumballZ tự đặt.
// Công trình: c = màu — blue: ai đổ cũng ăn · green: chỉ người đổ · red: lấy xu người đổ · purple: lượt mình, tác động người khác.
// a = khoảng số kích hoạt [thấp, cao] · cost = giá xây · n = số lá trong chồng · d = hàng chợ (lo: số 1–6, hi: số 7–12).
// g = biểu tượng để địa danh cộng thêm (wheat: lúa · gear: bánh răng · shop: cửa hàng).
// fx: get = nhận v xu · per = v xu cho mỗi lá trong per · reds = v xu cho mỗi quán đỏ mình có · take = lấy v xu người đổ · each = lấy v xu mỗi người · half = lấy nửa xu ai có >10 xu · trade = đổi 1 công trình.
export const EST = {
  quanoc:    { name: 'Quán ốc',        c: 'red',    a: [1, 1],   cost: 2, n: 5, d: 'lo', fx: 'take', v: 3, txt: 'Lấy 3 xu của người đổ' },
  lua:       { name: 'Ruộng lúa',      c: 'blue',   a: [1, 2],   cost: 1, n: 5, d: 'lo', fx: 'get',  v: 1, g: 'wheat', txt: 'Nhận 1 xu' },
  thanhlong: { name: 'Vườn thanh long', c: 'blue',  a: [2, 2],   cost: 1, n: 5, d: 'lo', fx: 'get',  v: 2, txt: 'Nhận 2 xu' },
  banhmi:    { name: 'Lò bánh mì',     c: 'green',  a: [2, 3],   cost: 1, n: 5, d: 'lo', fx: 'get',  v: 2, g: 'shop', txt: 'Nhận 2 xu' },
  caphe:     { name: 'Cà phê vỉa hè',  c: 'red',    a: [3, 3],   cost: 1, n: 5, d: 'lo', fx: 'take', v: 2, txt: 'Lấy 2 xu của người đổ' },
  vuonhoa:   { name: 'Vườn hoa',       c: 'blue',   a: [4, 4],   cost: 2, n: 5, d: 'lo', fx: 'get',  v: 2, txt: 'Nhận 2 xu' },
  taphoa:    { name: 'Tạp hoá',        c: 'green',  a: [4, 4],   cost: 1, n: 5, d: 'lo', fx: 'get',  v: 3, g: 'shop', txt: 'Nhận 3 xu' },
  rung:      { name: 'Rừng tràm',      c: 'blue',   a: [5, 5],   cost: 3, n: 5, d: 'lo', fx: 'get',  v: 2, g: 'gear', txt: 'Nhận 2 xu' },
  saphoa:    { name: 'Sạp hoa',        c: 'green',  a: [6, 6],   cost: 1, n: 3, d: 'lo', fx: 'per',  v: 3, per: ['vuonhoa'], g: 'shop', txt: '3 xu mỗi Vườn hoa' },
  sangd:     { name: 'Sàn giao dịch',  c: 'purple', a: [6, 6],   cost: 3, n: 3, d: 'lo', fx: 'trade', txt: 'Đổi 1 công trình với người khác' },
  ngo:       { name: 'Nương ngô',      c: 'blue',   a: [7, 7],   cost: 2, n: 5, d: 'hi', fx: 'get',  v: 3, g: 'wheat', txt: 'Nhận 3 xu' },
  svd:       { name: 'Sân vận động',   c: 'purple', a: [7, 7],   cost: 3, n: 3, d: 'hi', fx: 'each', v: 3, txt: 'Lấy 3 xu của mỗi người' },
  hutieu:    { name: 'Xe hủ tiếu',     c: 'red',    a: [8, 8],   cost: 1, n: 5, d: 'hi', fx: 'take', v: 2, txt: 'Lấy 2 xu của người đổ' },
  dogo:      { name: 'Xưởng đồ gỗ',    c: 'green',  a: [8, 8],   cost: 4, n: 3, d: 'hi', fx: 'per',  v: 4, per: ['rung', 'mo'], txt: '4 xu mỗi Rừng tràm, Mỏ đá' },
  phomua:    { name: 'Phố mua sắm',    c: 'purple', a: [8, 9],   cost: 3, n: 3, d: 'hi', fx: 'half', txt: 'Ai có hơn 10 xu: lấy một nửa' },
  mut:       { name: 'Xưởng mứt',      c: 'green',  a: [9, 9],   cost: 3, n: 3, d: 'hi', fx: 'per',  v: 3, per: ['thanhlong', 'xoai'], txt: '3 xu mỗi vườn trái cây' },
  lau:       { name: 'Quán lẩu',       c: 'red',    a: [9, 10],  cost: 2, n: 5, d: 'hi', fx: 'take', v: 2, txt: 'Lấy 2 xu của người đổ' },
  xoai:      { name: 'Vườn xoài',      c: 'blue',   a: [10, 10], cost: 1, n: 5, d: 'hi', fx: 'get',  v: 3, txt: 'Nhận 3 xu' },
  kho:       { name: 'Kho hàng',       c: 'green',  a: [10, 11], cost: 2, n: 3, d: 'hi', fx: 'reds', v: 2, txt: '2 xu mỗi quán ăn (đỏ)' },
  mo:        { name: 'Mỏ đá',          c: 'blue',   a: [11, 12], cost: 4, n: 5, d: 'hi', fx: 'get',  v: 6, g: 'gear', txt: 'Nhận 6 xu' },
};
// Địa danh: mỗi loại chỉ có 1 lá, ai xây trước là của người đó. cost = giá khi đó là địa danh thứ 1 / 2 / 3 của mình.
// on: build = tác dụng một lần ngay lúc xây · all = tác dụng mãi cho MỌI người · own = tác dụng mãi cho người xây · cond = có điều kiện riêng.
export const LM = {
  congvien:    { name: 'Công viên giải trí',   cost: [12, 16, 22], on: 'all',   txt: 'Đổ ra đôi: được đi thêm 1 lượt' },
  daiphat:     { name: 'Đài phát thanh',       cost: [12, 16, 22], on: 'build', txt: 'Xây xong: đi thêm 1 lượt' },
  sanbay:      { name: 'Sân bay',              cost: [12, 16, 22], on: 'all',   txt: 'Lượt nào không xây gì: nhận 5 xu' },
  nhatro:      { name: 'Nhà trọ',              cost: [12, 16, 22], on: 'all',   txt: 'Đổ 2 xúc xắc mà không được xu nào: nhận 3 xu' },
  chonong:     { name: 'Chợ nông sản',         cost: [10, 14, 22], on: 'all',   txt: 'Ruộng lúa, Nương ngô: +1 xu mỗi lá' },
  loren:       { name: 'Lò rèn',               cost: [12, 16, 22], on: 'all',   txt: 'Rừng tràm, Mỏ đá: +1 xu mỗi lá' },
  ttm:         { name: 'Trung tâm thương mại', cost: [10, 14, 22], on: 'all',   txt: 'Lò bánh mì, Tạp hoá, Sạp hoa: +1 xu mỗi lá' },
  nuocngot:    { name: 'Nhà máy nước ngọt',    cost: [12, 16, 22], on: 'all',   txt: 'Quán ăn (đỏ): lấy thêm 1 xu mỗi lá' },
  chua:        { name: 'Chùa',                 cost: [12, 16, 22], on: 'all',   txt: 'Đổ ra đôi: lấy 2 xu của mỗi người' },
  khoinghiep:  { name: 'Công ty khởi nghiệp',  cost: [10, 14, 22], on: 'all',   txt: 'Đổ ra 12: nhận 8 xu' },
  chuyennha:   { name: 'Công ty chuyển nhà',   cost: [10, 14, 22], on: 'all',   txt: 'Đổ ra đôi: phải cho người bên phải 1 công trình' },
  nhphap:      { name: 'Nhà hàng Pháp',        cost: [10, 14, 22], on: 'build', txt: 'Xây xong: lấy 2 xu của mỗi người' },
  baotang:     { name: 'Bảo tàng',             cost: [12, 16, 22], on: 'build', txt: 'Xây xong: mỗi người khác đưa bạn 3 xu cho mỗi địa danh họ có' },
  congvienxanh:{ name: 'Công viên cây xanh',   cost: [12, 16, 22], on: 'build', txt: 'Xây xong: chia đều xu của cả bàn' },
  nxb:         { name: 'Nhà xuất bản',         cost: [10, 14, 22], on: 'build', txt: 'Xây xong: lấy 1 xu mỗi Lò bánh mì, Tạp hoá, Sạp hoa người khác có' },
  daitv:       { name: 'Đài truyền hình',      cost: [12, 16, 22], on: 'build', txt: 'Xây xong: lấy 1 xu mỗi quán ăn (đỏ) người khác có' },
  trienlam:    { name: 'Nhà triển lãm',        cost: [12, 16, 22], on: 'build', txt: 'Xây xong: ai có hơn 10 xu đưa bạn một nửa' },
  thienvan:    { name: 'Đài thiên văn',        cost: [10, 14, 22], on: 'all',   txt: 'Bệ phóng tên lửa rẻ hơn 5 xu cho mọi người' },
  quytd:       { name: 'Quỹ tín dụng',         cost: [10, 10, 10], on: 'cond',  txt: 'Chỉ người duy nhất chưa có địa danh mới xây được. Địa danh sau của bạn rẻ hơn 2 xu' },
  // Gói địa danh khuyến mãi (Landmarks Promo Pack) – chỉ vào chồng khi chủ phòng bật opts.promo.
  thichinh:    { name: 'Toà thị chính',        cost: [10, 14, 22], on: 'all',   promo: 1, txt: 'Đổ 1 xúc xắc mà không được xu nào: nhận 2 xu' },
  clbrieng:    { name: 'Câu lạc bộ riêng',     cost: [12, 16, 22], on: 'build', promo: 1, txt: 'Xây xong: lấy 5 xu của mỗi người đang có đúng 2 địa danh' },
  suanha:      { name: 'Công ty sửa nhà',      cost: [10, 14, 22], on: 'all',   promo: 1, txt: 'Đổ ra 6: nhận 1 xu cho mỗi quán ăn (đỏ) của mình' },
  bephong:     { name: 'Bệ phóng tên lửa',     cost: [45, 38, 25], on: 'build', txt: 'Xây xong: thắng luôn!' },
};
export const ORDER = Object.keys(EST); // đã xếp theo số kích hoạt tăng dần
export const COLOR_NAME = { blue: 'xanh dương – lượt ai cũng ăn', green: 'xanh lá – chỉ lượt mình', red: 'đỏ – lấy xu người đổ', purple: 'tím – lượt mình', lm: 'cam – địa danh' };
export const actTxt = k => { const a = EST[k].a; return a[0] === a[1] ? '' + a[0] : a[0] + '–' + a[1]; };
export const EMOJI = {
  quanoc: '🐚', lua: '🌾', thanhlong: '🐉', banhmi: '🍞', caphe: '☕', vuonhoa: '🌸', taphoa: '🏪', rung: '🌲',
  saphoa: '💐', sangd: '🔁', ngo: '🌽', svd: '🏟️', hutieu: '🍜', dogo: '🪵', phomua: '🛍️', mut: '🍓',
  lau: '🍲', xoai: '🥭', kho: '📦', mo: '⛏️',
  congvien: '🎡', daiphat: '📻', sanbay: '✈️', nhatro: '🏠', chonong: '🧺', loren: '⚒️', ttm: '🏬',
  nuocngot: '🥤', chua: '🛕', khoinghiep: '🚀', chuyennha: '🚚', nhphap: '🍽️', baotang: '🏛️',
  congvienxanh: '🌳', nxb: '📚', daitv: '📺', trienlam: '🖼️', thienvan: '🔭', quytd: '🏦',
  thichinh: '🏛️', clbrieng: '🎩', suanha: '🔧', bephong: '🚀',
};
