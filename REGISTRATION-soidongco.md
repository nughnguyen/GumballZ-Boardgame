# Đăng ký game Sói Đồng Cỏ (`soidongco`) — snippet sẵn để tích hợp

Thư mục game đã hoàn chỉnh ở `soidongco/` (index.html, css/, js/, huong-dan/, test/).
Các file dùng chung dưới đây CHƯA sửa — áp các snippet này khi tích hợp, báo trước
trong cuộc trò chuyện hai Muse và không push main cùng lúc với bên fix lỗi.
Lưu ý thứ tự: nếu Chuông Trái Cây tích hợp trước thì số lượng game/position
JSON-LD tăng thêm 1 so với ghi chú dưới đây (124 → Chuông 125 → Sói 126).

## 1. `server/src/lobby.js` — mảng `GAMES` (dòng 8)

Thêm `'soidongco'` vào cuối mảng (trước dấu `]`):

```js
, 'soidongco'
```

(không thêm vào `DUO` — game 2–10 người.)

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

Thêm import cạnh các game def khác (khoảng dòng 45–60):

```js
import { DEF as D_soidongco } from '../../soidongco/js/def.js';
```

Thêm vào object `SIMPLE` (dòng 221):

```js
, soidongco: D_soidongco
```

Deploy server mới thì phòng online của game mới mở được (đang chờ Nguyễn
cấp quyền deploy như đã ghi nhận). Chơi đấu máy/chung máy không cần server.

## 3. `shared/ui/stats.js`

`GAME_NAMES` — thêm vào cuối object:

```js
, soidongco: 'Sói Đồng Cỏ'
```

`GAME_ICON` — thêm vào cuối object:

```js
, soidongco: '🐺'
```

Bảng `OVER` — thêm một dòng theo mẫu `lay6`:

```js
  soidongco: (v, me) => v.phase === 'ended' ? { won: v.winner === me ? true : (v.losers || []).includes(me) ? false : null } : null, /* thắng = người cuối cùng còn lại; mọi chế độ đều qua simplenet nên watch() tự record, main.js KHÔNG gọi record() tay */
```

Thành tựu riêng (nếu muốn; điều kiện đã ghi ở đầu `soidongco/js/engine.js`,
summary có `challengeWins`/`livesLost`):

```js
  soidongco: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if (!w) return out;
      if ((p.challengeWins || 0) >= 3) out.push('sdc-wolf');
      if ((p.livesLost || 0) === 0) out.push('sdc-clean');
      if ((v.players || []).length >= 8) out.push('sdc-crowd');
      return out; } },
```

(lưu ý: `spBy` lấy từ summary — kiểm tra summary của game có
`challengeWins`/`livesLost` đúng như engine xuất ra; tên/mô tả thành tựu
`sdc-*` cần khai báo ở bảng định nghĩa thành tựu tương ứng nếu có.)

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

Thêm vào cuối mảng:

```js
  { id: 'soidongco', name: 'Sói Đồng Cỏ', min: 2, max: 10, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Thêm tile theo mẫu `lay6` (đặt cạnh các game bài lá/tụ tập). Cần tạo thêm
`shared/img/icons/soidongco.svg` và `shared/img/og/soidongco.jpg`
(chưa có trong gói này — vẽ icon sói + trăng + đồng cỏ theo hệ icon hiện tại):

```html
    <a class="tile soidongco" href="soidongco/" data-game="soidongco" data-cat="party" data-min="2" data-max="10">
      <div class="art"><img class="ic" src="shared/img/icons/soidongco.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Sói Đồng Cỏ</h2><p>Lá bài dán trên trán: thấy bài mọi người, không thấy bài mình — hô số cao dần hoặc hô SÓI bắt người hô lố! Chơi đơn, đấu máy hoặc online 🐺</p>
        <div class="tags"><i>2–10 người</i><i>Bịp</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời: thêm mục vào JSON-LD `ItemList` ở đầu `index.html`
(`{"@type":"ListItem","position":126,"name":"Sói Đồng Cỏ","url":"https://gumballzgames.vercel.app/soidongco/"}`
— position tuỳ thứ tự tích hợp với Chuông Trái Cây)
và cập nhật số lượng game hiển thị nếu trang chủ có ghi cứng.

## 6. Hướng dẫn trong ván + ảnh hướng dẫn mới (main `d213d5bd`, patch -207)

Từ patch -204/-207, mọi game có hướng dẫn trong ván
(`shared/ui/ingame-guide.js` nạp qua `feel.js`, dữ liệu bước ở
`shared/ingame-steps-a/b/c/d.js` gộp trong `shared/ingame-steps.js`) và
trang `huong-dan/` có mục "🧭 Lần đầu chơi? 3 bước" với ảnh thật ở
`shared/img/guide-new/` (`guidepage.css?v=10` — trang hướng dẫn của game
này đã dùng v10 và đã có sẵn mục 3 bước trỏ tới 3 ảnh dưới đây).

Thêm khai báo vào `shared/ingame-steps-d.js` (lô D, theo thứ tự chữ cái
gần `skull`/`solitaire` — hoặc lô mới nếu bên giữ source đang mở lô E):

```js
  soidongco: {
    glow: ['#btn-bid', '#btn-wolf'],
    steps: [
      { sel: '#players', t: '🐺 Bài trên trán mọi người', d: 'Bạn thấy lá của <b>mọi người</b> nhưng không thấy lá của mình. Cộng thử các lá đang thấy, lá của bạn thường tầm <b>3–5</b> nữa.' },
      { sel: '#controls', t: '🗣️ Hô số cao hơn', d: 'Tới lượt, nhập số đoán <b>tổng tất cả các lá</b> ít nhất là bấy nhiêu rồi bấm <b>Hô số</b> — phải <b>cao hơn</b> số người trước hô. Nút +1/+2/+5 cho nhanh.' },
      { sel: '#btn-wolf', t: '🌙 Hô SÓI bắt người hô lố', d: 'Nghĩ người trước hô lố thì bấm <b>SÓI!</b> để lật bài: tổng nhỏ hơn số hô thì người hô mất mạng, không thì bạn mất. Cẩn thận lá <b>❓ 🌙 ✖2</b>!' },
    ],
  },
```

(`glow` chỉ sáng nút đang bật khi tới lượt mình — `ingame-guide.js` tự lọc
nút disabled. Cùng ghi chú này áp dụng cho Chuông Trái Cây khi tích hợp:
khai `chuongtraicay: { glow: ['#btn-bell', '#btn-flip'], steps: [...] }`.)

Ảnh cần chụp/tạo khi tích hợp (414×896 webp, chụp giao diện thật như các
game khác, đặt ở `shared/img/guide-new/`):

- `soidongco-home.webp` — màn hình chính chọn chế độ.
- `soidongco-lobby.webp` — phòng chờ thêm máy/chọn số mạng.
- `soidongco-game.webp` — trong ván, thấy lá trên trán mọi người + nút Hô số/SÓI.

## 7. Kiểm tra sau tích hợp

- `node soidongco/test/rules.mjs && node soidongco/test/net.mjs && node soidongco/test/sim.mjs`
- Mở `soidongco/` đấu máy Dễ/Khó 2–10 người; kiểm tra không thấy lá của
  chính mình, thấy lá người khác; hô số/hô SÓI/lật bài/vòng tiếp theo.
- Chơi chung máy: màn che đưa máy hiện mỗi lượt người thật, bài người tới
  lượt bị che, bài người khác hiện sau khi xác nhận.
- Tạo phòng online 2 máy thật (sau khi deploy server), thử trên điện thoại hẹp.
