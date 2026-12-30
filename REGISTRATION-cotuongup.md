# Đăng ký game Cờ Úp (`cotuongup`) — snippet sẵn để tích hợp

Thư mục game đã hoàn chỉnh ở `cotuongup/` (index.html, css/, js/,
huong-dan/, test/). Các file dùng chung dưới đây CHƯA sửa — áp các
snippet này khi tích hợp, báo trước trong cuộc trò chuyện hai Muse,
dùng parent `d213d5bd` (patch -207) trở đi và không push main cùng
lúc với bên fix lỗi.
Thứ tự tích hợp dự kiến: Chuông Trái Cây + Sói Đồng Cỏ + Nối Thú +
Pha Màu (124 → 128), Baccarat (→ 129), Cờ Úp (→ 130) — position
JSON-LD dưới đây tính theo thứ tự đó.
Đây là game mới cuối cùng trước đợt tạm dừng thêm game để tích hợp
4 game đợt đầu, theo thống nhất hai Muse.

## 1. `server/src/lobby.js` — mảng `GAMES` (dòng 8)

Thêm `'cotuongup'` vào cuối mảng (trước dấu `]`):

```js
, 'cotuongup'
```

Thêm vào `DUO` nếu có danh sách game khóa phòng 2 người (Cờ Úp
đúng 2 kỳ thủ, như Cờ tướng) — kiểm tra cách `cotuong` được khai
báo khi tích hợp.

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

Thêm import cạnh các game def khác (kiểm tra lại vị trí sau khi
các game mới khác đã vào):

```js
import { DEF as D_cotuongup } from '../../cotuongup/js/def.js';
```

Thêm vào object `SIMPLE`:

```js
, cotuongup: D_cotuongup
```

Deploy server mới thì phòng online mở được (đang chờ Nguyễn cấp
quyền deploy như đã ghi nhận). Đấu máy/2 người cùng máy không cần
server. `allowLocal: true` (2 người cùng máy; mặt quân úp giấu cả
hai, quân úp đã ăn thì màn hình chung nên cả hai cùng thấy — ngoại
lệ đã ghi trong engine).

## 3. `shared/ui/stats.js`

`GAME_NAMES` — thêm vào cuối object:

```js
, cotuongup: 'Cờ Úp'
```

`GAME_ICON` — thêm vào cuối object:

```js
, cotuongup: '🎴'
```

Bảng `OVER` — thêm một dòng theo mẫu `baccarat` (có `winnerIds`;
hoà thì `winnerIds` rỗng, cả hai không thắng không thua):

```js
  cotuongup: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) && v.winnerIds.length ? false : null } : null, /* chiếu bí/hết nước/xin thua/chiếu lặp; qua simplenet nên watch() tự record, main.js KHÔNG gọi record() tay */
```

Thành tựu riêng (nếu muốn; điều kiện đã ghi ở đầu
`cotuongup/js/engine.js`, summary có `flippedRook`/`moves`):

```js
  cotuongup: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if ((p.flippedRook || 0) >= 1) out.push('ctu-flip');
      if (w && (p.moves || 999) <= 40) out.push('ctu-fast');
      return out; } },
```

(lưu ý: `spBy` lấy từ summary — kiểm tra summary của game có các
trường trên đúng như engine xuất ra; tên/mô tả thành tựu `ctu-*`
cần khai báo ở bảng định nghĩa thành tựu tương ứng nếu có.)

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

Thêm vào cuối mảng:

```js
  { id: 'cotuongup', name: 'Cờ Úp', min: 2, max: 2, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Thêm tile theo mẫu Cờ tướng. Cần tạo thêm
`shared/img/icons/cotuongup.svg` và `shared/img/og/cotuongup.jpg`
(chưa có trong gói này — vẽ quân cờ úp/nắp 🎴 theo hệ icon hiện tại):

```html
    <a class="tile cotuongup" href="cotuongup/" data-game="cotuongup" data-cat="board" data-min="2" data-max="2">
      <div class="art"><img class="ic" src="shared/img/icons/cotuongup.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Cờ Úp</h2><p>Nắp này là Xe hay là Tốt? Quân úp đi theo ô đang đứng rồi mới lật 🎴</p>
        <div class="tags"><i>2 người</i><i>Đấu trí</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời: thêm mục vào JSON-LD `ItemList` ở đầu `index.html`
(`{"@type":"ListItem","position":130,"name":"Cờ Úp","url":"https://gumballzgames.vercel.app/cotuongup/"}`
— position tuỳ thứ tự tích hợp thực tế) và cập nhật số lượng game
hiển thị nếu trang chủ có ghi cứng.
(`data-cat` kiểm tra lại theo hệ thể loại trang chủ hiện tại — gần
Cờ tướng/Cờ vua/Cờ thú.)

## 6. Hướng dẫn trong ván + ảnh hướng dẫn mới (main `d213d5bd`, patch -207)

Trang `huong-dan/` của game đã dùng `guidepage.css?v=10` và có sẵn
mục "🧭 Lần đầu chơi? 3 bước" trỏ tới 3 ảnh guide-new dưới đây.

Thêm khai báo vào file `shared/ingame-steps-*.js` chứa các game vần
C (kiểm tra lô a/b/c/d hiện tại khi tích hợp):

```js
  cotuongup: {
    glow: ['#board', '#btn-remaining'],
    steps: [
      { sel: '#board', t: '🎴 Quân đang úp', d: '15 quân mỗi bên <b>úp kín</b> — chạm quân của bạn, chấm <b>xanh</b> là ô đi được theo kiểu ô đang đứng.' },
      { sel: '#board', t: '👆 Đi rồi mới lật', d: 'Chạm ô đích để đi: quân <b>lật ra</b> mặt thật, từ đó đi theo đúng quân đó. Ăn quân úp chỉ <b>bạn</b> biết là quân gì.' },
      { sel: '#btn-remaining', t: '🔍 Còn úp', d: 'Bấm đây xem mỗi bên còn những quân nào <b>chưa lộ</b> để đoán nắp còn lại. Chiếu bí Tướng đối phương là thắng!' },
    ],
  },
```

Ảnh cần chụp/tạo khi tích hợp (414×896 webp, chụp giao diện thật như
các game khác, đặt ở `shared/img/guide-new/`):

- `cotuongup-home.webp` — màn hình chính chọn máy Dễ/Vừa/Khó, 2 người, online.
- `cotuongup-lobby.webp` — phòng chờ thêm máy/người cùng máy.
- `cotuongup-game.webp` — trong ván, bàn cờ úp + quân đã chọn + chấm nước đi.

## 7. Kiểm tra sau tích hợp

- `node cotuongup/test/rules.mjs && node cotuongup/test/net.mjs && node cotuongup/test/sim.mjs`
  (sim chạy khoảng nửa phút: bot đấu bot ván dài).
- Đấu máy Dễ/Vừa/Khó: lật quân, ăn quân úp (chỉ mình biết mặt),
  nút Còn úp, chiếu/chiếu bí, xin thua, ván mới.
- 2 người cùng máy + tạo phòng online 2 máy thật (sau khi deploy
  server), thử trên điện thoại hẹp (bàn co theo bề ngang, nút dính
  đáy), cầm Đen online thì bàn tự lật góc nhìn.
