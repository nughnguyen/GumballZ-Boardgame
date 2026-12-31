// 🧭 Dữ liệu hướng dẫn trong ván – lô D (dùng bởi shared/ui/ingame-guide.js, gộp vào STEPS).
// steps: [{sel|txt, t: tiêu đề, d: chữ ngắn}] – chỉ từng chỗ cần bấm cho người lần đầu.
// glow: selector hoặc chữ của nút hành động chính (sáng lên khi tới lượt). ownTour: game đã có tour riêng.
export const STEPS_D = {
  sansao: {
    glow: ['Giữ tay', 'Diễn'],
    steps: [
      { txt: 'Giữ tay', t: '🔄 Xoay tay bài?', d: 'Đầu vòng <b>không được xếp lại bài</b>, chỉ được giữ nguyên hoặc xoay cả tay 180° để đổi số. Chọn xong bấm <b>Giữ tay</b>.' },
      { sel: '#hand', t: '🎤 Diễn hoặc Săn', d: 'Chạm các lá <b>liền nhau</b> cùng số hoặc số liên tiếp rồi bấm <b>Diễn</b> cho mạnh hơn cụm trên bàn, hoặc <b>Săn</b> 1 lá ở đầu cụm của người khác về tay.' },
      { sel: '#stage', t: '⭐ Ăn cụm cũ', d: 'Diễn thắng thì bạn <b>ăn cụm cũ</b>, mỗi lá +1 điểm. Hết bài trên tay là vòng kết thúc!' },
    ],
  },
  scrabble: {
    glow: ['#btn-confirm-place'],
    steps: [
      { sel: '#rack', t: '🔤 Khay chữ của bạn', d: 'Bạn có <b>7 chữ</b> trên khay. Chạm 1 chữ rồi chạm ô trên bàn để xếp thành từ.' },
      { sel: '#board', t: '🧩 Xếp từ nối nhau', d: 'Từ mới phải <b>nối với chữ đã có</b> trên bàn như ô chữ. Ô màu là ô thưởng nhân điểm chữ/từ!' },
      { sel: '#btn-confirm-place', t: '✅ Đặt từ', d: 'Xếp xong bấm <b>Đặt từ</b> để chốt. Bí quá thì <b>Đổi chữ</b> hoặc <b>Bỏ lượt</b>. Dùng hết 7 chữ một lượt được <b>Bingo +50</b>!' },
    ],
  },
  scribble: {
    glow: ['#g-input', '#g-board'],
    steps: [
      { sel: '#g-board', t: '🎨 Tới lượt vẽ', d: 'Hoạ sĩ chọn 1 trong 3 từ rồi <b>vẽ lên bảng này</b> cho cả bọn đoán. Không được viết chữ lên tranh nha!' },
      { sel: '#g-input', t: '💬 Gõ đáp án ở đây', d: 'Không phải hoạ sĩ thì gõ từ bạn đoán vào <b>khung chat</b> này. Sai 1 ký tự sẽ hiện “Gần đúng rồi!” — đoán càng nhanh càng nhiều điểm.' },
      { sel: '#g-hint', t: '💡 Gợi ý số chữ', d: 'Chỗ này hiện <b>số chữ cái</b> của từ bí mật và gợi ý dần theo thời gian.' },
    ],
  },
  skull: {
    glow: ['#hand'],
    steps: [
      { sel: '#hand', t: '🌹 Đặt đĩa úp', d: 'Bạn có <b>3 hoa hồng + 1 đầu lâu</b>. Chạm 1 đĩa để đặt úp lên thảm — chỉ mình bạn biết nó là gì, bluff cho khéo!' },
      { sel: '#players', t: '💰 Ra giá', d: 'Khi có người mở giá, cả bàn <b>ra giá</b> số đĩa mình dám lật mà không trúng đầu lâu. Giá cao nhất phải lật đủ số đó, bắt đầu từ đĩa của mình.' },
      { sel: '#status', t: '🏆 2 điểm là thắng', d: 'Lật đủ toàn hoa hồng được <b>1 điểm</b>, đủ 2 điểm thắng trận. Trúng đầu lâu là mất 1 đĩa!' },
    ],
  },
  soidongco: {
    glow: ['#btn-bid', '#btn-wolf'],
    steps: [
      { sel: '#players', t: '🐺 Bài trên trán mọi người', d: 'Bạn thấy lá của <b>mọi người</b> nhưng không thấy lá của mình. Cộng thử các lá đang thấy, lá của bạn thường tầm <b>3–5</b> nữa.' },
      { sel: '#controls', t: '🗣️ Hô số cao hơn', d: 'Tới lượt, nhập số đoán <b>tổng tất cả các lá</b> ít nhất là bấy nhiêu rồi bấm <b>Hô số</b> — phải <b>cao hơn</b> số người trước hô. Nút +1/+2/+5 cho nhanh.' },
      { sel: '#btn-wolf', t: '🌙 Hô SÓI bắt người hô lố', d: 'Nghĩ người trước hô lố thì bấm <b>SÓI!</b> để lật bài: tổng nhỏ hơn số hô thì người hô mất mạng, không thì bạn mất. Cẩn thận lá <b>❓ 🌙 ✖2</b>!' },
    ],
  },
  solitaire: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '🃏 Xếp cột đỏ – đen', d: 'Chạm lá bài rồi chạm chỗ muốn đặt: xếp <b>giảm dần, xen màu đỏ – đen</b>. Bấm chồng bài úp góc trên trái để lật lá mới.' },
      { sel: '#btn-safe', t: '⤴️ Lên đích', d: 'Đưa cả 52 lá lên <b>4 chồng đích</b> theo chất, từ A tới K. Nút này tự đưa các lá an toàn lên đích giúp bạn.' },
      { sel: '#btn-hint', t: '💡 Bí thì xin gợi ý', d: 'Không thấy nước đi? Bấm <b>Gợi ý</b> hoặc <b>Hoàn tác</b> đi lại nước trước.' },
    ],
  },
  splendor: {
    glow: ['#bank', 'Xác nhận'],
    steps: [
      { sel: '#bank', t: '💎 Lấy đá quý', d: 'Tới lượt, chạm đá ở ngân hàng: lấy <b>3 đá khác màu</b> hoặc <b>2 đá cùng màu</b> (khi chồng còn từ 4), rồi bấm Xác nhận.' },
      { sel: '#table', t: '🃏 Mua thẻ phát triển', d: 'Đủ đá thì chạm 1 thẻ trên bàn để <b>mua</b>. Thẻ cho điểm và giảm giá vĩnh viễn cho các lần mua sau.' },
      { sel: '#nobles', t: '👑 Đón quý tộc', d: 'Đủ số thẻ theo yêu cầu là quý tộc tự ghé thăm, +3 điểm. Ai đạt <b>15 điểm</b> trước thì thắng!' },
    ],
  },
  spyfall: {
    glow: ['#btn-role', 'Hỏi'],
    steps: [
      { sel: '#btn-role', t: '👁 Xem thẻ của bạn', d: 'Bấm để xem <b>địa điểm + vai trò</b> bí mật của mình. Nếu thẻ ghi gián điệp thì bạn không biết địa điểm — phải nghe ngóng mà đoán!' },
      { sel: '#ask-panel', t: '❓ Hỏi đáp lẫn nhau', d: 'Lần lượt hỏi nhau về địa điểm. Người thường trả lời khéo để <b>không lộ địa điểm</b> cho gián điệp, mà vẫn chứng minh mình biết.' },
      { sel: '#seats', t: '🗳️ Bỏ phiếu tìm gián điệp', d: 'Nghi ai thì <b>bỏ phiếu</b> buộc tội. Gián điệp đoán đúng địa điểm trước là lật kèo thắng ngay!' },
    ],
  },
  sudoku: {
    glow: ['#pad'],
    steps: [
      { sel: '#grid', t: '🔢 Chọn 1 ô trống', d: 'Chạm vào ô trống muốn điền. Mỗi hàng, cột và khối 3×3 phải đủ số <b>1–9, mỗi số 1 lần</b>.' },
      { sel: '#pad', t: '⌨️ Bấm số ở đây', d: 'Bấm số trên bàn phím này để điền. Đúng hiện xanh, sai nhấp nháy đỏ — <b>sai 3 lần là thua</b>!' },
      { sel: '#btn-notes', t: '✏️ Ghi chú nháp', d: 'Bật <b>Ghi chú</b> để ghi số khả nghi nhỏ trong ô, đỡ phải nhớ trong đầu.' },
    ],
  },
  sushigo: {
    glow: ['#hand'],
    steps: [
      { sel: '#hand', t: '🍣 Chọn 1 lá sushi', d: 'Chạm 1 lá trên tay để đặt xuống. Mọi người chọn cùng lúc, xong <b>chuyền cả tay bài</b> cho người kế bên — nhớ mình đã cho đi gì nhé!' },
      { sel: '#players', t: '🍤 Gom bộ ăn điểm', d: 'Tempura cần <b>đôi</b>, Sashimi cần <b>bộ 3</b>, Há cảo càng nhiều càng ngon, Maki tranh nhau nhiều nhất. Wasabi đặt trước Nigiri để nhân 3!' },
      { sel: '#scores', t: '🍮 Giữ Pudding', d: 'Chơi 3 vòng. <b>Pudding</b> giữ tới cuối trận: nhiều nhất được cộng điểm, ít nhất bị trừ!' },
    ],
  },
  tala: {
    glow: ['Bốc nọc', 'Đánh'],
    steps: [
      { sel: '#hand', t: '🃏 Gom phỏm', d: 'Phỏm là <b>3–4 lá cùng số</b> hoặc <b>3 lá liên tiếp cùng chất</b>. Lá lẻ còn lại càng ít điểm càng tốt.' },
      { sel: '#tbl', t: '🍽️ Ăn hoặc bốc', d: 'Tới lượt: <b>ăn</b> lá người trước vừa đánh nếu ghép được phỏm, không thì bấm <b>Bốc nọc</b>. Lá đã ăn phải giữ trong phỏm, không đánh đi được.' },
      { txt: 'Đánh', t: '🎉 Đánh 1 lá', d: 'Chọn lá thừa rồi bấm <b>Đánh</b> để kết thúc lượt. Gom hết bài thành phỏm là <b>Ù</b>!' },
    ],
  },
  tamquoc: {
    glow: ['Kết thúc'],
    steps: [
      { sel: '#hand', t: '⚔️ Chạm lá để ra bài', d: 'Tới lượt bạn, chạm lá trên tay: <b>Sát</b> để đánh người khác (họ cần <b>Né</b>), <b>Đào</b> để hồi máu, cẩm nang và trang bị tuỳ lá.' },
      { sel: '#prompt', t: '🎭 Thân phận bí mật', d: 'Ngoài Chúa công, không ai biết ai là <b>Trung thần, Phản tặc hay Nội gián</b>. Đừng đánh nhầm phe mình!' },
      { sel: '#me', t: '❤️ Máu và trang bị', d: 'Thẻ này là võ tướng của bạn: máu, kỹ năng, trang bị. Hết bài muốn dùng thì bấm <b>Kết thúc lượt</b> — bài thừa quá số máu sẽ phải bỏ bớt.' },
    ],
  },
  tetris: {
    glow: ['#btn-drop'],
    steps: [
      { sel: '#tt-well', t: '🧱 Xếp khối rơi', d: 'Khối rơi xuống liên tục: xếp thành <b>hàng ngang đầy</b> để xoá hàng ghi điểm. Xoá 4 hàng 1 lúc là Tetris — ngon nhất!' },
      { sel: '#tt-touch', t: '🎮 Nút điều khiển', d: '◀ ▶ di chuyển, <b>⟳ Xoay</b> khối, ▼ rơi mềm, <b>⤓ Thả nhanh</b> xuống đáy. Trên máy tính dùng phím mũi tên + Space.' },
      { sel: '#btn-hold', t: '📥 Giữ khối', d: 'Khối đang rơi chưa hợp? Bấm <b>Giữ</b> cất vào ô giữ, lấy khối đã giữ ra dùng — mỗi khối chỉ giữ được 1 lần.' },
    ],
  },
  thapdongho: {
    glow: ['#btn-confirm', '#btn-yes', '#btn-nom'],
    steps: [
      { sel: '#msg', t: '🌙 Đọc tin của bạn', d: 'Máy làm quản trò. Ban đêm từng vai được gọi dậy xem tin riêng — bạn có <b>vai và khả năng riêng</b>, kể cả phe Thiện. Nhớ kỹ tin mình nhận!' },
      { sel: '#arena', t: '🗣️ Ban ngày thảo luận', d: 'Chạm vào người chơi để chọn khi cần. Cả thị trấn bàn bạc tìm <b>Tiểu quỷ</b> — nhưng có người nói dối, và tin nhận được có thể sai!' },
      { sel: '#acts', t: '⚖️ Đề cử và bỏ phiếu', d: 'Đề cử người nghi là quỷ rồi cả bàn <b>bỏ phiếu</b> xử tử. Người chết vẫn được nói và còn 1 phiếu. Giết đúng quỷ là phe Thiện thắng!' },
    ],
  },
  thathaythach: {
    glow: ['THẬT', 'THÁCH'],
    steps: [
      { sel: '#acts', t: '💬 Thật hay 🔥 Thách?', d: 'Tới lượt ai, người đó chọn <b>THẬT</b> để trả lời thật lòng, hoặc <b>THÁCH</b> để làm một thử thách nhỏ. Bí quá chọn 🎲 Ngẫu nhiên.' },
      { sel: '#stage', t: '✅ Làm xong bấm Xong rồi', d: 'Câu hỏi/thử thách hiện ở đây. Làm xong bấm <b>Xong rồi</b>, cả phòng làm trọng tài. Được <b>Đổi câu</b> 1 lần, hoặc <b>Bỏ qua</b> vài lượt.' },
    ],
  },
  tictactoe: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '❌ Chạm ô để đánh', d: 'Bàn 3×3: chạm 1 ô trống để đặt quân của bạn. <b>X đi trước</b>, O đi sau.' },
      { sel: '#seats', t: '🏆 3 quân liên tiếp', d: 'Xếp được <b>3 quân thẳng hàng</b> ngang, dọc hoặc chéo là thắng. Chặn đường của đối thủ kẻo thua oan!' },
    ],
  },
  tienlen: {
    glow: ['#btn-play'],
    steps: [
      { sel: '#hand', t: '🃏 Chọn bài để đánh', d: 'Chạm lá bài, game gợi ý bộ ghép được (đôi, sám, sảnh…). Bộ của bạn phải <b>cùng kiểu và lớn hơn</b> bộ trên bàn. Lá <b>2 là heo</b> — lớn nhất!' },
      { sel: '#btn-play', t: '▶ Bấm Đánh', d: 'Chọn xong bấm <b>Đánh</b>. Không chặn được thì <b>Bỏ lượt</b>. Cẩn thận: tứ quý và đôi thông <b>chặt được heo</b>!' },
      { sel: '#pile', t: '🐷 Bài trên bàn', d: 'Đây là bộ đang cần chặn. Ai đánh hết 13 lá trước là <b>về nhất</b> — đừng để thối heo cuối ván!' },
    ],
  },
  totom: {
    glow: ['Bốc 1 lá', 'Đánh lá này'],
    steps: [
      { sel: '#hand', t: '🀄 Xếp phu', d: 'Gom bài thành <b>phu</b>: phu dọc (cùng chất, số liên tiếp), phu bí (cùng số, 3 chất), phu yêu. Xếp hết 21 lá thành phu + có lưng là <b>ù</b>!' },
      { sel: '#board', t: '🎴 Bốc hoặc ăn', d: 'Tới lượt bấm <b>Bốc 1 lá từ nọc</b>, hoặc ăn lá ở cửa nếu ghép được phu. Có 3 lá giống nhau thì hô <b>Chíu</b>!' },
      { sel: '#players', t: '🗑 Đánh lá thừa', d: 'Cuối lượt chọn lá không vào phu nào rồi bấm <b>Đánh lá này</b>. Hết nọc mà chưa ai ù thì hoà.' },
    ],
  },
  traimuadong: {
    glow: ['#crisis', '#actions'],
    steps: [
      { sel: '#crisis', t: '🚨 Khủng hoảng vòng này', d: 'Trại cần đủ lá <b>đúng loại</b> góp úp mặt. Chọn lá trên tay rồi bấm <b>Góp úp</b> trong lượt của bạn.' },
      { sel: '#hand', t: '🃏 Bài và mục tiêu bí mật', d: 'Bài trên tay + <b>mục tiêu bí mật</b> chỉ mình bạn thấy. Sống sót hết mùa đông và xong mục tiêu là thắng!' },
      { sel: '#actions', t: '🎲 Tiêu xúc xắc', d: '🔎 lục đồ, 🧱 xây rào, ⚔️ chống zombie, 🤲 chia sẻ. Cuối vòng còn <b>bỏ phiếu trục xuất</b> kẻ đáng ngờ!' },
    ],
  },
  tusac: {
    glow: ['Đánh', 'Tới!'],
    steps: [
      { sel: '#hand', t: '🀄 Gom bài thành bộ', d: 'Bộ bài 4 màu, quân như cờ tướng. Gom thành <b>đôi, lẻ (Tướng-Sĩ-Tượng / Xe-Pháo-Mã), khạp, quằn</b> — hết lá rác là <b>tới</b>!' },
      { sel: '#pile', t: '🍽️ Ăn lá người trước', d: 'Lá vừa đánh ra ghép được bộ với bài bạn thì <b>ăn</b> về, không thì bốc nọc. Ăn đôi/khui khạp phải mở ra cho cả bàn thấy.' },
      { sel: '#mine', t: '🎉 Đếm lệnh', d: 'Mỗi bộ có số <b>lệnh</b> riêng. Tới được thì ăn xu bằng số lệnh của mình từ mỗi người — bộ càng xịn càng nhiều lệnh!' },
    ],
  },
  typhu: { ownTour: true, glow: ['#rollfab'] },
  uno: {
    glow: ['Rút bài', 'UNO!'],
    steps: [
      { sel: '#discard', t: '🎴 Lá trên bàn', d: 'Đánh lá <b>cùng màu</b> hoặc <b>cùng số/ký hiệu</b> với lá trên cùng này. Lá Đổi màu đánh lúc nào cũng được.' },
      { sel: '#hand', t: '🂠 Chạm lá để đánh', d: 'Lá hợp lệ sẽ <b>nổi lên</b> — chạm vào để đánh. Lá đặc biệt cấm lượt, đảo chiều, bắt rút thêm!' },
      { txt: 'Rút bài', t: '🚨 Không có bài đánh?', d: 'Bấm <b>Rút bài</b>. Còn 2 lá nhớ bấm <b>UNO!</b> trước khi đánh lá áp chót, kẻo bị bắt lỗi phạt rút bài!' },
    ],
  },
  upmo: {
    glow: ['Bốc bài', 'KHUI!'],
    steps: [
      { sel: '#hand', t: '👀 Xem trộm 2 lá', d: 'Bạn có 4 lá úp, chỉ được <b>xem trộm 2 lá</b> đầu vòng — nhớ kỹ số của chúng! Mục tiêu: tổng 4 lá càng thấp càng tốt.' },
      { sel: '#mid', t: '🂠 Bốc rồi đổi', d: 'Mỗi lượt bốc 1 lá: <b>đổi</b> vào bài của bạn, hoặc bỏ đi. Lá 7–8 cho dòm bài, 9–10 cho đổi mù với người khác!' },
      { txt: 'KHUI!', t: '📣 Tự tin thì KHUI!', d: 'Thấy tổng mình thấp nhất bàn thì hô <b>KHUI!</b> để chốt vòng. Đoán sai là bị phạt điểm nặng!' },
    ],
  },
  vetruyentin: {
    glow: ['#btn-submit-draw', '#btn-submit-guess'],
    steps: [
      { sel: '#vt-word', t: '📖 Từ trong sổ của bạn', d: 'Mỗi người có 1 quyển sổ bắt đầu bằng từ bí mật. Lượt vẽ: nhìn từ này rồi <b>vẽ nó ra</b> — không được viết chữ!' },
      { sel: '#vt-canvas', t: '🎨 Vẽ ở đây', d: 'Vẽ bằng chuột hoặc chạm, có 6 màu + 3 cỡ cọ, Undo và Xoá hết. Vẽ xong bấm <b>Nộp bức vẽ</b>, sổ chuyền sang trái.' },
      { sel: '#vt-tools', t: '🔄 Đoán rồi lại vẽ', d: 'Lượt đoán: nhìn bức vẽ người trước để lại, gõ từ bạn nghĩ. Hết ván lật sổ xem cả chuỗi <b>tam sao thất bản</b> thành gì!' },
    ],
  },
  vuadaulau: {
    glow: ['#acts'],
    steps: [
      { sel: '#acts', t: '🎯 Cược trước, đánh sau', d: 'Đầu mỗi vòng, bấm số ván bạn đoán mình sẽ ăn. <b>Đoán trúng mới có điểm</b>, đoán sai bị trừ — đừng tham!' },
      { sel: '#hand', t: '🏴‍☠️ Đánh theo chất dẫn', d: 'Có lá cùng chất với lá đầu ván thì phải đánh theo. <b>Cờ đen</b> là chất chủ mạnh nhất; hải tặc, Tiên cá, Vua Đầu Lâu còn mạnh hơn nữa!' },
      { sel: '#tbl', t: '💀 Ăn ván trên bàn', d: 'Lá mạnh nhất ăn cả ván. Vòng sau chia nhiều lá hơn vòng trước, tới vòng 10 là 10 lá. Ai nhiều điểm nhất làm <b>Vua Đầu Lâu</b>!' },
    ],
  },
  vuatiengviet: {
    glow: ['Đoán'],
    steps: [
      { sel: '#board', t: '🔀 Chữ bị xáo trộn', d: 'Một từ hoặc câu ca dao bị <b>xáo hết chữ cái</b>. Sắp xếp lại trong đầu xem nó là từ gì!' },
      { txt: 'Đoán', t: '👑 Đoán nhanh thắng vòng', d: 'Gõ đáp án rồi bấm <b>Đoán</b> — ai đoán đúng <b>trước</b> thì thắng vòng. Từ càng dài điểm càng cao, 7 vòng mỗi trận.' },
      { sel: '#stage', t: '⏱️ Đua với cả phòng', d: 'Đồng hồ và gợi ý hiện ở đây. Chậm tay là người khác cướp mất vòng!' },
    ],
  },
  wavelength: {
    glow: ['#btn-ready', '#btn-lock'],
    steps: [
      { sel: '#wl-spectrum-area', t: '🌈 Thang đo bí mật', d: 'Một vị trí bí mật nằm đâu đó trên thang giữa hai đầu đối lập. Nhà ngoại cảm thấy vị trí rồi đưa <b>1 gợi ý ngắn</b>.' },
      { txt: 'Xem vị trí bí mật', t: '🎯 Nhà ngoại cảm', d: 'Tới lượt bạn làm nhà ngoại cảm: bấm <b>Xem vị trí bí mật</b>, rồi gõ gợi ý chỉ đúng tới chỗ đó — gần đầu “Nóng” thì gợi ý “Nước sôi”!' },
      { sel: '#btn-lock', t: '📍 Đặt mốc rồi chốt', d: 'Người đoán kéo mốc tới chỗ mình nghĩ, xong bấm <b>Chốt mốc</b>. Đặt càng sát vị trí bí mật càng nhiều điểm!' },
    ],
  },
  wordle: {
    glow: ['#kb'],
    steps: [
      { sel: '#board', t: '🟩 Đoán từ 5 chữ', d: 'Bạn có <b>6 lượt</b> đoán 1 từ tiếng Việt 5 chữ cái không dấu. Mỗi lượt đoán xong, từng chữ sẽ đổi màu.' },
      { sel: '#kb', t: '⌨️ Gõ trên bàn phím này', d: 'Gõ chữ rồi bấm <b>⏎ Đoán</b>. 🟩 xanh = đúng chỗ, 🟨 vàng = có trong từ nhưng sai chỗ, ⬜ xám = không có.' },
    ],
  },
  xepkeo: {
    glow: ['#xc-boards'],
    steps: [
      { sel: '#xc-boards', t: '🍬 Đổi chỗ 2 kẹo', d: 'Bấm 1 kẹo rồi bấm kẹo kề bên để đổi chỗ, tạo <b>hàng 3 kẹo cùng loại</b> trở lên cho nổ tung lấy điểm. Đổi không tạo hàng thì kẹo đổi lại, không mất lượt.' },
      { sel: '#screen-game', t: '💥 Nổ dây chuyền', d: 'Hàng 4 nổ cả hàng, hàng 5 nổ toàn bộ kẹo cùng loại. Kẹo rơi xuống tạo hàng mới là <b>dây chuyền nhân điểm</b> — đạt mục tiêu trong số lượt cho phép nhé!' },
    ],
  },
  xidach: {
    glow: ['Chốt cược', 'Rút'],
    steps: [
      { sel: '#actions', t: '🪙 Đặt cược trước', d: 'Bấm đồng chip để cộng tiền cược rồi bấm <b>Chốt cược</b>. Chip ảo chơi vui thôi, hết chip bấm “Xin mẹ thêm chip” là có lại vốn.' },
      { sel: '#me', t: '🃏 Rút hay dằn?', d: 'Bài của bạn và điểm tự tính ở đây. <b>Rút</b> thêm lá để gần 21 hơn, <b>Dằn</b> để dừng. Quá 21 là quắc — thua ngay!' },
      { sel: '#dealer', t: '👑 Đấu với nhà cái', d: 'Bạn đấu riêng với <b>nhà cái</b>, không đấu với người chơi khác. Ai gần 21 hơn mà không quá thì thắng.' },
    ],
  },
  xiecthu: {
    glow: ['Xong lượt'],
    steps: [
      { sel: '#board', t: '🎪 Sân khấu 6 ô', d: 'Mỗi đêm bộ thú của bạn được xào và lật vào <b>6 ô sân khấu</b>. Cộng ⭐ của các thú ngửa, tính cả khả năng ✦ khi đứng cạnh nhau.' },
      { sel: '#market', t: '🛒 Đi chợ thuê thú', d: 'Tới lượt đi chợ: chạm thú ở chợ để <b>thuê</b> về bộ của mình, hoặc mời bớt thú dở đi. Thú xịn cho nhiều ⭐ và khả năng mạnh!' },
      { txt: 'Xong lượt', t: '⭐ Đua tới 30 sao', d: 'Xong việc bấm <b>Xong lượt</b>. Ai diễn được <b>30⭐</b> trong một đêm thì cả bàn diễn đêm cuối — đêm cuối ai nhiều ⭐ nhất thắng!' },
    ],
  },
  xito: {
    glow: ['#act-call', '#act-check'],
    steps: [
      { sel: '#my-area', t: '🃏 2 lá tẩy của bạn', d: 'Chỉ mình bạn thấy 2 lá này. Ghép với <b>5 lá chung</b> giữa bàn thành tay bài 5 lá mạnh nhất.' },
      { sel: '#community', t: '🎴 Lá chung lật dần', d: 'Flop lật 3 lá, Turn 1 lá, River 1 lá — mỗi vòng lật xong là một vòng <b>cược</b>.' },
      { sel: '#seats', t: '🔥 Theo, Tố hay Bỏ', d: 'Tới lượt: <b>Theo</b> để ở lại, <b>Tố</b> để nâng cược dọa người khác, <b>Bỏ</b> nếu bài yếu. Dọa cho mọi người Bỏ hết là thắng luôn, khỏi lật bài!' },
    ],
  },
  xuyenviet: {
    glow: ['#market', 'Giữ các vé'],
    steps: [
      { sel: '#market', t: '🎴 Bốc thẻ toa', d: 'Mỗi lượt chọn 1 việc. Bốc thẻ: chạm <b>2 thẻ toa</b> đang ngửa hoặc chồng úp. Lấy đầu máy 🚂 đang ngửa thì chỉ được 1 thẻ đó.' },
      { sel: '#map', t: '🚂 Xây tuyến đường sắt', d: 'Đủ thẻ cùng màu với tuyến thì chạm <b>tuyến đang nháy</b> trên bản đồ để xây. Tuyến càng dài điểm càng cao, đầu máy thay được mọi màu.' },
      { sel: '#hand', t: '🎫 Vé đích bí mật', d: 'Thẻ toa và vé đích của bạn ở đây. Nối xong hai thành phố trên vé được cộng điểm, không xong bị <b>trừ điểm</b> — đừng tham vé khó!' },
    ],
  },
};
