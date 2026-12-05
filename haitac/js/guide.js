// 📖 Hướng dẫn Đua Thuyền Hải Tặc (dùng chung cho modal trong game + trang huong-dan).
import { CARDS, TREAS, ACT } from './engine.js?v=1';

const esc = s => String(s ?? '').replace(/[&<>\"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const actName = a => ({ F: '⛵ Tiến', B: '↩️ Lùi', G: '🪙 Chất vàng', O: '🍗 Chất thực phẩm', P: '💣 Chất thuốc súng' })[a] || a;
const cardTxt = c => `${actName(c[0])} (sáng) · ${actName(c[1])} (tối)`;

export function guideHTML() {
  return `<div class="guide"><h2>📖 Cách chơi Đua Thuyền Hải Tặc</h2>
  <p><b>Mục tiêu:</b> đua một vòng quanh đảo về <b>Cảng Rồng</b>. Khi một thuyền về đích là hết ván:
  ai nhiều <b>điểm</b> nhất thì thắng. Điểm = điểm vị trí + vàng + kho báu − nợ.</p>
  <h3>🎲 Mỗi vòng</h3>
  <ul>
    <li><b>Thuyền trưởng</b> (xoay vòng) đổ <b>2 xúc xắc</b> rồi chọn viên nào cho buổi <b>sáng ☀️</b>, viên nào cho buổi <b>tối 🌙</b>. Ra đôi thì khỏi chọn.</li>
    <li>Cả bàn cùng <b>úp 1 lá</b> trong tay (3 lá, có Hải đồ cổ thì 4 lá). Không ai thấy lá của người khác cho tới khi lật.</li>
    <li>Lần lượt từ thuyền trưởng, mỗi người lật lá và làm <b>2 việc</b>: việc sáng theo số sáng, việc tối theo số tối.</li>
  </ul>
  <h3>🎴 11 lá bài (mỗi người một bộ giống nhau)</h3>
  <ul>${CARDS.map(c => `<li>${cardTxt(c)}</li>`).join('')}</ul>
  <h3>🗺️ Ô trên đường đua</h3>
  <ul>
    <li>🌊 <b>Ô biển:</b> dừng lại trả <b>thực phẩm</b> theo số ghi trên ô.</li>
    <li>⚓ <b>Cảng:</b> dừng lại trả <b>vàng</b> theo số ghi trên ô.</li>
    <li>🏴‍☠️ <b>Hang hải tặc:</b> miễn phí – còn rương thì <b>rút 1 kho báu</b> (úp, chỉ mình biết).</li>
    <li>🔀 <b>Ngã rẽ:</b> ô 10 rẽ qua rạn san hô (đắt, nhanh), ô 30 rẽ đường vòng ngoài (rẻ, có hang). Tới ngã rẽ thì chọn đường.</li>
    <li>🏁 <b>Cảng Rồng:</b> về tới đây là hết vòng này thì tính điểm. Về buổi sáng thì khỏi làm việc buổi tối.</li>
  </ul>
  <h3>😱 Thiếu hàng</h3>
  <ul>
    <li>Không đủ hàng trả phí ô: trả hết những gì có, <b>ghi nợ</b> phần thiếu (trừ điểm cuối ván) rồi lùi về ô gần nhất.</li>
    <li>Luật <b>2021</b>: đổ thêm 1 xúc xắc thiếu hàng – mặt ra cảng / biển / hang / đứng yên, lùi về ô gần nhất loại đó.</li>
    <li>Luật <b>2007</b>: lùi thẳng về ô gần nhất mà mình trả nổi phí.</li>
  </ul>
  <h3>⚔️ Đánh nhau</h3>
  <ul>
    <li>Dừng đúng ô có thuyền khác là <b>đánh nhau ngay</b> (trước khi trả phí ô). Mỗi bên được dùng <b>thuốc súng</b> làm sức mạnh, rồi đổ 1 xúc xắc chiến đấu (2 · 4 · 6 · 8 · 10 · ★).</li>
    <li>Tổng sức mạnh = thuốc súng đã dùng + mặt xúc xắc (+2 nếu có Khẩu Thần Công). Mặt <b>★ thắng luôn</b>, cả hai cùng ★ thì hoà.</li>
    <li>Người thắng <b>cướp 1 khoang hàng hoặc 1 kho báu</b> của người thua – hoặc tống 1 món đồ nguyền của mình sang cho họ.</li>
    <li>Có <b>Gươm Thần</b> mà đang thua thì được đổ lại xúc xắc của mình hoặc bắt đối thủ đổ lại (1 lần mỗi trận).</li>
  </ul>
  <h3>💰 Kho báu (12 món, mỗi hang chỉ có 1 rương)</h3>
  <ul>${TREAS.map(t => `<li>${t.e} <b>${esc(t.n)}</b>${t.up ? ' <small>(ngửa)</small>' : ''} – ${t.v ? (t.v > 0 ? '+' + t.v + ' điểm' : t.v + ' điểm') : esc(t.t || '')}</li>`).join('')}</ul>
  <h3>👻 Tàu Ma</h3>
  <ul><li>Ván <b>2 người</b> thì có thêm <b>Tàu Ma</b> làm thuyền thứ ba: nó đi bằng số xúc xắc của thuyền trưởng, không trả phí, chuyên rình cướp vàng. Thắng Tàu Ma thì cướp được vàng của nó.</li></ul>
  <h3>🤖 Chơi với máy</h3>
  <ul><li>Bot có 3 cấp: <b>Dễ</b> (chọn bừa), <b>Vừa</b> (tính điểm ước lượng, hơi ngẫu nhiên), <b>Khó</b> (luôn chọn nước tốt nhất).</li></ul>
  <p class="note">Bản fan-made phi thương mại cho hội bạn, luật theo Jamaica (2007 / 2021). Chơi vui, không tiền thật.</p>
  <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`;
}
