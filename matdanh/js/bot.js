// 🤖 Bot Mật Danh – chỉ dùng thông tin của chính nó (bản đồ bí mật của đội
// mình + gợi ý công khai). Không đọc từ hay vai trò của đội bạn.
// - Chỉ huy (bot): chọn gợi ý từ bảng liên tưởng CLUES – gom được nhiều từ
//   đội mình nhất, tránh từ đội bạn / dân thường, né sát thủ.
// - Đặc vụ (bot): đoán theo gợi ý – từ nào cùng nhóm liên tưởng với gợi ý
//   thì ưu tiên, rồi tới từ chung tiếng với gợi ý.
// Cấp độ (p.level): easy = Dễ (hay đoán bừa), medium = Vừa, hard = Khó.
import { norm, bare, clueOk } from './engine.js?v=1';

// clue → các từ trên bàn thường đi cùng nhóm nghĩa đó.
// (Chỉ là gợi ý cho bot; bot vẫn kiểm tra gợi ý hợp lệ trước khi gửi.)
const CLUES = [
  ['biển', ['cá mập', 'cá voi', 'san hô', 'sò', 'cua', 'tôm', 'mực', 'thuyền', 'thuyền buồm', 'tàu thuỷ', 'cát', 'đảo', 'sóng biển', 'lặn biển', 'phao', 'câu cá', 'lưới', 'neo']],
  ['trái cây', ['táo', 'chuối', 'xoài', 'cam', 'chanh', 'dừa', 'dưa hấu', 'sầu riêng', 'nho', 'đào', 'mận', 'ổi', 'mít', 'vải', 'nhãn', 'lê', 'bưởi', 'dứa', 'quýt', 'dâu tây']],
  ['món ăn', ['phở', 'cơm tấm', 'bún chả', 'bánh chưng', 'bánh mì', 'nem', 'bánh xèo', 'bánh cuốn', 'hủ tiếu', 'bún bò', 'mì quảng', 'bánh bèo', 'bánh canh', 'chè', 'xôi', 'bánh giò', 'chả giò', 'gỏi cuốn', 'bún riêu', 'cơm gà']],
  ['đồ uống', ['cà phê', 'trà sữa', 'trà đá', 'nước mía', 'nước cam', 'sinh tố', 'bia', 'nước ngọt', 'sữa đậu nành', 'nước dừa', 'trà xanh', 'cà phê sữa', 'nước ép']],
  ['nhà bếp', ['nồi', 'chảo', 'đũa', 'thìa', 'dao', 'kéo', 'bát', 'cốc', 'chai', 'hộp', 'muối', 'đường', 'nước mắm', 'mật ong', 'tủ lạnh', 'bếp ga', 'lò nướng', 'máy xay', 'thớt', 'xoong']],
  ['ngôi nhà', ['cửa', 'cửa sổ', 'mái nhà', 'cầu thang', 'thang máy', 'ban công', 'sân', 'vườn', 'phòng khách', 'phòng ngủ', 'nhà bếp', 'nhà tắm', 'gara', 'hàng rào', 'ban công', 'mái hiên']],
  ['động vật', ['chó', 'mèo', 'gà', 'vịt', 'trâu', 'bò', 'lợn', 'ngựa', 'voi', 'khỉ', 'rắn', 'cọp', 'sư tử', 'gấu', 'thỏ', 'chuột', 'ếch', 'ong', 'bướm', 'cá chép']],
  ['cơ thể', ['đầu', 'mắt', 'mũi', 'miệng', 'tai', 'tay', 'chân', 'tóc', 'răng', 'lưỡi', 'tim', 'não', 'xương', 'da', 'móng tay', 'vai', 'lưng', 'bụng', 'cổ', 'má']],
  ['quần áo', ['áo dài', 'áo thun', 'quần jean', 'váy', 'giày', 'dép', 'mũ', 'khăn', 'túi xách', 'ví', 'thắt lưng', 'găng tay', 'áo khoác', 'quần short', 'đồng phục', 'cà vạt', 'áo len', 'quần tây']],
  ['trường học', ['bảng', 'phấn', 'sách', 'vở', 'bút', 'thước', 'cặp sách', 'bàn học', 'ghế', 'lớp học', 'sân trường', 'thư viện', 'cờ', 'trống trường', 'bảng đen', 'giáo viên', 'học sinh']],
  ['thể thao', ['bóng đá', 'bóng rổ', 'bóng chuyền', 'cầu lông', 'bóng bàn', 'bơi lội', 'chạy bộ', 'quần vợt', 'gôn', 'võ thuật', 'đua xe', 'leo núi', 'trượt tuyết', 'cử tạ', 'nhảy cao', 'bóng chày']],
  ['âm nhạc', ['đàn guitar', 'đàn piano', 'trống', 'sáo', 'violin', 'micro', 'loa', 'bài hát', 'ca sĩ', 'nhạc cụ', 'dàn nhạc', 'điệu nhảy', 'nhạc rock', 'nhạc pop', 'đĩa nhạc']],
  ['thiên nhiên', ['mưa', 'nắng', 'mây', 'gió', 'bão', 'sấm sét', 'cầu vồng', 'tuyết', 'sương mù', 'núi', 'sông', 'hồ', 'rừng', 'biển', 'sa mạc', 'thác nước', 'đồng cỏ', 'hang động']],
  ['vũ trụ', ['mặt trời', 'mặt trăng', 'ngôi sao', 'trái đất', 'hành tinh', 'tên lửa', 'phi hành gia', 'vệ tinh', 'thiên thạch', 'ngân hà', 'sao chổi', 'vũ trụ', 'sao băng', 'kính viễn vọng']],
  ['phương tiện', ['xe đạp', 'xe máy', 'ô tô', 'xe buýt', 'tàu hoả', 'máy bay', 'tàu thuỷ', 'xe tải', 'xe cứu thương', 'xe cảnh sát', 'thuyền', 'trực thăng', 'tàu điện', 'xe kéo', 'xe lăn']],
  ['công nghệ', ['máy tính', 'điện thoại', 'màn hình', 'bàn phím', 'chuột máy tính', 'tai nghe', 'máy ảnh', 'máy in', 'đồng hồ', 'robot', 'máy tính bảng', 'loa bluetooth', 'sạc pin', 'wifi', 'internet']],
  ['y tế', ['bác sĩ', 'y tá', 'bệnh viện', 'thuốc', 'kim tiêm', 'băng gạc', 'xe lăn', 'khẩu trang', 'nhiệt kế', 'ống nghe', 'phòng mổ', 'thuốc kháng sinh', 'vitamin', 'cấp cứu']],
  ['tết', ['bánh chưng', 'cây nêu', 'câu đối', 'múa lân', 'lì xì', 'pháo hoa', 'hoa đào', 'hoa mai', 'dưa hành', 'thịt kho', 'mứt', 'bánh tét', 'đèn lồng', 'ông Táo', 'chúc tết']],
  ['cưới', ['đám cưới', 'tráp cưới', 'thiệp mời', 'trầu cau', 'lì xì', 'bánh kem', 'quà', 'nến thơm', 'bóng bay', 'sinh nhật', 'hoa hồng', 'hoa sen', 'nhẫn', 'vòng cổ', 'dây chuyền']],
  ['siêu anh hùng', ['người nhện', 'người dơi', 'siêu nhân', 'người sắt', 'người khổng lồ', 'người sói', 'người ngoài hành tinh', 'robot biến hình', 'phù thuỷ', 'hiệp sĩ', 'rồng', 'quái vật']],
  ['cổ tích', ['công chúa', 'hoàng tử', 'phù thuỷ', 'nàng tiên', 'rồng', 'quái vật', 'lâu đài', 'cây đũa thần', 'quả táo độc', 'gương thần', 'hoàng hậu', 'nhà vua', 'hiệp sĩ', 'ngựa trắng']],
  ['màu sắc', ['đỏ', 'xanh', 'vàng', 'tím', 'hồng', 'cam', 'trắng', 'đen', 'nâu', 'xám', 'cầu vồng', 'bút màu', 'sơn', 'màu nước', 'bảng màu']],
  ['tiền bạc', ['tiền', 'vàng', 'bạc', 'kim cương', 'ngân hàng', 'thẻ tín dụng', 'ví tiền', 'két sắt', 'đồng xu', 'tờ tiền', 'kho báu', 'đồng hồ vàng', 'nhẫn vàng', 'dây chuyền']],
  ['nông trại', ['trâu', 'bò', 'lợn', 'gà', 'vịt', 'cừu', 'dê', 'ngựa', 'rơm', 'lúa', 'ngô', 'khoai', 'cày', 'ruộng', 'bùn', 'chuồng', 'cối xay gió', 'người nông dân']],
  ['đồ chơi', ['búp bê', 'gấu bông', 'lego', 'xếp hình', 'bóng bay', 'diều', 'xe đồ chơi', 'bộ xếp hình', 'cờ vua', 'cờ tướng', 'bài tây', 'xúc xắc', 'bập bênh', 'cầu trượt', 'xích đu']],
  ['bờ biển', ['cát', 'vỏ sò', 'sao biển', 'cua', 'tôm', 'cá', 'thuyền', 'phao', 'kem chống nắng', 'dù', 'ghế tắm nắng', 'sóng', 'bãi biển', 'đảo', 'san hô', 'ngọc trai']],
  ['rừng rậm', ['cây', 'lá', 'khỉ', 'vẹt', 'rắn', 'voi', 'hổ', 'sư tử', 'thác nước', 'hang động', 'dây leo', 'nấm', 'cỏ', 'hoa dại', 'ong', 'bướm', 'chuồn chuồn']],
  ['mùa đông', ['tuyết', 'áo khoác', 'khăn len', 'găng tay', 'người tuyết', 'lò sưởi', 'trượt tuyết', 'giáng sinh', 'cây thông', 'quà giáng sinh', 'ông già noel', 'tuần lộc', 'băng', 'lạnh']],
  ['mùa hè', ['nắng', 'biển', 'kem', 'dưa hấu', 'quạt', 'điều hoà', 'bơi lội', 'áo tắm', 'mũ rơm', 'nước đá', 'dừa', 'du lịch', 'cắm trại', 've sầu', 'hoa phượng']],
  ['đi học', ['sách', 'vở', 'bút', 'cặp', 'bảng', 'phấn', 'thước', 'lớp học', 'bài kiểm tra', 'điểm số', 'học bổng', 'tốt nghiệp', 'giáo viên', 'bạn học', 'thư viện', 'căng tin']],
  ['chợ', ['rau', 'thịt', 'cá', 'trái cây', 'gạo', 'quần áo', 'đồ chơi', 'hoa', 'gia vị', 'tiền lẻ', 'cân', 'rổ', 'túi nilon', 'người bán hàng', 'mặc cả', 'sạp hàng']],
  ['em bé', ['nôi', 'bình sữa', 'núm vú', 'tã', 'gấu bông', 'ngựa gỗ', 'búp bê', 'con quay', 'xếp hình', 'quả bóng', 'quả cầu', 'diều', 'bập bênh', 'xích đu', 'cầu trượt', 'bi']],
  ['lễ hội', ['pháo hoa', 'múa lân', 'đèn lồng', 'hoa đăng', 'hội chợ', 'trò chơi dân gian', 'bánh chưng', 'câu đối', 'lì xì', 'múa rối nước', 'chọi trâu', 'đua thuyền', 'hát quan họ']],
  ['phim ảnh', ['máy quay', 'màn hình', 'rạp chiếu phim', 'diễn viên', 'đạo diễn', 'kịch bản', 'bỏng ngô', 'ghế ngồi', 'màn ảnh', 'phim hoạt hình', 'phim kinh dị', 'siêu anh hùng', 'giải thưởng']],
  ['du lịch', ['vali', 'hộ chiếu', 'vé máy bay', 'khách sạn', 'bản đồ', 'máy ảnh', 'bãi biển', 'núi', 'hướng dẫn viên', 'quà lưu niệm', 'sân bay', 'taxi', 'thẻ lên máy bay']],
  ['bệnh tật', ['cảm cúm', 'sốt', 'ho', 'đau đầu', 'đau bụng', 'thuốc', 'bác sĩ', 'bệnh viện', 'khẩu trang', 'nhiệt kế', 'vitamin', 'nghỉ ngơi', 'tiêm phòng', 'khám bệnh']],
  ['công việc', ['văn phòng', 'máy tính', 'bàn làm việc', 'ghế', 'điện thoại', 'cuộc họp', 'hợp đồng', 'lương', 'sếp', 'đồng nghiệp', 'dự án', 'báo cáo', 'máy in', 'cà phê']],
  ['thời gian', ['đồng hồ', 'lịch', 'giây', 'phút', 'giờ', 'ngày', 'tuần', 'tháng', 'năm', 'sáng', 'trưa', 'chiều', 'tối', 'đêm', 'bình minh', 'hoàng hôn']],
  ['cảm xúc', ['vui vẻ', 'buồn', 'giận', 'sợ hãi', 'ngạc nhiên', 'hạnh phúc', 'yêu thương', 'cười', 'khóc', 'ôm', 'nụ hôn', 'nước mắt', 'trái tim', 'tình bạn', 'tình yêu']],
  ['ngủ', ['giường', 'gối', 'chăn', 'đèn ngủ', 'áo ngủ', 'giấc mơ', 'đồng hồ báo thức', 'ngáp', 'buồn ngủ', 'phòng ngủ', 'màn', 'nệm', 'gối ôm', 'chuyện cổ tích']],
  ['sạch sẽ', ['xà phòng', 'bàn chải', 'kem đánh răng', 'khăn tắm', 'dầu gội', 'vòi sen', 'gương', 'máy giặt', 'bột giặt', 'chổi', 'cây lau nhà', 'thùng rác', 'nước rửa chén']],
  ['trái đất', ['núi', 'sông', 'biển', 'rừng', 'sa mạc', 'đại dương', 'băng', 'lửa', 'đất', 'đá', 'cát', 'mây', 'mưa', 'gió', 'nắng', 'cỏ', 'hoa', 'cây']],
  ['văn phòng', ['máy tính', 'bàn', 'ghế', 'điện thoại', 'máy in', 'giấy', 'bút', 'kẹp giấy', 'tài liệu', 'hồ sơ', 'lịch', 'đồng hồ', 'cà phê', 'máy photocopy']],
  ['trò chơi', ['cờ vua', 'cờ tướng', 'xúc xắc', 'bài tây', 'lego', 'xếp hình', 'bóng', 'dây nhảy', 'cầu lông', 'bóng đá', 'trò chơi điện tử', 'máy chơi game', 'điều khiển', 'giải thưởng']],
  ['ăn vặt', ['kẹo', 'kem', 'bánh quy', 'bỏng ngô', 'bim bim', 'sô cô la', 'kẹo dẻo', 'bánh snack', 'trái cây sấy', 'hạt dưa', 'hạt điều', 'bánh tráng', 'xúc xích', 'nước ngọt']],
  ['âm thanh', ['tiếng chim', 'tiếng mưa', 'tiếng sấm', 'tiếng chuông', 'tiếng còi', 'tiếng đàn', 'tiếng hát', 'tiếng cười', 'tiếng vỗ tay', 'loa', 'micro', 'tai nghe', 'nhạc', 'điệu nhảy']],
  ['mùa xuân', ['hoa đào', 'hoa mai', 'tết', 'bánh chưng', 'lì xì', 'mưa phùn', 'chim én', 'cây cối đâm chồi', 'nắng ấm', 'hoa', 'bướm', 'ong', 'du xuân', 'lễ hội']],
  ['mùa thu', ['lá vàng', 'lá rơi', 'trăng rằm', 'bánh trung thu', 'đèn lồng', 'gió heo may', 'cốm', 'hoa sữa', 'trung thu', 'mưa', 'se lạnh', 'chị hằng', 'chú cuội']],
  ['đồ điện', ['tivi', 'tủ lạnh', 'máy giặt', 'điều hoà', 'quạt', 'đèn', 'bàn là', 'máy hút bụi', 'lò vi sóng', 'nồi cơm điện', 'máy sấy tóc', 'ấm điện', 'ổ cắm', 'công tắc']],
  ['sông nước', ['thuyền', 'cá', 'câu cá', 'lưới', 'cầu', 'bến', 'nước', 'sóng', 'đò', 'phà', 'cá chép', 'sen', 'súng', 'bèo', 'lục bình', 'cò', 'vịt']],
  ['núi non', ['đỉnh núi', 'đá', 'hang động', 'thác nước', 'rừng', 'mây', 'sương mù', 'leo núi', 'cắm trại', 'khỉ', 'chim', 'hoa dại', 'suối', 'đường mòn', 'lều']],
  ['bầu trời', ['mây', 'mặt trời', 'mặt trăng', 'ngôi sao', 'cầu vồng', 'chim', 'máy bay', 'diều', 'bão', 'sấm sét', 'mưa', 'nắng', 'gió', 'bầu trời xanh', 'phi hành gia']],
  ['đồ ngọt', ['kẹo', 'kem', 'bánh kem', 'sô cô la', 'mứt', 'mật ong', 'đường', 'bánh ngọt', 'bánh quy', 'trà sữa', 'sinh tố', 'nước ép', 'bánh flan', 'chè', 'bánh pudding']],
  ['món mặn', ['phở', 'cơm', 'bún', 'mì', 'thịt', 'cá', 'tôm', 'cua', 'trứng', 'rau', 'canh', 'lẩu', 'nướng', 'chiên', 'xào', 'nước mắm', 'muối', 'tiêu']],
  ['học tập', ['sách', 'vở', 'bút', 'bảng', 'bài tập', 'kiểm tra', 'thi cử', 'điểm số', 'học bổng', 'tốt nghiệp', 'thư viện', 'giáo viên', 'bạn học', 'lớp học', 'trường học']],
  ['giải trí', ['phim', 'nhạc', 'trò chơi', 'công viên', 'rạp chiếu phim', 'karaoke', 'đi dạo', 'du lịch', 'đọc sách', 'chơi game', 'xem tivi', 'nghe nhạc', 'thể thao', 'cắm trại']],
  ['giao thông', ['đèn giao thông', 'đường', 'cầu', 'xe', 'tài xế', 'biển báo', 'vạch kẻ đường', 'ngã tư', 'cảnh sát giao thông', 'xe buýt', 'bến xe', 'ga tàu', 'sân bay', 'vé xe']],
  ['nghề nghiệp', ['bác sĩ', 'giáo viên', 'kỹ sư', 'luật sư', 'đầu bếp', 'thợ mộc', 'thợ may', 'nông dân', 'cảnh sát', 'lính cứu hoả', 'phi công', 'ca sĩ', 'diễn viên', 'nhà văn']],
  ['hoàng gia', ['nhà vua', 'hoàng hậu', 'công chúa', 'hoàng tử', 'vương miện', 'ngai vàng', 'lâu đài', 'quyền trượng', 'hiệp sĩ', 'cung điện', 'quốc vương', 'nữ hoàng', 'hoàng tử bé']],
  ['ma thuật', ['phù thuỷ', 'đũa thần', 'sách phép', 'bùa', 'thần chú', 'tiên', 'rồng', 'quái vật', 'lâu đài', 'gương thần', 'quả táo độc', 'chổi bay', 'nàng tiên cá']],
  ['đại dương', ['cá voi', 'cá mập', 'san hô', 'bạch tuộc', 'sò', 'tôm', 'cua', 'sao biển', 'ngọc trai', 'tàu', 'thuyền', 'sóng', 'đảo', 'lặn', 'cá heo', 'rùa biển']],
  ['sa mạc', ['cát', 'lạc đà', 'nắng', 'xương rồng', 'ốc đảo', 'nước', 'nóng', 'khô', 'gió', 'cát vàng', 'du mục', 'lều', 'sao', 'đêm', 'mặt trời']],
  ['băng giá', ['tuyết', 'băng', 'người tuyết', 'chim cánh cụt', 'gấu bắc cực', 'trượt tuyết', 'lạnh', 'áo khoác', 'lò sưởi', 'băng đăng', 'sông băng', 'hải cẩu', 'cá voi trắng']],
  ['rạp xiếc', ['chú hề', 'xiếc', 'dây', 'thăng bằng', 'khỉ', 'voi', 'sư tử', 'bóng', 'vòng lửa', 'ảo thuật', 'bong bóng', 'kẹo bông', 'vé xem', 'sân khấu', 'ánh đèn']],
  ['thư viện', ['sách', 'kệ sách', 'bàn đọc', 'đèn bàn', 'thẻ thư viện', 'im lặng', 'từ điển', 'truyện', 'tạp chí', 'báo', 'máy tính', 'ghế', 'giá sách', 'thủ thư']],
  ['công viên', ['cây xanh', 'ghế đá', 'xích đu', 'cầu trượt', 'bập bênh', 'hoa', 'chim', 'đi dạo', 'chạy bộ', 'diều', 'bóng', 'hồ nước', 'cỏ', 'đường mòn', 'băng ghế']],
  ['bệnh viện', ['bác sĩ', 'y tá', 'bệnh nhân', 'giường bệnh', 'thuốc', 'kim tiêm', 'xe lăn', 'phòng cấp cứu', 'máy thở', 'ống nghe', 'băng gạc', 'khẩu trang', 'xe cứu thương']],
  ['sân bay', ['máy bay', 'vé', 'hộ chiếu', 'vali', 'hành lý', 'phi công', 'tiếp viên', 'đường băng', 'tháp kiểm soát', 'cửa lên máy bay', 'chuyến bay', 'hải quan', 'taxi']],
  ['bếp núc', ['nồi', 'chảo', 'dao', 'thớt', 'bát', 'đũa', 'thìa', 'muối', 'đường', 'dầu ăn', 'gia vị', 'tủ lạnh', 'bếp ga', 'lò nướng', 'nồi cơm điện', 'máy xay']],
  ['đồng quê', ['ruộng lúa', 'trâu', 'bò', 'cánh đồng', 'làng quê', 'ao', 'cây đa', 'giếng nước', 'con đường đất', 'rơm', 'cối xay', 'nông dân', 'gà', 'vịt', 'chó', 'tre']],
  ['thành phố', ['nhà cao tầng', 'đường phố', 'đèn giao thông', 'xe buýt', 'công viên', 'siêu thị', 'chợ', 'cầu', 'sông', 'bến xe', 'trường học', 'bệnh viện', 'quán cà phê', 'rạp chiếu phim']],
  ['biển cả', ['sóng', 'cá', 'thuyền', 'tàu', 'cát', 'đảo', 'san hô', 'sò', 'cua', 'tôm', 'mực', 'cá voi', 'cá mập', 'bạch tuộc', 'sao biển', 'ngọc trai', 'lặn', 'câu cá']],
  ['văn hoá', ['áo dài', 'nón lá', 'trống đồng', 'chùa', 'đình làng', 'lễ hội', 'ca trù', 'quan họ', 'múa rối nước', 'cải lương', 'tranh dân gian', 'gốm sứ', 'lụa', 'chợ nổi']],
  ['khoa học', ['kính hiển vi', 'ống nghiệm', 'phòng thí nghiệm', 'nhà khoa học', 'thí nghiệm', 'công thức', 'nguyên tố', 'tế bào', 'vi khuẩn', 'kính lúp', 'bản đồ', 'trái đất', 'vũ trụ', 'tên lửa']],
  ['thể dục', ['chạy bộ', 'nhảy dây', 'tập tạ', 'yoga', 'bơi lội', 'đạp xe', 'leo núi', 'cầu lông', 'bóng đá', 'bóng rổ', 'thể dục buổi sáng', 'huấn luyện viên', 'phòng gym', 'dụng cụ tập']],
  ['âm nhạc dân gian', ['đàn tranh', 'đàn bầu', 'sáo trúc', 'trống cơm', 'đàn nguyệt', 'chiêng', 'cồng', 'hát quan họ', 'ca trù', 'chầu văn', 'múa rối nước', 'dân ca', 'hát chèo']],
  ['đồ dùng học tập', ['sách', 'vở', 'bút', 'thước', 'cặp sách', 'bút chì', 'tẩy', 'màu', 'keo dán', 'kéo', 'giấy', 'bảng', 'phấn', 'hộp bút', 'máy tính cầm tay']],
];

const FALLBACK_CLUES = ['đồ vật', 'thiên nhiên', 'con người', 'ăn uống', 'nhà cửa', 'vui chơi', 'học tập', 'đi lại'];

// từ chưa lật, theo loại trên bàn (đội mình / đội bạn / dân / sát thủ / xanh duet)
function hiddenByKind(s, me) {
  const out = { mine: [], opp: [], neut: [], kill: [] };
  for (let i = 0; i < 25; i++) {
    if (s.duet) {
      if (s.found[i]) continue;
      const k = s.key[i][s.side === 'a' ? 0 : 1];
      if (k === 'g') out.mine.push(i);
      else if (k === 'x') out.kill.push(i);
      else out.neut.push(i);
    } else {
      if (s.rev[i]) continue;
      const k = s.key[i];
      if (k === me.team) out.mine.push(i);
      else if (k === 'x') out.kill.push(i);
      else if (k === 'n') out.neut.push(i);
      else out.opp.push(i);
    }
  }
  return out;
}

// gợi ý hợp lệ cho ván này (không trùng từ trên bàn, không phải số…)
function validClue(s, word) { return !clueOk(s, word); }

// Chỉ huy bot: chọn (gợi ý, số) tốt nhất theo bảng liên tưởng.
function botClue(s, me, level) {
  const byKind = hiddenByKind(s, me);
  const wordSet = idxs => new Set(idxs.map(i => norm(s.words[i])));
  const mine = wordSet(byKind.mine), opp = wordSet(byKind.opp), neut = wordSet(byKind.neut), kill = wordSet(byKind.kill);
  let best = null;
  for (const [clue, members] of CLUES) {
    if (!validClue(s, clue)) continue;
    const mem = new Set(members.map(norm));
    let own = 0, bad = 0, dead = 0, plain = 0;
    for (const w of mem) {
      if (mine.has(w)) own++;
      else if (opp.has(w)) bad++;
      else if (kill.has(w)) dead++;
      else if (neut.has(w)) plain++;
    }
    if (!own) continue;
    // Dễ: thỉnh thoảng chọn gợi ý dở (gom ít từ, dính từ xấu).
    const score = own * 2 - bad * 1.5 - dead * 4 - plain * 0.4 + (level === 'easy' ? Math.random() * 2.5 : level === 'medium' ? Math.random() : 0);
    if (!best || score > best.score) best = { clue, n: Math.min(own, 9), score, dead };
  }
  // Khó: không bao giờ gợi ý dính sát thủ.
  if (level === 'hard' && best && best.dead > 0) {
    const safe = CLUES.map(([clue, members]) => ({ clue, members })).filter(({ clue }) => validClue(s, clue));
    const alt = safe.find(({ members }) => members.some(w => mine.has(norm(w))) && !members.some(w => kill.has(norm(w))));
    if (alt) best = { clue: alt.clue, n: Math.min(alt.members.filter(w => mine.has(norm(w))).length, 9), score: 0, dead: 0 };
    else best = null;
  }
  if (!best) {
    // không có nhóm nào khớp: gợi ý chung chung cho 1 từ đội mình
    const fb = FALLBACK_CLUES.find(c => validClue(s, c));
    if (!fb || !byKind.mine.length) return null;
    return { type: 'clue', word: fb, n: 1 };
  }
  if (level === 'easy' && Math.random() < 0.25) return { type: 'clue', word: best.clue, n: Math.max(1, best.n - 1) };
  return { type: 'clue', word: best.clue, n: best.n };
}

// Đặc vụ bot: xếp hạng từ chưa lật theo gợi ý đang chạy.
function scoreWord(s, me, clueWord, i) {
  const w = norm(s.words[i]);
  const cw = norm(clueWord);
  let sc = 0;
  for (const [clue, members] of CLUES) {
    const key = norm(clue);
    // gợi ý trùng / gần với đầu mục liên tưởng
    if (key === cw || bare(key) === bare(cw) || cw.includes(key) || key.includes(cw)) {
      if (members.some(m => norm(m) === w)) sc += 10;
      else if (members.some(m => bare(m).split(' ').some(sy => bare(w).split(' ').includes(sy)))) sc += 2;
    }
  }
  // chung tiếng với gợi ý (VD: gợi ý "biển", từ "sóng biển")
  if (bare(w).split(' ').some(sy => sy && bare(cw).split(' ').includes(sy))) sc += 4;
  // gợi ý là 1 tiếng trong từ (VD: gợi ý "cá", từ "cá mập")
  if (bare(cw).split(' ').length === 1 && bare(w).split(' ').includes(bare(cw))) sc += 6;
  return sc;
}

function botGuess(s, me, level) {
  const c = s.clue;
  const byKind = hiddenByKind(s, me);
  const open = [...byKind.mine, ...byKind.opp, ...byKind.neut, ...byKind.kill];
  if (!open.length) return { type: 'pass' };
  // Dễ: 30% đoán bừa hẳn; Vừa: 12% đoán bừa.
  const randomPick = level === 'easy' ? Math.random() < 0.3 : level === 'medium' ? Math.random() < 0.12 : Math.random() < 0.04;
  if (randomPick) return { type: 'pick', i: open[Math.floor(Math.random() * open.length)] };
  let ranked = open.map(i => ({ i, sc: c ? scoreWord(s, me, c.word, i) : 0 }));
  ranked.sort((a, b) => b.sc - a.sc || Math.random() - 0.5);
  const top = ranked[0];
  // hết gợi ý hay mà đã đoán được ít nhất 1 từ thì dừng lượt cho an toàn
  if (s.guessed > 0 && (top.sc <= 0 || (s.left !== 99 && s.guessed >= Math.max(1, (c && c.n !== 'inf' ? c.n : 1)))) && Math.random() < (level === 'hard' ? 0.9 : 0.6)) {
    return { type: 'pass' };
  }
  // đột tử: chỉ đoán khi khá chắc (có liên tưởng rõ)
  if (s.sudden && top.sc < 4 && s.guessed > 0) return { type: 'pass' };
  return { type: 'pick', i: top.i };
}

export function botAction(s, pid, p) {
  const me = s.players.find(x => x.id === pid);
  if (!me) return null;
  const level = p && p.level === 'easy' ? 'easy' : p && p.level === 'hard' ? 'hard' : 'medium';
  if (s.phase === 'ended') return null;
  if (s.phase === 'clue') {
    // chỉ Chỉ huy (đối đầu) hoặc phía đang gợi ý (duet) mới được gợi ý
    const isGiver = s.duet ? me.team === s.side : me.team === s.side && me.spy;
    if (!isGiver) return null;
    return botClue(s, me, level);
  }
  if (s.phase === 'guess') {
    const isGuesser = s.duet ? (s.sudden || me.team !== s.side) : me.team === s.side && !me.spy;
    if (!isGuesser) return null;
    return botGuess(s, me, level);
  }
  return null;
}
