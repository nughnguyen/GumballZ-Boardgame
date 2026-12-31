// 🧭 Dữ liệu hướng dẫn trong ván — lô B (34 game). Format như shared/ingame-steps.js:
// STEPS_B[slug] = { glow:[selector hoặc chữ nút hành động chính], steps:[{sel|txt, t, d}] }.
export const STEPS_B = {
  covua: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '♟️ Chạm quân của bạn', d: 'Chạm vào quân muốn đi, các <b>ô đi được sáng lên</b>, chạm tiếp vào ô đích. Ăn quân địch bằng cách đáp đúng ô của nó.' },
      { sel: '#btn-hint', t: '💡 Bí nước?', d: 'Bấm bóng đèn để máy <b>gợi ý nước đi</b>. Nút 📊 cho biết ai đang hơn thế.' },
      { sel: '#screen-game', t: '👑 Chiếu hết là thắng', d: 'Dồn <b>Vua</b> đối thủ vào thế không còn ô chạy khi bị chiếu. Nhớ giữ Vua của mình an toàn!' },
    ],
  },
  cuuho: {
    glow: ['Cứu nạn'],
    steps: [
      { sel: '#map', t: '🗺️ Cả đội cùng cứu hộ', d: 'Đây là game <b>hợp tác</b>: chạm vào thành phố kề bên để di chuyển tới nơi đang nguy cấp.' },
      { txt: 'Cứu nạn', t: '🧹 Dọn điểm nguy', d: 'Đứng ở thành phố có thiên tai thì bấm <b>Cứu nạn</b> để gỡ 1 điểm nguy. Nơi đã 3 điểm mà bị thêm sẽ <b>vỡ đê</b> lan sang xung quanh!' },
      { txt: 'Xong lượt', t: '💊 Thắng cùng nhau', d: 'Khắc phục đủ <b>4 loại thiên tai</b> là cả đội thắng. Trao thẻ cho đồng đội ở cùng thành phố để gom đủ thẻ khắc phục.' },
    ],
  },
  daochinh: {
    glow: ['.act'],
    steps: [
      { sel: '.act', t: '🎭 Chọn 1 hành động', d: 'Bạn có 2 lá vai úp. Chọn hành động ở đây — <b>kể cả vai bạn không có</b>, miễn không ai dám thách!' },
      { sel: '#me', t: '🃏 Lá vai của bạn', d: 'Ai <b>thách</b> đúng lúc bạn bịp thì bạn mất 1 lá. Đủ <b>7 xu</b> thì Đảo chính bắt đối thủ bỏ 1 lá, không cản được.' },
      { sel: '#screen-game', t: '👑 Người cuối cùng thắng', d: 'Mất cả 2 lá là bị loại. Bịp khéo, thách đúng lúc để là người <b>còn lá cuối cùng</b>!' },
    ],
  },
  dapenalty: {
    glow: ['.dp-zone'],
    steps: [
      { sel: '.dp-zone', t: '⚽ Chọn góc sút', d: 'Chạm <b>1 ô trong khung thành</b> để sút vào góc đó. Thủ môn chỉ bay được 1 hướng thôi!' },
      { sel: '#dp-goal', t: '🧤 Tới lượt bắt gôn', d: 'Khi đối thủ sút, bạn chạm ô đoán hướng bóng để <b>cản phá</b>. Đoán đúng hướng là bóng bị đẩy ra.' },
      { sel: '#screen-game', t: '🏆 Loạt sút luân lưu', d: 'Hai bên sút luân phiên, ai <b>vào nhiều hơn</b> sau loạt sút là thắng. Góc cao khó bắt nhưng cũng dễ sút ra ngoài!' },
    ],
  },
  doanaot: {
    glow: ['#guess-input', '#btn-guess'],
    steps: [
      { sel: '#guessbox', t: '🕵️ Gõ tên để đoán', d: 'Gõ tên thợ săn (<b>không cần dấu</b>) rồi bấm gợi ý. Bạn có <b>8 lượt</b> mỗi vòng.' },
      { sel: '#tablewrap', t: '🟩 Đọc gợi ý', d: '<b>Xanh</b> là khớp, <b>vàng</b> gần đúng, <b>↑</b> đáp án cao hơn, <b>↓</b> đáp án thấp hơn.' },
      { sel: '#btn-roster', t: '📋 Tra danh sách', d: 'Chưa thuộc 40 thợ săn? Mở <b>Danh sách</b> đối chiếu phe/gia tộc/dạng khổng lồ.' },
    ],
  },
  doanbongro: {
    glow: ['#guess-input', '#btn-guess'],
    steps: [
      { sel: '#guessbox', t: '🕵️ Gõ tên để đoán', d: 'Gõ tên cầu thủ (<b>không cần dấu</b>) rồi bấm gợi ý. Bạn có <b>8 lượt</b> mỗi vòng.' },
      { sel: '#tablewrap', t: '🟩 Đọc gợi ý', d: '<b>Xanh</b> là khớp, <b>vàng</b> gần đúng, <b>↑</b> đáp án lớn hơn, <b>↓</b> đáp án nhỏ hơn.' },
      { sel: '#btn-roster', t: '📋 Tra danh sách', d: 'Chưa thuộc 60 cầu thủ? Mở <b>Danh sách</b> đối chiếu thuộc tính, loại trừ dần.' },
    ],
  },
  doandb: {
    glow: ['#gin'],
    steps: [
      { sel: '#gin', t: '🐉 Gõ tên nhân vật', d: 'Gõ tên nhân vật Dragon Ball bạn đoán rồi bấm <b>Đoán</b> (gõ vài chữ sẽ có gợi ý để chọn).' },
      { sel: '#board', t: '🟩 Đọc gợi ý màu', d: 'Mỗi lần đoán, bảng so sánh thuộc tính: <b>xanh</b> là khớp, mũi tên cho biết đáp án <b>cao/thấp hơn</b> số bạn đoán.' },
      { sel: '#screen-game', t: '🎯 Đoán càng ít càng giỏi', d: 'Dựa vào gợi ý để thu hẹp dần. Đoán trúng nhân vật bí mật của hôm nay là xong!' },
    ],
  },
  doanhdong: {
    glow: ['.dd-opt'],
    steps: [
      { sel: '.dd-opt', t: '🎭 Ai đang diễn?', d: 'Xem nhân vật diễn hành động rồi chạm vào <b>tên đúng</b> trong các lựa chọn.' },
      { sel: '#screen-game', t: '⏱️ Nhanh tay lẹ mắt', d: 'Đoán đúng càng nhanh càng nhiều điểm. Sai thì mất lượt câu đó, chờ câu tiếp theo!' },
    ],
  },
  doannhac: {
    glow: ['#gin'],
    steps: [
      { sel: '.playb', t: '🎵 Nghe đoạn nhạc', d: 'Bấm nút phát để nghe <b>1 giây đầu</b> của bài hát. Chưa nhận ra thì nghe lại hoặc bỏ qua để nghe dài hơn.' },
      { sel: '#gin', t: '🎤 Gõ tên bài hát', d: 'Gõ <b>tên bài hoặc ca sĩ</b> rồi bấm Gửi. Đoán trúng ở đoạn càng ngắn điểm càng cao!' },
      { sel: '#screen-game', t: '🏆 Ít giây, nhiều điểm', d: 'Mỗi lần bỏ qua, đoạn nhạc dài thêm nhưng điểm giảm. Cân nhắc đoán sớm hay nghe thêm nhé.' },
    ],
  },
  doanninja: {
    glow: ['#gin'],
    steps: [
      { sel: '#gin', t: '🍥 Gõ tên nhân vật', d: 'Gõ tên nhân vật Naruto bạn đoán rồi bấm <b>Đoán</b> (không dấu cũng được, có gợi ý để chọn).' },
      { sel: '#board', t: '🟩 Đọc gợi ý màu', d: 'Bảng so sánh từng thuộc tính: <b>xanh</b> là khớp, mũi tên chỉ đáp án nằm <b>trên/dưới</b> số bạn đoán.' },
      { sel: '#screen-game', t: '🎯 Thu hẹp dần', d: 'Mỗi lần đoán loại bớt một nhóm nhân vật. Đoán trúng nhân vật bí mật là thắng!' },
    ],
  },
  doanop: {
    glow: ['#gin'],
    steps: [
      { sel: '#gin', t: '🏴‍☠️ Gõ tên nhân vật', d: 'Gõ tên nhân vật One Piece bạn đoán rồi bấm <b>Đoán</b> (gõ vài chữ sẽ có gợi ý để chọn).' },
      { sel: '#board', t: '🟩 Đọc gợi ý màu', d: 'Mỗi lần đoán, bảng so sánh thuộc tính: <b>xanh</b> là khớp, mũi tên cho biết đáp án <b>cao/thấp hơn</b>.' },
      { sel: '#screen-game', t: '🎯 Đoán càng ít càng giỏi', d: 'Dựa vào gợi ý để loại dần. Đoán trúng nhân vật bí mật của hôm nay là xong!' },
    ],
  },
  domi: {
    glow: ['.dm-cell'],
    steps: [
      { sel: '#grid', t: '💣 Chạm ô để mở', d: 'Chạm một ô bất kỳ để mở — <b>cú bấm đầu tiên luôn an toàn</b>. Số hiện ra là số quả mìn quanh ô đó.' },
      { sel: '#btn-flagmode', t: '🚩 Cắm cờ chỗ nghi có mìn', d: 'Bật <b>chế độ cắm cờ</b> rồi chạm ô bạn chắc chắn có mìn, để khỏi bấm nhầm.' },
      { sel: '#status', t: '🏆 Mở hết ô an toàn', d: 'Mở được mọi ô không mìn là thắng. Bấm trúng mìn là nổ tung cả bãi!' },
    ],
  },
  domino: {
    glow: ['.dm-end'],
    steps: [
      { sel: '#my-area', t: '🁢 Chọn quân của bạn', d: 'Chạm quân domino trên tay có <b>số khớp với một đầu</b> của dãy trên bàn.' },
      { sel: '#end-l', t: '◀▶ Nối vào đầu nào?', d: 'Chọn nối vào <b>đầu trái</b> hay <b>đầu phải</b>. Không có quân khớp thì bấm <b>Rút 1 quân</b>.' },
      { sel: '#screen-game', t: '🏆 Hết quân là thắng ván', d: 'Đánh hết quân trước để ghi điểm. Tới mục tiêu điểm của trận là vô địch!' },
    ],
  },
  dovui: {
    glow: ['.ans'],
    steps: [
      { sel: '#stage', t: '🧠 Đọc câu hỏi', d: 'Câu hỏi hiện ở đây, đồng hồ đếm ngược chạy ngay. Đọc nhanh kẻo hết giờ!' },
      { sel: '.ans', t: '👆 Chạm đáp án đúng', d: 'Chạm vào đáp án bạn chọn. Trả lời <b>càng nhanh điểm càng cao</b>, sai là mất điểm câu đó.' },
      { sel: '#screen-game', t: '🏆 Nhiều điểm nhất thắng', d: 'Hết loạt câu, ai tổng điểm cao nhất là thắng. Có trợ giúp thì dùng khi bí nhé!' },
    ],
  },
  duongdua: {
    glow: ['.rc'],
    steps: [
      { sel: '.rc', t: '🐇 Bốc tay đua', d: 'Chạm vào con vật bạn muốn lấy vào đội. Mỗi con có <b>khả năng riêng</b> ghi ngay trên thẻ — đọc kỹ trước khi chọn!' },
      { sel: '.roll', wait: true, t: '🎲 Tung xúc xắc', d: 'Mỗi chặng tung 1 tay đua chưa dùng. Tới lượt thì bấm <b>tung xúc xắc</b> cho nó chạy về đích.' },
      { sel: '#screen-game', t: '🏁 Về nhất ghi điểm', d: 'Hai tay đua đầu tiên về đích là hết chặng. Sau các chặng, ai <b>nhiều điểm nhất</b> là vô địch!' },
    ],
  },
  gapgiay: {
    glow: ['#paper', '#btn-finish'],
    steps: [
      { sel: '#stepbar', t: '📄 Hình mẫu và bước hiện tại', d: 'Cả phòng gấp <b>cùng một hình</b>. Đọc lời chỉ dẫn của bước hiện tại trên tờ giấy.' },
      { sel: '#paper', t: '✋ Kéo điểm gấp tới vòng đích', d: '<b>Kéo</b> điểm cam tới <b>vòng đích</b> rồi thả. Sát tâm vòng nhỏ nhất được <b>100 điểm</b> cho bước đó!' },
      { sel: '#btn-finish', t: '✅ Hoàn thành ăn thưởng tốc độ', d: 'Gấp đủ bước thì bấm <b>Hoàn thành</b> ngay — càng sớm thưởng tốc độ càng nhiều, tối đa 20 điểm.' },
    ],
  },
  ghephinh: {
    glow: ['.gh-tile'],
    steps: [
      { sel: '#btn-peek', t: '👀 Xem hình mẫu', d: 'Bấm để xem <b>hình hoàn chỉnh</b> cần ghép, nhớ vị trí các mảnh rồi bắt đầu xếp.' },
      { sel: '.gh-tile', t: '🧩 Chạm mảnh để ghép', d: 'Chạm các mảnh tranh để đưa chúng về đúng chỗ. Mảnh đúng vị trí sẽ <b>khớp vào hình</b>.' },
      { sel: '#gh-boards', t: '🏆 Ghép đủ là thắng', d: 'Ai ghép <b>đủ mọi mảnh trước</b> thì thắng; hết giờ thì so số mảnh đúng.' },
    ],
  },
  ghepnguyento: {
    glow: ['Ghép!'],
    steps: [
      { sel: '.el', t: '🔥 Chọn 2 nguyên tố', d: 'Chạm chọn <b>2 món</b> muốn kết hợp, bắt đầu từ Lửa, Nước, Đất, Gió.' },
      { txt: 'Ghép!', t: '⚗️ Bấm Ghép!', d: 'Bấm <b>Ghép!</b> để xem ra món gì mới. Ghép đúng công thức sẽ mở khóa nguyên tố mới vào kho của bạn.' },
      { sel: '#board', t: '🌍 Khám phá mọi thứ', d: 'Từ món mới lại ghép tiếp ra món khác. Tìm được <b>món mục tiêu</b> của vòng là thắng vòng đó!' },
    ],
  },
  giandiep: {
    glow: ['#btn-desc'],
    steps: [
      { sel: '#rolecard', t: '🕵️ Từ bí mật của bạn', d: 'Xem từ của mình ở đây, <b>đừng để ai nhìn trộm</b>. Đa số có cùng một từ — gián điệp thì có từ khác hoặc không có từ!' },
      { sel: '#desc-input', t: '💬 Mô tả 1 câu', d: 'Gõ mô tả từ của bạn bằng <b>1 câu</b>, đừng nói ra chính từ đó. Rõ vừa đủ để đồng đội nhận ra, mơ hồ vừa đủ để gián điệp không đoán được.' },
      { sel: '#btn-desc', t: '🗳️ Gửi rồi bỏ phiếu', d: 'Bấm <b>Gửi mô tả</b>. Nghe hết mọi người rồi bỏ phiếu loại người đáng nghi nhất!' },
    ],
  },
  haitac: {
    glow: ['.card'],
    steps: [
      { sel: '.card', t: '🏴‍☠️ Chọn lá bài', d: 'Mỗi vòng thuyền trưởng đổ 2 xúc xắc sáng/tối. Chọn 1 lá trong tay: việc <b>☀️ sáng</b> làm theo số sáng, việc <b>🌙 tối</b> theo số tối.' },
      { sel: '#act', t: '⛵ Lật bài và chạy thuyền', d: 'Lần lượt lật lá đã chọn rồi làm theo: tiến/lùi thuyền, lấy vàng, thực phẩm hay thuốc súng.' },
      { sel: '#screen-game', t: '🏆 Về cảng giàu nhất', d: 'Đua một vòng quanh đảo về cảng. Điểm = vị trí về đích + <b>vàng + kho báu − nợ</b>.' },
    ],
  },
  haithat1gia: {
    glow: ['.ht-stmt'],
    steps: [
      { sel: '#card', t: '🤥 3 câu, 1 câu giả', d: 'Đọc 3 câu kể về một người: <b>2 câu thật, 1 câu bịa</b>. Câu nào nghe sai sai nhất?' },
      { sel: '.ht-stmt', t: '👆 Chạm câu bạn nghi là giả', d: 'Chạm vào câu bạn cho là <b>câu giả</b> để chốt đáp án.' },
      { sel: '#screen-game', t: '🏆 Đoán trúng ghi điểm', d: 'Đoán đúng câu giả được điểm. Hết các bộ câu, ai nhiều điểm nhất là thắng!' },
    ],
  },
  hanabi: {
    glow: ['.hb-pcard'],
    steps: [
      { sel: '#hand', t: '🎆 Bài của bạn úp mặt', d: 'Bạn <b>không thấy bài của mình</b>, chỉ thấy bài đồng đội. Cả đội cùng xếp pháo hoa 1→5 theo từng màu.' },
      { sel: '#board', t: '💡 Gợi ý cho nhau', d: 'Tới lượt, chọn 1 việc: <b>gợi ý</b> màu/số cho đồng đội, <b>đánh</b> 1 lá, hoặc <b>bỏ</b> 1 lá lấy lại gợi ý. Chạm lá trên tay để chọn.' },
      { sel: '#screen-game', t: '🧨 Đừng làm nổ pháo', d: 'Đánh sai lá là mất 1 ngòi nổ — hết 3 ngòi là thua. Xếp đủ <b>25 lá</b> là điểm tuyệt đối!' },
    ],
  },
  hoisanquai: {
    glow: ['Thách!'],
    steps: [
      { sel: '#hand', t: '🂠 Bài trên tay', d: 'Mỗi lượt có <b>3 điểm hành động ⚡</b>: rút bài, đưa anh hùng vào đội, dùng phép, hoặc thách quái. Chạm lá để xem nó làm gì.' },
      { sel: '#mons', t: '👹 Quái đang chờ', d: 'Đủ anh hùng trong đội thì bấm <b>Thách!</b> rồi đổ xúc xắc diệt quái. Người khác có thể đánh lá cản bạn!' },
      { txt: 'Thách!', t: '🏆 Diệt 3 quái là thắng', d: 'Thắng khi <b>diệt 3 quái</b> hoặc đội đủ <b>6 hệ</b> anh hùng khác nhau.' },
    ],
  },
  honkem: {
    glow: ['#stage .card'],
    steps: [
      { sel: '#stage', t: '🔼 Hơn hay kém?', d: 'Một bên đã hiện số liệu. Bên còn lại <b>cao hơn hay thấp hơn</b>? Đọc kỹ câu hỏi ở giữa.' },
      { sel: '#stage .card', t: '👆 Chạm bên bạn đoán', d: 'Chạm vào thẻ bạn cho là <b>lớn hơn</b> (hoặc nhỏ hơn theo câu hỏi) để chốt.' },
      { sel: '#screen-game', t: '🏆 Đoán đúng liên tiếp', d: 'Đoán đúng ghi điểm và qua câu mới. Ai nhiều điểm nhất khi hết lượt là thắng!' },
    ],
  },
  huyetno: {
    glow: ['Chọn lá này'],
    steps: [
      { sel: '.bc-wrap', t: '🃏 Chọn lá bài', d: 'Đầu mỗi kỷ, chọn giữ 1 lá rồi chuyền tay còn lại cho người kế. Lá có <b>nâng cấp, chiến đấu, nhiệm vụ</b> — đọc chữ trên lá!' },
      { txt: 'Chọn lá này', t: '✔ Chốt lá', d: 'Bấm <b>Chọn lá này</b> để giữ lá đang xem. Sau đó dùng nộ 🔥 để xuất quân, hành quân, cướp bóc các tỉnh.' },
      { sel: '#panel', t: '⭐ Nhiều vinh quang nhất thắng', d: 'Thắng trận, hoàn thành nhiệm vụ và chết vinh quang ở Ragnarök đều cho <b>vinh quang ⭐</b>. Ai nhiều nhất cuối ván là thắng!' },
    ],
  },
  keobuabao: {
    glow: ['.kbb-pick'],
    steps: [
      { sel: '.kbb-pick', t: '✌️ Ra tay nào?', d: 'Chạm 1 tay để ra: <b>Kéo thắng Bao, Bao thắng Búa, Búa thắng Kéo</b>.' },
      { sel: '#kbb-picks', t: '👀 Hai bên ra cùng lúc', d: 'Đối thủ ra tay cùng lúc với bạn, không ai biết trước tay của ai. Hòa thì ra lại!' },
      { sel: '#screen-game', t: '🏆 Thắng nhiều hiệp hơn', d: 'Thắng đủ số hiệp trước đối thủ là thắng cả ván.' },
    ],
  },
  khaihoang: {
    glow: ['Đổ xúc xắc'],
    steps: [
      { sel: '#map', t: '🏠 Dựng làng đầu tiên', d: 'Chạm <b>chấm tròn</b> để dựng làng ở ngã ba 3 ô đất, rồi dựng đường nối ra. Gần ô số <b>6 và 8</b> thì hay ra tài nguyên!' },
      { txt: 'Đổ xúc xắc', wait: true, t: '🎲 Đổ xúc xắc lấy hàng', d: 'Tới lượt bấm <b>Đổ xúc xắc</b>: ô đất nào ra đúng số, làng kề ô đó nhận tài nguyên của ô.' },
      { sel: '#hand', t: '⭐ Xây để ghi điểm', d: 'Dùng gỗ, gạch, lúa, cừu, đá để xây đường, làng, thành phố và mua thẻ. Đủ <b>điểm thắng</b> trước là vô địch đảo!' },
    ],
  },
  kyquan: {
    glow: ['.hc'],
    steps: [
      { sel: '.hc', t: '🏛️ Chọn 1 lá để xây', d: 'Mỗi người 7 lá, <b>cùng lúc</b> mỗi người chọn 1 lá: xây công trình, xây kỳ quan, hoặc bán lấy 3 xu. Chạm lá để xem chi phí.' },
      { sel: '#city', t: '🧱 Thành phố của bạn', d: 'Thiếu tài nguyên thì <b>mua của hàng xóm</b> hai bên. Lá có 🔗 xây miễn phí nếu đã có lá tiền thân.' },
      { sel: '#hand', t: '⭐ Hết 3 kỷ tính điểm', d: 'Xong 1 lá thì chuyền tay bài còn lại. Cuối mỗi kỷ so <b>khiên 🛡️</b> với hàng xóm; hết 3 kỷ ai nhiều ⭐ nhất thắng!' },
    ],
  },
  lansau: {
    glow: ['#ls-in'],
    steps: [
      { sel: '#stage', t: '🤿 Câu hỏi đây', d: 'Đọc câu hỏi và gõ <b>một đáp án đúng</b> bất kỳ. Đáp án càng ít người nghĩ tới càng tốt!' },
      { sel: '#ls-in', t: '⌨️ Gõ đáp án', d: 'Gõ đáp án của bạn vào ô này rồi bấm <b>Gửi đáp án</b> trước khi hết giờ.' },
      { sel: '#screen-game', t: '🌊 Càng hiếm lặn càng sâu', d: 'Đáp án <b>càng hiếm</b> càng lặn sâu ghi nhiều điểm. Trùng đáp án với người khác thì điểm bị chia!' },
    ],
  },
  lay6: {
    glow: ['.l6-card'],
    steps: [
      { sel: '#hand', t: '🐂 Chọn 1 lá úp', d: 'Mọi người <b>cùng lúc</b> chọn 1 lá trên tay. Lá số nhỏ thì an toàn, số lớn dễ phải hốt dãy!' },
      { sel: '#rows', t: '🃏 Xếp vào 4 dãy', d: 'Lá lật ra xếp vào dãy có <b>số cuối gần nhất mà vẫn nhỏ hơn</b> lá của bạn. Là lá thứ 6 của dãy, hoặc nhỏ hơn mọi dãy, là phải <b>hốt cả dãy</b>.' },
      { sel: '#screen-game', t: '🏆 Ít đầu bò nhất thắng', d: 'Hết 10 lá, ai hốt <b>ít đầu bò 🐂 nhất</b> là thắng. Đừng tham lá to quá nhé!' },
    ],
  },
  lieng: {
    glow: ['.btn.call'],
    steps: [
      { sel: '#my-area', t: '🃏 Bài của bạn', d: 'Bạn có 3 lá: <b>Liêng</b> (3 lá giống nhau) > <b>Sáp</b> (dãy liên tiếp) > <b>Ảnh</b> (3 lá hình) > tính điểm.' },
      { sel: '.btn.call', wait: true, t: '🪙 Tố, Theo hay Bỏ', d: 'Tới lượt cược: <b>Tố</b> nâng mức, <b>Theo</b> bằng mức hiện tại, <b>Bỏ</b> để rút lui mất tiền đã cược.' },
      { sel: '#seats', t: '🏆 Hốt gà', d: 'Còn lại một mình hoặc bài cao nhất khi lật là <b>hốt cả gà</b> giữa bàn!' },
    ],
  },
  loandau: {
    glow: ['Đánh lá này'],
    steps: [
      { sel: '.char', t: '🐯 Chọn nhân vật', d: 'Chạm nhân vật bạn muốn cầm — mỗi con có <b>sức đánh và chiêu riêng</b> ghi trên thẻ.' },
      { sel: '#hand', t: '🃏 Đánh lá trên tay', d: 'Đầu lượt rút bài, chạm lá muốn đánh rồi bấm <b>Đánh lá này</b>, chọn mục tiêu nếu lá yêu cầu.' },
      { txt: 'Đánh lá này', wait: true, t: '🏆 Hạ hết đối thủ', d: 'Đánh cho đối thủ <b>hết máu</b> để loại họ. Người sống sót cuối cùng trong hầm ngục là thắng!' },
    ],
  },
  loto: {
    glow: ['KINH!'],
    steps: [
      { sel: '#ticket', t: '🎫 Vé của bạn', d: 'Quản trò lần lượt bốc và rao số. Vé bạn có số đó thì <b>chạm vào ô số</b> để đặt hạt lên.' },
      { sel: '.cell', t: '🔢 Dò số cho kỹ', d: 'Chạm đúng ô số vừa rao. Số đã qua xem lại ở bảng số, đừng để sót số của mình!' },
      { txt: 'KINH!', wait: true, t: '🎉 Đủ hàng thì KINH!', d: 'Đủ <b>5 số trên một hàng ngang</b> thì bấm <b>KINH!</b> ngay. Kinh mà chưa đủ số là bị phạt đó!' },
    ],
  },
  loveletter: {
    glow: ['#hand'],
    steps: [
      { sel: '#hand', t: '💌 Bài trên tay', d: 'Bạn giữ 1 lá, đầu lượt rút thêm 1 lá rồi <b>đánh 1 lá</b> và làm theo chữ trên lá đó. Chạm lá để đánh.' },
      { sel: '#players', t: '🎯 Chọn mục tiêu', d: 'Nhiều lá bắt chọn người để đoán bài, so bài hoặc loại họ. Đọc kỹ hiệu ứng trước khi đánh!' },
      { sel: '#screen-game', t: '🏆 Gửi thư tới Công chúa', d: 'Người cuối cùng còn trong vòng, hoặc lá cao nhất khi hết bộ bài, được <b>dấu Yêu</b>. Đủ số dấu cần thiết là thắng!' },
    ],
  },
};
