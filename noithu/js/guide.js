// 📖 Hướng dẫn Nối Thú — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>🐾 Cách chơi Nối Thú</h2>
<p><b>Nối Thú</b> là game nối hình kiểu Pikachu/Onet cổ điển: bàn đầy thú, bạn nối hai con giống nhau để chúng biến mất. Dọn sạch bàn trước khi hết giờ là qua màn!</p>
<h3>🔗 Luật nối</h3>
<ul>
<li>Chạm chọn 2 con <b>giống nhau</b>. Nối được khi có đường gấp khúc <b>rẽ không quá 2 lần</b> (tối đa 3 đoạn) đi qua <b>ô trống</b> — đường được vòng ra ngoài mép bàn.</li>
<li>Nối trúng: cả hai biến mất, <b>+10 điểm</b>. Nối liên tiếp trong 5 giây thì <b>combo</b> cộng thêm điểm.</li>
<li>Hết đường nối mà bàn chưa sạch: bàn <b>tự xáo lại miễn phí</b>.</li>
<li>Mỗi ván có <b>3 lần gợi ý</b> 💡 và <b>2 lần xáo bàn</b> 🔀 khi bí.</li>
</ul>
<h3>🏁 Đua với bạn bè</h3>
<p>Cả phòng tối đa <b>8 người</b> cùng dọn <b>một bố cục bàn giống hệt nhau</b> (mỗi người một bản sao), ai sạch trước thì thắng. Bật <b>chia đội</b> thì ghế chẵn một đội, ghế lẻ một đội — đội có người sạch trước thắng. Hết giờ chưa ai sạch: ai dọn được nhiều cặp nhất (rồi so điểm) thắng.</p>
<h3>🎚️ Độ khó</h3>
<ul>
<li><b>Dễ</b>: bàn 8×6, 24 cặp, 4 phút.</li>
<li><b>Vừa</b>: bàn 10×7, 35 cặp, 6 phút.</li>
<li><b>Khó</b>: bàn 12×8, 48 cặp, 8 phút.</li>
</ul>
<p>Sạch bàn còn thừa thời gian được cộng <b>1 điểm mỗi giây</b> còn lại.</p>
<h3>💡 Mẹo</h3>
<p>Ưu tiên nối các cặp ở mép bàn trước để mở đường vòng ngoài. Đừng vội dùng gợi ý — để dành cho lúc bàn gần sạch mà khó tìm. Combo là nguồn điểm lớn: nối nhanh tay, đừng ngắm quá lâu một cặp!</p>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
