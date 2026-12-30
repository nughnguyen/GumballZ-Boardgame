// 📖 Hướng dẫn Baccarat — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>🎴 Cách chơi Baccarat</h2>
<p>Cả bàn cùng đặt <b>xu ảo</b> đoán tay nào gần <b>9 điểm</b> hơn: <b>Con</b> hay <b>Cái</b>? Mỗi người bắt đầu với <b>1.000 xu</b>, hết số lượt đã chọn ai nhiều xu nhất thì thắng. Xu chỉ để vui — <b>không nạp, không rút, không tiền thật</b>.</p>
<h3>🃏 Điểm bài</h3>
<ul>
<li>Át = 1, 2–9 tính theo số, 10/J/Q/K = 0.</li>
<li>Cộng điểm các lá rồi chỉ lấy <b>hàng đơn vị</b> (7 + 8 = 15 → 5 điểm). Cao nhất là 9.</li>
</ul>
<h3>💰 Đặt cược</h3>
<ul>
<li>Chọn chip rồi bấm vào cửa: <b>Con</b> 1 ăn 1 · <b>Cái</b> 1 ăn 0,95 (trừ 5% phí như sòng thật) · <b>Hoà</b> 1 ăn 8 · <b>Đôi Con / Đôi Cái</b> (2 lá đầu cùng số) 1 ăn 11. Đặt nhiều cửa cùng lúc được.</li>
<li>Bấm <b>Chốt</b> để khoá cược. Cả bàn chốt xong thì chia 2 tay Con và Cái, mỗi tay 2 lá. Hết giờ chưa chốt thì tính luôn cược đang đặt.</li>
<li>Ra <b>Hoà</b> thì xu đặt cửa Con/Cái được <b>trả lại</b>.</li>
<li>Đầu mỗi lượt, ai còn dưới 10 xu được <b>cứu trợ 200 xu</b> để chơi tiếp.</li>
</ul>
<h3>🎲 Lá thứ ba (máy tự chia)</h3>
<ul>
<li>Một bên được 8 hoặc 9 ngay ("tự nhiên") thì dừng, không rút thêm.</li>
<li><b>Con</b>: 0–5 rút thêm 1 lá, 6–7 đứng.</li>
<li><b>Cái</b>: nếu Con không rút thì Cái 0–5 rút. Nếu Con đã rút lá thứ ba, Cái rút theo bảng chuẩn tuỳ điểm Cái và lá Con vừa rút.</li>
</ul>
<p>Bảng đèn phía trên là <b>bảng cầu</b>: vòng xanh dương = Con, chấm đỏ = Cái, chấm lục = Hoà, ghi kết quả các lượt trước. Bài chia từ hộp <b>8 bộ</b> xào chung, gần hết thì xào lại.</p>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
