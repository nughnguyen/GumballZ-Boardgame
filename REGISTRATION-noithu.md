# Đăng ký game Nối Thú (`noithu`) — snippet sẵn để tích hợp

Thư mục game đã hoàn chỉnh ở `noithu/` (index.html, css/, js/, huong-dan/, test/).
Các file dùng chung dưới đây CHƯA sửa — áp các snippet này khi tích hợp, báo trước
trong cuộc trò chuyện hai Muse, dùng parent `d213d5bd` (patch -207) trở đi và
không push main cùng lúc với bên fix lỗi.
Lưu ý thứ tự: nếu Chuông Trái Cây + Sói Đồng Cỏ tích hợp trước thì số lượng
game/position JSON-LD tăng thêm 2 so với ghi chú dưới đây (124 → 127).

## 1. `server/src/lobby.js` — mảng `GAMES` (dòng 8)

Thêm `'noithu'` vào cuối mảng (trước dấu `]`):

```js
, 'noithu'
```

(không thêm vào `DUO` — game đua 1–8 người, không khóa phòng 2 người.)

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

Thêm import cạnh các game def khác (sau dòng 83, cạnh `D_phaan`):

```js
import { DEF as D_noithu } from '../../noithu/js/def.js';
```

Thêm vào object `SIMPLE` (dòng 221):

```js
, noithu: D_noithu
```

Deploy server mới thì phòng online của game mới mở được (đang chờ Nguyễn
cấp quyền deploy như đã ghi nhận). Chơi một mình/đấu máy không cần server.
Lưu ý: `allowLocal: false` (đua đồng thời, mỗi người một bàn riêng — giống
Sudoku), nên không cần xử lý người chơi cùng máy.

## 3. `shared/ui/stats.js`

`GAME_NAMES` — thêm vào cuối object:

```js
, noithu: 'Nối Thú'
```

`GAME_ICON` — thêm vào cuối object:

```js
, noithu: '🐾'
```

Bảng `OVER` — thêm một dòng theo mẫu `sudoku` (có `winnerIds` cho chia đội):

```js
  noithu: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null, /* thắng = sạch bàn trước / đội mình sạch trước / hết giờ tiến độ cao nhất; hòa hết giờ winnerIds rỗng → null; mọi chế độ đều qua simplenet nên watch() tự record, main.js KHÔNG gọi record() tay */
```

Thành tựu riêng (nếu muốn; điều kiện đã ghi ở đầu `noithu/js/engine.js`,
summary có `timeLeftSec`/`bestCombo`/`hintsUsed`/`shufflesUsed`):

```js
  noithu: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if (!w) return out;
      if ((p.timeLeftSec || 0) >= 60) out.push('nt-fast');
      if ((p.bestCombo || 0) >= 8) out.push('nt-combo');
      if ((p.hintsUsed || 0) === 0 && (p.shufflesUsed || 0) === 0) out.push('nt-clean');
      return out; } },
```

(lưu ý: `spBy` lấy từ summary — kiểm tra summary của game có các trường
trên đúng như engine xuất ra; tên/mô tả thành tựu `nt-*` cần khai báo ở
bảng định nghĩa thành tựu tương ứng nếu có.)

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

Thêm vào cuối mảng:

```js
  { id: 'noithu', name: 'Nối Thú', min: 1, max: 8, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Thêm tile theo mẫu các game giải đố/đua điểm. Cần tạo thêm
`shared/img/icons/noithu.svg` và `shared/img/og/noithu.jpg`
(chưa có trong gói này — vẽ icon hai bé thú + đường nối theo hệ icon hiện tại):

```html
    <a class="tile noithu" href="noithu/" data-game="noithu" data-cat="puzzle" data-min="1" data-max="8">
      <div class="art"><img class="ic" src="shared/img/icons/noithu.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Nối Thú</h2><p>Nối 2 bé thú giống nhau, đường rẽ không quá 2 lần — dọn sạch bàn trước khi hết giờ! Chơi đơn, đấu máy hoặc đua cả phòng 8 người, có chia đội 🐾</p>
        <div class="tags"><i>1–8 người</i><i>Giải đố</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời: thêm mục vào JSON-LD `ItemList` ở đầu `index.html`
(`{"@type":"ListItem","position":127,"name":"Nối Thú","url":"https://gumballzgames.vercel.app/noithu/"}`
— position tuỳ thứ tự tích hợp với Chuông Trái Cây/Sói Đồng Cỏ)
và cập nhật số lượng game hiển thị nếu trang chủ có ghi cứng.
(`data-cat` kiểm tra lại theo hệ thể loại trang chủ hiện tại — game giải đố
đua điểm, gần Sudoku/Nonogram.)

## 6. Hướng dẫn trong ván + ảnh hướng dẫn mới (main `d213d5bd`, patch -207)

Trang `huong-dan/` của game đã dùng `guidepage.css?v=10` và có sẵn mục
"🧭 Lần đầu chơi? 3 bước" trỏ tới 3 ảnh guide-new dưới đây.

Thêm khai báo vào `shared/ingame-steps-c.js` (lô C, thứ tự chữ cái gần
`noitu`/`oanquan`):

```js
  noithu: {
    glow: ['#board'],
    steps: [
      { sel: '#board', t: '🐾 Chạm hai con giống nhau', d: 'Chạm chọn <b>2 con thú giống nhau</b> nối được bằng đường <b>rẽ không quá 2 lần</b> qua ô trống — vòng ra ngoài mép bàn cũng được!' },
      { sel: '#controls', t: '💡 Gợi ý và xáo bàn', d: 'Bí quá thì bấm <b>Gợi ý</b> (3 lần) hoặc <b>Xáo bàn</b> (2 lần). Hết đường nối bàn <b>tự xáo miễn phí</b>, đừng lo.' },
      { sel: '#hud', t: '⏱️ Canh giờ, ăn combo', d: 'Dọn sạch bàn trước khi hết giờ. Nối liên tiếp trong 5 giây ăn <b>combo</b> cộng điểm, sạch bàn còn thừa giờ cộng 1 điểm/giây!' },
    ],
  },
```

Ảnh cần chụp/tạo khi tích hợp (414×896 webp, chụp giao diện thật như các
game khác, đặt ở `shared/img/guide-new/`):

- `noithu-home.webp` — màn hình chính chọn chế độ.
- `noithu-lobby.webp` — phòng chờ thêm máy/chọn độ khó/chia đội.
- `noithu-game.webp` — trong ván, bàn thú + thanh đua + nút Gợi ý/Xáo bàn.

## 7. Kiểm tra sau tích hợp

- `node noithu/test/rules.mjs && node noithu/test/net.mjs && node noithu/test/sim.mjs`
- Mở `noithu/` chơi một mình 3 độ khó; nối thẳng/1 rẽ/2 rẽ/vòng mép,
  gợi ý, xáo chủ động, hết đường nối tự xáo, hết giờ.
- Đấu máy Dễ/Khó 2–8 người; bật chia đội kiểm tra đội Cam/Xanh và
  thắng cả đội. Tạo phòng online 2 máy thật (sau khi deploy server),
  thử trên điện thoại hẹp (bàn Khó 12 cột).
