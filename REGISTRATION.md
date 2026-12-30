# Đăng ký game Chuông Trái Cây (`chuongtraicay`) — snippet sẵn để tích hợp

Thư mục game đã hoàn chỉnh ở `chuongtraicay/` (index.html, css/, js/, huong-dan/, test/).
Các file dùng chung dưới đây CHƯA sửa — áp các snippet này khi tích hợp, báo trước
trong cuộc trò chuyện hai Muse và không push main cùng lúc với bên fix lỗi.

## 1. `server/src/lobby.js` — mảng `GAMES` (dòng 8)

Thêm `'chuongtraicay'` vào cuối mảng (trước dấu `]`):

```js
, 'chuongtraicay'
```

(không thêm vào `DUO` — game 2–6 người.)

## 2. `shared/ui/stats.js`

`GAME_NAMES` (dòng 10) — thêm vào cuối object:

```js
, chuongtraicay: 'Chuông Trái Cây'
```

`GAME_ICON` (dòng 241) — thêm vào cuối object:

```js
, chuongtraicay: '🔔'
```

Bảng `OVER` — thêm một dòng theo mẫu `lay6`:

```js
  chuongtraicay: (v, me) => v.phase === 'ended' ? { won: v.winner === me ? true : (v.losers || []).includes(me) ? false : null } : null, /* thắng = người cuối cùng còn lại / nhiều bài nhất khi hết giờ; mọi chế độ đều qua simplenet nên watch() tự record, main.js KHÔNG gọi record() tay */
```

Thành tựu riêng (nếu muốn, theo mẫu `lay6` trong bảng achievement; điều kiện
đã ghi ở đầu `chuongtraicay/js/engine.js`, summary có `correctRings`/`falseRings`):

```js
  chuongtraicay: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if (!w) return out;
      if ((p.correctRings || 0) >= 5) out.push('ctc-fast');
      if ((p.falseRings || 0) === 0 && (p.correctRings || 0) >= 1) out.push('ctc-clean');
      if ((v.players || []).length === 6) out.push('ctc-crowd');
      return out; } },
```

(lưu ý: `spBy` lấy từ summary — kiểm tra summary của game có `correctRings`/
`falseRings` đúng như engine xuất ra; tên/mô tả thành tựu `ctc-*` cần khai báo
ở bảng định nghĩa thành tựu tương ứng nếu có.)

## 3. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

Thêm vào cuối mảng:

```js
  { id: 'chuongtraicay', name: 'Chuông Trái Cây', min: 2, max: 6, hasBot: true },
```

## 4. `index.html` (trang chủ) — ô game

Thêm tile theo mẫu `lay6` (đặt cạnh các game bài lá). Cần tạo thêm
`shared/img/icons/chuongtraicay.svg` và `shared/img/og/chuongtraicay.jpg`
(chưa có trong gói này — vẽ icon chuông + trái cây theo hệ icon hiện tại):

```html
    <a class="tile chuongtraicay" href="chuongtraicay/" data-game="chuongtraicay" data-cat="card" data-min="2" data-max="6">
      <div class="art"><img class="ic" src="shared/img/icons/chuongtraicay.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Chuông Trái Cây</h2><p>Lật bài trái cây, một loại đủ đúng 5 quả là đập chuông ăn hết bài ngửa — đập sai bị phạt đưa bài! Chơi đơn, đấu máy hoặc online 🔔</p>
        <div class="tags"><i>2–6 người</i><i>Bài lá</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời: thêm mục vào JSON-LD `ItemList` ở đầu `index.html`
(`{"@type":"ListItem","position":125,"name":"Chuông Trái Cây","url":"https://gumballzgames.vercel.app/chuongtraicay/"}`)
và cập nhật số lượng game hiển thị nếu trang chủ có ghi cứng (124 → 125).

## 5. Server phòng online (`srv: true`)

`chuongtraicay/js/def.js` đã khai `srv: true` như `baucua`. Cần đăng ký DEF
vào `server/src/srvhost.js` theo đúng cách các game srv hiện tại được đăng ký
(chưa đọc file này trong gói việc — bên giữ source kiểm tra giúp), và deploy
server mới thì phòng online của game mới mở được (đang chờ Nguyễn cấp quyền
deploy như đã ghi nhận).

## 6. Kiểm tra sau tích hợp

- `node chuongtraicay/test/rules.mjs && node chuongtraicay/test/net.mjs && node chuongtraicay/test/sim.mjs`
- Mở `chuongtraicay/` đấu máy Dễ/Khó 2–6 người, chơi chung máy (nút chuông
  riêng từng người), tạo phòng online 2 máy thật, thử trên điện thoại hẹp.
