# Đăng ký game Trại Mùa Đông (`traimuadong`) — snippet sẵn để tích hợp

Thư mục game hoàn chỉnh ở `traimuadong/` (index.html, css/, js/,
huong-dan/, test/) + icon vuông `shared/img/icons/traimuadong.svg`
(tranh tĩnh, nền gradient phủ kín ô, chủ thể ~80% ô, không chữ).
Các file dùng chung dưới đây CHƯA sửa — áp snippet khi tích hợp,
báo trước trong cuộc trò chuyện hai Muse, không push main cùng
lúc với bên fix lỗi.

## 1. `server/src/lobby.js` — mảng `GAMES`

Thêm `'traimuadong'` vào cuối mảng (không thêm vào `DUO` — game
2–6 người).

## 2. `server/src/srvhost.js` — đăng ký DEF (game `srv: true`)

```js
import { DEF as D_traimuadong } from '../../traimuadong/js/def.js';
```

Thêm vào object `SIMPLE`:

```js
, traimuadong: D_traimuadong
```

Deploy server mới thì phòng online mở được. Chơi với máy không
cần server. `allowLocal: false` (bài/mục tiêu bí mật từng người).

## 3. `shared/ui/stats.js`

```js
, traimuadong: 'Trại Mùa Đông'   /* GAME_NAMES */
, traimuadong: '❄️'              /* GAME_ICON */
```

Bảng `OVER`:

```js
  traimuadong: (v, me) => v.phase === 'ended' ? { won: (v.winnerIds || []).includes(me) ? true : (v.losers || []).includes(me) ? false : null } : null, /* thắng cá nhân = trại sống sót + xong mục tiêu bí mật, hoặc kẻ phản bội thắng */
```

Thành tựu riêng (điều kiện ở đầu `traimuadong/js/engine.js`,
summary có `isTraitor`/`exposedTraitor`/`morale`):

```js
  traimuadong: {
    end(v, me, m, w) { const out = [], p = spBy(v, me);
      if (w && p.isTraitor) out.push('tmd-traitor');
      if (p.exposedTraitor) out.push('tmd-expose');
      if (v.endReason === 'survived' && (p.morale || 0) >= 6) out.push('tmd-untouched');
      return out; } },
```

(tên/mô tả thành tựu `tmd-*` cần khai báo ở bảng định nghĩa
thành tựu tương ứng nếu có.)

## 4. `shared/ui/game-catalog.js` — mảng `GAME_CATALOG`

```js
  { id: 'traimuadong', name: 'Trại Mùa Đông', min: 2, max: 6, hasBot: true },
```

## 5. `index.html` (trang chủ) — ô game

Cần thêm `shared/img/og/traimuadong.jpg` (chưa có trong gói này).
Icon đã có sẵn ở `shared/img/icons/traimuadong.svg`.

```html
    <a class="tile traimuadong" href="traimuadong/" data-game="traimuadong" data-cat="party" data-min="2" data-max="6">
      <div class="art"><img class="ic" src="shared/img/icons/traimuadong.svg?v=1" alt="" draggable="false"></div>
      <span class="play"><span class="play-top">Chơi ▶</span></span>
      <div class="info"><h2>Trại Mùa Đông</h2><p>Hợp tác chống zombie, góp bài úp qua khủng hoảng, xong mục tiêu bí mật — và coi chừng kẻ phản bội trong trại! ❄️</p>
        <div class="tags"><i>2–6 người</i><i>Hợp tác</i><i>Có bot</i></div></div>
    </a>
```

Đồng thời thêm mục JSON-LD `ItemList` (position tùy thứ tự tích
hợp) và cập nhật số lượng game nếu trang chủ ghi cứng.
(`data-cat` kiểm tra lại theo hệ thể loại hiện tại.)

## 6. Hướng dẫn trong ván + ảnh hướng dẫn

Trang `huong-dan/` đã dùng `guidepage.css?v=10` và có mục
"🧭 Lần đầu chơi? 3 bước" trỏ tới ảnh guide-new dưới đây.

```js
  traimuadong: {
    glow: ['#crisis', '#actions'],
    steps: [
      { sel: '#crisis', t: '🚨 Khủng hoảng vòng này', d: 'Trại cần đủ lá <b>đúng loại</b> góp úp mặt. Chọn lá trên tay rồi bấm <b>Góp úp</b> trong lượt của bạn.' },
      { sel: '#hand', t: '🃏 Bài và mục tiêu bí mật', d: 'Bài trên tay + <b>mục tiêu bí mật</b> chỉ mình bạn thấy. Sống sót hết mùa đông và xong mục tiêu là thắng!' },
      { sel: '#actions', t: '🎲 Tiêu xúc xắc', d: '🔎 lục đồ, 🧱 xây rào, ⚔️ chống zombie, 🤲 chia sẻ. Cuối vòng còn <b>bỏ phiếu trục xuất</b> kẻ đáng ngờ!' },
    ],
  },
```

Ảnh cần chụp khi tích hợp (414×896 webp, `shared/img/guide-new/`):
`traimuadong-home.webp`, `traimuadong-lobby.webp`,
`traimuadong-game.webp`.

## 7. Kiểm tra sau tích hợp

- `node traimuadong/test/rules.mjs && node traimuadong/test/net.mjs && node traimuadong/test/sim.mjs`
- Đấu máy 2/4/6 người đủ 3 chế độ kẻ phản bội; góp úp đúng/sai
  loại, bỏ phiếu đuổi đúng/oan, báo cáo vòng, kết thúc 2 kiểu.
- Tạo phòng online 2 máy thật (sau khi deploy server), thử điện
  thoại hẹp (hành động dính đáy).
