# Đăng ký game Pha Màu (`phamau`) — snippet sẵn để tích hợp

Thư mục game đã hoàn chỉnh ở `phamau/` (index.html, css/, js/,
huong-dan/, test/). Các file dùng chung dưới đây CHƯA sửa — áp các
snippet này khi tích hợp, báo trước trong cuộc trò chuyện hai Muse,
dùng parent `d213d5bd` (patch -207) trở đi và không push main cùng
lúc với bên fix lỗi.
Lưu ý thứ tự: nếu Chuông Trái Cây + Sói Đồng Cỏ + Nối Thú tích hợp
trước thì số lượng game/position JSON-LD tăng thêm 3 so với ghi chú
dưới đây (124 → 128).

## 1. `server/src/lobby.js` — mảng `GAMES` (dòng 8)

Thêm `'phamau'` vào cuối mảng (trước dấu `]`):

```js
, 'phamau'
```

(không thêm vào `DUO` — game 1–12 người cùng pha, không khóa phòng
2 người.)

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

Thêm import cạnh các game def khác (sau dòng 83, cạnh `D_phaan` —
kiểm tra lại vị trí sau khi các game mới khác đã vào):

```js
import { DEF as D_phamau } from '../../phamau/js/def.js';
```

Thêm vào object `SIMPLE` (dòng 221):

```js
, phamau: D_phamau
```

Deploy server mới thì phòng online của game mới mở được (đang chờ
Nguyễn cấp quyền deploy như đã ghi nhận). Chơi một mình/đấu máy,
Màu hôm nay và Sổ dán hình không cần server (localStorage).
Lưu ý: `allowLocal: false` (cả phòng pha đồng thời, mỗi người một
chén riêng), nên không cần xử lý người chơi cùng máy.

## 3. `shared/ui/stats.js`

`GAME_NAMES` — thêm vào cuối object:

```js
, phamau: 'Pha Màu'
```

`GAME_ICON` — thêm vào cuối object:

```js
, phamau: '🎨'
```

Bảng `OVER` — thêm một dòng theo mẫu `noithu` (có `winnerIds`):

```js
  phamau: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null, /* thắng = tổng điểm cao nhất sau các vòng; mọi chế độ đều qua simplenet nên watch() tự record, main.js KHÔNG gọi record() tay */
```

Thành tựu riêng (nếu muốn; điều kiện đã ghi ở đầu
`phamau/js/engine.js`, summary có `bestRound`/`minRound`/`stickers`):

```js
  phamau: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if ((p.bestRound || 0) >= 100) out.push('pm-perfect');
      if ((p.bestRound || 0) >= 90) out.push('pm-sticker');
      if (w && (p.minRound || 0) >= 70) out.push('pm-steady');
      return out; } },
```

(lưu ý: `spBy` lấy từ summary — kiểm tra summary của game có các
trường trên đúng như engine xuất ra; tên/mô tả thành tựu `pm-*` cần
khai báo ở bảng định nghĩa thành tựu tương ứng nếu có.)

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

Thêm vào cuối mảng:

```js
  { id: 'phamau', name: 'Pha Màu', min: 1, max: 12, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Thêm tile theo mẫu các game tiệc/đua điểm. Cần tạo thêm
`shared/img/icons/phamau.svg` và `shared/img/og/phamau.jpg`
(chưa có trong gói này — vẽ icon hũ sơn/chén màu theo hệ icon hiện
tại):

```html
    <a class="tile phamau" href="phamau/" data-game="phamau" data-cat="party" data-min="1" data-max="12">
      <div class="art"><img class="ic" src="shared/img/icons/phamau.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Pha Màu</h2><p>Nhỏ giọt đỏ, vàng, xanh, trắng, đen pha cho giống màu mẫu — giống hệt 100 điểm! 5 chế độ, sổ dán hình, 5 màu hôm nay 🎨</p>
        <div class="tags"><i>1–12 người</i><i>Tinh mắt</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời: thêm mục vào JSON-LD `ItemList` ở đầu `index.html`
(`{"@type":"ListItem","position":128,"name":"Pha Màu","url":"https://gumballzgames.vercel.app/phamau/"}`
— position tuỳ thứ tự tích hợp với Chuông Trái Cây/Sói Đồng Cỏ/Nối
Thú) và cập nhật số lượng game hiển thị nếu trang chủ có ghi cứng.
(`data-cat` kiểm tra lại theo hệ thể loại trang chủ hiện tại — game
tiệc tinh mắt, gần Thật hay Thách/Bingo Siêu Tốc.)

## 6. Hướng dẫn trong ván + ảnh hướng dẫn mới (main `d213d5bd`, patch -207)

Trang `huong-dan/` của game đã dùng `guidepage.css?v=10` và có sẵn
mục "🧭 Lần đầu chơi? 3 bước" trỏ tới 3 ảnh guide-new dưới đây.

Thêm khai báo vào file `shared/ingame-steps-*.js` chứa các game vần
P (kiểm tra lô a/b/c/d hiện tại khi tích hợp):

```js
  phamau: {
    glow: ['#jars', '#btn-lock'],
    steps: [
      { sel: '#stage', t: '🎯 Màu mẫu và chén của bạn', d: 'Bên trái là <b>màu mẫu</b>, bên phải là <b>chén của bạn</b>. Cả phòng cùng pha một màu!' },
      { sel: '#jars', t: '🫙 Nhỏ giọt từng hũ', d: 'Bấm <b>hũ sơn</b> để nhỏ giọt, dấu <b>trừ</b> để bớt, 🚿 rửa chén pha lại. Màu tính theo <b>tỉ lệ</b>, chén tối đa 16 giọt.' },
      { sel: '#btn-lock', t: '✅ Chốt khi thấy giống', d: 'Thấy hai nửa giống nhau thì bấm <b>Chốt</b> — chốt rồi không sửa được. Giống hệt được <b>100 điểm</b>!' },
    ],
  },
```

Ảnh cần chụp/tạo khi tích hợp (414×896 webp, chụp giao diện thật như
các game khác, đặt ở `shared/img/guide-new/`):

- `phamau-home.webp` — màn hình chính chọn chế độ/Màu hôm nay/Sổ dán hình.
- `phamau-lobby.webp` — phòng chờ thêm máy/chọn chế độ pha/số vòng/giờ.
- `phamau-game.webp` — trong ván, màu mẫu + chén + 5 hũ sơn + nút Chốt.

## 7. Kiểm tra sau tích hợp

- `node phamau/test/rules.mjs && node phamau/test/net.mjs && node phamau/test/sim.mjs`
- Mở `phamau/` chơi một mình đủ 5 chế độ (Gợi ý cần thêm máy);
  nhỏ/bớt giọt, rửa chén, chốt, hết giờ tự chốt, lật kết quả hiện
  công thức, dán hình khi ≥90%.
- Màu hôm nay: chơi 5 màu × 3 lượt, tải lại trang kiểm tra lượt còn
  giữ, công thức chỉ hiện ở lượt cuối. Sổ dán hình giữ sau khi tải lại.
- Đấu máy Dễ/Khó 2–12 người; tạo phòng online 2 máy thật (sau khi
  deploy server), thử trên điện thoại hẹp (hũ sơn + nút Chốt dính đáy).
