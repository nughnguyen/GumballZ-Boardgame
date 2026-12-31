// 🧭 Dữ liệu hướng dẫn trong ván – lô C (dùng bởi shared/ui/ingame-guide.js).
// steps: [{sel|txt, t: tiêu đề, d: chữ ngắn}] – chỉ từng chỗ cần bấm cho người lần đầu.
// glow: selector hoặc chữ của nút hành động chính (sáng lên khi tới lượt).
export const STEPS_C = {
  macarong: {
    glow: ['.pile'],
    steps: [
      { sel: '.pile', t: '🦇 Bốc 1 lá', d: 'Tới lượt bạn, bấm <b>chồng bài</b> để bốc 1 lá. Rồi bỏ luôn lá đó, hoặc đổi vào hàng của mình (lá bị thay sẽ bị bỏ).' },
      { sel: '.slot.me', t: '🌃 5 lá đối 5 khu phố', d: 'Hàng của bạn có 5 lá úp, mỗi lá đối mặt 1 khu phố. Lá bị bỏ kích hoạt <b>hiệu ứng theo số</b> — bấm 📜 để xem.' },
      { sel: '#screen-game', t: '🧛 Thắng thế nào?', d: 'So bài từng khu: màu chủ 👑 thắng mọi màu, còn lại số lớn hơn thắng. Dracula biến đủ <b>4 dân 1 khu</b> hoặc sống qua đêm 5; Van Helsing làm Dracula mất hết <b>12 giọt máu</b>.' },
    ],
  },
  masoi: {
    glow: ['#act-body .btn.pri', '.seat.can'],
    steps: [
      { sel: '#mycard', t: '🎭 Vai bí mật của bạn', d: '<b>Bấm giữ</b> lá này để xem vai, thả tay là úp lại. Đừng để ai nhìn thấy!' },
      { sel: '#seats', t: '👉 Chạm vào người chơi', d: 'Ban đêm tới vai bạn thì dòng nhắc trên cùng bảo việc cần làm — chạm vào người để <b>chọn mục tiêu</b>. Ban ngày chạm để chỉ điểm rồi bỏ phiếu treo cổ.' },
      { sel: '#screen-game', t: '🐺 Hai phe', d: 'Dân thắng khi <b>hết Sói</b> còn sống. Sói thắng khi số Sói <b>bằng hoặc hơn</b> số người còn lại. Cãi và suy luận là chính!' },
    ],
  },
  mastermind: {
    glow: ['#btn-setup-done', 'Đoán'],
    steps: [
      { sel: '.mm-pal', t: '🔴 Đặt mã bí mật', d: 'Chọn 4 chốt màu làm mã của bạn (màu lặp lại thoải mái), rồi bấm <b>✅ Xong</b>. Đối thủ không thấy mã này đâu.' },
      { sel: '#btn-setup-done', t: '🎯 Rồi đoán mã đối thủ', d: 'Tới lượt mình, xếp 4 chốt rồi bấm <b>✅ Đoán</b>. ⚫ đen = đúng màu đúng chỗ, ⚪ trắng = đúng màu sai chỗ.' },
      { sel: '#screen-game', t: '🏆 Đoán ra trước thì thắng', d: 'Đủ <b>4 chốt đen</b> là thắng ngay. Mỗi người tối đa 10 lượt đoán — suy luận từ phản hồi từng lượt nhé!' },
    ],
  },
  matchu: {
    glow: ['.mc-tile.free'],
    steps: [
      { sel: '.mc-tile.free', t: '🀄 Bấm 2 quân giống nhau', d: 'Chỉ gỡ được quân <b>trống</b>: không bị đè lên trên và hở trái hoặc phải. Quân đang sáng là quân gỡ được.' },
      { sel: '#btn-hint', t: '💡 Kẹt thì xin gợi ý', d: 'Hoa ghép với Hoa bất kỳ, Mùa ghép với Mùa bất kỳ. Hết nước thì dùng <b>Gợi ý</b> hoặc <b>Xào bài</b> (có giới hạn lượt).' },
      { sel: '#screen-game', t: '🐢 Gỡ sạch 144 quân', d: 'Gỡ từng cặp cho tới khi bàn trống trơn là thắng. Ưu tiên cặp mở khóa nhiều quân bị đè bên dưới!' },
    ],
  },
  matdanh: {
    glow: ['.wc'],
    steps: [
      { sel: '#clue', t: '🎩 Nghe gợi ý của Chỉ huy', d: 'Chỉ huy gợi ý <b>1 từ + 1 số</b> (vd «biển 3» = 3 từ liên quan tới biển). Chỉ Chỉ huy mới thấy bản đồ bí mật.' },
      { sel: '.wc', t: '🔍 Chạm từ để đoán', d: 'Chạm vào từ bạn đoán là của đội mình rồi bấm <b>Lật</b>. Trúng đội mình được đoán tiếp, trúng dân thường hay đội bạn thì hết lượt.' },
      { sel: '#screen-game', t: '💀 Né sát thủ!', d: 'Đội nào tìm hết mật danh của mình trước thì thắng — nhưng lật trúng <b>sát thủ</b> là thua ngay lập tức.' },
    ],
  },
  matthu: {
    glow: ['#btn-clue', '.mt-card'],
    steps: [
      { sel: '#clue-box', t: '📨 Gợi ý 1 từ + 1 số', d: 'Mật vụ ra gợi ý, vd «BIỂN — 2» nghĩa là 2 lá phe mình liên quan tới biển. Điệp viên bấm vào lá để đoán.' },
      { sel: '.mt-card', t: '🕵️ Bấm lá để đoán', d: 'Đoán trúng lá phe mình được đoán tiếp. Trúng dân thường hoặc lá địch thì hết lượt. Tối đa <b>số gợi ý + 1</b> lá.' },
      { sel: '#screen-game', t: '💀 Tránh sát thủ', d: 'Đội 🔴 Đỏ có 9 điệp viên, 🔵 Xanh có 8. Lộ hết điệp viên của mình trước là thắng — trúng <b>sát thủ</b> thua ngay!' },
    ],
  },
  maubinh: {
    glow: ['#act-confirm'],
    steps: [
      { sel: '#game-area', t: '🀄 Xếp 13 lá thành 3 chi', d: 'Chạm lá để xếp vào <b>Đầu 3 lá, Giữa 5 lá, Cuối 5 lá</b>. Bài mạnh nhất để xuống Cuối, yếu nhất lên Đầu.' },
      { sel: '#act-auto', t: '🤖 Lười xếp thì bấm tự động', d: 'Quy tắc vàng: Đầu yếu hơn Giữa, Giữa yếu hơn Cuối. Xếp ngược là <b>binh lủng</b> — thua cả 3 chi!' },
      { sel: '#act-confirm', t: '✅ Xác nhận rồi so chi', d: 'Xếp xong bấm <b>Xác nhận</b>. Thắng 1 chi +1 điểm, thua −1 — ai nhiều điểm nhất thắng ván.' },
    ],
  },
  memory: {
    glow: ['.mem-card'],
    steps: [
      { sel: '.mem-card', t: '🃏 Lật 2 lá', d: 'Bấm vào 2 lá úp bất kỳ. Mỗi hình có đúng <b>2 lá giống nhau</b> giấu trên bàn.' },
      { sel: '#screen-game', t: '🧠 Nhớ vị trí đã thấy', d: 'Trúng cặp thì 2 lá giữ ngửa và bạn được <b>lật tiếp</b>. Lật trượt thì úp lại, đổi lượt — nhớ chỗ hình vừa thấy nhé!' },
      { sel: '#btn-new', t: '🏆 Nhiều cặp hơn là thắng', d: 'Hết bàn, ai ăn nhiều cặp hơn thắng. Chơi đơn thì lật càng ít lần trượt càng nhiều sao ⭐.' },
    ],
  },
  meono: {
    glow: ['Bốc bài'],
    steps: [
      { sel: '#hand', t: '😼 Đánh lá chức năng', d: 'Tới lượt bạn, chạm lá trên tay rồi bấm nút <b>Đánh</b> — đánh bao nhiêu lá cũng được, hoặc không đánh gì.' },
      { sel: '#actions', t: '🫳 Bốc bài để kết thúc lượt', d: 'Xong thì bấm <b>Bốc bài</b>. Bốc trúng Mèo Nổ 💣 mà có Gỡ Bom thì được nhét bom lại chỗ bí mật.' },
      { sel: '#screen-game', t: '💣 Sống sót cuối cùng', d: 'Không gỡ được bom là <b>BÙM</b>, bị loại. Là con mèo cuối cùng còn sống thì thắng!' },
    ],
  },
  nayso: {
    glow: ['#btn-say'],
    steps: [
      { sel: '#card', t: '✍️ Điền từ nảy ra đầu tiên', d: 'Thẻ có chỗ trống, vd «bánh ___». Viết bí mật <b>1 từ</b> điền vào — đừng nghĩ quá lâu!' },
      { sel: '#btn-say', t: '✅ Bấm Chốt', d: 'Gõ xong bấm <b>✍️ Chốt</b>. Trùng đúng 1 người được <b>+3</b>, trùng từ 3 người trở lên chỉ +1, không trùng ai 0 điểm.' },
      { sel: '#screen-game', t: '🎯 Đủ điểm trước là thắng', d: 'Đoán xem cả bàn đang nghĩ gì: từ quá quen dễ trùng nhiều, từ quá lạ chẳng trùng ai. Đủ điểm mục tiêu trước thì thắng.' },
    ],
  },
  netrau: {
    glow: ['Úp lá'],
    steps: [
      { sel: '#hand', t: '🐃 Chọn 1 lá để úp', d: 'Chạm lá trên tay rồi bấm <b>Úp lá</b>. Cả bàn cùng úp, lật ra đặt từ lá nhỏ tới lá lớn vào 4 hàng.' },
      { sel: '#rows', t: '📏 Lá vào hàng gần nhất phía dưới', d: 'Lá của bạn vào hàng có lá cuối <b>lớn nhất mà vẫn nhỏ hơn nó</b>. Là lá thứ 6 của hàng thì bạn ăn 5 lá đó (cộng đầu trâu 🐃).' },
      { sel: '#screen-game', t: '🏆 Ít trâu nhất thắng', d: 'Lá nhỏ hơn mọi hàng thì phải chọn 1 hàng để ăn. Ai <b>ít đầu trâu</b> nhất khi hết ván thì thắng — né lá bội của 11, nhiều trâu lắm!' },
    ],
  },
  nganha: {
    glow: ['.tile.can', 'Hết lượt'],
    steps: [
      { sel: '.tile.can', t: '🕳️ Vào hang săn quái', d: 'Chạm hang sáng lên để vào: trả số 🍗 trên cửa, bạn và quái cùng đổ xúc xắc cộng sức mạnh — <b>hoà là bạn thắng</b>.' },
      { sel: '#hand', t: '🎴 Bảo bối trên tay', d: 'Lá 🔴 đỏ dùng trong lượt/trận của bạn, lá 🟢 xanh dùng lúc nào cũng được — kể cả phá trận người khác.' },
      { sel: '#screen-game', t: '⭐ 8 ngày săn Siêu thú', d: 'Nộp 3 quái cùng hệ để đấu Siêu thú cổ đại (+8 điểm). Hết ngày 8, ai nhiều <b>⭐ điểm chiến công</b> nhất thắng.' },
    ],
  },
  nhen: {
    glow: ['#btn-deal'],
    steps: [
      { sel: '#nh-board', t: '🕷️ Xếp lá giảm dần', d: 'Bấm 1 lá (hoặc dãy) rồi bấm cột đích, hoặc kéo-thả. Xếp lên lá <b>lớn hơn 1 bậc</b>, chất nào cũng được; chỉ dãy cùng chất mới dời nguyên dãy.' },
      { sel: '#btn-deal', t: '🃏 Kẹt thì Chia thêm', d: 'Đủ dãy <b>K→A cùng chất</b> thì dãy tự thu lại. Hết nước thì bấm <b>Chia thêm</b> (tối đa 5 lần) hoặc xin Gợi ý.' },
      { sel: '#screen-game', t: '🏆 Thu đủ 8 dãy', d: 'Thu đủ 8 dãy K→A cùng chất là thắng. Cột trống nhận bất kỳ lá nào — tạo cột trống là chìa khóa!' },
    ],
  },
  noidoi: {
    glow: ['Úp', 'Nói dối'],
    steps: [
      { sel: '#mine', t: '🤥 Chọn lá để úp', d: 'Chạm chọn 1–3 lá trên tay rồi úp xuống, nhận hết là <b>lá chủ</b> — thật hay bịp tuỳ bạn. Joker luôn tính là lá thật.' },
      { sel: '#acts', t: '🔫 Tin hay bắt?', d: 'Người trước vừa úp bài: tin thì úp tiếp, nghi thì bấm <b>🤥 Nói dối!</b> để lật lên. Bắt sai là bạn phải bóp cò ổ quay!' },
      { sel: '#screen-game', t: '🏆 Trụ lại cuối cùng', d: 'Mỗi người 1 khẩu ổ quay với 1 viên đạn bí mật. Trúng đạn là bị loại — người cuối còn trụ thắng.' },
    ],
  },
  noithu: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '🐾 Chạm hai con giống nhau', d: 'Chạm chọn <b>2 con thú giống nhau</b> nối được bằng đường <b>rẽ không quá 2 lần</b> qua ô trống — vòng ra ngoài mép bàn cũng được!' },
      { sel: '#controls', t: '💡 Gợi ý và xáo bàn', d: 'Bí quá thì bấm <b>Gợi ý</b> (3 lần) hoặc <b>Xáo bàn</b> (2 lần). Hết đường nối bàn <b>tự xáo miễn phí</b>, đừng lo.' },
      { sel: '#hud', t: '⏱️ Canh giờ, ăn combo', d: 'Dọn sạch bàn trước khi hết giờ. Nối liên tiếp trong 5 giây ăn <b>combo</b> cộng điểm, sạch bàn còn thừa giờ cộng 1 điểm/giây!' },
    ],
  },
  noitu: {
    glow: ['#btn-say'],
    steps: [
      { sel: '#chain', t: '🔗 Nối tiếng cuối', d: 'Từ của bạn phải bắt đầu bằng <b>tiếng cuối</b> của từ trước: gà mái → mái nhà → nhà cửa…' },
      { sel: '#say', t: '✍️ Gõ tiếng thứ hai', d: 'Tiếng đầu đã điền sẵn, bạn chỉ gõ tiếng thứ hai rồi bấm <b>Nối</b>. Từ đã dùng trong ván không được dùng lại.' },
      { sel: '#screen-game', t: '❤️ Hết giờ mất 1 mạng', d: 'Nghĩ không ra kịp thì mất 1 mạng. Đưa từ khó nối là đòn hiểm — người cuối cùng còn mạng thắng!' },
    ],
  },
  nonogram: {
    glow: ['#btn-tool'],
    steps: [
      { sel: '#ng-board', t: '🧩 Tô đen theo số gợi ý', d: 'Số ở đầu hàng/cột là độ dài các đoạn ô đen, vd «3 1» = đoạn 3 ô rồi đoạn 1 ô, cách nhau ít nhất 1 ô trắng. Chạm ô để <b>tô đen</b>.' },
      { sel: '#btn-tool', t: '✖️ Đánh dấu ô trắng', d: 'Bấm nút này đổi chế độ <b>Đánh dấu ✕</b> cho ô chắc chắn trắng. Tô sai mất 1 mạng — hết 3 mạng là thua!' },
      { sel: '#screen-game', t: '🖼️ Hiện hình ẩn', d: 'Tô đủ hết ô đen là hình ẩn hiện ra và bạn thắng. Kẹt thì xin <b>Gợi ý</b> (tối đa 3 lần).' },
    ],
  },
  oanquan: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '🪀 Bấm ô Dân bên mình', d: 'Hàng dưới là phía bạn. Bấm 1 ô còn quân để <b>bốc toàn bộ</b> quân trong ô lên tay.' },
      { sel: '#status', t: '👈👉 Chọn hướng rải', d: 'Hai ô kề sáng lên: bấm ô kề trái để rải sang trái, ô kề phải để rải sang phải, thả 1 viên mỗi ô. Bấm lại ô gốc để hủy chọn.' },
      { sel: '#screen-game', t: '👑 Ăn nhiều điểm hơn', d: 'Rải sao cho ăn được quân ở ô trống kế tiếp, nhất là <b>Quan</b> ở 2 đầu. Hết ván ai nhiều điểm hơn thắng.' },
    ],
  },
  phaan: {
    glow: ['Trả lời', 'Mở khoá', 'Nộp bằng chứng'],
    steps: [
      { sel: '#board', t: '📂 Đọc tài liệu chặng này', d: 'Đọc kỹ hồ sơ trên bàn. Ổ khoá chặn tài liệu thì <b>tìm mã</b> trong các tài liệu khác (số, từ, mã Morse…).' },
      { sel: '#acts', t: '🔓 Mở khoá, trả lời, nộp chứng cứ', d: 'Trả lời câu hỏi chặng rồi <b>nộp đúng tài liệu</b> làm bằng chứng để sang chặng sau.' },
      { sel: '#screen-game', t: '⭐ Giữ điểm càng cao càng tốt', d: 'Bắt đầu 1000đ: sai mã −20, trả lời sai −100, nộp sai −50, xin gợi ý −100. Trên 850đ được 3 sao ⭐⭐⭐.' },
    ],
  },
  phamau: {
    glow: ['#jars', '#btn-lock'],
    steps: [
      { sel: '#stage', t: '🎯 Màu mẫu và chén của bạn', d: 'Bên trái là <b>màu mẫu</b>, bên phải là <b>chén của bạn</b>. Cả phòng cùng pha một màu!' },
      { sel: '#jars', t: '🫙 Nhỏ giọt từng hũ', d: 'Bấm <b>hũ sơn</b> để nhỏ giọt, dấu <b>trừ</b> để bớt, 🚿 rửa chén pha lại. Màu tính theo <b>tỉ lệ</b>, chén tối đa 16 giọt.' },
      { sel: '#btn-lock', t: '✅ Chốt khi thấy giống', d: 'Thấy hai nửa giống nhau thì bấm <b>Chốt</b> — chốt rồi không sửa được. Giống hệt được <b>100 điểm</b>!' },
    ],
  },
  phetich: {
    glow: ['.site.can', 'Nghỉ vòng này'],
    steps: [
      { sel: '.site.can', t: '⛏️ Cử thợ tới địa điểm', d: 'Mỗi lượt làm 1 việc chính: chạm địa điểm sáng lên để cử thợ tới, trả phí đi lại bằng lá trên tay rồi nhận tài nguyên.' },
      { sel: '#market', t: '🛒 Mua lá, nghiên cứu', d: 'Hoặc mua lá ở chợ (đồ vật trả 🪙, cổ vật trả 🧭), đánh lá lấy hiệu ứng, hay đẩy kính lúp <b>nghiên cứu</b> lên bậc cao hơn.' },
      { sel: '#screen-game', t: '🏆 5 vòng, nhiều điểm nhất', d: 'Điểm từ nghiên cứu, đền thờ, tượng thần, quái đã hạ và lá bài — trừ 1 điểm mỗi lá <b>Sợ hãi</b> còn lại. Hết việc thì bấm 💤 Nghỉ.' },
    ],
  },
  phitieu: {
    glow: ['#ph-board'],
    steps: [
      { sel: '#ph-board', t: '🎯 Chạm điểm để ném', d: 'Chạm vào 1 điểm trên bàn để ngắm rồi ném — phi tiêu sẽ hơi lệch theo độ khéo tay. Ô <b>20</b> ở trên cùng.' },
      { sel: '#ph-visit', t: '✖️ Treble ×3, double ×2', d: 'Vòng giữa nhân 3, vòng ngoài cùng nhân 2, bull trong <b>50 điểm</b>, bull ngoài 25. Ba phi tiêu treble 20 là lượt 180 điểm huyền thoại!' },
      { sel: '#screen-game', t: '🏆 Về đúng 0 bằng double', d: 'Đấu 501: trừ dần từ 501, về <b>đúng 0</b> bằng vòng double (hoặc bull trong) mới thắng. Vượt quá là BUST, lượt đó 0 điểm.' },
    ],
  },
  phoxucxac: {
    glow: ['Đổ 1 xúc xắc', 'Đổ 2 xúc xắc', '.mk.can'],
    steps: [
      { sel: '.mk.can', t: '🏗️ Xây công trình', d: 'Đầu ván có 3 vòng xây: chạm công trình sáng lên để xây (hoặc giữ xu). Số trên công trình là số xúc xắc kích hoạt nó.' },
      { sel: '#acts', t: '🎲 Đổ xúc xắc', d: 'Tới lượt: đổ <b>1 hoặc 2 xúc xắc</b>. Số ra trùng công trình nào thì nó chạy: 🔴 lấy xu người đổ, 🔵 ai đổ cũng nhận, 🟢 chỉ lượt bạn, 🟣 tác động người khác.' },
      { sel: '#screen-game', t: '🏛️ Xây đủ 3 địa danh', d: 'Đổ xong được xây thêm 1 công trình hoặc địa danh. Ai xây đủ <b>3 địa danh</b> trước thì thắng ngay!' },
    ],
  },
  poker: {
    glow: ['Xem / Theo', 'Tố'],
    steps: [
      { sel: '#mycards', t: '🂠 2 lá tẩy của bạn', d: 'Chỉ mình bạn thấy 2 lá này. Giữa bàn sẽ lật dần 5 lá chung — ghép 5 lá mạnh nhất từ 7 lá để ăn pot.' },
      { txt: 'Xem / Theo', t: '🗣️ Tới lượt bạn nói', d: '<b>Bỏ bài</b> nếu yếu, <b>Xem/Theo</b> để ở lại, <b>Tố</b> để tăng cược ép người khác bỏ. Chip là chip ảo, chơi vui thôi!' },
      { sel: '#screen-game', t: '🏆 Ăn pot', d: 'Bài mạnh nhất khi lật bài ăn toàn bộ pot — hoặc cược cho mọi người sợ bỏ hết thì khỏi cần lật!' },
    ],
  },
  quoridor: {
    glow: ['#btn-mode-move', '#btn-mode-wall-h'],
    steps: [
      { sel: '#board', t: '🚶 Đi quân về phía đối diện', d: 'Bấm vào quân của bạn rồi bấm ô kề có <b>viền vàng</b>. Ai đưa quân tới hàng đích đối diện trước thì thắng.' },
      { sel: '#btn-mode-wall-h', t: '🧱 Hoặc đặt tường chặn đường', d: 'Thay vì đi, bấm <b>Tường ngang/dọc</b> rồi bấm khe giữa 4 ô để đặt tường dài 2 ô. Tường không được chặn kín đường của ai.' },
      { sel: '#screen-game', t: '🤼 Nhảy qua đối thủ', d: 'Quân kề quân đối thủ thì nhảy thẳng qua được. Giữ tường cho lúc đối thủ sắp về đích nhé!' },
    ],
  },
  ransanmoi: {
    glow: ['#btn-up', '#btn-left', '#btn-right'],
    steps: [
      { sel: '#rs-board', t: '🐍 Rắn tự bò, bạn đổi hướng', d: 'Rắn tự bò về phía trước — bạn chỉ <b>đổi hướng</b> bằng phím mũi tên/WASD hoặc vuốt. Không quay đầu 180° ngay được.' },
      { sel: '#rs-touch', t: '🎮 Nút điều hướng', d: 'Trên điện thoại bấm 4 nút ▲▼◀▶ này. Ăn 1 mồi +10 điểm, dài thêm 1 ô — càng ăn càng bò nhanh!' },
      { sel: '#screen-game', t: '🏆 Dài đủ là thắng', d: 'Chơi đơn dài tới <b>20</b> là thắng, đua thì ai dài 15 trước thắng. Đâm tường hay tự cắn mình là thua!' },
    ],
  },
  ranvathang: {
    glow: ['#btn-roll'],
    steps: [
      { sel: '#btn-roll', t: '🎲 Tung xúc xắc', d: 'Tới lượt mình bấm <b>Tung xúc xắc</b>, quân đi tiến bấy nhiêu ô. Tung được 6 thì được tung tiếp!' },
      { sel: '#board', t: '🪜 Leo thang, né rắn', d: 'Đáp đúng <b>chân thang</b> leo tắt lên cao, đáp đúng <b>đầu rắn</b> trượt tuột xuống thấp. Thang 80→100 đưa thẳng về đích!' },
      { sel: '#screen-game', t: '🏁 Về đúng ô 100', d: 'Ai về <b>đúng ô 100</b> trước thì thắng. Thắng thua chủ yếu nhờ may mắn — chúc tung toàn 6!' },
    ],
  },
  rapphim: {
    glow: ['#form-set', '#reactions'],
    steps: [
      { sel: '#form-set', t: '🎬 Dán link phim', d: 'Chủ rạp dán <b>link YouTube</b> rồi bấm Chiếu — cả rạp vào phim cùng một mốc giây.' },
      { sel: '#reactions', t: '🍿 Thả reaction', d: 'Bấm emoji hoặc <b>câu mẫu sẵn</b>, reaction bay lên màn hình chiếu.' },
      { sel: '#queue', t: '📋 Hàng chờ bỏ phiếu', d: 'Đề xuất video và bấm <b>👍</b> — video nhiều phiếu nhất được chiếu tiếp!' },
    ],
  },
  resistance: {
    glow: ['#btn-propose'],
    steps: [
      { sel: '#rs-role', t: '🎭 Vai bí mật của bạn', d: 'Kháng chiến không biết ai là ai; <b>Gián điệp biết nhau</b>. Đừng để lộ vai của mình!' },
      { sel: '#rs-players', t: '📋 Đề cử đội làm nhiệm vụ', d: 'Thủ lĩnh bấm vào thẻ người chơi để chọn đội rồi bấm <b>Đề cử đội</b>. Cả bàn bỏ phiếu Đồng ý/Từ chối công khai.' },
      { sel: '#screen-game', t: '🛡️ Thắng 3 nhiệm vụ', d: 'Trong đội, Kháng chiến bắt buộc chọn Thành công, chỉ Gián điệp mới chọn được Thất bại. Phe nào thắng <b>3 nhiệm vụ</b> trước thì thắng ván.' },
    ],
  },
  rummikub: {
    glow: ['#btn-done', '#btn-draw'],
    steps: [
      { sel: '#hand', t: '🀄 Xếp bộ từ bài trên tay', d: 'Bộ hợp lệ: <b>dãy</b> cùng màu số liên tiếp từ 3 lá, hoặc <b>nhóm</b> cùng số 3–4 màu khác nhau. Joker thay lá bất kỳ.' },
      { sel: '#btn-done', t: '🚪 Mở bài phải ≥ 30 điểm', d: 'Lần đầu đánh bộ, tổng điểm các bộ mới ra phải từ <b>30</b> trở lên. Chưa đủ thì bấm <b>Rút 1 lá</b> chờ lượt sau. Xếp xong bấm <b>Xong lượt</b>.' },
      { sel: '#screen-game', t: '🏆 Hết bài trước là thắng', d: 'Đã mở bài thì được tách, chuyển lá giữa các bộ trên bàn — miễn cuối lượt mọi bộ đều hợp lệ. Bàn sai là rút 3 lá phạt!' },
    ],
  },
  rungloan: {
    glow: ['.pkc', '#panel .btn.pri'],
    steps: [
      { sel: '.pkc', t: '🦡 Chọn phe của bạn', d: 'Bốn phe thú chơi 4 kiểu khác nhau: Lửng xây dựng, Quạ ra pháp lệnh, Ếch gieo mầm, Nhím lang thang một mình. Mới chơi chọn <b>Lửng Thợ Xây</b> cho dễ.' },
      { sel: '#map', t: '🌲 Tranh 12 khoảnh rừng', d: 'Phe nhiều lính + công trình nhất ở 1 khoảnh thì <b>cai quản</b> khoảnh đó. Đi theo đường mòn, đánh nhau tung 2 xúc xắc 0–3.' },
      { sel: '#screen-game', t: '⭐ Đủ điểm trước là thắng', d: 'Ai đạt đủ điểm ⭐ mục tiêu trước thì thắng; hết 20 vòng thì ai nhiều điểm nhất thắng. Mỗi phe ghi điểm một kiểu riêng!' },
    ],
  },
  s2048: {
    glow: ['.ft-arrow'],
    steps: [
      { sel: '#grid', t: '🔢 Vuốt để trượt cả lưới', d: 'Vuốt trên lưới (hoặc phím mũi tên/WASD): các ô dồn về phía đó, 2 ô <b>số giống nhau</b> kề nhau gộp thành ô gấp đôi.' },
      { sel: '#pad', t: '🎮 Hoặc bấm nút mũi tên', d: 'Mỗi nước trượt thành công mọc thêm 1 ô mới (thường là số 2). Dồn ô lớn về <b>1 góc</b> là mẹo hay nhất.' },
      { sel: '#screen-game', t: '🏆 Đạt ô 2048', d: 'Gộp tới ô <b>2048</b> là thắng. Lưới đầy mà không còn cặp nào gộp được nữa là kẹt — thua!' },
    ],
  },
  saboteur: {
    glow: ['#hand', '#btn-show-role'],
    steps: [
      { sel: '#btn-show-role', t: '🎭 Xem vai bí mật', d: 'Bạn là thợ đào vàng ⛏️ hay kẻ phá hoại 😈? Bấm xem vai rồi nhớ kỹ — đừng để lộ!' },
      { sel: '#hand', t: '🃏 Chọn 1 lá trên tay', d: 'Mỗi lượt làm đúng 1 việc: đặt <b>lá đường</b> nối tiếp đường đã có, dùng lá hành động (xem bản đồ, phá/sửa dụng cụ), hoặc bỏ 1 lá úp.' },
      { sel: '#board', t: '💰 Đào tới kho vàng', d: 'Thợ đào mở đường từ lá Bắt đầu tới <b>kho vàng</b>; kẻ phá hoại âm thầm chặn đường. Chơi 3 vòng, ai nhiều vàng nhất thắng trận.' },
    ],
  },
  sam: {
    glow: ['Đánh', 'Không báo'],
    steps: [
      { sel: '#hand', t: '🃏 Chọn lá để đánh', d: 'Chạm chọn lá rồi bấm <b>Đánh</b>: lá lẻ, đôi, sám cô, tứ quý hoặc sảnh từ 3 lá liên tiếp. 3 nhỏ nhất, 2 lớn nhất.' },
      { sel: '#acts', t: '🔥 Báo Sâm hay không?', d: 'Đầu ván tự tin thì <b>Báo Sâm</b>: hết bài mà không ai chặt lần nào thì ăn cả làng, bị chặt 1 lần là thua ngay. Chặt bài phải cùng loại, cùng số lá và lớn hơn.' },
      { sel: '#screen-game', t: '🏆 Hết 10 lá trước', d: 'Đánh hết 10 lá trước mọi người là thắng — nhưng lá cuối cùng <b>không được là 2</b>. Tứ quý chặt được lá 2 đấy!' },
    ],
  },
};
