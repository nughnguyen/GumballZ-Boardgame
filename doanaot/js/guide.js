// 📖 Hướng dẫn Đoán Thợ Săn Khổng Lồ — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>🧱 Cách chơi Đoán Thợ Săn Khổng Lồ</h2>
<p>Cả phòng đua đoán <b>cùng một nhân vật bí ẩn</b> trong danh sách 40 thợ săn tự chế của GumballZ. Ai đoán ra trong ít lượt nhất — và nhanh nhất — thì nhiều điểm nhất!</p>
<h3>🕵️ Đoán thế nào?</h3>
<ul>
<li>Gõ tên vào ô tìm kiếm (không cần gõ dấu), bấm gợi ý để đoán. Mỗi người có <b>8 lượt</b> mỗi vòng.</li>
<li>Sau mỗi lượt, từng thuộc tính đổi màu: <b>xanh lá = khớp (=)</b>, <b>vàng = gần đúng</b>, xám = chưa khớp.</li>
<li>Thuộc tính số có mũi tên: <b>↑</b> nghĩa là đáp án <b>lớn hơn</b> số bạn vừa đoán, <b>↓</b> là <b>nhỏ hơn</b>.</li>
<li>Chưa thuộc danh sách? Bấm <b>📋 Danh sách</b> để xem mọi nhân vật và thuộc tính của họ — game suy luận, không phải game thuộc lòng!</li>
</ul>
<h3>⭐ Tính điểm</h3>
<ul>
<li>Đoán đúng ở lượt k được <b>(10−k)×10 điểm</b> (lượt 1 = 90, lượt 8 = 20).</li>
<li>Người đoán đúng <b>đầu tiên</b> trong phòng được thêm <b>10 điểm thưởng đua</b> — tối đa 100 điểm/vòng.</li>
<li>Hết 8 lượt, bỏ cuộc hoặc hết giờ mà chưa ra: <b>0 điểm</b> vòng đó. Lật kết quả mới hiện đáp án và lượt đoán của mọi người.</li>
</ul>
<p>1–16 người, thiếu người thì thêm máy (máy cũng suy luận từ gợi ý như người). Ngoài ra mỗi ngày có <b>Thợ săn hôm nay</b> chung đề cho cả web — đoán xong chia sẻ lưới màu khoe bạn bè!</p>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
