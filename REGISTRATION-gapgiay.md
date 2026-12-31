# Đăng ký game Gấp Giấy (`gapgiay`) — snippet sẵn để tích hợp

Thư mục game hoàn chỉnh ở `gapgiay/` (index.html, css/, js/,
huong-dan/, test/) + icon `shared/img/icons/gapgiay.svg` (vuông,
gradient phủ kín, hạc origami ~80% ô, tĩnh, không gạch dưới).
Các file dùng chung dưới đây CHƯA sửa — áp khi tích hợp, báo trước
trong cuộc trò chuyện hai Muse, không push main cùng lúc với bên
fix lỗi. Số lượng game/position JSON-LD tuỳ thứ tự tích hợp đợt 2.

## 1. `server/src/lobby.js` — mảng `GAMES`

Thêm `'gapgiay'` vào cuối mảng (không thêm vào `DUO` — game
1–10 người cùng gấp, không khóa phòng 2 người).

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

```js
import { DEF as D_gapgiay } from '../../gapgiay/js/def.js';
```

Thêm vào object `SIMPLE`: `, gapgiay: D_gapgiay`

Deploy server mới thì phòng online mở được. Chơi một mình/đấu máy
không cần server. `allowLocal: false` (cả phòng gấp đồng thời, mỗi
người một tờ giấy riêng).

## 3. `shared/ui/stats.js`

```js
, gapgiay: 'Gấp Giấy'   /* GAME_NAMES */
, gapgiay: '📄'          /* GAME_ICON */
```

Bảng `OVER` (có `winnerIds`):

```js
  gapgiay: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null,
```

Thành tựu riêng (summary có `bestRound`/`minRound`/`perfectFolds`):

```js
  gapgiay: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if ((p.bestRound || 0) >= 100) out.push('gg-perfect');
      if (w && (p.minRound || 0) >= 70) out.push('gg-steady');
      if (w && v.players.length === 10) out.push('gg-crowd');
      return out; } },
```

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

```js
  { id: 'gapgiay', name: 'Gấp Giấy', min: 1, max: 10, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Icon đã có ở `shared/img/icons/gapgiay.svg`; còn cần
`shared/img/og/gapgiay.jpg` khi tích hợp.

```html
    <a class="tile gapgiay" href="gapgiay/" data-game="gapgiay" data-cat="party" data-min="1" data-max="10">
      <div class="art"><img class="ic" src="shared/img/icons/gapgiay.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Gấp Giấy</h2><p>Đua gấp origami mèo, thỏ, máy bay, hạc theo từng bước — kéo điểm gấp tới vòng đích, chính xác + nhanh là thắng 📄</p>
        <div class="tags"><i>1–10 người</i><i>Khéo tay</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời thêm mục JSON-LD `ItemList` và cập nhật số lượng game
hiển thị nếu trang chủ ghi cứng (position tuỳ thứ tự tích hợp).

## 6. Hướng dẫn trong ván + ảnh hướng dẫn

Trang `huong-dan/` đã dùng `guidepage.css?v=10` và có mục
"🧭 Lần đầu chơi? 3 bước" trỏ tới ảnh guide-new dưới đây.

```js
  gapgiay: {
    glow: ['#paper', '#btn-finish'],
    steps: [
      { sel: '#stepbar', t: '📄 Hình mẫu và bước hiện tại', d: 'Cả phòng gấp <b>cùng một hình</b>. Đọc lời chỉ dẫn của bước hiện tại trên tờ giấy.' },
      { sel: '#paper', t: '✋ Kéo điểm gấp tới vòng đích', d: '<b>Kéo</b> điểm cam tới <b>vòng đích</b> rồi thả. Sát tâm vòng nhỏ nhất được <b>100 điểm</b> cho bước đó!' },
      { sel: '#btn-finish', t: '✅ Hoàn thành ăn thưởng tốc độ', d: 'Gấp đủ bước thì bấm <b>Hoàn thành</b> ngay — càng sớm thưởng tốc độ càng nhiều, tối đa 20 điểm.' },
    ],
  },
```

Ảnh cần chụp khi tích hợp (414×896 webp, `shared/img/guide-new/`):
`gapgiay-home.webp`, `gapgiay-lobby.webp`, `gapgiay-game.webp`
(trong ván: tờ giấy + vòng đích + điểm gấp + nút Hoàn thành).

## 7. Kiểm tra sau tích hợp

- `node gapgiay/test/rules.mjs && node gapgiay/test/net.mjs && node gapgiay/test/sim.mjs`
- Mở `gapgiay/` chơi một mình 5 vòng: kéo/thả từng bước, nộp sớm
  thiếu bước (hộp xác nhận), hết giờ tự chấm, lật kết quả.
- Đấu máy Dễ/Khó 2–10 người; phòng online 2 máy thật (sau deploy
  server); điện thoại hẹp (kéo trên giấy không cuộn trang, nút
  Hoàn thành dính đáy).
