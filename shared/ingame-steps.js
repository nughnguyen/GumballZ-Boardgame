// 🧭 Dữ liệu hướng dẫn trong ván từng game (dùng bởi shared/ui/ingame-guide.js).
// steps: [{sel|txt, t: tiêu đề, d: chữ ngắn}] – chỉ từng chỗ cần bấm cho người lần đầu.
// glow: selector hoặc chữ của nút hành động chính (sáng lên khi tới lượt). ownTour: game đã có tour riêng.
export const STEPS = {
  typhu: { ownTour: true, glow: ['#rollfab'] },
  cangua: {
    glow: ['#rollfab'],
    steps: [
      { sel: '#rollfab', t: '🎲 Đổ xúc xắc', d: 'Tới lượt bạn thì <b>giữ</b> nút này rồi <b>thả</b> ra để đổ. Đổ <b>đôi</b> hoặc <b>1+6</b> mới xuất được ngựa khỏi chuồng.' },
      { sel: '#panel', t: '🐴 Chọn ngựa để đi', d: 'Đổ xong, các <b>điểm đến sáng lên</b> trên bàn. Chạm vào điểm đến (hoặc nút cùng số) để đi. Đáp đúng ô ngựa địch là <b>đá</b> nó về chuồng!' },
      { sel: '#players', t: '🏁 Đích của bạn', d: 'Đưa cả 4 ngựa chạy hết vòng rồi lên <b>chuồng đích</b> ở giữa bàn. Thẻ này cho biết ngựa của ai đang ở đâu.' },
    ],
  },
  camel: {
    glow: ['.tkc'],
    steps: [
      { sel: '.tkc', t: '🎫 Đặt cược chặng', d: 'Bấm vào thẻ lạc đà bạn đoán sẽ <b>dẫn đầu chặng này</b>. Cược sớm được vé điểm cao hơn.' },
      { sel: '#screen-game', t: '🐫 Lạc đà chạy chồng nhau', d: 'Lạc đà đáp lên ô có lạc đà khác sẽ <b>đứng chồng lên lưng</b> và được cõng đi. Đoán đúng con về nhất để thắng lớn!' },
    ],
  },
  uno: {
    glow: ['Rút bài'],
    steps: [
      { txt: 'Rút bài', t: '🂠 Không có bài đánh?', d: 'Đánh lá cùng <b>màu</b> hoặc cùng <b>số</b> với lá trên bàn. Không có lá nào hợp thì bấm <b>Rút bài</b>.' },
      { sel: '#screen-game', t: '🎴 Hết bài là thắng', d: 'Lá đặc biệt đổi màu, cấm lượt, bắt rút thêm. Còn 1 lá nhớ hô <b>UNO</b> kẻo bị phạt rút bài!' },
    ],
  },
  bacao: {
    steps: [
      { sel: '#screen-game', t: '🃏 Ba Cào', d: 'Mỗi người 3 lá, cộng điểm lấy <b>hàng đơn vị</b> — 9 nút là cao nhất, ba lá hình là <b>Ba Cào</b> thắng tuyệt đối.' },
      { sel: '#round-tag', t: '👑 Nhà cái', d: 'Thẻ này cho biết ai làm cái ván này. Đặt cược xong chờ lật bài so điểm với nhà cái.' },
    ],
  },
  bingo: {
    steps: [
      { sel: '#screen-game', t: '🔢 Bingo siêu tốc', d: 'Số được gọi tới đâu, chạm vào <b>ô số đó</b> trên bảng của bạn tới đó. Đủ một hàng ngang/dọc/chéo là <b>BINGO</b>!' },
    ],
  },
};
