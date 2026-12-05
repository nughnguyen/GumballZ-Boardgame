// 🏛️ Bảy Kỳ Quan – dữ liệu lá + Kỳ quan (bản gốc 7 Wonders, tên tiếng Việt).
// Tài nguyên: W gỗ · S đá · C gạch · O quặng (nâu) · G thuỷ tinh · P giấy · L vải (xám).
// Khoa học: c compa · g bánh răng · t bia đá · * tuỳ chọn.
// Giá: '' = miễn phí · '$n' = n xu · chữ cái = tài nguyên (vd 'OOW' = 2 quặng + 1 gỗ).
// Hiệu ứng: res = sản xuất · coin = xu ngay · trade L/R = mua Nâu của hàng xóm bên đó 1 xu,
//   trade gy = mua Xám của 2 bên 1 xu · any raw/man = sản xuất 1 loại tuỳ chọn (chỉ dùng cho mình),
//   per = {col, coin, vp, who} cho điểm/xu theo số lá (who: self | nb | all),
//   sh = khiên · sci = biểu tượng khoa học · vp = điểm · guild = hội (tính ở cuối ván),
//   free = xây miễn phí 1 lá mỗi kỷ (Olympia Ngày) · dig = xây miễn phí 1 lá từ chồng bỏ
//   (Halicarnassus) · last = chơi cả 2 lá ở lượt cuối kỷ (Babylon Đêm) · copy = chép 1 Hội
//   của hàng xóm (Olympia Đêm).
export const RES = { W: ['🪵', 'Gỗ'], S: ['🪨', 'Đá'], C: ['🧱', 'Gạch'], O: ['⛏️', 'Quặng'], G: ['🔮', 'Thuỷ tinh'], P: ['📄', 'Giấy'], L: ['🧵', 'Vải'] };
export const RAW = ['W', 'S', 'C', 'O'], MAN = ['G', 'P', 'L'];
export const SCI = { c: ['📐', 'Compa'], g: ['⚙️', 'Bánh răng'], t: ['📜', 'Bia đá'] };
export const COLOR = { br: 'Nâu', gy: 'Xám', bl: 'Xanh dương', ye: 'Vàng', rd: 'Đỏ', gn: 'Xanh lá', pu: 'Tím' };
/* [khoá, tên, màu, giá, số người có lá, hiệu ứng, xây miễn phí nếu đã có lá (khoá)] */
const A1 = [
  ['lumber', 'Bãi gỗ', 'br', '', [3, 4], { res: 'W' }], ['stonepit', 'Mỏ đá', 'br', '', [3, 5], { res: 'S' }],
  ['claypool', 'Hồ đất sét', 'br', '', [3, 5], { res: 'C' }], ['orevein', 'Mạch quặng', 'br', '', [3, 4], { res: 'O' }],
  ['treefarm', 'Trại cây', 'br', '$1', [6], { res: 'W/C' }], ['excav', 'Hố đào', 'br', '$1', [4], { res: 'S/C' }],
  ['claypit', 'Hầm đất sét', 'br', '$1', [3], { res: 'C/O' }], ['timber', 'Xưởng gỗ đá', 'br', '$1', [3], { res: 'S/W' }],
  ['forest', 'Hang rừng', 'br', '$1', [5], { res: 'W/O' }], ['mine', 'Hầm mỏ', 'br', '$1', [6], { res: 'S/O' }],
  ['glass', 'Lò thuỷ tinh', 'gy', '', [3, 6], { res: 'G' }], ['press', 'Xưởng giấy', 'gy', '', [3, 6], { res: 'P' }],
  ['loom', 'Khung dệt', 'gy', '', [3, 6], { res: 'L' }],
  ['baths', 'Nhà tắm', 'bl', 'S', [3, 7], { vp: 3 }], ['altar', 'Bàn thờ', 'bl', 'W', [3, 5], { vp: 3 }],
  ['theater', 'Nhà hát', 'bl', 'C', [3, 6], { vp: 3 }], ['well', 'Giếng nước', 'bl', 'S', [4, 7], { vp: 3 }],
  ['tavern', 'Quán rượu', 'ye', '', [4, 5, 7], { coin: 5 }], ['market', 'Chợ', 'ye', '', [3, 6], { trade: 'gy' }],
  ['wtp', 'Trạm buôn phía Tây', 'ye', '', [3, 7], { trade: 'L' }], ['etp', 'Trạm buôn phía Đông', 'ye', '', [3, 7], { trade: 'R' }],
  ['stockade', 'Hàng rào cọc', 'rd', 'W', [3, 7], { sh: 1 }], ['barracks', 'Doanh trại', 'rd', 'O', [3, 5], { sh: 1 }],
  ['guard', 'Tháp canh', 'rd', 'C', [3, 4], { sh: 1 }],
  ['apoth', 'Hiệu thuốc', 'gn', 'L', [3, 5], { sci: 'c' }], ['workshop', 'Xưởng chế tạo', 'gn', 'G', [3, 7], { sci: 'g' }],
  ['script', 'Phòng chép sách', 'gn', 'P', [3, 4], { sci: 't' }],
];
const A2 = [
  ['sawmill', 'Xưởng cưa', 'br', '$1', [3, 4], { res: 'WW' }], ['quarry', 'Mỏ đá lớn', 'br', '$1', [3, 4], { res: 'SS' }],
  ['brick', 'Lò gạch', 'br', '$1', [3, 4], { res: 'CC' }], ['foundry', 'Xưởng đúc', 'br', '$1', [3, 4], { res: 'OO' }],
  ['glass', 'Lò thuỷ tinh', 'gy', '', [3, 5], { res: 'G' }], ['press', 'Xưởng giấy', 'gy', '', [3, 5], { res: 'P' }],
  ['loom', 'Khung dệt', 'gy', '', [3, 5], { res: 'L' }],
  ['statue', 'Tượng đài', 'bl', 'OOW', [3, 7], { vp: 4 }, 'well'], ['aqueduct', 'Cầu dẫn nước', 'bl', 'SSS', [3, 7], { vp: 5 }, 'baths'],
  ['temple', 'Đền thờ', 'bl', 'WCG', [3, 6], { vp: 4 }], ['court', 'Toà án', 'bl', 'CCL', [3, 5], { vp: 4 }, 'script'],
  ['carav', 'Trạm lữ hành', 'ye', 'WW', [3, 5, 6], { any: 'raw' }, 'market'], ['forum', 'Quảng trường', 'ye', 'CC', [3, 6, 7], { any: 'man' }, 'wtp|etp'],
  ['vine', 'Vườn nho', 'ye', '', [3, 6], { per: 'br', coin: 1, vp: 0, who: 'all' }],
  ['bazar', 'Chợ phiên', 'ye', '', [4, 7], { per: 'gy', coin: 2, vp: 0, who: 'nb' }],
  ['stables', 'Chuồng ngựa', 'rd', 'CWO', [3, 5], { sh: 2 }, 'apoth'], ['archery', 'Trường bắn', 'rd', 'WWO', [3, 6], { sh: 2 }, 'workshop'],
  ['walls', 'Tường thành', 'rd', 'SSS', [3, 7], { sh: 2 }], ['training', 'Bãi tập', 'rd', 'OOW', [4, 6, 7], { sh: 2 }],
  ['dispens', 'Trạm phát thuốc', 'gn', 'OOG', [3, 4], { sci: 'c' }, 'apoth'], ['lab', 'Phòng thí nghiệm', 'gn', 'CCP', [3, 5], { sci: 'g' }, 'workshop'],
  ['library', 'Thư viện', 'gn', 'SSL', [3, 6], { sci: 't' }, 'script'], ['school', 'Trường học', 'gn', 'WP', [3, 7], { sci: 't' }],
];
const A3 = [
  ['pantheon', 'Điện thờ các thần', 'bl', 'CCOGPL', [3, 6], { vp: 7 }, 'altar'],
  ['gardens', 'Vườn treo', 'bl', 'CCW', [3, 4], { vp: 5 }, 'theater'],
  ['townhall', 'Toà thị chính', 'bl', 'SSOG', [3, 6], { vp: 6 }],
  ['palace', 'Cung điện', 'bl', 'WSCOGPL', [3, 7], { vp: 8 }],
  ['senate', 'Viện nguyên lão', 'bl', 'WWSO', [3, 5], { vp: 6 }, 'court'],
  ['lighthouse', 'Ngọn hải đăng', 'ye', 'SG', [3, 6], { per: 'ye', coin: 1, vp: 1, who: 'self' }, 'carav'],
  ['haven', 'Bến cảng', 'ye', 'WOL', [3, 4], { per: 'br', coin: 1, vp: 1, who: 'self' }, 'forum'],
  ['chamber', 'Phòng thương mại', 'ye', 'CCP', [4, 6], { per: 'gy', coin: 2, vp: 2, who: 'self' }],
  ['ludus', 'Trường đấu sĩ', 'ye', 'SO', [5, 7], { per: 'rd', coin: 3, vp: 1, who: 'nb' }],
  ['arena', 'Đấu trường', 'ye', 'SSO', [3, 5], { per: 'wonder', coin: 3, vp: 1, who: 'self' }, 'stables'],
  ['castrum', 'Đồn luỹ', 'rd', 'CCWP', [4, 7], { sh: 3 }], ['fort', 'Pháo đài', 'rd', 'OOOS', [3, 7], { sh: 3 }, 'walls'],
  ['circus', 'Rạp xiếc La Mã', 'rd', 'SSSO', [4, 6], { sh: 3 }, 'training'], ['arsenal', 'Kho vũ khí', 'rd', 'WWOL', [3, 5], { sh: 3 }],
  ['siege', 'Xưởng công thành', 'rd', 'CCCW', [3, 5], { sh: 3 }, 'archery'],
  ['lodge', 'Hội quán', 'gn', 'CCLP', [3, 6], { sci: 'c' }, 'dispens'], ['academy', 'Học viện', 'gn', 'SSSG', [3, 7], { sci: 'c' }, 'school'],
  ['observ', 'Đài thiên văn', 'gn', 'OOGL', [3, 7], { sci: 'g' }, 'lab'], ['study', 'Phòng nghiên cứu', 'gn', 'WPL', [3, 5], { sci: 'g' }, 'school'],
  ['univ', 'Đại học', 'gn', 'WWGP', [3, 4], { sci: 't' }, 'library'],
];
export const GUILDS = [
  ['g_workers', 'Hội thợ', 'pu', 'OOCSW', { guild: 'br' }], ['g_crafts', 'Hội thủ công', 'pu', 'OOSS', { guild: 'gy2' }],
  ['g_magis', 'Hội quan toà', 'pu', 'WWWSL', { guild: 'bl' }], ['g_traders', 'Hội thương nhân', 'pu', 'LPG', { guild: 'ye' }],
  ['g_builders', 'Hội xây dựng', 'pu', 'SSCCG', { guild: 'wonder' }], ['g_spies', 'Hội gián điệp', 'pu', 'CCG', { guild: 'rd' }],
  ['g_philo', 'Hội triết gia', 'pu', 'CCCLP', { guild: 'gn' }], ['g_decor', 'Hội trang trí', 'pu', 'OOSL', { guild: 'decor' }],
  ['g_sci', 'Hội khoa học', 'pu', 'WWOOP', { guild: 'sci' }], ['g_ship', 'Hội chủ tàu', 'pu', 'WWWGP', { guild: 'ship' }],
];
export const GUILD_TXT = {
  br: '+1 điểm / lá Nâu của 2 hàng xóm', gy2: '+2 điểm / lá Xám của 2 hàng xóm',
  bl: '+1 điểm / lá Xanh dương của 2 hàng xóm', ye: '+1 điểm / lá Vàng của 2 hàng xóm',
  wonder: '+1 điểm / tầng Kỳ quan đã xây của mình và 2 hàng xóm', rd: '+1 điểm / lá Đỏ của 2 hàng xóm',
  gn: '+1 điểm / lá Xanh lá của 2 hàng xóm', decor: '+7 điểm nếu xây xong mọi tầng Kỳ quan',
  sci: 'Thêm 1 biểu tượng khoa học tuỳ chọn', ship: '+1 điểm / lá Nâu, Xám, Tím của mình',
};
/* Bộ lá đầy đủ: mỗi bản sao 1 đối tượng {id, k, n, col, cost, eff, from, age, min} */
export const ALL = [];
for (const [age, list] of [[1, A1], [2, A2], [3, A3]])
  for (const [k, n, col, cost, mins, eff, from] of list)
    for (const min of mins) ALL.push({ id: ALL.length, k, n, col, cost, eff, from: from ? from.split('|') : [], age, min });
for (const [k, n, col, cost, eff] of GUILDS)
  ALL.push({ id: ALL.length, k, n, col, cost, eff, from: [], age: 3, min: 3, guild: true });
/* 7 Kỳ quan × 2 mặt (Ngày = A, Đêm = B). Tầng: [giá, hiệu ứng] */
export const WONDERS = [
  { k: 'rhodos', n: 'Tượng thần Rhodes', res: 'O', A: [['WW', { vp: 3 }], ['CCC', { sh: 2 }], ['OOOO', { vp: 7 }]], B: [['SSS', { sh: 1, vp: 3, coin: 3 }], ['OOOO', { sh: 1, vp: 4, coin: 4 }]] },
  { k: 'alex', n: 'Hải đăng Alexandria', res: 'G', A: [['SS', { vp: 3 }], ['OO', { any: 'raw' }], ['GG', { vp: 7 }]], B: [['CC', { any: 'raw' }], ['WW', { any: 'man' }], ['SSS', { vp: 7 }]] },
  { k: 'ephesos', n: 'Đền Artemis ở Ephesus', res: 'P', A: [['SS', { vp: 3 }], ['WW', { coin: 9 }], ['PP', { vp: 7 }]], B: [['SS', { vp: 2, coin: 4 }], ['WW', { vp: 3, coin: 4 }], ['PLG', { vp: 5, coin: 4 }]] },
  { k: 'babylon', n: 'Vườn treo Babylon', res: 'C', A: [['CC', { vp: 3 }], ['WWW', { sci: '*' }], ['CCCC', { vp: 7 }]], B: [['CL', { vp: 3 }], ['WWG', { last: 1 }], ['CCCP', { sci: '*' }]] },
  { k: 'olympia', n: 'Tượng thần Zeus ở Olympia', res: 'W', A: [['WW', { vp: 3 }], ['SS', { free: 1 }], ['OO', { vp: 7 }]], B: [['WW', { trade: 'raw2' }], ['SS', { vp: 5 }], ['LOO', { copy: 1 }]] },
  { k: 'halik', n: 'Lăng mộ Halicarnassus', res: 'L', A: [['CC', { vp: 3 }], ['OOO', { dig: 1 }], ['LL', { vp: 7 }]], B: [['OO', { vp: 2, dig: 1 }], ['CCC', { vp: 1, dig: 1 }], ['GPL', { dig: 1 }]] },
  { k: 'gizah', n: 'Kim tự tháp Giza', res: 'S', A: [['SS', { vp: 3 }], ['WWW', { vp: 5 }], ['SSSS', { vp: 7 }]], B: [['WW', { vp: 3 }], ['SSS', { vp: 5 }], ['CCC', { vp: 5 }], ['SSSSP', { vp: 7 }]] },
];
/* Bộ bài 1 kỷ cho n người: đúng 7 lá / người; kỷ III thêm ngẫu nhiên n+2 Hội. */
export function deckFor(age, n, rnd = Math.random) {
  const d = ALL.filter(c => c.age === age && !c.guild && c.min <= n).map(c => c.id);
  if (age === 3) {
    const g = ALL.filter(c => c.guild).map(c => c.id);
    for (let i = g.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[g[i], g[j]] = [g[j], g[i]]; }
    return d.concat(g.slice(0, n + 2));
  }
  return d;
}
