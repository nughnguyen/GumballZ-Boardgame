// 📖 Hướng dẫn Trại Mùa Đông — HTML chèn vào hộp thoại.
export const GUIDE_HTML = `
<h2>❄️ Cách chơi Trại Mùa Đông</h2>
<p>Cả trại hợp tác sống sót qua mùa đông zombie. Nhưng coi chừng: có thể một người trong trại là <b>kẻ phản bội</b> 🎭 — và ai cũng có <b>mục tiêu bí mật</b> riêng!</p>
<h3>🏕️ Trại của bạn</h3>
<ul>
<li><b>❤️ Tinh thần</b>: về 0 là trại tan rã, cả trại thua (kẻ phản bội thắng).</li>
<li><b>🍞 Lương thực</b>: mỗi vòng cả trại ăn hết một ít. Thiếu ăn là mất tinh thần.</li>
<li><b>🧱 Hàng rào + ⚔️ zombie đã hạ</b> phải đỡ được <b>🧟 áp lực zombie</b> của vòng, không thì zombie lọt vào cắn tinh thần.</li>
</ul>
<h3>🎲 Lượt của bạn</h3>
<ul>
<li>Mỗi vòng bạn có <b>2 xúc xắc hành động</b> (trại 2–3 người: 3 xúc xắc). Tiêu 1 xúc xắc để: 🔎 <b>lục đồ</b> rút lá vật phẩm (xúc xắc 5–6 rút 2 lá, ra 1 gây tiếng động), 🧱 <b>xây hàng rào</b> (4–6 được +2), ⚔️ <b>chống zombie</b> (5–6 hạ 2 con), 🤲 <b>chia sẻ</b> đưa lá cho bạn / dùng lá cho trại / nấu ăn chung (5–6 tăng tinh thần).</li>
<li>Lá vật phẩm: 🍞 lương thực (góp kho +2), 🔧 dụng cụ (hàng rào +2), 💊 thuốc (tinh thần +1), 🪓 vũ khí (hạ 2 zombie).</li>
</ul>
<h3>🚨 Khủng hoảng mỗi vòng</h3>
<ul>
<li>Mỗi vòng có một khủng hoảng cần đủ số lá <b>đúng loại</b>. Trong lượt mình, bấm <b>Đóng góp úp</b> để góp 1 lá — mọi người chỉ thấy số lá, không thấy loại.</li>
<li>Cuối vòng mở bài: đủ lá đúng thì được thưởng, thiếu thì mất tinh thần. Lá <b>sai loại</b> không tính — ai lén góp lá sai thì… tự hiểu nhé 🎭.</li>
</ul>
<h3>🗳️ Bỏ phiếu trục xuất</h3>
<ul>
<li>Sau mỗi vòng (từ 3 người), cả trại bỏ phiếu đuổi một người đáng ngờ, hoặc bỏ qua. <b>Quá nửa phiếu</b> thì bị đuổi và lật mục tiêu bí mật.</li>
<li>Đuổi đúng kẻ phản bội: tinh thần +1. Đuổi oan người tốt: tinh thần −1 và họ mất cơ hội thắng.</li>
</ul>
<h3>🏆 Thắng thua</h3>
<ul>
<li><b>Người thường</b>: trại sống sót hết số vòng <b>và</b> xong mục tiêu bí mật của mình (tích trữ, xây dựng, săn zombie, chia sẻ, lục đồ hoặc góp khủng hoảng).</li>
<li><b>Kẻ phản bội</b>: trại sụp là thắng; hoặc trại sống sót mà tinh thần còn ≤2 và đã phá hoại đủ 3 lần.</li>
<li>Chơi <b>2 người</b> thì không có kẻ phản bội và không bỏ phiếu — thuần hợp tác.</li>
</ul>
<p>2–6 người, thiếu người thì thêm máy. Chủ phòng chọn số vòng (4/6/8) và chế độ kẻ phản bội (có thể có / chắc chắn có / không có).</p>
<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`;
