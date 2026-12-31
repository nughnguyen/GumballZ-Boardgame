// 📖 Hướng dẫn Rạp Phim — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>🎬 Cách dùng Rạp Phim</h2>
<p><b>Rạp Phim</b> là phòng xem chung: cả rạp cùng xem một video YouTube, phát/tạm dừng/tua đồng bộ với nhau, thả reaction và bỏ phiếu chọn video chiếu tiếp. Không thắng thua — vui là chính! 🍿</p>
<h3>🎞️ Chiếu phim</h3>
<ul>
<li><b>Chủ rạp</b> dán link YouTube (hoặc mã video 11 ký tự) rồi bấm <b>Chiếu</b>. Link dạng youtube.com/watch, youtu.be, Shorts hay Live đều được.</li>
<li>Video phát qua trình nhúng chính thức <b>youtube-nocookie</b> — game không lưu trữ video nào.</li>
<li>Chủ rạp chọn chế độ phòng: <b>chỉ chủ rạp điều khiển</b> hoặc <b>ai cũng điều khiển được</b> (phát, tạm dừng, tua ±10 giây, chiếu video tiếp).</li>
<li>Máy của bạn tự sửa lệch: nếu trình phát chạy lệch quá vài giây so với cả rạp, game tự tua về đúng mốc chung. Trình duyệt chặn tự phát có tiếng thì bấm ▶ một lần để vào nhịp.</li>
</ul>
<h3>🍿 Reaction và chat mẫu</h3>
<ul>
<li>Bấm emoji 🍿😂😮😍😭🔥👏❤️🤯👀 để thả reaction bay lên màn hình, hoặc chọn <b>câu mẫu sẵn</b> để nói nhanh với cả rạp.</li>
<li>Ghế ngồi hiện theo hàng dưới màn hình — ai thả reaction sẽ nổi lên đúng ghế của họ.</li>
</ul>
<h3>📋 Hàng chờ và bỏ phiếu</h3>
<ul>
<li>Ai cũng <b>đề xuất video</b> vào hàng chờ (kèm tên gợi nhớ nếu muốn). Cả rạp bấm 👍 bỏ phiếu, bấm lại để rút phiếu.</li>
<li>Chủ rạp (hoặc mọi người, tùy chế độ) bấm <b>Chiếu tiếp</b> để chiếu video nhiều phiếu nhất, hoặc chiếu thẳng một video trong hàng chờ.</li>
</ul>
<h3>🚪 Đóng rạp</h3>
<ul>
<li>Chủ rạp bấm <b>Đóng rạp</b> để chốt buổi xem: đã chiếu bao nhiêu video, ai thả reaction nhiều nhất.</li>
<li>Rạp chứa <b>1–30 người</b>. Xem một mình cũng được, thêm <b>khán giả máy</b> cho vui — máy thỉnh thoảng thả reaction và bỏ phiếu như khán giả thật.</li>
</ul>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
