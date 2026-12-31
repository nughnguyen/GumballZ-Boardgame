# Đăng ký game Rạp Phim (`rapphim`) — snippet sẵn để tích hợp

Thư mục game hoàn chỉnh ở `rapphim/` (index.html, css/, js/,
huong-dan/, test/) + icon vuông `shared/img/icons/rapphim.svg`
(tranh tĩnh, nền gradient phủ kín ô, chủ thể ~80% ô, không chữ).
Các file dùng chung dưới đây CHƯA sửa — áp snippet khi tích hợp,
báo trước trong cuộc trò chuyện hai Muse, không push main cùng
lúc với bên fix lỗi.

Lưu ý bản quyền: game chỉ nhúng trình phát chính thức
youtube-nocookie theo mã video người chơi dán vào, không lưu
trữ/phát nội dung nào. Video bị chặn nhúng sẽ không phát được
(giao diện đã ghi chú trong hướng dẫn).

## 1. `server/src/lobby.js` — mảng `GAMES`

Thêm `'rapphim'` vào cuối mảng (không thêm vào `DUO` — rạp
1–30 ghế).

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

```js
import { DEF as D_rapphim } from '../../rapphim/js/def.js';
```

Thêm vào object `SIMPLE`:

```js
, rapphim: D_rapphim
```

Deploy server mới thì rạp online mở được. Xem một mình/khán giả
máy không cần server. `allowLocal: false`.
Bot là khán giả ambient (botDelay 9–22 giây, chỉ react/say/vote)
— kiểm tra simplenet/srvhost reschedule khi botAction trả null
(bot Pha Màu cũng trả null trong một số tình huống).

## 3. `shared/ui/stats.js`

```js
, rapphim: 'Rạp Phim'   /* GAME_NAMES */
, rapphim: '🎬'         /* GAME_ICON */
```

Bảng `OVER` — rạp phim không thắng thua, ghi nhận đã xem 1 buổi
khi chủ rạp đóng rạp (`won: null` = chỉ cộng xu chơi ván, tùy
cách stats.js xử lý; kiểm tra lại khi tích hợp):

```js
  rapphim: (v, me) => v.phase === 'ended' ? { won: null } : null,
```

Thành tựu riêng (điều kiện ở đầu `rapphim/js/engine.js`, summary
có `reactions`/`playedMine`):

```js
  rapphim: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if ((p.reactions || 0) >= 10) out.push('rp-popcorn');
      if ((p.playedMine || 0) >= 1) out.push('rp-dj');
      return out; } },
```

(tên/mô tả thành tựu `rp-*` cần khai báo ở bảng định nghĩa
thành tựu tương ứng nếu có.)

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

```js
  { id: 'rapphim', name: 'Rạp Phim', min: 1, max: 30, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Cần thêm `shared/img/og/rapphim.jpg` (chưa có trong gói này).
Icon đã có sẵn ở `shared/img/icons/rapphim.svg`.

```html
    <a class="tile rapphim" href="rapphim/" data-game="rapphim" data-cat="party" data-min="1" data-max="30">
      <div class="art"><img class="ic" src="shared/img/icons/rapphim.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Rạp Phim</h2><p>Dán link YouTube, cả rạp xem chung đồng bộ từng giây, thả reaction bắp rang và bỏ phiếu chọn phim chiếu tiếp! 🍿</p>
        <div class="tags"><i>1–30 người</i><i>Xem chung</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời thêm mục JSON-LD `ItemList` (position tùy thứ tự tích
hợp) và cập nhật số lượng game nếu trang chủ ghi cứng.
(`data-cat` kiểm tra lại theo hệ thể loại hiện tại.)

## 6. Hướng dẫn trong ván + ảnh hướng dẫn

Trang `huong-dan/` đã dùng `guidepage.css?v=10` và có mục
"🧭 Lần đầu vào rạp? 3 bước" trỏ tới ảnh guide-new dưới đây.

```js
  rapphim: {
    glow: ['#form-set', '#reactions'],
    steps: [
      { sel: '#form-set', t: '🎬 Dán link phim', d: 'Chủ rạp dán <b>link YouTube</b> rồi bấm Chiếu — cả rạp vào phim cùng một mốc giây.' },
      { sel: '#reactions', t: '🍿 Thả reaction', d: 'Bấm emoji hoặc <b>câu mẫu sẵn</b>, reaction bay lên màn hình chiếu.' },
      { sel: '#queue', t: '📋 Hàng chờ bỏ phiếu', d: 'Đề xuất video và bấm <b>👍</b> — video nhiều phiếu nhất được chiếu tiếp!' },
    ],
  },
```

Ảnh cần chụp khi tích hợp (414×896 webp, `shared/img/guide-new/`):
`rapphim-home.webp`, `rapphim-lobby.webp`, `rapphim-game.webp`.

## 7. Kiểm tra sau tích hợp

- `node rapphim/test/rules.mjs && node rapphim/test/net.mjs && node rapphim/test/sim.mjs`
- Mở rạp một mình + khán giả máy: dán link watch/youtu.be/Shorts,
  phát/tạm dừng/tua, reaction bay, đề xuất + bỏ phiếu + chiếu
  tiếp, đóng rạp chốt sổ.
- Tạo rạp online 2 máy thật (sau khi deploy server): kiểm tra
  đồng bộ + sửa lệch (drift > 2,5 giây tự tua về), bấm trực tiếp
  trên trình phát YouTube có phát cho cả rạp, điện thoại hẹp.
- Lưu ý autoplay: trình duyệt có thể chặn tự phát có tiếng,
  người xem bấm ▶ một lần để vào nhịp (đã ghi trong hướng dẫn).
