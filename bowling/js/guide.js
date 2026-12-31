// 📖 Hướng dẫn Bowling — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>🎳 Cách chơi Bowling</h2>
<p><b>Bowling</b> 10 frame chuẩn: lần lượt từng người ném hết frame của mình. Chỉnh <b>ngắm, lực, xoáy</b> rồi ném — đổ hết 10 pin là <b>STRIKE</b>!</p>
<h3>🎯 Ném thế nào?</h3>
<ul>
<li><b>Ngắm</b>: vị trí bóng vào hàng pin, 0 là chính giữa. Vào <b>túi pin</b> lệch tâm một chút (ngắm khoảng 5) quét đẹp hơn đâm thẳng giữa.</li>
<li><b>Lực</b>: điểm ngọt khoảng <b>75–90</b>. Yếu quá pin đổ hời hợt, mạnh quá pin bay qua nhau khó đổ dây chuyền.</li>
<li><b>Xoáy</b>: bóng cong thêm theo hướng xoáy khi lăn vào pin, giúp quét pin góc. Xoáy vừa khoảng <b>10–20</b>; xoáy quá tay bóng dễ rơi rãnh.</li>
<li>Ném xong xem bóng lăn, pin đổ rồi bấm <b>Tiếp</b> để qua bóng/lượt kế.</li>
</ul>
<h3>🏆 Tính điểm chuẩn</h3>
<ul>
<li><b>Strike</b> (đổ hết 10 pin bóng đầu): 10 + số pin 2 bóng kế tiếp.</li>
<li><b>Spare</b> (đổ hết ở bóng hai): 10 + số pin bóng kế tiếp. Bóng spare nên ngắm thẳng cụm pin còn lại, ít xoáy cho chắc.</li>
<li>Frame thường cộng số pin đổ. <b>Frame 10</b>: strike/spare được ném bóng thứ ba. Điểm tối đa <b>300</b>.</li>
<li>Đường <b>Khó</b> dầu nhiều: xoáy ăn ít hơn, bóng trượt thẳng hơn nên khó quét pin góc.</li>
</ul>
<p>1–6 người, thiếu người thì thêm máy: máy Dễ ngắm lệch nhiều, máy Khó vào túi pin đều tay. Ba strike liên tiếp gọi là <b>Turkey</b> 🦃 — cố lên!</p>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
