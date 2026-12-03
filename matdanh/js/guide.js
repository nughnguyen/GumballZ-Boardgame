// 📖 Hướng dẫn Mật Danh – nội dung hộp "Cách chơi" trong game.
export const GUIDE_HTML = `<div class="guide"><h2>📖 Cách chơi Mật Danh</h2>
<p><b>Mật Danh</b> là trò đoán từ theo đội cho 2–16 người: trên bàn có 25 từ, mỗi đội có những <b>mật danh</b> riêng chỉ <b>Chỉ huy</b> 🎩 mới biết. Chỉ huy gợi ý bằng 1 từ, cả đội cùng đoán – đội nào tìm hết mật danh của mình trước thì thắng, nhưng đụng phải <b>sát thủ</b> 💀 là thua ngay!</p>
<h3>1. Chia đội</h3>
<ul>
<li><b>⚔️ Đối đầu</b> (4+ người): 2 đội 🔴 Đỏ và 🔵 Xanh, mỗi đội 1 <b>Chỉ huy</b> – chỉ Chỉ huy thấy bản đồ bí mật: từ nào của đội nào, 7 dân thường, 1 <b>sát thủ</b>. Đội đi trước có 9 từ, đội sau 8 từ.</li>
<li><b>🤝 Hợp tác</b> (2–3 người, hoặc chọn kiểu Duet): 2 phía, mỗi phía thấy một mặt bản đồ (9 từ xanh, 3 sát thủ). Hai mặt chung nhau 3 từ xanh – tổng cộng <b>15 từ xanh</b> cần tìm trong số lượt giới hạn.</li>
<li>Chủ phòng xếp đội bằng cách chạm vào tên trong phòng chờ (🎲 → 🔴 → 🔵), chạm 🎩 để chọn Chỉ huy. Ai chưa xếp thì game chia ngẫu nhiên cho cân.</li>
</ul>
<h3>2. Chỉ huy gợi ý</h3>
<ul>
<li>Chỉ huy nói <b>đúng 1 từ gợi ý + 1 số</b> (VD: «biển 3» – nghĩa là có 3 từ trên bàn liên quan tới biển).</li>
<li><b>Không được dùng từ đang trên bàn</b> (game chặn luôn), không ám chỉ vị trí hay số chữ cái, không dùng số trong gợi ý.</li>
<li>Gợi ý phạm quy: Chỉ huy đội kia bấm 🚩 ngay sau gợi ý, trước khi đội đó đoán – đội gợi ý mất lượt, đội báo được lật miễn phí 1 từ.</li>
</ul>
<h3>3. Đặc vụ đoán</h3>
<ul>
<li>Đặc vụ trong đội đoán ít nhất 1 từ, tối đa <b>số + 1</b> (số 0 hoặc ∞ = không giới hạn). Chạm 1 từ để đánh dấu cho cả đội thấy, rồi bấm <b>Lật</b>.</li>
<li>Trúng từ đội mình → đoán tiếp. Trúng <b>dân thường</b> → hết lượt. Trúng <b>từ đội bạn</b> → hết lượt (từ đó cộng cho họ). Trúng <b>sát thủ</b> 💀 → <b>thua ngay</b>.</li>
<li>Đoán xong có thể bấm <b>Dừng lượt</b> bất cứ lúc nào sau lần đoán đầu tiên.</li>
</ul>
<h3>4. Hợp tác (Duet) – luật riêng</h3>
<ul>
<li>Mỗi lượt một phía gợi ý, phía kia đoán: trúng từ xanh thì đoán tiếp hoặc dừng; trúng dân thường → hết lượt (từ vẫn để đó vì có thể là xanh của phía kia); trúng sát thủ → cả nhóm thua.</li>
<li>Một từ đã bị phía bạn đoán nhầm là dân thường thì phía bạn không được đoán lại từ đó nữa.</li>
<li>Hết lượt (mặc định 9) mà chưa đủ 15 từ → <b>đột tử</b>: đoán không gợi ý, sai 1 lần là thua.</li>
</ul>
<h3>5. Thắng thua</h3>
<ul>
<li><b>Đối đầu:</b> đội nào lật hết từ của mình trước thì thắng; đội nào đụng sát thủ thì thua ngay.</li>
<li><b>Hợp tác:</b> tìm đủ 15 từ xanh trong số lượt cho phép thì cả nhóm thắng; đụng sát thủ hoặc đột tử thất bại thì cả nhóm thua.</li>
</ul>
<h3>6. Chế độ chơi</h3>
<ul>
<li><b>🌐 Online:</b> tạo phòng, gửi mã 5 ký tự cho bạn vào chơi cùng (2–16 người).</li>
<li><b>🤖 Chơi với máy:</b> máy làm Chỉ huy (gợi ý theo nhóm nghĩa) lẫn Đặc vụ (đoán theo gợi ý), có 3 cấp: Dễ, Vừa, Khó.</li>
<li><b>👥 Chuyền tay:</b> thêm người chơi cùng máy – Chỉ huy giữ nút 👁 để xem bản đồ, đừng cho người khác nhìn trộm!</li>
</ul>
<p><small>Dựa trên luật Codenames và Codenames Duet (Vlaada Chvátil – Czech Games Edition). Tên, kho từ và hình do BGVN tự làm.</small></p>
<div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`;
