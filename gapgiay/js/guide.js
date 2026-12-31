// 📖 Hướng dẫn Gấp Giấy — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>📄 Cách chơi Gấp Giấy Origami</h2>
<p><b>Gấp Giấy</b> là cuộc đua gấp origami: cả phòng cùng gấp một <b>hình mẫu</b> (mèo, thỏ, máy bay, hạc, thuyền, hoa…) theo từng bước. Gấp <b>chính xác</b> và <b>nhanh</b> thì nhiều điểm!</p>
<h3>✋ Gấp thế nào?</h3>
<ul>
<li>Mỗi bước hiện lời chỉ dẫn, đường nếp đứt nét và <b>vòng đích</b> trên tờ giấy. <b>Kéo</b> điểm gấp (hoặc chạm thẳng) tới vòng đích rồi <b>thả</b> để gấp.</li>
<li>Phải gấp <b>đúng thứ tự bước</b>, không nhảy bước được. Thả càng sát tâm vòng đích nếp gấp càng đẹp — sát trong vòng nhỏ nhất được <b>100 điểm</b> cho bước đó.</li>
<li>Gấp đủ bước thì bấm <b>Hoàn thành</b> ngay để ăn <b>thưởng tốc độ</b> tối đa 20 điểm. Nộp sớm thiếu bước thì bước chưa gấp tính 0 và không có thưởng tốc độ.</li>
<li>Hết giờ chưa bấm Hoàn thành thì chấm luôn phần đã gấp, không thưởng tốc độ.</li>
</ul>
<h3>🏆 Tính điểm</h3>
<ul>
<li>Điểm vòng = <b>80% độ chính xác</b> trung bình các bước + <b>tối đa 20 điểm tốc độ</b>. Tối đa 100 điểm/vòng.</li>
<li>Giấy của người khác được giấu tới lúc lật kết quả — chỉ thấy họ gấp tới bước mấy. Lật kết quả mới hiện giấy và điểm từng người.</li>
<li>Mặc định <b>5 vòng</b>, mỗi vòng một hình khác nhau, 60 giây/vòng. Hết ván ai nhiều điểm nhất thắng.</li>
</ul>
<p>1–10 người, thiếu người thì thêm máy: máy Dễ gấp lệch nhiều, máy Khó gấp sát đích và nhanh tay. Mẹo: kéo chậm lại gần vòng đích rồi mới thả, đừng thả vội khi điểm gấp còn đang trượt!</p>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
