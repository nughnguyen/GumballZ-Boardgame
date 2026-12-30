// 📖 Hướng dẫn Sói Đồng Cỏ — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>🐺 Cách chơi Sói Đồng Cỏ</h2>
<p><b>Sói Đồng Cỏ</b> là game bịp bợm 2–10 người, ván khoảng 10 phút: mỗi người dán 1 lá bài lên trán — bạn thấy lá của mọi người, nhưng <b>không thấy lá của chính mình</b>. Dám hô bao nhiêu?</p>
<h3>🗣️ Hô số hay hô SÓI?</h3>
<p>Lần lượt mỗi người hô một con số: đoán <b>tổng tất cả các lá trên bàn</b> (kể cả lá của mình) ít nhất là bấy nhiêu. Người sau phải hô <b>cao hơn</b> số vừa hô… hoặc hô <b>🐺 SÓI!</b> nếu nghĩ người trước đã hô lố.</p>
<ul>
<li>Hô SÓI thì lật hết bài cộng lại: tổng <b>nhỏ hơn</b> số đã hô → người hô số mất 1 ❤️.</li>
<li>Tổng <b>bằng hoặc lớn hơn</b> → người hô SÓI mất 1 ❤️.</li>
<li>Mỗi người có <b>3 mạng</b>, hết mạng thì bị loại. Người vừa mất mạng <b>hô trước</b> ở vòng sau. <b>Người cuối cùng còn lại thắng.</b></li>
</ul>
<h3>🃏 Các lá bài</h3>
<p>Bộ bài 36 lá gồm các lá số <b>20, 15, 10, 5, 4, 3, 2, 1, 0, -5, -10</b> và 3 lá đặc biệt:</p>
<ul>
<li><b>❓ Bốc thêm</b>: khi lật bài, bốc 1 lá số từ chồng bài thay cho lá này.</li>
<li><b>🌙 Trăng</b>: lá số lớn nhất trên bàn tính là 0.</li>
<li><b>✖2 Nhân đôi</b>: nhân đôi tổng, tính sau cùng.</li>
</ul>
<p>Hết mỗi vòng, cả bộ bài được xào lại rồi phát vòng mới.</p>
<h3>🔎 Ví dụ</h3>
<p>Bạn thấy trên trán người khác là 10, 5 và -5: tổng ít nhất là 10 cộng lá của bạn. Người trước hô 18 — bạn nghĩ lá mình khó tới 8? Hô <b>SÓI!</b> Nhưng nếu trên bàn có lá ✖2 thì tổng nhân đôi, hô to lên được!</p>
<h3>💡 Mẹo</h3>
<p>Lá của mình thường tầm 3–5 (trung bình bộ bài). Nhìn cách người khác hô để đoán lá mình: họ hô càng tự tin, lá bạn càng có thể to. Chơi chung một máy thì đưa máy cho người tới lượt, màn hình sẽ che bài của người đó.</p>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
