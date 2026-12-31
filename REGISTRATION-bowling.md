# Đăng ký game Bowling (`bowling`) — snippet sẵn để tích hợp

Thư mục game hoàn chỉnh ở `bowling/` (index.html, css/, js/,
huong-dan/, test/) + icon `shared/img/icons/bowling.svg` (vuông,
gradient phủ kín, bóng + pin ~80% ô, tĩnh, không gạch dưới).
Các file dùng chung dưới đây CHƯA sửa — áp khi tích hợp, báo trước
trong cuộc trò chuyện hai Muse, không push main cùng lúc với bên
fix lỗi. Số lượng game/position JSON-LD tuỳ thứ tự tích hợp đợt 2.

## 1. `server/src/lobby.js` — mảng `GAMES`

Thêm `'bowling'` vào cuối mảng (không thêm vào `DUO` — game
1–6 người ném lần lượt, không khóa phòng 2 người).

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

```js
import { DEF as D_bowling } from '../../bowling/js/def.js';
```

Thêm vào object `SIMPLE`: `, bowling: D_bowling`

Deploy server mới thì phòng online mở được. Chơi một mình/đấu máy
không cần server. `allowLocal: false` (ném lần lượt nhưng mỗi người
một bảng điểm riêng; muốn chơi chung máy thì cân nhắc lại khi
tích hợp).

## 3. `shared/ui/stats.js`

```js
, bowling: 'Bowling'   /* GAME_NAMES */
, bowling: '🎳'         /* GAME_ICON */
```

Bảng `OVER` (có `winnerIds`):

```js
  bowling: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null,
```

Thành tựu riêng (summary có `total`/`strikes`/`spares`/
`openFrames`/`bestStreak`):

```js
  bowling: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if ((p.total || 0) >= 200) out.push('bw-200');
      if ((p.bestStreak || 0) >= 3) out.push('bw-turkey');
      if (p.openFrames === 0) out.push('bw-clean');
      return out; } },
```

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

```js
  { id: 'bowling', name: 'Bowling', min: 1, max: 6, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Icon đã có ở `shared/img/icons/bowling.svg`; còn cần
`shared/img/og/bowling.jpg` khi tích hợp.

```html
    <a class="tile bowling" href="bowling/" data-game="bowling" data-cat="sports" data-min="1" data-max="6">
      <div class="art"><img class="ic" src="shared/img/icons/bowling.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Bowling</h2><p>Chỉnh ngắm, lực, xoáy rồi ném — vào túi pin là STRIKE! 10 frame chuẩn, tối đa 300 điểm 🎳</p>
        <div class="tags"><i>1–6 người</i><i>Thể thao</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời thêm mục JSON-LD `ItemList` và cập nhật số lượng game
hiển thị nếu trang chủ ghi cứng (position tuỳ thứ tự tích hợp;
`data-cat` kiểm tra lại theo hệ thể loại trang chủ hiện tại).

## 6. Hướng dẫn trong ván + ảnh hướng dẫn

Trang `huong-dan/` đã dùng `guidepage.css?v=10` và có mục
"🧭 Lần đầu chơi? 3 bước" trỏ tới ảnh guide-new dưới đây.

```js
  bowling: {
    glow: ['#controls', '#btn-throw'],
    steps: [
      { sel: '#lane', t: '🎳 Đường băng và 10 pin', d: 'Tới lượt bạn, 10 pin dựng ở cuối đường băng. Bảng điểm mọi người ở dưới.' },
      { sel: '#controls', t: '🎯 Ngắm, lực, xoáy', d: 'Ngắm lệch tâm vào <b>túi pin</b>, lực <b>75–90</b>, xoáy vừa <b>10–20</b> là cú đẹp. Quá tay bóng rơi rãnh!' },
      { sel: '#btn-throw', t: '💥 Ném bóng', d: 'Bấm <b>Ném bóng</b>, xem pin đổ rồi bấm <b>Tiếp</b>. Strike cộng 2 bóng kế, spare cộng 1 bóng kế.' },
    ],
  },
```

Ảnh cần chụp khi tích hợp (414×896 webp, `shared/img/guide-new/`):
`bowling-home.webp`, `bowling-lobby.webp`, `bowling-game.webp`
(trong ván: đường băng + pin + 3 thanh trượt + nút Ném bóng).

## 7. Kiểm tra sau tích hợp

- `node bowling/test/rules.mjs && node bowling/test/net.mjs && node bowling/test/sim.mjs`
- Mở `bowling/` chơi một mình đủ 10 frame: strike/spare/frame 10
  bóng 3, hoạt hình bóng lăn + pin đổ, nút Tiếp, bảng điểm X / –.
- Đấu máy Dễ/Khó 2–6 người, đường khó; phòng online 2 máy thật
  (sau deploy server); điện thoại hẹp (điều khiển dính đáy, bảng
  điểm 10 frame không tràn ngang).
