# Đăng ký game Đoán Bóng Rổ (`doanbongro`) + Đoán Thợ Săn Khổng Lồ (`doanaot`) — snippet sẵn để tích hợp

Hai thư mục game đã hoàn chỉnh ở `doanbongro/` và `doanaot/`
(index.html, css/, js/, huong-dan/, test/) kèm icon vuông tĩnh
`shared/img/icons/doanbongro.svg` + `shared/img/icons/doanaot.svg`
(vẽ gốc, không Rive/gạch dưới). Các file dùng chung dưới đây CHƯA
sửa — áp snippet khi tích hợp, báo trước trong cuộc trò chuyện hai
Muse, không push main cùng lúc với bên fix lỗi.

Luật chung cả hai: 1–16 người đua đoán cùng một nhân vật bí ẩn,
8 lượt/người/vòng, phản hồi xanh khớp (=) / vàng gần đúng /
↑ đáp án lớn hơn / ↓ đáp án nhỏ hơn từng thuộc tính. Đúng ở lượt k
được (10−k)×10 điểm, đúng đầu tiên trong phòng +10 (tối đa 100).
Dữ liệu 100% tự chế: `doanbongro` 60 cầu thủ bịa (khu vực/đội
thành phố bịa/vị trí/năm sinh/số áo/chiều cao), `doanaot` 40 thợ
săn bịa (phe/gia tộc/dạng khổng lồ/chiều cao/emoji/câu nói tự
viết/màu mắt). Có nhân vật hôm nay chung đề + chia sẻ lưới màu,
danh sách nhân vật tra cứu trong game, autocomplete không dấu.

## 1. `server/src/lobby.js` — mảng `GAMES`

Thêm vào cuối mảng:

```js
, 'doanbongro', 'doanaot'
```

(không thêm vào `DUO` — đua 1–16 người.)

## 2. `server/src/srvhost.js` — đăng ký DEF (cả hai `srv: true`)

```js
import { DEF as D_doanbongro } from '../../doanbongro/js/def.js';
import { DEF as D_doanaot } from '../../doanaot/js/def.js';
```

Thêm vào object `SIMPLE`:

```js
, doanbongro: D_doanbongro, doanaot: D_doanaot
```

Deploy server mới thì phòng online mở được. Một mình/đấu máy và
nhân vật hôm nay không cần server (localStorage).
`allowLocal: false` (mỗi người đoán riêng), không xử lý cùng máy.

## 3. `shared/ui/stats.js`

```js
, doanbongro: 'Đoán Bóng Rổ', doanaot: 'Đoán Thợ Săn Khổng Lồ'
```
```js
, doanbongro: '🏀', doanaot: '🧱'
```

Bảng `OVER` (có `winnerIds`):

```js
  doanbongro: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null,
  doanaot: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null,
```

Thành tựu riêng (điều kiện ghi ở đầu mỗi `js/engine.js`, summary có
`solved`/`rounds`/`bestGuesses`/`firstSolves`; tiền tố `db-` cho
bóng rổ, `da-` cho thợ săn: `-win`, `-sharp` bestGuesses ≤ 3,
`-perfect` solved === rounds, `-first` firstSolves ≥ 1). Tên/mô tả
thành tựu cần khai báo ở bảng định nghĩa tương ứng nếu có.

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

```js
  { id: 'doanbongro', name: 'Đoán Bóng Rổ', min: 1, max: 16, hasBot: true },
  { id: 'doanaot', name: 'Đoán Thợ Săn Khổng Lồ', min: 1, max: 16, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Icon đã có sẵn trong gói này; còn cần `shared/img/og/doanbongro.jpg`
+ `shared/img/og/doanaot.jpg` khi tích hợp.

```html
    <a class="tile doanbongro" href="doanbongro/" data-game="doanbongro" data-cat="party" data-min="1" data-max="16">
      <div class="art"><img class="ic" src="shared/img/icons/doanbongro.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Đoán Bóng Rổ</h2><p>Đoán cầu thủ bí ẩn trong 60 ngôi sao giải GumballZ — gợi ý ↑↓ từng thuộc tính, 8 lượt phá án! 🏀</p>
        <div class="tags"><i>1–16 người</i><i>Suy luận</i><i>Có bot</i></div></div>
    </a>
    <a class="tile doanaot" href="doanaot/" data-game="doanaot" data-cat="party" data-min="1" data-max="16">
      <div class="art"><img class="ic" src="shared/img/icons/doanaot.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Đoán Thợ Săn Khổng Lồ</h2><p>Một thợ săn bí ẩn sau bức tường — đoán phe, gia tộc, dạng khổng lồ trong 8 lượt! 🧱</p>
        <div class="tags"><i>1–16 người</i><i>Suy luận</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời thêm 2 mục JSON-LD `ItemList` (position tuỳ thứ tự tích
hợp đợt 2) và cập nhật số lượng game hiển thị nếu ghi cứng.
`data-cat` kiểm tra lại theo hệ thể loại hiện tại (game suy luận/
tiệc).

## 6. Hướng dẫn trong ván + ảnh hướng dẫn mới

Trang `huong-dan/` của cả hai đã dùng `guidepage.css?v=10` và có
mục "🧭 Lần đầu chơi? 3 bước" trỏ tới ảnh guide-new (onerror tự
gỡ nếu chưa có). Thêm khai báo vào file `shared/ingame-steps-*.js`
chứa các game vần D:

```js
  doanbongro: {
    glow: ['#guess-input', '#btn-guess'],
    steps: [
      { sel: '#guessbox', t: '🕵️ Gõ tên để đoán', d: 'Gõ tên cầu thủ (<b>không cần dấu</b>) rồi bấm gợi ý. Bạn có <b>8 lượt</b> mỗi vòng.' },
      { sel: '#tablewrap', t: '🟩 Đọc gợi ý', d: '<b>Xanh</b> là khớp, <b>vàng</b> gần đúng, <b>↑</b> đáp án lớn hơn, <b>↓</b> đáp án nhỏ hơn.' },
      { sel: '#btn-roster', t: '📋 Tra danh sách', d: 'Chưa thuộc 60 cầu thủ? Mở <b>Danh sách</b> đối chiếu thuộc tính, loại trừ dần.' },
    ],
  },
  doanaot: {
    glow: ['#guess-input', '#btn-guess'],
    steps: [
      { sel: '#guessbox', t: '🕵️ Gõ tên để đoán', d: 'Gõ tên thợ săn (<b>không cần dấu</b>) rồi bấm gợi ý. Bạn có <b>8 lượt</b> mỗi vòng.' },
      { sel: '#tablewrap', t: '🟩 Đọc gợi ý', d: '<b>Xanh</b> là khớp, <b>vàng</b> gần đúng, <b>↑</b> đáp án cao hơn, <b>↓</b> đáp án thấp hơn.' },
      { sel: '#btn-roster', t: '📋 Tra danh sách', d: 'Chưa thuộc 40 thợ săn? Mở <b>Danh sách</b> đối chiếu phe/gia tộc/dạng khổng lồ.' },
    ],
  },
```

Ảnh cần chụp khi tích hợp (414×896 webp, `shared/img/guide-new/`):
`doanbongro-home/lobby/game.webp`, `doanaot-home/lobby/game.webp`.

## 7. Kiểm tra sau tích hợp

- `node doanbongro/test/{rules,net,sim}.mjs` và
  `node doanaot/test/{rules,net,sim}.mjs` (đã xanh ở staging:
  bóng rổ 56+358 kiểm tra, thợ săn 53+389; sim 160 ván/game).
- Chơi một mình + đấu máy Dễ/Khó 2–16 người; autocomplete không
  dấu, bảng phản hồi, bỏ cuộc, hết giờ, lật kết quả, ván mới.
- Nhân vật hôm nay: đoán, tải lại trang giữ lượt, xong thì sao
  chép lưới màu; danh sách tra cứu tìm được theo tên/thuộc tính.
- Tạo phòng online 2 máy thật (sau deploy server), điện thoại hẹp
  (ô đoán dính đáy, gợi ý hiện phía trên, bảng cuộn ngang).
