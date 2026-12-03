// 📖 Hướng dẫn Đường Đua Kỳ Ảo (dùng chung cho modal trong game + trang huong-dan).
import { RACERS, TRACKS, SQ, RACES, HAND, PTS } from './racers.js?v=1';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function guideHTML() {
  return `<div class="guide"><h2>📖 Cách chơi Đường Đua Kỳ Ảo</h2>
  <p><b>Mục tiêu:</b> sau ${RACES} chặng đua, ai nhiều <b>điểm</b> nhất thì vô địch. Mỗi chặng: về nhất <b>+${PTS[0]} điểm</b>, về nhì <b>+${PTS[1]} điểm</b>. Bằng điểm thì xét số lần về nhất, rồi về nhì.</p>
  <h3>🎴 Bốc tay đua</h3>
  <ul><li>Đầu ván, mỗi người bốc <b>${HAND} tay đua</b> theo thứ tự rắn lượn (người 1 bốc trước, vòng sau đảo ngược). Có 20 con vật, mỗi con một khả năng riêng.</li>
  <li>Hoặc chọn <b>Chia ngẫu nhiên</b> ở phòng chờ để khỏi bốc.</li></ul>
  <h3>🏁 Mỗi chặng</h3>
  <ul><li>Mọi người <b>chọn kín</b> 1 tay đua chưa dùng trong tay mình. Hết 4 chặng là dùng hết cả 4 con.</li>
  <li>Tới lượt mình thì <b>tung xúc xắc</b> (1–6) cho tay đua chạy. Hai tay đua đầu tiên về đích là hết chặng.</li>
  <li><b>Gà Gáy Sớm</b> xuất phát sẵn ở ô 4. <b>Hà Mã</b> không tung xúc xắc, lượt nào cũng đi đúng 4 ô.</li></ul>
  <h3>🗺️ Ô đặc biệt (${TRACKS.map(t => esc(t.name)).join(' · ')})</h3>
  <ul><li>💨 <b>${SQ.gio.name}:</b> ${SQ.gio.txt}</li>
  <li>⬆️ <b>${SQ.nhun.name}:</b> ${SQ.nhun.txt}</li>
  <li>💩 <b>${SQ.bun.name}:</b> ${SQ.bun.txt} (Vịt thì ngược lại: lướt tới 3 ô!)</li></ul>
  <h3>✨ 20 tay đua</h3>
  <div class="g-racers">${RACERS.map(r => `<div class="g-rc"><span class="g-em" style="background:${r.bg}">${r.emoji}</span><b>${esc(r.name)}</b><em>✨ ${esc(r.ab)}</em><small>${esc(r.txt)}</small></div>`).join('')}</div>
  <h3>🤖 Chơi với máy</h3>
  <ul><li>Bot có 3 cấp: <b>Dễ</b> (chọn bừa), <b>Vừa</b> (chọn theo sức mạnh, hơi ngẫu nhiên), <b>Khó</b> (luôn tung con mạnh nhất, chặng cuối đang thua thì đánh tất tay).</li>
  <li>Chơi cùng máy: thêm <b>người chơi cùng máy</b> ở phòng chờ, tới lượt ai thì chuyền máy cho người đó.</li></ul>
  <p class="note">Bản fan-made phi thương mại cho hội bạn. Chơi vui, không tiền thật.</p>
  <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`;
}
