// ⚔️ Huyết Nộ Viking (Blood Rage) – bản đồ + lá bài.
// Dữ liệu tham khảo từ boardgamevui.com/huyetno/js/cards.js (bản gốc Blood Rage, CMON 2015),
// viết lại cho GumballZ Boardgame; tên lá dịch sang tiếng Việt, giữ tên thần Bắc Âu.
// Tỉnh 0 = Yggdrasil (giữa, không giới hạn quân). 1–8 = vòng ngoài theo chiều kim đồng hồ.
// Vịnh nằm giữa 2 tỉnh kề nhau: vịnh i hỗ trợ 2 tỉnh FJORD[i].
export const PROV = [
  { n: 'Yggdrasil', r: 'Y', v: 99 },
  { n: 'Angerboda', r: 'M', v: 3 }, { n: 'Muspelheim', r: 'J', v: 5 }, { n: 'Horgr', r: 'J', v: 4 }, { n: 'Utgard', r: 'J', v: 4 },
  { n: 'Gimle', r: 'A', v: 3 }, { n: 'Andlang', r: 'A', v: 4 }, { n: 'Myrkviðr', r: 'M', v: 4 }, { n: 'Elvagar', r: 'M', v: 3 },
];
export const REGION = { A: 'Alfheim', J: 'Jotunheim', M: 'Manheim', Y: 'Yggdrasil' };
export const FJORD = [[8, 1], [2, 3], [4, 5], [6, 7]]; /* mỗi vịnh hỗ trợ 2 tỉnh */
export const adj = (a, b) => a !== b && (a === 0 || b === 0 || Math.abs(a - b) === 1 || Math.abs(a - b) === 7);
export const fjordsOf = p => FJORD.map((f, i) => f.includes(p) ? i : -1).filter(i => i >= 0);
export const STAT = { rage: [6, 7, 8, 9, 10, 12], axes: [3, 4, 5, 6, 7, 8], horns: [4, 5, 6, 7, 8, 10] };
export const STAT_NAME = { rage: 'Thịnh nộ', axes: 'Rìu', horns: 'Tù và' };
export const STAT_ICON = { rage: '🔥', axes: '🪓', horns: '📯' };
export const TOKENS = ['rage', 'rage', 'rage', 'axes', 'axes', 'horns', 'horns', 'glory'];
export const CLANS = [
  { k: 'bear', n: 'Tộc Gấu', e: '🐻', c: '#c0392b' }, { k: 'wolf', n: 'Tộc Sói', e: '🐺', c: '#3b82f6' },
  { k: 'serp', n: 'Tộc Rắn', e: '🐍', c: '#16a34a' }, { k: 'raven', n: 'Tộc Quạ', e: '🐦‍⬛', c: '#7c3aed' },
  { k: 'ram', n: 'Tộc Cừu Đực', e: '🐏', c: '#d97706' },
];
// t: B chiến đấu · Q nhiệm vụ · U nâng cấp (s: mon quái vật / lead thủ lĩnh / war chiến binh / ship thuyền / clan tộc)
// p: số người tối thiểu dùng lá · c: giá thịnh nộ · str: sức (quái vật / lá chiến đấu) · q: nhiệm vụ (A J M vùng, Y Yggdrasil, D Cái chết vinh quang, W Khắp nơi)
const B = (k, str, n, t, p = 2) => ({ t: 'B', k, str, n, d: t, p });
const Q = (q, p, age) => {
  const g = [[5, 6], [7, 8], [9, 11]][age][q === 'D' || q === 'Y' ? 1 : 0];
  return { t: 'Q', k: 'q' + q, q, p, g, n: q === 'D' ? 'Cái Chết Vinh Quang' : REGION[q] + '!',
    d: q === 'D' ? `Lúc tính nhiệm vụ có từ 4 quân trong Valhalla → +${g} vinh quang, +1 bậc chỉ số.`
      : `Lúc tính nhiệm vụ, mạnh nhất (không hoà) ở ${q === 'Y' ? 'Yggdrasil' : 'ít nhất 1 tỉnh vùng ' + REGION[q]} → +${g} vinh quang, +1 bậc chỉ số.` };
};
const U = (k, s, c, n, d, p = 2, str) => ({ t: 'U', k, s, c, n, d, p, str });
const QW = (p, age) => { const g = [7, 10, 15][age]; return { t: 'Q', k: 'qW', q: 'W', p, g, n: 'Khắp Nơi!', d: `Lúc tính nhiệm vụ, mạnh nhất (không hoà) ở ít nhất 2 tỉnh khác nhau → +${g} vinh quang, +1 bậc chỉ số.` }; };
const QS = age => [Q('A', 2, age), Q('J', 2, age), Q('M', 2, age), Q('D', 2, age), Q('Y', 3, age), Q('A', 4, age), Q('J', 4, age), Q('M', 4, age), Q('D', 4, age)];
export const AGES = [
  [U('troll', 'mon', 2, 'Quỷ Troll', 'Quái vật sức 2. Vào tỉnh nào thì diệt hết chiến binh địch ở đó.', 2, 2),
    U('dwarf', 'mon', 0, 'Tù Trưởng Người Lùn', 'Quái vật sức 2. Không tốn thịnh nộ để nâng cấp hay xuất quân.', 2, 2),
    U('serpent', 'mon', 3, 'Mãng Xà Biển', 'Quái vật sức 3, tính như thuyền: chỉ vào vịnh, không di chuyển.', 3, 3),
    U('hammers', 'lead', 3, 'Chúa Tể Búa', 'Thủ lĩnh sức 3. Cướp bóc thắng có thủ lĩnh → được dời thủ lĩnh sang 1 tỉnh kề.'),
    U('brothers', 'war', 1, 'Huynh Đệ Chiến Hữu', 'Mỗi cặp 2 chiến binh cùng tỉnh có tổng sức 3.'),
    U('lokidragons', 'ship', 2, 'Rồng Thuyền Loki', 'Mỗi khi thuyền của bạn bị diệt: +4 vinh quang.'),
    U('lokidomain', 'clan', 1, 'Lãnh Địa Loki', '+1 vinh quang cho mỗi quân rời Valhalla.'),
    U('charm', 'clan', 0, 'Bùa Frigga', 'Mọi lá nâng cấp bạn chơi rẻ hơn 1 thịnh nộ.'),
    U('thorsglory', 'clan', 2, 'Vinh Quang Thor', '+2 vinh quang mỗi khi có từ 2 quân địch chết trong trận bạn tham gia.'),
    U('succor', 'clan', 2, 'Cứu Viện Frigga', 'Mỗi lần xuất quân: thêm 1 chiến binh miễn phí vào cùng tỉnh.', 3),
    U('tyrsdomain', 'clan', 0, 'Lãnh Địa Tyr', 'Đánh lá nhiệm vụ trong trận thì tính như lá chiến đấu +3.', 3),
    U('lokiblessing', 'clan', 1, 'Phước Lành Loki', 'Thua trận → được xuất 1 chiến binh miễn phí vào chính tỉnh đó.', 4),
    ...QS(0),
    B('odinsmite', 1, 'Odin Trừng Phạt', 'Trước khi so sức: diệt 1 chiến binh của mỗi đối thủ ở tỉnh này.'), B('bash', 2, 'Cú Đập của Tyr', ''),
    B('sight', 0, 'Mắt Thần Heimdall', 'Sức = lá chiến đấu mạnh nhất đối thủ lật trong trận.'), B('grace', 2, 'Ân Huệ Frigga', 'Bạn cướp bóc thắng → +1 bậc một chỉ số khác.'),
    B('trickery', 0, 'Mánh Khoé Loki', 'Thua trận → lấy 1 thịnh nộ của người thắng.'), B('smash', 3, 'Cú Nện của Tyr', ''), B('smite5', 5, 'Cú Chém của Tyr', ''),
    B('hammer', 1, 'Búa Thần Thor', 'Thắng trận → +3 vinh quang.'), B('odinsmite', 1, 'Odin Trừng Phạt', 'Trước khi so sức: diệt 1 chiến binh của mỗi đối thủ ở tỉnh này.', 3),
    B('smash', 3, 'Cú Nện của Tyr', '', 3), B('crush', 4, 'Cú Nghiền của Tyr', '', 4), B('grace', 2, 'Ân Huệ Frigga', 'Bạn cướp bóc thắng → +1 bậc một chỉ số khác.', 4),
    B('trickery', 0, 'Mánh Khoé Loki', 'Thua trận → lấy 1 thịnh nộ của người thắng.', 4),
    /* lá cho bàn 5 người */
    QW(5, 0), U('lokidragons', 'ship', 2, 'Rồng Thuyền Loki', 'Mỗi khi thuyền của bạn bị diệt: +4 vinh quang.', 5), Q('D', 5, 0), B('smash', 3, 'Cú Nện của Tyr', '', 5),
    B('bash', 2, 'Cú Đập của Tyr', '', 5), B('hammer', 1, 'Búa Thần Thor', 'Thắng trận → +3 vinh quang.', 5), Q('J', 5, 0), Q('A', 5, 0)],
  [U('valkyrie', 'mon', 2, 'Nữ Thần Valkyrie', 'Quái vật sức 2. +2 vinh quang mỗi quân địch chết trong trận có nó.', 2, 2),
    U('darkelf', 'mon', 1, 'Tiên Hắc Ám', 'Quái vật sức 1 (ở Yggdrasil sức 3). Xuất thẳng vào Yggdrasil được.', 2, 1),
    U('firegiant', 'mon', 4, 'Khổng Lồ Lửa', 'Quái vật sức 4. Vào tỉnh nào thì diệt hết quân địch không phải quái vật ở đó (cả thuyền ở vịnh kề).', 3, 4),
    U('axeslord', 'lead', 3, 'Chúa Tể Rìu', 'Thủ lĩnh sức 3. Cướp bóc thắng có thủ lĩnh → +1 bậc một chỉ số.'),
    U('experts', 'war', 2, 'Chiến Binh Lão Luyện', 'Mỗi chiến binh sức 2 (xuất quân tốn 2).'),
    U('firedragons', 'ship', 2, 'Rồng Thuyền Lửa', 'Mỗi khi thuyền của bạn bị diệt: +8 vinh quang.'),
    U('odininsp', 'clan', 2, 'Cảm Hứng Odin', 'Vinh quang từ quân chết lúc Ragnarök nhân đôi.'),
    U('challenge', 'clan', 0, 'Thách Đấu Tyr', 'Hành động: trả 2 thịnh nộ để cướp bóc lại tỉnh đã bị cướp kỷ này.'),
    U('protection', 'clan', 0, 'Che Chở Frigga', 'Trả 1 thịnh nộ để cứu 1 quân của mình khỏi chết (thủ lĩnh, quái vật).'),
    U('eminence', 'clan', 2, 'Uy Danh Loki', '+2 vinh quang cho mỗi quân rời Valhalla.', 3),
    U('prowess', 'clan', 2, 'Dũng Mãnh Tyr', 'Thắng trận → trả 1 thịnh nộ để giữ lại lá đã đánh.', 3),
    U('thorsdomain', 'clan', 1, 'Lãnh Địa Thor', 'Ngay sau khi xuất quân vào 1 tỉnh: trả 2 thịnh nộ để cướp bóc luôn tỉnh đó.', 4),
    ...QS(1),
    B('crush', 4, 'Cú Nghiền của Tyr', ''), B('eye', 2, 'Mắt Canh Heimdall', ''), B('tide', 1, 'Thuỷ Triều Odin', 'Trước khi so sức: mỗi bên chỉ giữ lại 1 quân mạnh nhất, còn lại chết.'),
    B('backstab', 0, 'Đâm Lén của Loki', 'Thua trận → lấy 2 vinh quang của người thắng.'), B('rage6', 6, 'Cơn Giận của Tyr', ''),
    B('watch', 0, 'Canh Gác Heimdall', 'Huỷ mọi lá vừa lật (kể cả lá này); bạn nhận vinh quang bằng tổng sức các lá đó.'), B('eye', 2, 'Mắt Canh Heimdall', ''),
    B('oath', 1, 'Lời Thề Thor', 'Thắng trận → +1 bậc một chỉ số.'), B('smite5', 5, 'Cú Chém của Tyr', '', 3), B('eye', 2, 'Mắt Canh Heimdall', '', 3),
    B('tide', 1, 'Thuỷ Triều Odin', 'Trước khi so sức: mỗi bên chỉ giữ lại 1 quân mạnh nhất, còn lại chết.', 4), B('backstab', 0, 'Đâm Lén của Loki', 'Thua trận → lấy 2 vinh quang của người thắng.', 4),
    B('smash', 3, 'Cú Nện của Tyr', '', 4),
    QW(5, 1), U('axeslord', 'lead', 3, 'Chúa Tể Rìu', 'Thủ lĩnh sức 3. Cướp bóc thắng có thủ lĩnh → +1 bậc một chỉ số.', 5), B('eye', 2, 'Mắt Canh Heimdall', '', 5),
    B('crush', 4, 'Cú Nghiền của Tyr', '', 5), B('oath', 1, 'Lời Thề Thor', 'Thắng trận → +1 bậc một chỉ số.', 5), B('tide', 1, 'Thuỷ Triều Odin', 'Trước khi so sức: mỗi bên chỉ giữ lại 1 quân mạnh nhất, còn lại chết.', 5), Q('M', 5, 1), Q('D', 5, 1)],
  [U('frostgiant', 'mon', 4, 'Khổng Lồ Băng', 'Quái vật sức 4. Cướp bóc thắng có nó → nhận thưởng cướp bóc 2 lần.', 2, 4),
    U('hel', 'mon', 0, 'Chiến Binh Hel', 'Quái vật sức 3. Không tốn thịnh nộ để nâng cấp hay xuất quân.', 2, 3),
    U('volur', 'mon', 3, 'Phù Thuỷ Völur', 'Quái vật sức 3. Thua trận ở tỉnh ngoài → lui về Yggdrasil thay vì chết.', 3, 3),
    U('spears', 'lead', 3, 'Chúa Tể Giáo', 'Thủ lĩnh sức 3. Cướp bóc thắng có thủ lĩnh → +1 bậc cả 3 chỉ số.'),
    U('masters', 'war', 2, 'Bậc Thầy Chiến Trận', 'Mỗi cặp 2 chiến binh cùng tỉnh có tổng sức 6 (lẻ sức 2; xuất quân tốn 2).'),
    U('eternal', 'ship', 2, 'Rồng Thuyền Bất Tử', 'Mỗi khi thuyền của bạn bị diệt: +12 vinh quang.'),
    U('friggadomain', 'clan', 0, 'Lãnh Địa Frigga', 'Xuất quân từ Valhalla được, chỉ tốn 1 thịnh nộ.'),
    U('throne', 'clan', 2, 'Ngai Vàng Odin', 'Vinh quang từ nhiệm vụ nhân đôi.'),
    U('conquest', 'clan', 3, 'Chinh Phạt của Thor', 'Cuối ván +3 vinh quang cho mỗi quân còn trên bản đồ.'),
    U('sacrifice', 'clan', 1, 'Hiến Tế Frigga', 'Hành động: tự diệt 2 quân của mình trên bản đồ → +1 bậc một chỉ số.', 3),
    U('tyrswrath', 'clan', 1, 'Thịnh Nộ Tyr', 'Đánh lá nhiệm vụ trong trận thì tính như lá chiến đấu +5.', 3),
    U('lokiwrath', 'clan', 3, 'Cơn Giận Loki', '+3 vinh quang cho mỗi quân rời Valhalla.', 4),
    ...QS(2),
    B('gaze', 3, 'Ánh Nhìn Heimdall', ''), B('primacy', 3, 'Uy Quyền Thor', 'Xoá mọi hiệu ứng chữ trên lá của đối thủ.'), B('ascension', 1, 'Thor Thăng Thiên', 'Thắng trận → +3 thịnh nộ, +3 vinh quang.'),
    B('judgement', 2, 'Phán Xét Odin', '+2 vinh quang cho mỗi quân chết trong trận (cả quân mình).'), B('rage6', 6, 'Cơn Giận của Tyr', ''),
    B('watch', 0, 'Canh Gác Heimdall', 'Huỷ mọi lá vừa lật (kể cả lá này); bạn nhận vinh quang bằng tổng sức các lá đó.'), B('crush', 4, 'Cú Nghiền của Tyr', ''),
    B('poison', 0, 'Độc Dược Loki', 'Thua trận → lấy lá người thắng đã đánh về tay.'), B('gaze', 3, 'Ánh Nhìn Heimdall', '', 3), B('primacy', 3, 'Uy Quyền Thor', 'Xoá mọi hiệu ứng chữ trên lá của đối thủ.', 3),
    B('ascension', 1, 'Thor Thăng Thiên', 'Thắng trận → +3 thịnh nộ, +3 vinh quang.', 4), B('judgement', 2, 'Phán Xét Odin', '+2 vinh quang cho mỗi quân chết trong trận (cả quân mình).', 4),
    B('smite5', 5, 'Cú Chém của Tyr', '', 4),
    QW(5, 2), U('masters', 'war', 2, 'Bậc Thầy Chiến Trận', 'Mỗi cặp 2 chiến binh cùng tỉnh có tổng sức 6 (lẻ sức 2; xuất quân tốn 2).', 5), Q('D', 5, 2), B('poison', 0, 'Độc Dược Loki', 'Thua trận → lấy lá người thắng đã đánh về tay.', 5),
    B('tjudge', 8, 'Phán Quyết của Tyr', '', 5), B('gaze', 3, 'Ánh Nhìn Heimdall', '', 5), B('ascension', 1, 'Thor Thăng Thiên', 'Thắng trận → +3 thịnh nộ, +3 vinh quang.', 5), Q('J', 5, 2)],
];
/* mã lá toàn cục: kỷ × 100 + chỉ số trong kỷ */
export const CARD = id => AGES[Math.floor(id / 100)][id % 100];
/* bộ bài 1 kỷ: lá có số người tối thiểu ≤ số người */
export const cardsFor = (age, np) => AGES[age].map((c, i) => c.p <= np ? age * 100 + i : -1).filter(i => i >= 0);
/* lá nâng cấp theo mã (mã nâng cấp không trùng nhau giữa các kỷ) */
export const UPC = {};
AGES.forEach((a, ai) => a.forEach((c, i) => { if (c.t === 'U' && UPC[c.k] == null) UPC[c.k] = ai * 100 + i; }));
