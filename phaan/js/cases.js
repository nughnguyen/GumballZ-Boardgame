// 🗂️ Hồ Sơ Phá Án – 3 vụ án VIẾT MỚI, không sao chép vụ nào của web gốc.
// Mỗi vụ: tài liệu chia theo chặng, ổ khoá mã chặn bớt tài liệu, mỗi chặng 1 câu hỏi
// + nộp 1 tài liệu chứng minh. Gợi ý 3 mức KHÔNG BAO GIỜ chứa đáp án.
// Định dạng tài liệu (k): cv trình báo · ds danh sách người · giay giấy tờ · lk lời khai
// · bs lời khai bổ sung · anh ảnh/clue vẽ bằng CSS · cam bảng ghi (rows) · lock ổ khoá.
export const CASES = [
{
  id: 'hs-phongkhoa', t: 'Căn Phòng Khóa Trái', d: 1, where: 'Đà Lạt · sáng thứ Hai 09/03', mins: '30–40 phút', boss: 'Thám tử Hiền',
  brief: 'Công ty Du lịch Sao Mai, Đà Lạt. Sáng thứ Hai, bà giám đốc phát hiện chiếc đồng hồ cổ "Sao Mai 1962" biến mất khỏi ngăn kéo bàn làm việc. Phòng khóa trái từ trong, cửa chính còn nguyên ổ khóa, ngăn kéo không có dấu cạy phá. Ai đã vào được căn phòng khóa trái đó?',
  sus: [
    { id: 'lan', n: 'Trần Thu Lan', role: 'Giám đốc' },
    { id: 'quan', n: 'Đỗ Minh Quân', role: 'Kế toán' },
    { id: 'ha', n: 'Nguyễn Ngọc Hà', role: 'Lễ tân' },
    { id: 'dung', n: 'Phạm Quốc Dũng', role: 'Bảo vệ' },
  ],
  docs: [
    { id: 'cv', k: 'cv', t: 'Đơn trình báo', stage: 0, p: ['Người trình báo: bà TRẦN THU LAN, giám đốc Công ty Du lịch Sao Mai.', 'Sáng thứ Hai 09/03, bà thấy ngăn kéo bàn làm việc trống không: chiếc đồng hồ cổ "Sao Mai 1962" đã biến mất. Chiều thứ Sáu 06/03 bà về lúc 18 giờ, đồng hồ vẫn còn đó.', 'Phòng giám đốc khóa trái từ trong. Bà yêu cầu xác định ai đã lấy đồng hồ.'] },
    { id: 'ds', k: 'ds', t: 'Danh sách người liên quan', stage: 0, ppl: [
      ['Trần Thu Lan', 'Giám đốc, 45 tuổi', 'Người mất đồng hồ.'],
      ['Đỗ Minh Quân', 'Kế toán, 29 tuổi', 'Phòng kế toán ở tầng 2, cạnh phòng giám đốc.'],
      ['Nguyễn Ngọc Hà', 'Lễ tân, 24 tuổi', 'Mới vào làm 2 tháng, trực quầy tầng 1.'],
      ['Phạm Quốc Dũng', 'Bảo vệ, 50 tuổi', 'Giữ chìa dự phòng các phòng. Trực ca tối Chủ nhật.'],
    ] },
    { id: 'hientruong', k: 'anh', icon: '🪟', t: 'Ảnh hiện trường phòng giám đốc', at: 'Phòng giám đốc, tầng 2', stage: 0, p: ['Cửa sổ phòng hé khoảng 5 cm, chốt cửa sổ bị gãy.', 'Ổ khóa cửa chính còn nguyên, không dấu cạy. Ngăn kéo bàn không khóa, không dấu phá.'] },
    { id: 'khoa-cua', k: 'giay', t: 'Phiếu lắp khóa cửa phòng giám đốc', at: 'Dán sau cánh cửa', stage: 0, p: ['Ổ khóa cửa phòng giám đốc là loại tự khóa khi khép cửa lại.', 'Chìa dự phòng chỉ có bà Lan và anh Dũng (bảo vệ) giữ.'] },
    { id: 'bien', k: 'anh', icon: '🏢', t: 'Bảng hiệu công ty', at: 'Ngoài cổng', stage: 0, p: ['"CÔNG TY DU LỊCH SAO MAI — THÀNH LẬP NĂM 2012".'] },
    { id: 'giay-hen', k: 'giay', t: 'Mẩu giấy dưới thảm cửa phòng giám đốc', at: 'Hành lang tầng 2', stage: 0, p: ['Chữ viết tay, không ký tên: "Gặp nhau ở chỗ cũ, 21 giờ tối Chủ nhật."'] },
    { id: 'lk-lan', k: 'lk', who: 'lan', t: 'Lời khai – Trần Thu Lan', stage: 0, qa: [
      ['Bà về lúc mấy giờ thứ Sáu?', '18 giờ. Tôi khóa cửa phòng, xuống sảnh gặp anh Dũng rồi về. Đồng hồ vẫn trong ngăn kéo.'],
      ['Ai có chìa phòng bà?', 'Chỉ tôi và anh Dũng giữ chìa dự phòng.'],
    ] },
    { id: 'lk-quan', k: 'lk', who: 'quan', t: 'Lời khai – Đỗ Minh Quân', stage: 0, qa: [
      ['Cuối tuần anh có lên công ty không?', 'Không. Thứ Sáu tôi về lúc 18 giờ, cuối tuần ở nhà.'],
      ['Anh có biết chiếc đồng hồ cổ không?', 'Biết chứ, cả công ty đều biết bà Lan quý nó. Nhưng tôi không động vào đồ của sếp.'],
    ] },
    { id: 'lk-ha', k: 'lk', who: 'ha', t: 'Lời khai – Nguyễn Ngọc Hà', stage: 0, qa: [
      ['Tối Chủ nhật chị trực ở đâu?', 'Ở quầy lễ tân tầng 1, tới 22 giờ mới về. Tôi không lên tầng 2.'],
      ['Chị có thấy ai lên tầng 2 tối đó không?', 'Tôi mải nghe điện thoại, không để ý.'],
    ] },
    { id: 'lk-dung', k: 'lk', who: 'dung', t: 'Lời khai – Phạm Quốc Dũng', stage: 0, qa: [
      ['Tối Chủ nhật anh trực ở đâu?', 'Ở chốt bảo vệ dưới sảnh. 21 giờ tôi đi tuần một vòng tầng 1, tầng 2 tối om.'],
      ['Chìa dự phòng phòng giám đốc đâu?', 'Trong tủ trực của tôi, vẫn còn nguyên, không ai mượn.'],
    ] },
    /* chặng 2 */
    { id: 'kh1', k: 'lock', t: 'Tủ hồ sơ nhân sự (khóa số)', at: 'Phòng hành chính', stage: 1, lock: { kind: 'num', len: 4, q: 'Ổ khóa số 4 chữ số trên tủ hồ sơ.', ans: ['2012'], opens: ['hs-quan', 'hs-ha'], hint: ['Mã là một năm — năm nào gắn liền với công ty này?', 'Xem bảng hiệu ngoài cổng công ty.'] } },
    { id: 'hs-quan', k: 'giay', t: 'Hồ sơ nhân sự – Đỗ Minh Quân', at: 'Tủ hồ sơ nhân sự', stage: 1, p: ['Tháng trước Quân bị khiển trách vì tự ý mở ngăn kéo bàn giám đốc lấy con dấu khi bà Lan đi vắng.', 'Quân đang vay nóng bên ngoài, tháng nào cũng bị đòi nợ.'] },
    { id: 'hs-ha', k: 'giay', t: 'Hồ sơ nhân sự – Nguyễn Ngọc Hà', at: 'Tủ hồ sơ nhân sự', stage: 1, p: ['Hà quê ở Bảo Lộc, vào làm được 2 tháng, hồ sơ sạch, không vi phạm gì.'] },
    { id: 'cam', k: 'cam', t: 'Nhật ký camera hành lang tầng 2 – Chủ nhật 08/03', at: 'Phòng bảo vệ', stage: 1, rows: { h: ['Giờ', 'Người', 'Hướng đi'], r: [
      ['18:02', 'Trần Thu Lan', 'Xuống sảnh, ra về'],
      ['20:47', 'Đỗ Minh Quân', 'Quẹt thẻ lên tầng 2'],
      ['21:05', 'Đỗ Minh Quân', 'Xuống sảnh, ra về'],
      ['21:00', 'Phạm Quốc Dũng', 'Tuần tra tầng 1 (không lên tầng 2)']] } },
    /* chặng 3 */
    { id: 'giay-morse', k: 'giay', t: 'Mảnh giấy gấp trong túi áo khoác của Quân', at: 'Móc áo phòng kế toán', stage: 2, p: ['Dãy chấm và gạch viết tay: "– • –   • • • •   – – –   • –".', 'Bên dưới có ghi chú: "mật khẩu điện thoại".'] },
    { id: 'bang-morse', k: 'anh', icon: '📻', t: 'Bảng mã Morse', at: 'Sách hướng dẫn trong tủ', stage: 2, p: ['A •– · B –••• · C –•–• · D –•• · E • · F ••–• · G ––• · H •••• · I •• · J •––– · K –•– · L •–•• · M –– · N –• · O ––– · P •––• · Q ––•– · R •–• · S ••• · T – · U ••– · V •••– · W •–– · X –••– · Y –•–– · Z ––••', 'Mỗi nhóm chấm gạch là một chữ cái.'] },
    { id: 'kh2', k: 'lock', t: 'Điện thoại của Quân', at: 'Bàn làm việc phòng kế toán', stage: 2, lock: { kind: 'text', len: 4, q: 'Mật khẩu mở máy là một từ tiếng Việt không dấu, 4 chữ cái.', ans: ['khoa'], opens: ['tinnhan'], hint: ['Dãy chấm gạch trên mảnh giấy là mã Morse — tra bảng mã.', 'Mỗi nhóm chấm gạch là một chữ cái.'] } },
    { id: 'tinnhan', k: 'giay', t: 'Tin nhắn trong điện thoại của Quân', at: 'Điện thoại của Quân', stage: 2, p: ['Quân nhắn cho chủ tiệm cầm đồ Kim Phát lúc 21:12 tối Chủ nhật: "Sáng mai tôi mang đồng hồ cổ qua, anh giữ giá 45 triệu giúp tôi nhé."'] },
    { id: 'thexe', k: 'anh', icon: '🛵', t: 'Thẻ xe của Quân', at: 'Bãi xe công ty', stage: 2, p: ['Xe máy của Đỗ Minh Quân, biển số 49A-120.98.', 'Ghi chú của bảo vệ: "Mật khẩu tủ đồ cá nhân của nhân viên là 4 số cuối biển số xe của người đó."'] },
    /* chặng 4 */
    { id: 'kh3', k: 'lock', t: 'Tủ đồ cá nhân của Quân', at: 'Phòng thay đồ nhân viên', stage: 3, lock: { kind: 'num', len: 4, q: 'Ổ khóa số 4 chữ số trên tủ đồ cá nhân.', ans: ['2098'], opens: ['hoadon'], hint: ['Mã tủ là 4 số cuối biển số xe của chủ tủ.', 'Biển số xe của Quân ghi trên thẻ xe.'] } },
    { id: 'hoadon', k: 'giay', t: 'Hóa đơn tiệm cầm đồ Kim Phát', at: 'Tủ đồ cá nhân của Quân', stage: 3, p: ['Ngày 09/03, 08 giờ 00: cầm 1 đồng hồ cổ hiệu Sao Mai 1962, 45 triệu đồng.', 'Người cầm: ĐỖ MINH QUÂN.'] },
  ],
  stages: [
    { order: 'Trước hết: có dấu hiệu phá khóa không?', kind: 'pick', q: 'Phòng giám đốc có dấu hiệu bị phá khóa không?', opts: ['Không — ổ khóa còn nguyên, ngăn kéo không bị cạy', 'Có — ổ khóa cửa bị cạy tung', 'Có — ngăn kéo bàn bị phá', 'Không rõ — chưa kiểm tra hiện trường'], ok: 0,
      proof: ['hientruong'], proof2: [['hientruong', 'khoa-cua']], pq: 'Nộp tài liệu cho thấy tình trạng ổ khóa và ngăn kéo.',
      done: 'Đúng. Không ai phá khóa — vậy kẻ trộm vào bằng đường khác, hoặc có chìa khóa. Tối Chủ nhật có ai lên tầng 2 không?',
      hint: ['Nhìn kỹ ổ khóa cửa chính và ngăn kéo bàn trong ảnh hiện trường.', 'Kẻ trộm không cần phá gì mà vẫn vào được phòng.', 'Xem ảnh hiện trường phòng giám đốc.'] },
    { order: 'Tối Chủ nhật có ai lên tầng 2 không?', kind: 'pick', q: 'Tối Chủ nhật 08/03, ai đã lên tầng 2?', opts: ['Đỗ Minh Quân', 'Nguyễn Ngọc Hà', 'Phạm Quốc Dũng', 'Không ai lên tầng 2'], ok: 0,
      proof: ['cam'], proof2: [['cam', 'hs-quan']], pq: 'Nộp tài liệu cho thấy người đó có mặt trên tầng 2.',
      done: 'Đúng. Quân nói dối là cuối tuần ở nhà — camera ghi anh ta lên tầng 2 lúc 20:47. Anh ta vào phòng giám đốc bằng cách nào?',
      hint: ['Camera hành lang tầng 2 ghi lại mọi người lên xuống tối Chủ nhật.', 'Có người quẹt thẻ lên tầng 2 lúc 20:47.', 'Xem nhật ký camera hành lang tầng 2.'] },
    { order: 'Cửa chính còn nguyên, vậy Quân vào phòng bằng cách nào?', kind: 'text', q: 'Quân đã vào phòng giám đốc bằng cách nào? (gõ 2 chữ)', ans: ['cuaso', 'quacuaso', 'leocuaso', 'cuasophong'],
      proof: ['hientruong'], proof2: [['hientruong', 'khoa-cua']], pq: 'Nộp tài liệu cho thấy lối vào đó.',
      done: 'Chính xác. Chốt cửa sổ gãy, cửa hé 5 cm — Quân trèo qua cửa sổ, lấy đồng hồ trong ngăn kéo không khóa rồi trèo ra. Cửa chính vốn đã khóa từ thứ Sáu nên phòng trông như "khóa trái". Điện thoại Quân có gì?',
      hint: ['Cửa chính còn nguyên ổ khóa, ngăn kéo không bị cạy.', 'Chỗ nào trong phòng có dấu hiệu bị tác động?', 'Xem lại ảnh hiện trường.'] },
    { order: 'Điện thoại Quân giấu chuyện gì?', kind: 'who', q: 'Ai đã lấy chiếc đồng hồ cổ?', ok: 'quan',
      proof: ['hoadon'], proof2: [['hoadon', 'tinnhan']], pq: 'Nộp tài liệu cho thấy người đó mang đồng hồ đi cầm.',
      done: '',
      hint: ['Người này đang vay nóng và từng tự ý mở ngăn kéo bàn giám đốc.', 'Tin nhắn trong điện thoại của người này nhắc tới một tiệm cầm đồ.', 'Mở tủ đồ cá nhân của người này — mã là 4 số cuối biển số xe.'] },
  ],
  truth: ['Đỗ Minh Quân đang vay nóng bên ngoài, tháng nào cũng bị đòi nợ. Tháng trước anh ta từng tự ý mở ngăn kéo bàn giám đốc lấy con dấu.', 'Tối Chủ nhật 08/03, Quân quẹt thẻ lên tầng 2 lúc 20:47, trèo qua cửa sổ (chốt đã gãy), lấy chiếc đồng hồ cổ trong ngăn kéo không khóa rồi trèo ra. Cửa chính vốn đã khóa từ thứ Sáu nên căn phòng trông như bị khóa trái từ trong.', '21:12 Quân nhắn cho tiệm cầm đồ Kim Phát hẹn mang đồng hồ qua. Sáng thứ Hai 09/03 lúc 08 giờ, anh ta cầm chiếc đồng hồ lấy 45 triệu đồng.'],
  tl: [['06/03 18:00', 'Bà Lan khóa cửa phòng, đồng hồ vẫn trong ngăn kéo.'], ['08/03 20:47', 'Quân quẹt thẻ lên tầng 2.'], ['08/03 21:05', 'Quân xuống sảnh, ra về.'], ['08/03 21:12', 'Quân nhắn tin cho tiệm cầm đồ Kim Phát.'], ['09/03 08:00', 'Quân cầm đồng hồ cổ lấy 45 triệu đồng.'], ['09/03 08:30', 'Bà Lan phát hiện đồng hồ biến mất.']],
},
{
  id: 'hs-chonoi', t: 'Người Mất Tích Ở Chợ Nổi', d: 2, where: 'Cần Thơ · rạng sáng 14/04', mins: '45–60 phút', boss: 'Thám tử Hiền',
  brief: 'Chợ nổi Cái Răng, Cần Thơ. Rạng sáng nay, ghe trái cây của bà Tư (chủ ghe lâu năm) trôi dạt không người lái giữa sông. Bà Tư biến mất. Ghe còn nguyên, máy còn nổ, giỏ trái cây còn đầy. Bà Tư đã đi đâu — và đi với ai?',
  sus: [
    { id: 'bay', n: 'Bảy Tàu', role: 'Chủ ghe chở hàng' },
    { id: 'ut', n: 'Út Lành', role: 'Con gái bà Tư' },
    { id: 'sau', n: 'Sáu Bảnh', role: 'Chủ ghe du lịch' },
    { id: 'hai', n: 'Hai Lúa', role: 'Bạn hàng trái cây' },
  ],
  docs: [
    { id: 'cv', k: 'cv', t: 'Đơn trình báo', stage: 0, p: ['Người trình báo: cô ÚT LÀNH, con gái bà Tư.', 'Rạng sáng 14/04, ghe trái cây của bà Tư (bà TƯ NHÀN, 58 tuổi) trôi dạt không người lái giữa sông Hậu. Bà Tư không có ở trên ghe, điện thoại để lại trên ghe.', 'Yêu cầu: tìm bà Tư.'] },
    { id: 'ds', k: 'ds', t: 'Danh sách người liên quan', stage: 0, ppl: [
      ['Tư Nhàn', 'Chủ ghe trái cây, 58 tuổi', 'Người mất tích.'],
      ['Út Lành', 'Con gái bà Tư, 28 tuổi', 'Người trình báo.'],
      ['Sáu Bảnh', 'Chủ ghe du lịch, 40 tuổi', 'Chạy ghe du lịch trên sông Hậu.'],
      ['Bảy Tàu', 'Chủ ghe chở hàng, 52 tuổi', 'Ghe chở hàng neo ở bến vắng Vàm Xáng.'],
      ['Hai Lúa', 'Bạn hàng trái cây, 60 tuổi', 'Mua trái cây của bà Tư mỗi sáng.'],
    ] },
    { id: 'anh-ghe-tu', k: 'anh', icon: '🚤', t: 'Ảnh ghe của bà Tư trôi dạt', at: 'Giữa sông Hậu', stage: 0, p: ['Ghe còn nguyên vẹn, không dấu va chạm, không thủng.', 'Máy ghe còn nổ, giỏ trái cây còn đầy. Bà Tư rời ghe một cách bình thường, không phải tai nạn.'] },
    { id: 'giay-no', k: 'giay', t: 'Tờ giấy nợ trong giỏ của bà Tư', at: 'Ghe của bà Tư', stage: 0, p: ['Chữ viết tay của bà Tư: "Sáu Bảnh vay 80 triệu, hẹn trả 14/04. Không trả thì ra chính quyền."'] },
    { id: 'sotu', k: 'giay', t: 'Sổ tay của bà Tư', at: 'Ghe của bà Tư', stage: 0, p: ['Trang đầu ghi: "Mật khẩu điện thoại là ngày sinh Út Lành: 14/05".', 'Các trang sau ghi giá trái cây từng ngày.'] },
    { id: 'lk-bay', k: 'lk', who: 'bay', t: 'Lời khai – Bảy Tàu', stage: 0, qa: [
      ['Sáng nay anh ở đâu?', 'Tôi ngủ trên ghe chở hàng ở bến vắng Vàm Xáng, 5 giờ mới dậy. Ghe tôi neo ở đó từ tối qua.'],
      ['Anh có gặp bà Tư không?', 'Không. Mấy hôm nay tôi không chở hàng cho bà Tư.'],
    ] },
    { id: 'lk-ut', k: 'lk', who: 'ut', t: 'Lời khai – Út Lành', stage: 0, qa: [
      ['Mẹ chị thường ra chợ lúc mấy giờ?', '3 giờ rưỡi sáng. Hôm nay mẹ ra sớm hơn, khoảng 3 giờ.'],
      ['Mẹ chị có mâu thuẫn với ai không?', 'Có Sáu Bảnh vay tiền mẹ tôi 80 triệu, hẹn trả hôm nay.'],
    ] },
    { id: 'lk-sau', k: 'lk', who: 'sau', t: 'Lời khai – Sáu Bảnh', stage: 0, qa: [
      ['Anh có vay tiền bà Tư không?', 'Có vay 80 triệu, nhưng tôi hẹn trả vào cuối tháng, không phải hôm nay.'],
      ['Rạng sáng nay anh ở đâu?', 'Tôi ngủ ở nhà, 6 giờ mới ra bến. Ghe du lịch của tôi đậu ở bến chính cả đêm.'],
    ] },
    { id: 'lk-hai', k: 'lk', who: 'hai', t: 'Lời khai – Hai Lúa', stage: 0, qa: [
      ['Sáng nay anh có gặp bà Tư không?', 'Không. Thường 4 giờ bà Tư ghé bán cho tôi, hôm nay không thấy.'],
      ['Anh có thấy ghe lạ nào rời bến sớm không?', 'Trời còn tối, tôi không để ý.'],
    ] },
    /* chặng 2 */
    { id: 'kh1', k: 'lock', t: 'Điện thoại của bà Tư', at: 'Ghe của bà Tư', stage: 1, lock: { kind: 'num', len: 4, q: 'Mã PIN 4 chữ số mở điện thoại.', ans: ['1405'], opens: ['tinnhan'], hint: ['Mật khẩu là một ngày sinh trong gia đình.', 'Ngày sinh của Út Lành ghi trong sổ tay bà Tư.'] } },
    { id: 'tinnhan', k: 'giay', t: 'Tin nhắn cuối trong điện thoại bà Tư', at: 'Điện thoại của bà Tư', stage: 1, p: ['Tối 13/04, Sáu Bảnh nhắn: "4 giờ sáng mai ra cồn, tôi trả đủ 80 triệu. Chỉ hai người biết thôi, đừng nói với ai."'] },
    { id: 'soben', k: 'cam', t: 'Sổ ghe ra vào bến – rạng sáng 14/04', at: 'Trạm quản lý bến', stage: 1, rows: { h: ['Giờ', 'Ghe', 'Hướng'], r: [
      ['03:05', 'Ghe trái cây của bà Tư', 'Rời bến ra cồn'],
      ['04:12', 'Ghe du lịch của Sáu Bảnh', 'Rời bến ra cồn'],
      ['05:00', 'Ghe chở hàng của Bảy Tàu', 'Neo tại bến vắng Vàm Xáng'],
      ['06:00', 'Ghe du lịch của Sáu Bảnh', 'Về bến chính (chỉ có Sáu)']] } },
    /* chặng 3 */
    { id: 'giay-so', k: 'giay', t: 'Tờ giấy trong túi áo của Sáu Bảnh', at: 'Thu giữ tại bến', stage: 2, p: ['Dãy số viết tay: "19 · 1 · 21".', 'Bên dưới ghi: "mật khẩu hòm đồ".'] },
    { id: 'bang-chu', k: 'anh', icon: '🔢', t: 'Bảng mật mã chữ – số', at: 'Sách hướng dẫn trong tủ', stage: 2, p: ['A = 1 · B = 2 · C = 3 · D = 4 · E = 5 · F = 6 · G = 7 · H = 8 · I = 9 · J = 10 · K = 11 · L = 12 · M = 13 · N = 14 · O = 15 · P = 16 · Q = 17 · R = 18 · S = 19 · T = 20 · U = 21 · V = 22 · W = 23 · X = 24 · Y = 25 · Z = 26', 'Mỗi số là thứ tự một chữ cái trong bảng chữ cái.'] },
    { id: 'kh2', k: 'lock', t: 'Hòm đồ trên ghe du lịch của Sáu', at: 'Ghe du lịch của Sáu Bảnh', stage: 2, lock: { kind: 'text', len: 3, q: 'Ổ khóa chữ trên hòm đồ — mật khẩu là một từ không dấu, 3 chữ cái.', ans: ['sau'], opens: ['khan'], hint: ['Mỗi số là thứ tự một chữ cái: A = 1, B = 2…', 'Dãy số ghi trên tờ giấy trong túi áo — xem tài liệu đó.'] } },
    { id: 'khan', k: 'giay', t: 'Khăn tay và lọ thuốc trong hòm đồ của Sáu', at: 'Hòm đồ trên ghe du lịch', stage: 2, p: ['Một chiếc khăn tay thêu tên "TƯ NHÀN" — khăn của bà Tư.', 'Một lọ thuốc mê còn một nửa, mùi hắc.'] },
    { id: 'anh-ben', k: 'anh', icon: '📷', t: 'Ảnh camera bến lúc 04:12', at: 'Trạm quản lý bến', stage: 2, p: ['Ghe du lịch của Sáu rời bến lúc 04:12. Trên ghe, ngoài Sáu còn một người trùm khăn ngồi cúi đầu.'] },
    /* chặng 4 */
    { id: 'bs-sau', k: 'bs', who: 'sau', t: 'Lời khai bổ sung – Sáu Bảnh', stage: 3, qa: [
      ['(Cho xem ảnh camera) Người trùm khăn trên ghe anh là ai?', '…Là bà Tư. Tôi đón bà ra cồn trả tiền, bà bị say sóng nên trùm khăn.'],
      ['Vậy sao bà Tư không về cùng anh lúc 06:00?', 'Bà… bà muốn ở lại cồn thăm người quen. Tôi không biết gì thêm.'],
    ] },
    { id: 'thuy-trieu', k: 'giay', t: 'Bảng thủy triều hôm nay', at: 'Trạm quản lý bến', stage: 3, p: ['Nước lớn lúc 05:30, nước ròng lúc 11:30.', 'Ghi chú của trạm: "Mã cổng kho bãi bến vắng là giờ nước lớn, 4 số."'] },
    /* chặng 5 */
    { id: 'kh3', k: 'lock', t: 'Cổng kho bãi bến vắng Vàm Xáng', at: 'Bến vắng Vàm Xáng', stage: 4, lock: { kind: 'num', len: 4, q: 'Ổ khóa số 4 chữ số trên cổng kho bãi.', ans: ['0530'], opens: ['lichtrinh', 'anh-ghe'], hint: ['Mã cổng là giờ nước lớn hôm nay.', 'Bảng thủy triều ở trạm quản lý bến.'] } },
    { id: 'lichtrinh', k: 'giay', t: 'Lịch trình ghe chở hàng của Bảy Tàu', at: 'Kho bãi bến vắng', stage: 4, p: ['Ghe chở hàng neo tại bến vắng Vàm Xáng từ 05:00 sáng nay, không chở hàng, không ai lên xuống.', 'Khoang sau ghe có dấu hiệu vừa có người ở: chăn mỏng, chai nước, vỏ bánh.'] },
    { id: 'anh-ghe', k: 'anh', icon: '🚢', t: 'Ảnh ghe chở hàng neo ở bến vắng', at: 'Bến vắng Vàm Xáng', stage: 4, p: ['Ghe chở hàng của Bảy Tàu neo sát kho bãi, cửa khoang sau khép hờ.', 'Trên thành ghe có vết tay mới.'] },
  ],
  stages: [
    { order: 'Trước hết: đây có phải tai nạn chìm ghe không?', kind: 'pick', q: 'Bà Tư mất tích có phải do tai nạn chìm ghe không?', opts: ['Không — ghe còn nguyên, không dấu va chạm', 'Có — ghe bị thủng và chìm một phần', 'Có — máy ghe hỏng giữa sông', 'Không rõ — chưa đủ bằng chứng'], ok: 0,
      proof: ['anh-ghe-tu'], proof2: [['anh-ghe-tu', 'cv']], pq: 'Nộp tài liệu cho thấy ghe không gặp tai nạn.',
      done: 'Đúng. Ghe còn nguyên, máy còn nổ — bà Tư rời ghe một cách bình thường, có người đưa bà đi. Ai hẹn gặp bà lúc rạng sáng?',
      hint: ['Nhìn kỹ chiếc ghe trôi dạt: nó có bị hư hại gì không?', 'Máy ghe còn nổ, giỏ trái cây còn đầy — giống tai nạn không?', 'Xem ảnh ghe của bà Tư trôi dạt.'] },
    { order: 'Ai hẹn gặp bà Tư lúc 4 giờ sáng?', kind: 'pick', q: 'Ai đã hẹn gặp bà Tư lúc 4 giờ sáng nay?', opts: ['Sáu Bảnh', 'Bảy Tàu', 'Hai Lúa', 'Út Lành'], ok: 0,
      proof: ['tinnhan'], proof2: [['tinnhan', 'giay-no']], pq: 'Nộp tài liệu cho thấy cuộc hẹn đó.',
      done: 'Đúng. Sáu Bảnh hẹn bà Tư ra cồn lúc 4 giờ để trả 80 triệu — nhưng sổ bến ghi ghe Sáu rời bến lúc nào?',
      hint: ['Người hẹn gặp bà Tư nhắn tin từ tối hôm trước.', 'Mở điện thoại của bà Tư — mật khẩu ghi trong sổ tay.', 'Đọc tin nhắn cuối cùng trong điện thoại bà Tư.'] },
    { order: 'Ghe của Sáu rời bến lúc mấy giờ?', kind: 'text', q: 'Ghe du lịch của Sáu rời bến lúc mấy giờ? (gõ giờ, ví dụ 04:12)', ans: ['0412', '4h12', '4:12', '412'],
      proof: ['soben'], proof2: [['soben', 'anh-ben']], pq: 'Nộp tài liệu ghi giờ ghe rời bến.',
      done: 'Đúng, 04:12 — khớp với giờ hẹn. Trên ghe Sáu lúc đó còn một người trùm khăn. Người đó là ai, và Sáu đã làm gì bà Tư?',
      hint: ['Giờ ghe rời bến ghi trong sổ của trạm quản lý bến.', 'Ghe Sáu rời bến ngay sau giờ hẹn với bà Tư.', 'Xem sổ ghe ra vào bến.'] },
    { order: 'Ai đã đưa bà Tư đi khỏi chợ?', kind: 'who', q: 'Ai đã đưa bà Tư đi khỏi chợ nổi?', ok: 'sau',
      proof: ['khan'], proof2: [['khan', 'anh-ben']], pq: 'Nộp tài liệu cho thấy người đó giữ đồ của bà Tư.',
      done: 'Đúng. Khăn tay thêu tên bà Tư nằm trong hòm đồ của Sáu, cùng lọ thuốc mê. Sáu đưa bà Tư đi, nhưng bà đang bị giữ ở đâu?',
      hint: ['Người này nợ bà Tư một khoản tiền lớn.', 'Trong hòm đồ của người này có khăn tay của bà Tư.', 'Mở hòm đồ trên ghe du lịch — mật khẩu là dãy số trong túi áo.'] },
    { order: 'Bà Tư đang bị giữ ở đâu?', kind: 'pick', q: 'Bà Tư đang bị giữ ở đâu?', opts: ['Trên ghe chở hàng ở bến vắng Vàm Xáng', 'Ở nhà của Út Lành', 'Trên ghe du lịch của Sáu Bảnh', 'Ở cồn giữa sông'], ok: 0,
      proof: ['lichtrinh'], proof2: [['lichtrinh', 'anh-ghe']], pq: 'Nộp tài liệu cho thấy nơi đó có dấu người ở.',
      done: '',
      hint: ['Ghe chở hàng neo ở đâu từ 5 giờ sáng nay?', 'Cổng kho bãi mở bằng giờ nước lớn.', 'Xem lịch trình ghe chở hàng.'] },
  ],
  truth: ['Sáu Bảnh vay bà Tư 80 triệu và không muốn trả. Tối 13/04, Sáu nhắn tin hẹn bà Tư ra cồn lúc 4 giờ sáng để trả tiền, dặn bà đừng nói với ai.', 'Rạng sáng 14/04, Sáu đón bà Tư lên ghe du lịch lúc 04:12, đánh thuốc mê bà rồi đưa bà sang ghe chở hàng của Bảy Tàu đang neo ở bến vắng Vàm Xáng, nhốt bà trong khoang sau.', 'Sáu quay về bến chính lúc 06:00 một mình, nói dối là ngủ ở nhà. Khăn tay của bà Tư và lọ thuốc mê còn trong hòm đồ trên ghe Sáu đã tố cáo hắn.'],
  tl: [['13/04 tối', 'Sáu nhắn tin hẹn bà Tư ra cồn lúc 4 giờ sáng.'], ['14/04 03:05', 'Bà Tư rời bến ra cồn bằng ghe trái cây.'], ['14/04 04:12', 'Ghe du lịch của Sáu rời bến, trên ghe có bà Tư trùm khăn.'], ['14/04 05:00', 'Ghe chở hàng neo tại bến vắng Vàm Xáng.'], ['14/04 06:00', 'Sáu về bến chính một mình.'], ['14/04 06:30', 'Ghe trái cây của bà Tư trôi dạt không người lái.']],
},
{
  id: 'hs-dichuc', t: 'Di Chúc Giả', d: 3, where: 'Hà Nội · sau lễ tang ông Lộc', mins: '50–60 phút', boss: 'Thám tử Hiền',
  brief: 'Biệt thự họ Vương, Hà Nội. Ông Vương Văn Lộc, chủ tịch tập đoàn Vương Lộc, vừa qua đời. Bản di chúc công chứng để lại toàn bộ tài sản cho con trai út — nhưng con trai cả nghi chữ ký trên di chúc là giả. Ai đã giả mạo di chúc của ông Lộc, và vì sao?',
  sus: [
    { id: 'minh', n: 'Vương Quốc Minh', role: 'Con trai cả' },
    { id: 'thao', n: 'Vương Thu Thảo', role: 'Con gái' },
    { id: 'ut', n: 'Vương Quốc Bảo', role: 'Con trai út' },
    { id: 'khanh', n: 'Lê Duy Khánh', role: 'Luật sư riêng' },
  ],
  docs: [
    { id: 'cv', k: 'cv', t: 'Đơn trình báo', stage: 0, p: ['Người trình báo: ông VƯƠNG QUỐC MINH, con trai cả của ông Vương Văn Lộc.', 'Bản di chúc công chứng ngày 02/03 để lại toàn bộ tài sản cho em út Vương Quốc Bảo. Ông Minh nghi chữ ký trên di chúc không phải của cha mình.', 'Yêu cầu: xác minh chữ ký và người làm giả di chúc.'] },
    { id: 'ds', k: 'ds', t: 'Danh sách người liên quan', stage: 0, ppl: [
      ['Vương Văn Lộc', 'Chủ tịch tập đoàn Vương Lộc, đã mất', 'Người để lại di chúc.'],
      ['Vương Quốc Minh', 'Con trai cả, 42 tuổi', 'Người trình báo.'],
      ['Vương Thu Thảo', 'Con gái, 38 tuổi', 'Sống cùng cha trong biệt thự.'],
      ['Vương Quốc Bảo', 'Con trai út, 30 tuổi', 'Người hưởng toàn bộ di chúc.'],
      ['Lê Duy Khánh', 'Luật sư riêng, 45 tuổi', 'Người soạn và công chứng di chúc.'],
    ] },
    { id: 'dichuc', k: 'anh', icon: '📜', t: 'Ảnh bản di chúc công chứng', at: 'Văn phòng công chứng', stage: 0, p: ['Chữ ký "Vương Văn Lộc" cuối di chúc run tay, nét cuối kéo dài bất thường.', 'Di chúc công chứng ngày 02/03, chỉ có một nhân chứng ký tên.'] },
    { id: 'mau-chu', k: 'giay', t: 'Mẫu chữ ký thật của ông Lộc', at: 'Hợp đồng cũ trong két', stage: 0, p: ['Chữ ký ông Lộc trên các hợp đồng cũ: nét chữ gọn, dứt khoát, chữ "Lộc" viết liền một nét.', 'Chữ ký trên di chúc khác hẳn: run tay, chữ "Lộc" tách làm hai nét.'] },
    { id: 'bien-nha', k: 'anh', icon: '🏛️', t: 'Biển vàng ở sảnh tập đoàn', at: 'Sảnh tập đoàn Vương Lộc', stage: 0, p: ['"TẬP ĐOÀN VƯƠNG LỘC — THÀNH LẬP 12/08/1987".'] },
    { id: 'lk-minh', k: 'lk', who: 'minh', t: 'Lời khai – Vương Quốc Minh', stage: 0, qa: [
      ['Vì sao ông nghi di chúc giả?', 'Cha tôi vẫn minh mẫn, tuần trước còn nói sẽ chia đều cho ba anh em. Chữ ký này run tay như người tập ký.'],
      ['Ông có ở Hà Nội lúc cha mất không?', 'Tôi đi công tác Sài Gòn, về ngay khi nghe tin.'],
    ] },
    { id: 'lk-thao', k: 'lk', who: 'thao', t: 'Lời khai – Vương Thu Thảo', stage: 0, qa: [
      ['Chị sống cùng cha, có biết về di chúc không?', 'Ba chỉ nói sẽ để lại biệt thự cho em Bảo vì nó út, còn công ty chia đều. Tôi không biết bản di chúc này.'],
      ['Chị có từng tập ký tên cha không?', '…Hồi làm hồ sơ du học, ba ký mẫu cho tôi xem chữ ký của ba thôi.'],
    ] },
    { id: 'lk-ut', k: 'lk', who: 'ut', t: 'Lời khai – Vương Quốc Bảo', stage: 0, qa: [
      ['Anh có biết mình được hưởng toàn bộ không?', 'Tôi cũng bất ngờ. Nhưng di chúc đã công chứng, luật sư Khánh làm chứng.'],
      ['Anh có nợ nần gì không?', 'Tôi… có chơi chứng khoán thua lỗ, nợ khoảng 2 tỷ. Nhưng chuyện đó không liên quan.'],
    ] },
    { id: 'lk-khanh', k: 'lk', who: 'khanh', t: 'Lời khai – Lê Duy Khánh', stage: 0, qa: [
      ['Ông soạn di chúc này khi nào?', 'Ngày 02/03, theo yêu cầu của ông Lộc. Ông ấy ký trước mặt tôi và một nhân chứng.'],
      ['Vì sao chỉ có một nhân chứng?', 'Nhân chứng thứ hai bận việc đột xuất, chúng tôi công chứng sau. Thủ tục vẫn hợp lệ.'],
    ] },
    /* chặng 2 */
    { id: 'kh1', k: 'lock', t: 'Két sắt phòng làm việc ông Lộc', at: 'Phòng làm việc trong biệt thự', stage: 1, lock: { kind: 'num', len: 6, q: 'Ổ khóa số 6 chữ số trên két sắt.', ans: ['120887'], opens: ['hopdong', 'nhatky'], hint: ['Mã két là một ngày quan trọng của tập đoàn.', 'Xem biển vàng ở sảnh tập đoàn.'] } },
    { id: 'hopdong', k: 'giay', t: 'Hợp đồng gần nhất của ông Lộc', at: 'Két sắt phòng làm việc', stage: 1, p: ['Hợp đồng chuyển nhượng ký ngày 28/02: chữ ký ông Lộc vẫn gọn và dứt khoát.', 'Một tuần trước khi mất, tay ông Lộc vẫn ký vững — chữ ký run tay trên di chúc ngày 02/03 không thể là của ông.'] },
    { id: 'nhatky', k: 'giay', t: 'Nhật ký của ông Lộc', at: 'Két sắt phòng làm việc', stage: 1, p: ['Ngày 20/02: "Thảo xin chữ ký mẫu của ba để làm hồ sơ du học. Con bé ngồi tập ký cả buổi chiều, nét chữ giống ba đến lạ."', 'Ngày 25/02: "Ta sẽ chia đều cho ba đứa. Công ty cho Minh, biệt thự cho Thảo, Bảo lấy phần tiền mặt."'] },
    /* chặng 3 */
    { id: 'giay-sticky', k: 'giay', t: 'Giấy nhớ dán trên màn hình máy tính của Khánh', at: 'Văn phòng luật sư Khánh', stage: 2, p: ['Dãy số viết tay: "20 · 8 · 1 · 15".', 'Bên dưới ghi: "mật khẩu máy tính".'] },
    { id: 'bang-chu', k: 'anh', icon: '🔢', t: 'Bảng mật mã chữ – số', at: 'Sách hướng dẫn trong tủ', stage: 2, p: ['A = 1 · B = 2 · C = 3 · D = 4 · E = 5 · F = 6 · G = 7 · H = 8 · I = 9 · J = 10 · K = 11 · L = 12 · M = 13 · N = 14 · O = 15 · P = 16 · Q = 17 · R = 18 · S = 19 · T = 20 · U = 21 · V = 22 · W = 23 · X = 24 · Y = 25 · Z = 26', 'Mỗi số là thứ tự một chữ cái trong bảng chữ cái.'] },
    { id: 'kh2', k: 'lock', t: 'Máy tính của luật sư Khánh', at: 'Văn phòng luật sư Khánh', stage: 2, lock: { kind: 'text', len: 4, q: 'Mật khẩu mở máy là một từ không dấu, 4 chữ cái.', ans: ['thao'], opens: ['email'], hint: ['Mỗi số là thứ tự một chữ cái: A = 1, B = 2…', 'Dãy số trên giấy nhớ dán ở máy tính của Khánh.'] } },
    { id: 'email', k: 'giay', t: 'Email của Khánh gửi cho Thảo', at: 'Máy tính của Khánh', stage: 2, p: ['Ngày 01/03, Khánh viết cho Thảo: "Bản di chúc mới xong, cô tập ký cho giống nhé. Xong việc, Bảo hứa chia đôi căn biệt thự cho cô."', 'Ngày 02/03, Thảo trả lời: "Em ký xong rồi, anh mang đi công chứng đi."'] },
    /* chặng 4 */
    { id: 'lich', k: 'giay', t: 'Lịch để bàn của Thảo', at: 'Phòng của Thảo trong biệt thự', stage: 3, p: ['Ngày 14/03 được khoanh tròn đỏ, ghi chú: "ngày hẹn công chứng".'] },
    { id: 'kh3', k: 'lock', t: 'Hộc tủ khóa của Thảo', at: 'Phòng của Thảo trong biệt thự', stage: 3, lock: { kind: 'num', len: 4, q: 'Ổ khóa số 4 chữ số trên hộc tủ.', ans: ['1403'], opens: ['vo-tay'], hint: ['Mã là một ngày trên lịch để bàn của Thảo.', 'Ngày được khoanh tròn trên lịch.'] } },
    { id: 'vo-tay', k: 'giay', t: 'Vở tập ký tên của Thảo', at: 'Hộc tủ khóa của Thảo', stage: 3, p: ['Cả vở đầy chữ ký "Vương Văn Lộc" viết tay, trang đầu nguệch ngoạc, càng về sau càng giống chữ ký thật.', 'Trang cuối: một chữ ký giống hệt chữ ký trên bản di chúc.'] },
    /* chặng 5 */
    { id: 'bs-khanh', k: 'bs', who: 'khanh', t: 'Lời khai bổ sung – Lê Duy Khánh', stage: 4, qa: [
      ['(Cho xem email) Ông giải thích thế nào về email này?', '…Tôi chỉ giúp Thảo soạn thảo theo ý ông Lộc. Chữ ký là Thảo tự ký, tôi không biết.'],
      ['Ông nhận được gì từ Bảo?', 'Tôi không nhận gì cả.'],
    ] },
    { id: 'sao-ke', k: 'giay', t: 'Sao kê tài khoản của Bảo', at: 'Ngân hàng cung cấp', stage: 4, p: ['Ngày 03/03, Bảo chuyển cho Khánh 500 triệu đồng, nội dung: "cảm ơn anh".', 'Ngày 04/03, Bảo chuyển cho Thảo 800 triệu đồng, nội dung: "phần của chị".'] },
  ],
  stages: [
    { order: 'Trước hết: di chúc có điểm gì bất thường?', kind: 'pick', q: 'Điểm bất thường đầu tiên của bản di chúc là gì?', opts: ['Chữ ký khác nét chữ thật của ông Lộc', 'Giấy di chúc bị rách một góc', 'Không có nhân chứng nào ký tên', 'Ngày trên di chúc là ngày nghỉ lễ'], ok: 0,
      proof: ['mau-chu'], proof2: [['mau-chu', 'dichuc']], pq: 'Nộp tài liệu cho thấy chữ ký trên di chúc khác chữ ký thật.',
      done: 'Đúng. Chữ ký thật gọn và dứt khoát, còn chữ ký trên di chúc run tay, chữ "Lộc" tách làm hai nét. Ai đó đã tập ký tên ông Lộc — két sắt phòng làm việc có manh mối.',
      hint: ['So chữ ký trên di chúc với chữ ký thật của ông Lộc.', 'Chú ý nét chữ "Lộc" ở hai chữ ký.', 'Xem mẫu chữ ký thật của ông Lộc.'] },
    { order: 'Ai từng xin chữ ký mẫu của ông Lộc?', kind: 'pick', q: 'Ai từng xin chữ ký mẫu của ông Lộc để tập ký?', opts: ['Vương Thu Thảo', 'Vương Quốc Minh', 'Vương Quốc Bảo', 'Lê Duy Khánh'], ok: 0,
      proof: ['nhatky'], proof2: [['nhatky', 'hopdong']], pq: 'Nộp tài liệu ghi lại việc xin chữ ký mẫu.',
      done: 'Đúng. Nhật ký ghi Thảo ngồi tập ký cả buổi chiều, nét chữ giống ông Lộc đến lạ. Còn ai soạn ra bản di chúc mới này?',
      hint: ['Có người trong nhà từng ngồi tập ký tên ông Lộc cả buổi chiều.', 'Nhật ký của ông Lộc ghi lại chuyện này.', 'Mở két sắt phòng làm việc — mã là ngày thành lập tập đoàn.'] },
    { order: 'Ai là người soạn bản di chúc mới?', kind: 'pick', q: 'Ai đã soạn bản di chúc mới để lại toàn bộ cho Bảo?', opts: ['Lê Duy Khánh', 'Vương Quốc Minh', 'Vương Thu Thảo', 'Vương Quốc Bảo'], ok: 0,
      proof: ['email'], proof2: [['email', 'nhatky']], pq: 'Nộp tài liệu cho thấy người soạn di chúc.',
      done: 'Đúng. Khánh soạn di chúc, Thảo tập ký. Nhưng ai là người đã ký giả lên bản di chúc?',
      hint: ['Người soạn di chúc trao đổi qua email với người tập ký.', 'Mở máy tính của Khánh — mật khẩu là dãy số trên giấy nhớ.', 'Đọc email Khánh gửi ngày 01/03.'] },
    { order: 'Ai đã giả chữ ký trên di chúc?', kind: 'who', q: 'Ai đã giả chữ ký của ông Lộc lên bản di chúc?', ok: 'thao',
      proof: ['vo-tay'], proof2: [['vo-tay', 'email']], pq: 'Nộp tài liệu cho thấy người đó tập ký tên ông Lộc.',
      done: 'Đúng. Cả vở tập ký của Thảo, trang cuối giống hệt chữ ký trên di chúc. Câu cuối cùng: vì sao họ làm vậy?',
      hint: ['Người này sống cùng ông Lộc và từng xin chữ ký mẫu.', 'Trong hộc tủ khóa của người này có một quyển vở.', 'Mở hộc tủ — mã là ngày khoanh tròn trên lịch để bàn.'] },
    { order: 'Động cơ của vụ giả di chúc là gì?', kind: 'pick', q: 'Động cơ của vụ giả di chúc là gì?', opts: ['Bảo hứa chia cho Thảo một nửa căn biệt thự', 'Minh muốn chiếm toàn bộ công ty', 'Khánh muốn trả thù ông Lộc', 'Bảo tự làm mọi thứ một mình'], ok: 0,
      proof: ['email'], proof2: [['email', 'sao-ke']], pq: 'Nộp tài liệu nói rõ phần chia chác.',
      done: '',
      hint: ['Ai được lợi nhiều nhất từ bản di chúc giả?', 'Người hưởng di chúc đã chuyển tiền cho những ai?', 'Xem email ngày 01/03 và sao kê tài khoản của Bảo.'] },
  ],
  truth: ['Ông Lộc vẫn minh mẫn và định chia đều tài sản cho ba người con. Nhưng Bảo nợ 2 tỷ vì chơi chứng khoán thua lỗ, nên nhờ luật sư Khánh làm một bản di chúc giả để mình hưởng toàn bộ.', 'Khánh soạn bản di chúc mới, Thảo — người từng tập ký tên cha cả buổi chiều — ký giả chữ ký ông Lộc lên đó. Ngày 02/03, Khánh mang bản di chúc đi công chứng với chỉ một nhân chứng.', 'Sau khi công chứng, Bảo chuyển cho Khánh 500 triệu và cho Thảo 800 triệu để bịt miệng. Chữ ký run tay và cuốn vở tập ký của Thảo đã tố cáo cả ba.'],
  tl: [['20/02', 'Thảo xin chữ ký mẫu của cha, ngồi tập ký cả buổi chiều.'], ['25/02', 'Ông Lộc ghi nhật ký: sẽ chia đều cho ba người con.'], ['28/02', 'Ông Lộc ký hợp đồng, chữ ký vẫn gọn và dứt khoát.'], ['01/03', 'Khánh email cho Thảo: tập ký cho giống, xong việc chia đôi biệt thự.'], ['02/03', 'Bản di chúc giả được công chứng với một nhân chứng.'], ['03/03', 'Bảo chuyển cho Khánh 500 triệu đồng.'], ['04/03', 'Bảo chuyển cho Thảo 800 triệu đồng.']],
},
];
export const caseById = id => CASES.find(c => c.id === id) || CASES[0];
export const CASE_IDS = CASES.map(c => c.id);
