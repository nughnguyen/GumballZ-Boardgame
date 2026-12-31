// 🧭 Dữ liệu hướng dẫn trong ván — lô A (ailatrieuphu → covay, 35 game).
// Format giống shared/ingame-steps.js: glow = nút hành động chính (sáng khi tới lượt),
// steps = [{sel|txt, t: tiêu đề, d: chữ ngắn}] chỉ từng chỗ cần bấm cho người lần đầu.
export const STEPS_A = {
  ailatrieuphu: {
    glow: ['.at-opt'],
    steps: [
      { sel: '#q-opts', t: '💰 Chọn đáp án', d: 'Đọc câu hỏi rồi chạm <b>1 trong 4 đáp án</b>. Đúng thì leo lên nấc tiền cao hơn, sai là dừng cuộc chơi.' },
      { sel: '#lifelines', t: '🆘 Quyền trợ giúp', d: 'Bí quá thì dùng <b>50:50</b>, <b>gọi điện</b>, <b>hỏi khán giả</b> hoặc <b>đổi câu hỏi</b> — mỗi quyền dùng 1 lần.' },
      { sel: '#ladder', t: '🏆 15 câu tới 150 triệu', d: 'Câu <b>5</b> và câu <b>10</b> là mốc an toàn. Không chắc thì bấm <b>Dừng lại lấy tiền</b> để giữ số tiền đang có.' },
    ],
  },
  avalon: {
    glow: ['Thuận', '#btn-propose'],
    steps: [
      { sel: '#btn-role', t: '👁 Xem vai của bạn', d: 'Bấm để biết mình phe <b>Thiện</b> hay phe <b>Ác</b>. Nhớ kỹ và đừng để lộ — cả bàn đang giấu vai như bạn.' },
      { sel: '#quests', t: '⚔️ 5 nhiệm vụ', d: 'Thủ lĩnh chọn đội làm nhiệm vụ, cả bàn bỏ phiếu <b>Thuận/Chống</b>. Đội được duyệt thì từng người kín đáo chọn Thành công hay Thất bại.' },
      { txt: 'Thuận', t: '🗳️ Bỏ phiếu', d: 'Quá bán <b>Thuận</b> đội mới được đi. Thiện thắng 3 nhiệm vụ thì Sát thủ còn 1 cơ hội đoán đúng <b>Merlin</b> để lật kèo!' },
    ],
  },
  azul: {
    glow: ['.az-tile'],
    steps: [
      { sel: '#factories', t: '🎨 Lấy gạch ở xưởng', d: 'Chạm 1 viên gạch để lấy <b>tất cả gạch cùng màu</b> ở xưởng đó (hoặc ở giữa bàn). Gạch còn lại dồn ra giữa.' },
      { sel: '#myboard', t: '🧱 Xếp vào hàng mẫu', d: 'Đặt gạch vào 1 hàng mẫu bên trái bảng của bạn — mỗi hàng chỉ chứa <b>1 màu</b>. Gạch thừa rơi xuống hàng sàn và bị trừ điểm.' },
      { sel: '#centre', t: '🏆 Ốp tường tính điểm', d: 'Hàng mẫu đầy thì cuối vòng <b>1 gạch ốp lên tường</b> ghi điểm. Ai hoàn thành 1 hàng ngang trên tường thì ván kết thúc, điểm cao nhất thắng.' },
    ],
  },
  bacao: {
    glow: ['Chốt cược', 'Chốt bài'],
    steps: [
      { txt: 'Chốt cược', t: '🪙 Đặt cược trước', d: 'Chọn đồng chip để đặt cược rồi bấm <b>Chốt cược</b>. Ai làm cái thì không đặt — so bài riêng với từng người.' },
      { sel: '#hand', t: '🃏 Nặn 3 lá bài', d: 'Mỗi người 3 lá: cộng điểm lấy <b>hàng đơn vị</b>, 9 nút là cao nhất. Kéo từng lá để hé bài từ từ cho hồi hộp.' },
      { sel: '#round-tag', t: '👑 Nhà cái', d: 'Thẻ này cho biết ai làm cái ván này. Ba lá hình là <b>Ba Cào</b> — thắng tuyệt đối, không cần tính nút!' },
    ],
  },
  baccarat: {
    glow: ['#spots', '#btn-lock'],
    steps: [
      { sel: '#road', t: '📿 Bảng cầu', d: 'Vòng <b>xanh dương</b> = Con, chấm <b>đỏ</b> = Cái, chấm <b>lục</b> = Hoà — kết quả các lượt trước.' },
      { sel: '#spots', t: '💰 Đặt xu vào cửa', d: 'Chọn <b>chip xu</b> rồi bấm cửa <b>Con</b> (1 ăn 1), <b>Cái</b> (1 ăn 0,95), <b>Hoà</b> (1 ăn 8) hay <b>Đôi</b> (1 ăn 11). Đặt nhiều cửa được!' },
      { sel: '#btn-lock', t: '✅ Chốt cược', d: 'Bấm <b>Chốt</b> chờ cả bàn — máy chia bài Con/Cái, tay nào gần <b>9</b> hơn thắng. Xu ảo cho vui thôi nhé!' },
    ],
  },
  backgammon: {
    glow: ['Gieo xúc xắc'],
    steps: [
      { txt: 'Gieo xúc xắc', t: '🎲 Gieo xúc xắc', d: 'Tới lượt bạn thì bấm <b>Gieo xúc xắc</b> — 2 con xúc xắc cho 2 nước đi riêng. Gieo đôi thì được đi gấp đôi số nước.' },
      { sel: '#board', t: '♟️ Đi quân', d: 'Chạm quân của mình rồi chạm ô đích. Đáp lên ô chỉ có <b>1 quân địch</b> là đá nó lên vạch, nó phải vào lại từ đầu.' },
      { sel: '#offrow', t: '🏁 Ra quân hết là thắng', d: 'Đưa cả 15 quân về <b>sân nhà</b> của mình rồi lần lượt đưa ra khỏi bàn. Ai ra hết trước thắng.' },
    ],
  },
  baitan: {
    glow: ['⚔️ Tấn'],
    steps: [
      { sel: '#hand', t: '🃏 Chọn lá để tấn', d: 'Chạm chọn lá trên tay — tấn nhiều lá thì phải <b>cùng số</b>. Lá chủ (chất được lật đầu ván) mạnh hơn mọi chất khác.' },
      { txt: '⚔️ Tấn', t: '⚔️ Tấn / Đỡ', d: 'Bấm <b>Tấn</b> để đánh sang người kế. Bị tấn thì đỡ bằng lá <b>cùng chất lớn hơn</b> hoặc lá chủ, không đỡ được là bốc cả chồng.' },
      { sel: '#pile', t: '🏆 Hết bài trước là thoát', d: 'Đánh hết bài trên tay là thoát ván. Người còn bài <b>sau cùng</b> là người thua.' },
    ],
  },
  baityphu: {
    glow: ['.hc'],
    steps: [
      { sel: '.hc', t: '🃏 Đánh lá trên tay', d: 'Mỗi lượt rút bài rồi đánh tối đa <b>3 lá</b>: hạ đất, thu tiền thuê, hoặc dùng lá hành động phá kèo đối thủ.' },
      { sel: '#my-props', t: '🏘️ Gom bộ đất', d: 'Đất bạn hạ nằm ở đây. Gom đủ <b>1 bộ cùng màu</b> thì thu tiền thuê cao hơn hẳn.' },
      { sel: '#acts', t: '🏆 Đủ 3 bộ là thắng', d: 'Ai đủ <b>3 bộ đất khác màu</b> trước thì thắng ngay. Cẩn thận lá phá kèo — nó giật mất bộ đất của bạn!' },
    ],
  },
  banbong: {
    glow: ['#bb-canvas'],
    steps: [
      { sel: '#bb-canvas', t: '🏀 Đỡ bóng phá gạch', d: 'Kéo qua lại để di chuyển thanh đỡ, đừng để bóng rơi xuống đáy. Bóng nảy lên phá gạch ghi điểm.' },
      { sel: '#bb-lives', t: '❤️ Mạng của bạn', d: 'Bóng rơi là mất 1 mạng. Hết mạng là hết ván — phá càng nhiều gạch càng tốt.' },
      { sel: '#bb-score', t: '🏆 Điểm số', d: 'Phá hết gạch hoặc ghi điểm cao nhất để thắng. Ngắm bóng về phía còn nhiều gạch để phá nhanh hơn.' },
    ],
  },
  bang: {
    glow: ['Kết thúc lượt'],
    steps: [
      { sel: '#me-hand', t: '🃏 Bài trên tay bạn', d: 'Đầu lượt rút 2 lá. Chạm lá <b>sáng màu</b> để đánh: lá BANG! bắn 1 người trong tầm, mỗi lượt chỉ bắn 1 phát.' },
      { txt: 'Kết thúc lượt', t: '⏭️ Xong lượt', d: 'Đánh xong bấm <b>Kết thúc lượt</b>. Bài thừa hơn số máu sẽ bị bỏ bớt — giữ lá Missed! để né đạn.' },
      { sel: '#deck', t: '🤠 Vai bí mật', d: 'Cảnh trưởng lộ diện, còn lại giấu vai. Phó bảo vệ sếp, Cướp giết sếp, Phản bội muốn là người sống sót cuối cùng.' },
    ],
  },
  bangxx: {
    glow: ['🎲 Đổ'],
    steps: [
      { txt: '🎲 Đổ', t: '🎲 Đổ 5 xúc xắc', d: 'Bấm <b>Đổ</b>, giữ lại mặt xúc xắc ưng ý rồi đổ lại tối đa 3 lần. Mặt thuốc nổ là không đổi được nữa!' },
      { sel: '#tray', t: '🔫 Kết quả xúc xắc', d: 'Mặt ngắm bắn người cách 1–2 ghế, bia hồi máu, súng máy bắn tất cả, mũi tên rước Thổ dân tấn công cả bàn.' },
      { sel: '#seats', t: '⭐ Vai bí mật', d: 'Cảnh sát trưởng lộ diện. Tội phạm giết sếp, Phó bảo vệ sếp, Kẻ hai mặt muốn sống sót cuối cùng.' },
    ],
  },
  bantau: {
    glow: ['.cell'],
    steps: [
      { sel: '#boards', t: '🚢 Giấu hạm đội', d: 'Đặt 5 tàu của bạn lên biển của mình, giấu cho khéo. Xong thì sang pha bắn nhau.' },
      { sel: '.cell', t: '🎯 Bắn sang biển địch', d: 'Chạm 1 ô trên lưới mục tiêu để bắn. <b>Trúng được bắn tiếp</b>, trượt thì đổi lượt cho đối thủ.' },
      { sel: '#shop', t: '☢️ Vũ khí đặc biệt', d: 'Mua <b>Bẫy, Radar, Bom hạt nhân</b> để quét vùng 3×3 hoặc nổ tung 9 ô. Đánh chìm hết tàu địch là thắng.' },
    ],
  },
  baucua: {
    glow: ['Chốt'],
    steps: [
      { sel: '.cell', t: '🦀 Chọn con để đặt', d: 'Chạm vào ô Nai, Bầu, Gà, Cá, Cua hoặc Tôm để đặt cược vào con đó. Đặt nhiều con cùng lúc cũng được.' },
      { sel: '.chip-c', t: '🪙 Chọn mức cược', d: 'Chạm đồng chip để đổi mức cược cho mỗi lần đặt. Đặt xong xuôi thì chốt để lắc.' },
      { txt: 'Chốt', t: '🎲 Chốt rồi lắc', d: 'Bấm <b>Chốt</b> để khóa cược. Lắc 3 xúc xắc — ra con nào, ô con đó trúng thưởng theo số mặt xuất hiện.' },
    ],
  },
  baysac: {
    glow: ['Kết thúc lượt'],
    steps: [
      { sel: '.hc', t: '🌈 Đánh lá lên bảng màu', d: 'Đánh 1 lá lên <b>bảng màu</b> của bạn và/hoặc 1 lá ra giữa bàn để đổi luật. Cuối lượt bạn phải đang dẫn đầu theo luật hiện tại.' },
      { sel: '#canvas-box', t: '🎨 Luật màu giữa bàn', d: 'Mỗi màu là 1 luật so sánh khác nhau — nhiều lá nhất, số lớn nhất, dãy liên tiếp… Đổi luật để lật kèo bất ngờ.' },
      { txt: 'Kết thúc lượt', t: '⏭️ Kết thúc lượt', d: 'Xong thì bấm <b>Kết thúc lượt</b>. Không dẫn đầu được theo luật là bị loại khỏi vòng — sống sót cuối cùng ghi điểm.' },
    ],
  },
  bida8: {
    glow: ['#bd-canvas'],
    steps: [
      { sel: '#bd-canvas', t: '🎱 Ngắm và bắn', d: 'Kéo để ngắm hướng, chỉnh lực rồi thả để bắn bi cái. Bi vào lỗ đầu tiên sẽ quyết định nhóm của bạn: <b>trơn</b> hay <b>sọc</b>.' },
      { sel: '#bd-groups', t: '🔢 Nhóm bi của bạn', d: 'Chỗ này cho biết bạn đánh nhóm nào và còn mấy bi. Vào bi của mình thì được bắn tiếp.' },
      { sel: '#bd-status', t: '🏆 Bi số 8 cuối cùng', d: 'Vào hết nhóm của mình rồi mới được đánh <b>bi số 8</b>. Vào 8 sớm hoặc kèm phạm lỗi là thua ngay!' },
    ],
  },
  bingo: {
    glow: ['BINGO!'],
    steps: [
      { sel: '#cards', t: '🔢 Chạm số được gọi', d: 'Số được rao tới đâu, chạm vào <b>ô số đó</b> trên thẻ của bạn tới đó. Chạm thật nhanh, đừng bỏ sót số nào.' },
      { sel: '#ball', t: '🎱 Số đang rao', d: 'Quả bóng này là số vừa gọi. Đủ 1 hàng ngang, dọc hoặc chéo trên thẻ là sắp BINGO rồi.' },
      { txt: 'BINGO!', t: '🏆 Bấm BINGO!', d: 'Đủ hàng thì bấm ngay <b>BINGO!</b> để ăn điểm. Bấm hụt khi chưa đủ hàng sẽ bị trừ điểm đó nha.' },
    ],
  },
  blokus: {
    glow: ['.bk-tpiece'],
    steps: [
      { sel: '.bk-tray', t: '🧩 Chọn mảnh', d: 'Chạm 1 mảnh trong khay của bạn. Mảnh đầu tiên phải phủ <b>góc bàn</b> phía màu của bạn.' },
      { sel: '#btn-rotate', t: '🔄 Xoay và lật', d: 'Dùng nút <b>Xoay 90°</b> và <b>Lật mảnh</b> để vừa vị trí, rồi chạm ô trên bàn để đặt.' },
      { sel: '#board', t: '🏆 Chạm chéo cùng màu', d: 'Mảnh sau phải <b>chạm chéo</b> mảnh cùng màu và không được chạm cạnh cùng màu. Đặt hết mảnh hoặc còn ít ô nhất là thắng.' },
    ],
  },
  boba: {
    glow: ['.ask', '.hc'],
    steps: [
      { sel: '#table', t: '🃏 Lật lá giữa bàn', d: 'Tới lượt bạn: chạm 1 lá úp giữa bàn để lật, hoặc hỏi lá <b>nhỏ nhất / lớn nhất</b> của một người chơi.' },
      { txt: 'lật lá nhỏ nhất', t: '❓ Hỏi bài người khác', d: 'Nút hỏi nằm cạnh mỗi người chơi — họ phải lật lá nhỏ nhất hoặc lớn nhất của họ cho bạn xem.' },
      { sel: '#screen-game', t: '🏆 Gom 3 lá cùng số', d: 'Lật được <b>3 lá cùng số</b> là gom thành 1 bộ. Gom đủ số bộ quy định trước là thắng.' },
    ],
  },
  bowling: {
    glow: ['#controls', '#btn-throw'],
    steps: [
      { sel: '#lane', t: '🎳 Đường băng và 10 pin', d: 'Tới lượt bạn, 10 pin dựng ở cuối đường băng. Bảng điểm mọi người ở dưới.' },
      { sel: '#controls', t: '🎯 Ngắm, lực, xoáy', d: 'Ngắm lệch tâm vào <b>túi pin</b>, lực <b>75–90</b>, xoáy vừa <b>10–20</b> là cú đẹp. Quá tay bóng rơi rãnh!' },
      { sel: '#btn-throw', t: '💥 Ném bóng', d: 'Bấm <b>Ném bóng</b>, xem pin đổ rồi bấm <b>Tiếp</b>. Strike cộng 2 bóng kế, spare cộng 1 bóng kế.' },
    ],
  },
  camel: {
    glow: ['.tkc'],
    steps: [
      { sel: '.tkc', t: '🎫 Đặt cược chặng', d: 'Bấm vào thẻ lạc đà bạn đoán sẽ <b>dẫn đầu chặng này</b>. Cược sớm được vé điểm cao hơn.' },
      { sel: '#screen-game', t: '🐫 Lạc đà chạy chồng nhau', d: 'Lạc đà đáp lên ô có lạc đà khác sẽ <b>đứng chồng lên lưng</b> và được cõng đi. Đoán đúng con về nhất để thắng lớn!' },
    ],
  },
  cangua: {
    glow: ['#rollfab'],
    steps: [
      { sel: '#rollfab', t: '🎲 Đổ xúc xắc', d: 'Tới lượt bạn thì <b>giữ</b> nút này rồi <b>thả</b> ra để đổ. Đổ <b>đôi</b> hoặc <b>1+6</b> mới xuất được ngựa khỏi chuồng.' },
      { sel: '#panel', t: '🐴 Chọn ngựa để đi', d: 'Đổ xong, các <b>điểm đến sáng lên</b> trên bàn. Chạm vào điểm đến (hoặc nút cùng số) để đi. Đáp đúng ô ngựa địch là <b>đá</b> nó về chuồng!' },
      { sel: '#players', t: '🏁 Đích của bạn', d: 'Đưa cả 4 ngựa chạy hết vòng rồi lên <b>chuồng đích</b> ở giữa bàn. Thẻ này cho biết ngựa của ai đang ở đâu.' },
    ],
  },
  carcassonne: {
    glow: ['#btn-place'],
    steps: [
      { sel: '#hand', t: '🏰 Lá đất của bạn', d: 'Mỗi lượt bạn rút 1 lá đất. Xoay lá sao cho các cạnh <b>khớp</b> với lá bên cạnh: thành phố nối thành phố, đường nối đường.' },
      { sel: '#btn-place', t: '✅ Đặt lá', d: 'Chạm vị trí trên bàn rồi bấm <b>Đặt lá</b>. Sau đó có thể đặt 1 meeple lên thành phố, đường hoặc tu viện để tranh điểm.' },
      { sel: '#board', t: '🏆 Xây và ghi điểm', d: 'Hoàn thành thành phố hay con đường là ghi điểm ngay. Hết lá, ai nhiều điểm nhất thắng.' },
    ],
  },
  caro: {
    glow: ['.cr-cell'],
    steps: [
      { sel: '.cr-cell', t: '❌ Đặt quân', d: 'Chạm 1 ô trống để đặt quân của bạn. X đi trước, hai bên luân phiên đặt quân.' },
      { sel: '#board-viewport', t: '🔍 Xem bàn lớn', d: 'Bàn tới 30×30 — <b>giữ và trượt</b> để xem quanh bàn, nút +/− để zoom. Nhấn nhanh mới là đặt quân.' },
      { sel: '#screen-game', t: '🏆 5 quân liên tiếp', d: 'Xếp <b>5 quân liên tiếp</b> ngang, dọc hoặc chéo là thắng. Vừa tấn công vừa chặn đường 5 của đối thủ nhé.' },
    ],
  },
  catte: {
    glow: ['Đánh'],
    steps: [
      { sel: '#hand', t: '🃏 Chọn lá', d: 'Mỗi người 6 lá. Chạm chọn lá muốn đánh — lá <b>sáng xanh</b> là lá đè được lá đang ăn trên bàn.' },
      { txt: 'Đánh', t: '⚔️ Đè hay úp', d: 'Bấm <b>Đánh</b> để ra lá. Đè được thì tranh ăn vòng đó, không đè được hoặc không muốn tranh thì <b>úp</b> lá xuống.' },
      { sel: '#pot', t: '🏆 Sống sót tới lật bài', d: 'Thua các vòng đầu là <b>chết</b> sớm. Giữ lá to cho vòng lật bài cuối — lá lớn nhất ăn hết nồi chip.' },
    ],
  },
  chan: {
    glow: ['Bốc 1 lá từ nọc', 'Đánh lá này'],
    steps: [
      { sel: '#hand', t: '🀄 Bài trên tay', d: 'Xếp bài thành các <b>chắn</b> (đôi giống nhau) và <b>cạ</b> (2 lá cùng hàng). Đủ bộ là ù!' },
      { txt: 'Bốc 1 lá từ nọc', t: '🎴 Bốc hoặc ăn', d: 'Tới lượt: <b>bốc 1 lá từ nọc</b> hoặc ăn lá ở cửa nếu hợp bộ. Có 3 lá giống nhau thì <b>chíu</b> để ăn điểm.' },
      { sel: '#board', t: '🏆 Ù là thắng', d: 'Sau khi bốc/ăn, đánh 1 lá thừa ra cửa. Xếp đủ chắn và cạ thì hô <b>ù</b> để kết thúc ván.' },
    ],
  },
  cholon: {
    glow: ['.lot'],
    steps: [
      { sel: '#board', t: '🏪 Nhận đất mở tiệm', d: 'Chạm chọn các lô đất được chia để giữ lại. Gom các lô <b>liền nhau</b> thành tiệm thì thu tiền nhiều hơn.' },
      { txt: 'Mặc cả', t: '🤝 Mặc cả đổi chác', d: 'Bấm <b>Mặc cả</b> để đề nghị đổi đất với người khác. Trả giá khéo để gom đủ dãy đất mình cần.' },
      { sel: '#tray', t: '🏆 6 năm làm giàu', d: 'Khay này là đất và tiệm của bạn. Hết <b>6 năm</b>, ai giàu nhất thắng — đừng ôm đất lẻ không thành tiệm.' },
    ],
  },
  chuongtraicay: {
    glow: ['#btn-bell', '#btn-flip'],
    steps: [
      { sel: '#players', t: '🍓 Bài ngửa trên bàn', d: 'Mỗi người lật bài trái cây trước mặt. Nhìn các lá <b>ngửa trên cùng</b> và cộng từng loại quả.' },
      { sel: '#btn-flip', t: '👆 Tới lượt thì lật bài', d: 'Bấm <b>Lật bài</b> (hoặc Enter) để lật lá trên cùng của chồng mình đè lên lá cũ.' },
      { sel: '#btn-bell', t: '🔔 Đủ 5 là đập chuông', d: 'Một loại quả cộng lại <b>đúng 5</b> thì đập <b>chuông</b> thật nhanh (hoặc phím Cách) để ăn hết bài ngửa. Đập sai bị phạt đưa bài!' },
    ],
  },
  codam: {
    glow: ['.cd-cell'],
    steps: [
      { sel: '.cd-cell', t: '🔴 Chọn quân để đi', d: 'Chạm quân của mình, các ô đi được sẽ sáng lên. Quân đi chéo 1 ô về phía trước.' },
      { sel: '#screen-game', t: '⚔️ Ăn quân là bắt buộc', d: 'Có quân địch kề bên và ô sau trống thì phải <b>nhảy qua để ăn</b> — ăn được nhiều quân liên tiếp trong 1 lượt.' },
      { sel: '#tray-b', t: '👑 Phong Vua', d: 'Quân tới hàng cuối được phong <b>Vua</b>, đi chéo cả 2 hướng. Ăn hết quân địch hoặc khóa chặt chúng là thắng.' },
    ],
  },
  colat: {
    glow: ['.cl-cell'],
    steps: [
      { sel: '.cl-cell', t: '⚫ Đặt quân kẹp địch', d: 'Chạm ô trống sao cho hàng quân địch bị <b>kẹp giữa</b> quân mới và quân cũ của bạn — cả hàng lật sang màu bạn.' },
      { sel: '#ratiobar', t: '📊 Tỉ lệ quân', d: 'Thanh này cho biết ai đang nhiều quân hơn. Chiếm <b>góc bàn</b> là lợi thế lớn vì góc không bị lật lại.' },
      { sel: '#screen-game', t: '🏆 Nhiều quân hơn là thắng', d: 'Không đi được thì bỏ lượt. Bàn đầy hoặc cả hai hết nước, ai nhiều quân hơn thắng.' },
    ],
  },
  conhay: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '🔴 Chọn bi để nhảy', d: 'Chạm bi của mình rồi chạm ô đích. Bi bước 1 lỗ, hoặc <b>nhảy qua bi khác</b> sang lỗ trống phía sau.' },
      { sel: '#status', t: '🦘 Nhảy liên tiếp', d: 'Nhảy được 1 lần có thể nhảy tiếp nhiều lần trong cùng lượt — chuỗi nhảy dài giúp bi về đích nhanh hơn hẳn.' },
      { sel: '#screen-game', t: '🏆 Sang tam giác đối diện', d: 'Đưa hết <b>10 bi</b> sang tam giác đối diện của bàn sao trước đối thủ là thắng.' },
    ],
  },
  connect4: {
    glow: ['.cf-cell'],
    steps: [
      { sel: '.cf-cell', t: '🔴 Thả quân vào cột', d: 'Chạm 1 cột để thả quân xuống — quân rơi xuống ô trống thấp nhất của cột đó. Đỏ đi trước.' },
      { sel: '#screen-game', t: '👀 Vừa công vừa thủ', d: 'Xếp quân của mình thành hàng, đồng thời chặn khi đối thủ sắp đủ 4 quân liên tiếp.' },
      { sel: '#seats', t: '🏆 4 quân liên tiếp', d: 'Đủ <b>4 quân liên tiếp</b> ngang, dọc hoặc chéo là thắng ngay.' },
    ],
  },
  cothu: {
    glow: ['.ct-cell'],
    steps: [
      { sel: '.ct-cell', t: '🦁 Chọn thú để đi', d: 'Chạm con thú của mình rồi chạm ô đích. Mỗi thú có sức mạnh riêng, ghi số trên quân.' },
      { sel: '#screen-game', t: '🐘 Mạnh ăn yếu', d: 'Thú mạnh hơn ăn được thú yếu hơn — nhưng <b>Chuột ăn được Voi</b>! Hổ và Sư tử nhảy qua sông, bẫy làm yếu quân địch.' },
      { sel: '#seats', t: '🏆 Vào hang địch', d: 'Đưa 1 con thú vào <b>hang của đối thủ</b> là thắng, hoặc ăn hết thú của địch.' },
    ],
  },
  cotuong: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '♟️ Chọn quân để đi', d: 'Chạm quân của mình, các nước đi hợp lệ sẽ hiện ra. Chạm ô đích để đi hoặc ăn quân địch.' },
      { sel: '#turn', t: '⏱️ Lượt đi', d: 'Chỗ này báo tới lượt ai. Nhớ: <b>Pháo</b> ăn quân phải nhảy qua 1 quân làm ngòi, <b>Mã</b> bị cản chân thì không đi được hướng đó.' },
      { sel: '#acts', t: '🏆 Chiếu hết Tướng', d: 'Dồn Tướng địch vào thế không còn nước thoát là thắng. Bí quá có thể cầu hoà hoặc xin thua ở đây.' },
    ],
  },
  cotuongup: {
    glow: ['#board', '#btn-remaining'],
    steps: [
      { sel: '#board', t: '🎴 Quân đang úp', d: '15 quân mỗi bên <b>úp kín</b> — chạm quân của bạn, chấm <b>xanh</b> là ô đi được theo kiểu ô đang đứng.' },
      { sel: '#board', t: '👆 Đi rồi mới lật', d: 'Chạm ô đích để đi: quân <b>lật ra</b> mặt thật, từ đó đi theo đúng quân đó. Ăn quân úp chỉ <b>bạn</b> biết là quân gì.' },
      { sel: '#btn-remaining', t: '🔍 Còn úp', d: 'Bấm đây xem mỗi bên còn những quân nào <b>chưa lộ</b> để đoán nắp còn lại. Chiếu bí Tướng đối phương là thắng!' },
    ],
  },
  covay: {
    glow: ['.cv-cell'],
    steps: [
      { sel: '.cv-cell', t: '⚫ Đặt quân lên giao điểm', d: 'Chạm 1 giao điểm trống để đặt quân. Đen đi trước, hai bên luân phiên vây đất.' },
      { sel: '#screen-game', t: '⛓️ Vây và ăn quân', d: 'Quân hết <b>khí</b> (ô trống kề bên) sẽ bị ăn và nhấc khỏi bàn. Vây kín vùng đất để ghi điểm.' },
      { txt: 'Bỏ lượt', t: '🏁 Chốt điểm', d: 'Không còn nước có ích thì <b>Bỏ lượt</b>. Cả hai cùng bỏ thì chốt điểm — ai nhiều đất và quân hơn thắng.' },
    ],
  },
};
