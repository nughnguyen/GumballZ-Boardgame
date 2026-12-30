# Đăng ký game Baccarat (`baccarat`) — snippet sẵn để tích hợp

Thư mục game đã hoàn chỉnh ở `baccarat/` (index.html, css/, js/,
huong-dan/, test/). Các file dùng chung dưới đây CHƯA sửa — áp các
snippet này khi tích hợp, báo trước trong cuộc trò chuyện hai Muse,
dùng parent `d213d5bd` (patch -207) trở đi và không push main cùng
lúc với bên fix lỗi.
Lưu ý thứ tự: nếu Chuông Trái Cây + Sói Đồng Cỏ + Nối Thú + Pha Màu
tích hợp trước thì số lượng game/position JSON-LD tăng thêm 4 so với
ghi chú dưới đây (124 → 129).
Xu trong ván là xu ảo riêng (mỗi người 1.000, cứu trợ 200 khi dưới
10) — tách khỏi ví xu thưởng toàn web (`shared/ui/wallet.js`, thắng
+10/chơi +2 qua stats.js như các game khác). Không nạp/rút/tiền thật,
đã ghi rõ ở màn hình chính, hướng dẫn và hộp kết thúc.

## 1. `server/src/lobby.js` — mảng `GAMES` (dòng 8)

Thêm `'baccarat'` vào cuối mảng (trước dấu `]`):

```js
, 'baccarat'
```

(không thêm vào `DUO` — game 1–8 người cùng đặt xu, không khóa
phòng 2 người.)

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

Thêm import cạnh các game def khác (sau dòng 83 — kiểm tra lại vị
trí sau khi các game mới khác đã vào):

```js
import { DEF as D_baccarat } from '../../baccarat/js/def.js';
```

Thêm vào object `SIMPLE` (dòng 221):

```js
, baccarat: D_baccarat
```

Deploy server mới thì phòng online của game mới mở được (đang chờ
Nguyễn cấp quyền deploy như đã ghi nhận). Chơi một mình/đấu máy
không cần server. Lưu ý: `allowLocal: false` (cả bàn đặt cược đồng
thời, cửa cược người khác giấu tới lúc lật bài), nên không cần xử lý
người chơi cùng máy.

## 3. `shared/ui/stats.js`

`GAME_NAMES` — thêm vào cuối object:

```js
, baccarat: 'Baccarat'
```

`GAME_ICON` — thêm vào cuối object:

```js
, baccarat: '🎴'
```

Bảng `OVER` — thêm một dòng theo mẫu `phamau` (có `winnerIds`):

```js
  baccarat: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null, /* thắng = nhiều xu nhất sau các lượt; qua simplenet nên watch() tự record, main.js KHÔNG gọi record() tay */
```

Thành tựu riêng (nếu muốn; điều kiện đã ghi ở đầu
`baccarat/js/engine.js`, summary có `finalXu`/`tieHits`/`pairHits`):

```js
  baccarat: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if ((p.tieHits || 0) >= 1) out.push('bc-tie');
      if ((p.pairHits || 0) >= 1) out.push('bc-pair');
      if ((p.finalXu || 0) >= 2000) out.push('bc-rich');
      return out; } },
```

(lưu ý: `spBy` lấy từ summary — kiểm tra summary của game có các
trường trên đúng như engine xuất ra; tên/mô tả thành tựu `bc-*` cần
khai báo ở bảng định nghĩa thành tựu tương ứng nếu có.)

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

Thêm vào cuối mảng:

```js
  { id: 'baccarat', name: 'Baccarat', min: 1, max: 8, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Thêm tile theo mẫu các game bài/cược xu. Cần tạo thêm
`shared/img/icons/baccarat.svg` và `shared/img/og/baccarat.jpg`
(chưa có trong gói này — vẽ icon lá bài/chip theo hệ icon hiện tại):

```html
    <a class="tile baccarat" href="baccarat/" data-game="baccarat" data-cat="cards" data-min="1" data-max="8">
      <div class="art"><img class="ic" src="shared/img/icons/baccarat.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Baccarat</h2><p>Con hay Cái? Đặt xu ảo rồi lật bài — ai gần 9 hơn thì thắng, có bảng cầu 🎴</p>
        <div class="tags"><i>1–8 người</i><i>Xu ảo</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời: thêm mục vào JSON-LD `ItemList` ở đầu `index.html`
(`{"@type":"ListItem","position":129,"name":"Baccarat","url":"https://gumballzgames.vercel.app/baccarat/"}`
— position tuỳ thứ tự tích hợp với 4 game trước) và cập nhật số
lượng game hiển thị nếu trang chủ có ghi cứng.
(`data-cat` kiểm tra lại theo hệ thể loại trang chủ hiện tại — game
bài cược xu, gần Xì dách/Poker/Bầu cua.)

## 6. Hướng dẫn trong ván + ảnh hướng dẫn mới (main `d213d5bd`, patch -207)

Trang `huong-dan/` của game đã dùng `guidepage.css?v=10` và có sẵn
mục "🧭 Lần đầu chơi? 3 bước" trỏ tới 3 ảnh guide-new dưới đây.

Thêm khai báo vào file `shared/ingame-steps-*.js` chứa các game vần
B (kiểm tra lô a/b/c/d hiện tại khi tích hợp):

```js
  baccarat: {
    glow: ['#spots', '#btn-lock'],
    steps: [
      { sel: '#road', t: '📿 Bảng cầu', d: 'Vòng <b>xanh dương</b> = Con, chấm <b>đỏ</b> = Cái, chấm <b>lục</b> = Hoà — kết quả các lượt trước.' },
      { sel: '#spots', t: '💰 Đặt xu vào cửa', d: 'Chọn <b>chip xu</b> rồi bấm cửa <b>Con</b> (1 ăn 1), <b>Cái</b> (1 ăn 0,95), <b>Hoà</b> (1 ăn 8) hay <b>Đôi</b> (1 ăn 11). Đặt nhiều cửa được!' },
      { sel: '#btn-lock', t: '✅ Chốt cược', d: 'Bấm <b>Chốt</b> chờ cả bàn — máy chia bài Con/Cái, tay nào gần <b>9</b> hơn thắng. Xu ảo cho vui thôi nhé!' },
    ],
  },
```

Ảnh cần chụp/tạo khi tích hợp (414×896 webp, chụp giao diện thật như
các game khác, đặt ở `shared/img/guide-new/`):

- `baccarat-home.webp` — màn hình chính chọn chế độ/số người.
- `baccarat-lobby.webp` — phòng chờ thêm máy/chọn số lượt/giờ đặt cược.
- `baccarat-game.webp` — trong ván, bảng cầu + hai tay bài + ô cửa + chip xu.

## 7. Kiểm tra sau tích hợp

- `node baccarat/test/rules.mjs && node baccarat/test/net.mjs && node baccarat/test/sim.mjs`
- Mở `baccarat/` chơi một mình: đặt nhiều cửa, xoá cược, chốt,
  hết giờ tự chia, lật bài hiện chi tiết thắng/thua từng cửa,
  cứu trợ khi dưới 10 xu.
- Đấu máy Dễ/Khó 2–8 người; tạo phòng online 2 máy thật (sau khi
  deploy server), thử trên điện thoại hẹp (chip + nút Chốt dính đáy).
