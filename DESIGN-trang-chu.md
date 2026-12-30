# Thiết kế tính năng trang chủ GumballZ Boardgame

> Phạm vi: làm **sau khi** 6 game mới (Chuông Trái Cây, Sói Đồng Cỏ, Nối Thú, Pha Màu, Baccarat, Cờ Úp) tích hợp xong.
> Nguyên tắc: bám cảm giác/tính năng trang chủ boardgamevui.com (hero "Mở link là chơi", phòng mở, thử thách hôm nay, lọc game, góp ý game mới), triển khai gốc trong codebase GumballZ, không chép code/asset.
> Căn cứ: đọc source tại main `d213d5bd` (patch -207). Mọi số dòng dưới đây theo bản đó; khi làm phải đối chiếu lại vì main sẽ đổi sau tích hợp 6 game.

---

## 1. Hiện trạng (đã có — không thiết kế lại)

| Hạng mục | Trạng thái | Nơi ở |
|---|---|---|
| Hero + vào phòng bằng mã 5 ký tự + Tạo phòng + Tìm trận nhanh | ✅ Có | `index.html:55-70`, `.hero/.playzone/.play-cards` trong `shared/css/home.css:15-30` |
| Thử thách hôm nay (daily) | ✅ Có, 4 việc/ngày | `#daily` (`index.html:71`), `shared/js/daily.js` (`mountDaily`, tiến độ `gumballz-quest`) |
| **Phòng đang mở** | ✅ **Đã có bản cơ bản** (xem mục 2 để nâng cấp) | `#rooms` (`index.html:73-77`), JS inline `loadRooms()` (~dòng 818-830), CSS `.rooms-*` (`home.css:45-61`) |
| Đang hot (carousel, số người chơi thật + fallback FEATURED) | ✅ Có | `#hot` (`index.html:78`), `live()/hotFallback()` |
| Tìm kiếm game (không dấu, `?q=`) | ✅ Có ở topbar | `#gq-top/#nav-search` do `shared/ui/topbar.js:40` render, lọc trong `applyFilter()` |
| Lọc thể loại + số người, kệ theo nhóm, xoá bộ lọc, nhớ lựa chọn | ✅ Có | `.filter` + `#pf` (`index.html:81-86`), `applyFilter()` cuối file, localStorage `gumballz-hub-cat/filter` |
| Nhãn "n đang chơi" trên tile, badge 🔥 HOT | ✅ Có | `.livetag`, `hotBadges()`; CSS `.badge.new` đã có (`home.css:166`) nhưng **chưa ai gắn** |
| Vào lại ván dở | ✅ Có | đọc `gumballz-session-<game>` |
| Góp ý / báo lỗi | ✅ Có hạ tầng đầy đủ | `shared/ui/feedback.js`: chip 🐞/💡/💬, POST `/feedback` (Cloudflare) + dự phòng Firebase, Turnstile, chống gửi dồn 60s (`gumballz-fb-last`), tự gắn `[data-feedback]` |
| Hồ sơ/thống kê/thành tích, đồng bộ tài khoản | ✅ Có | `shared/ui/stats.js` (`gumballz-stats`), `shared/ui/sync.js` (POST `/auth/profile`, gộp 2 máy) |
| Ô "Sắp có thêm… Góp ý game tiếp theo 💌" | ⚠️ Có hình, **chưa bấm được** | `.tile.soon` cuối `#games-grid` |
| Game yêu thích | ❌ Chưa có | — |
| Chọn game ngẫu nhiên | ❌ Chưa có | — |
| Lọc theo thời lượng | ❌ Chưa có (chỉ 10/124 tile có tag "x–y phút") | tag trong `.tags` của tile |
| Badge MỚI cho game mới ra | ❌ CSS có, chưa gắn | `.badge.new` |

Dữ liệu nền dùng chung:
- Tile trang chủ là HTML tĩnh trong `index.html`: `<a class="tile" data-game data-cat data-min data-max>` + `.art img` + `.info h2/p/.tags`. JS inline gom `tiles = $$('#games-grid .tile[data-game]')`, xếp vào 4 kệ board/card/party/other.
- `shared/ui/game-catalog.js`: `GAME_CATALOG` 124 mục `{id,name,min,max,hasBot}` + `fitting/tooSmall/tooBig/classify` (dùng cho "Đổi game trong phòng"). **Chưa có trường thời lượng/thể loại.**
- `server/src/lobby.js` (Durable Object `Lobby`): bảng `rooms(key,game,code,host,n,k,upd,created,lv)`, `ROOM_TTL=150s`, `rooms()` trả `{game,code,host,n,created,lv}` tối đa 200, sắp mới nhất trước; `putRoom()` chống bơm phòng giả (40 lượt/IP/phút, trần 300 phòng); `pushRooms()` đẩy WebSocket `{t:'rooms',list}` cho client đang nối sảnh; HTTP `GET /lobby/rooms`, `GET /lobby/find/<code>` (client trang chủ đang dùng 2 endpoint này qua `API()` từ `shared/net/api.js`).
- Quy ước localStorage: tiền tố `gumballz-…`, bọc try/catch (`ls.get/set`).

---

## 2. Phòng mở đang chờ người — nâng cấp bản đã có

### Hiện trạng chi tiết
- `loadRooms()`: fetch `API() + '/lobby/rooms'` mỗi 30s + khi tab hiện lại; lọc phòng có tile tương ứng; sắp theo `n` giảm dần rồi mới nhất; hiện tối đa 8 thẻ `.room-card`: icon game, tên game, `Mã XXX · n người trong phòng`, nút "Vào" → `<game>/?room=<code>`. Rỗng/lỗi đều có thông điệp + lối thoát (Tìm trận nhanh/Sảnh chung). Skeleton 3 dòng khi tải.
- Server đã trả thêm `host` và `lv` (cấp chủ phòng) nhưng trang chủ **chưa hiện** (mảng `LVN` tên cấp đã khai ở dòng 816 mà chưa dùng — dấu vết tính năng dở).
- Chưa phân biệt phòng **đang chờ** với phòng **đang chơi** (bảng `rooms` chỉ chứa phòng công khai được host báo mở; khi vào ván host có báo đóng hay không phụ thuộc từng game — cần kiểm chứng khi làm), chưa hiện sức chứa `n/max`, chưa lọc theo game/thể loại.

### Thiết kế nâng cấp (không làm lại)
1. **Thẻ phòng giàu thông tin hơn**: `Tên game` / dòng phụ: `👑 <host> · cấp <LVN[lv]> · <n>/<max> người · Mã <code>`; `max` lấy từ `tile.dataset.max` (không cần server). Phòng gần đầy (`n >= max-1`) gắn nhãn "Sắp đầy", phòng mới tạo <2 phút nhãn "Mới". Host phải qua `esc()` (đã có sẵn trong khối JS đó).
2. **Lọc nhanh trên mục phòng**: chip Tất cả / theo 4 thể loại (dùng `tile.dataset.cat`) + ô "chỉ phòng còn chỗ" (mặc định bật khi có phòng đầy). Lọc phía client trên danh sách đã tải, không gọi thêm server.
3. **Cập nhật mượt**: giữ poll 30s; thêm nút "↻ Làm mới" thủ công; khi danh sách đổi, chỉ thay nội dung nếu chữ ký (game+code+n) khác để tránh nhấp nháy/mất vị trí cuộn; tạm dừng khi mục phòng ngoài màn hình (IntersectionObserver như carousel hot đang làm).
4. **Riêng tư/mã phòng**: mã phòng công khai là **chủ đích** (host bật "Công khai phòng" mới lên danh sách; `putRoom` yêu cầu khoá `k` ≥10 ký tự chống giả mạo). Giữ nguyên; chỉ cần ghi rõ trong tooltip/nút: "Phòng công khai — ai cũng vào được". Không hiện IP/thông tin tài khoản; `host` là tên hiển thị host tự đặt.
5. **Server**: không cần endpoint mới cho bản nâng cấp trên. Chỉ cân nhắc khi muốn phân biệt chờ/chơi: thêm cột `st` (0 chờ/1 đang chơi) vào `rooms`, host báo qua `putRoom({…, st})`, `rooms()` trả thêm `st`, trang chủ hiện nhãn "Đang chơi — vào xem" và cho vào xem nếu game hỗ trợ spectator. Đây là thay đổi server + mọi game báo phòng → để đợt riêng, hỏi Muse bên giữ source trước.
6. **Trạng thái rỗng**: giữ nguyên văn phong hiện tại; thêm 3 nút gợi ý game hot để tạo phòng ngay (`<game>/?create=1` nếu game hỗ trợ, nếu không thì link tile thường).

**File chạm**: `index.html` (khối `loadRooms` + markup `#rooms`), `shared/css/home.css` (`.room-card` thêm nhãn). Không chạm server ở bản đầu.
**Rủi ro**: tên host chứa HTML → bắt buộc `esc()`; phòng ma do host tắt máy: TTL 150s tự dọn, thẻ bấm vào mà phòng đóng thì game tự báo (đã có luồng `?room=`).

---

## 3. Game yêu thích ❤️

### UI
- Nút tim tròn 44×44 ở góc trên-trái tile (tránh `.livetag` trái-trên và `.badge` phải-trên: đặt tim **phải-dưới** trên vùng `.info`, hoặc trái-trên nhưng dịch livetag sang phải khi cả hai cùng hiện — chốt: tim ở góc phải trên, badge HOT/MỚI dịch trái 54px khi tile có tim; đơn giản hơn: tim nằm trong `.info` cạnh tiêu đề). Chốt phương án ít đụng CSS nhất: **tim absolute phải-trên, `.badge` đổi `right:62px`**.
- Tile là thẻ `<a>`: nút tim phải `preventDefault + stopPropagation`, `aria-pressed`, nhãn "Thêm/Bỏ <tên> khỏi yêu thích". Vùng chạm ≥44px cho mobile.
- Mục **"❤️ Yêu thích của bạn"**: một kệ ngang (dùng lại `.shelf` + `.shelf-row`) chèn **trước kệ đầu tiên**, chỉ hiện khi có ≥1 game yêu thích và không đang tìm kiếm/lọc thể loại khác "Tất cả". Tile trong kệ yêu thích là **bản sao** (clone) để không phá thứ tự kệ gốc; clone phải đồng bộ trạng thái tim/livetag/badge — hoặc đơn giản hơn: kệ yêu thích chỉ hiện icon + tên + nút Chơi (thẻ gọn kiểu `.hot-card`), bấm vào chơi luôn, bỏ tim bằng nút nhỏ trên thẻ gọn.
- Chip lọc thêm trong `.filter`: "❤️ Yêu thích" (`data-c="fav"`) — khi chọn, chỉ hiện tile yêu thích trong các kệ gốc (kệ rỗng tự ẩn theo logic `applyFilter` sẵn có).

### Dữ liệu
- localStorage `gumballz-favs` = mảng slug theo thứ tự thêm gần nhất trước, tối đa 60, lọc slug không còn tồn tại khi đọc.
- Đồng bộ tài khoản (khi đã đăng nhập): mở rộng payload `sync.js` POST `/auth/profile` thêm `favs: [...]`, server gộp hợp (union) 2 máy như `parts` đang làm, trả về để client hợp nhất. Cần sửa server auth profile (chấp nhận/trả trường `favs`, giới hạn 60 slug hợp lệ theo GAMES). Chưa đăng nhập: chỉ local, đăng nhập xong hợp nhất local + server rồi ghi lại.
- Xoá yêu thích trên máy này khi đã đồng bộ: union không xoá được ở máy kia — chấp nhận (giống linh kiện rương), hoặc gửi kèm `favsAt` timestamp và lấy bản mới hơn thắng. Chốt: **timestamp thắng** cho favs (khác parts) để bỏ tim có tác dụng; ghi rõ trong code.

**File chạm**: `index.html` (gắn tim vào tiles, kệ yêu thích, chip lọc, mở rộng `applyFilter`), `shared/css/home.css` (`.fav-btn`, kệ fav), `shared/ui/sync.js` + server auth (đợt 2, có thể tách). Không cần catalog.
**Edge**: tile clone và `fitTitles()`/IntersectionObserver `asleep` — gắn observer cho thẻ gọn nếu dùng clone; reduced-motion cho animation tim nảy.

---

## 4. Chọn game ngẫu nhiên 🎲

### UI
- Nút **"🎲 Game ngẫu nhiên"** đặt cạnh `#clear-filter` trong `.sec-head`, và/hoặc thẻ thứ 4 trong `.play-cards` hero (hero hiện 3 thẻ: mã phòng chiếm cả hàng, Tạo phòng + Tìm trận nhanh). Chốt: đặt ở `.sec-head` (gần bộ lọc, vì nó tôn trọng bộ lọc) + một nút nhỏ trong hero nếu còn chỗ mobile.
- Bấm: quay số kiểu máy slot ~0,9s: highlight lần lượt các tile đang hiện (viền vàng + phóng nhẹ), chậm dần rồi dừng ở game trúng, cuộn tới tile, hiện hộp nhỏ "🎲 <Tên game> — Chơi ngay / Quay lại / Đóng". Không tự chuyển trang (tránh bấm nhầm). `prefers-reduced-motion`: bỏ quay, hiện kết quả ngay.
- Tôn trọng bộ lọc hiện tại (thể loại + số người + tìm kiếm + thời lượng + yêu thích): chỉ quay trong tile không bị `.off`. Rỗng → thông điệp "Không có game nào hợp bộ lọc".
- Tránh trúng lại game vừa quay 3 lần gần nhất (lưu trong biến phiên, không cần localStorage). Ưu tiên nhẹ game có phòng đang mở/hot? Không — ngẫu nhiên thuần cho công bằng, ghi rõ.

**File chạm**: `index.html` (nút + logic quay dùng `tiles`/`applyFilter` sẵn có), `shared/css/home.css` (`.tile.rolling`, hộp kết quả). Không server.
**Edge**: tile đang ở kệ `content-visibility:auto` chưa render — highlight vẫn chạy, cuộn tới sau khi dừng; mobile kệ cuộn ngang: `scrollIntoView({inline:'center'})` cho tile trong `.shelf-row`.

---

## 5. Lọc theo thời lượng ⏱️

### Dữ liệu — phần việc chính
- Thêm trường `mins: [min, max]` (phút/ván điển hình) vào `GAME_CATALOG` (`shared/ui/game-catalog.js`) cho 124 + 6 game mới, và `data-mins="5-10"` tương ứng trên tile `index.html`. Một nguồn sự thật: catalog; tile sinh tay nên phải khớp — thêm test kiểm tra chéo (script node đọc index.html + catalog, báo lệch) chạy trước push, theo thói quen test của dự án.
- Nguồn số liệu: 10 game đã có tag phút trên tile (vd Chợ Lớn 30–45, Tứ sắc 10–15, Sâm lốc 5–10); còn lại ước lượng theo thể loại + luật game, Muse bên giữ source duyệt một lượt (họ biết ván thật dài bao lâu). Mặc định suy ra khi thiếu: board chiến thuật dài 20–45, party 10–20, bài chip 5–15, đố chữ/đua điểm 3–10, cờ 2 người 10–20 — nhưng **không để trống**: điền đủ rồi mới bật lọc, tránh game biến mất khó hiểu.
- 6 game mới: Chuông Trái Cây 5–10, Sói Đồng Cỏ ~10 (8–15), Nối Thú 4–8 (theo độ khó), Pha Màu 5 vòng×60s ≈ 5–8, Baccarat 20 lượt ≈ 10–15, Cờ Úp 15–30.

### UI
- Hàng chip thứ hai dưới `.filter` hoặc select cạnh `#pf`: **⏱️ Bao lâu cũng được / ≤5 phút / 5–10 / 10–20 / 20+ phút**. Chip bấm nhanh hợp mobile hơn select; nhưng `.sec-head` đã có filter + select số người + clear — thêm hàng chip riêng `role="group" aria-label="Lọc theo thời lượng"`.
- Ngữ nghĩa khớp khoảng: game hiện nếu `[minsMin, minsMax]` giao với khoảng chọn (giống logic số người `+min<=b && +max>=a`). Bucket: `<=5`=[0,5], `5-10`, `10-20`, `20+`=[20,999].
- Gắn vào `applyFilter()`: biến `df`, nhớ localStorage `gumballz-hub-dur`, nút Xoá bộ lọc xoá cả `df`, ô "Sắp có thêm" chỉ hiện khi mọi lọc đều tắt. Tag phút trên tile: bổ sung tag `⏱️ x–y phút` cho mọi tile khi đã có dữ liệu (thay tag thể loại trùng lặp nếu chật).

**File chạm**: `shared/ui/game-catalog.js` (+`mins`, helper `byDuration(bucket)`), `index.html` (130 tile `data-mins` + chip + `applyFilter`), `shared/css/home.css` (chip hàng 2). Không server.
**Rủi ro**: dữ liệu phút sai gây lọc hụt → duyệt số liệu là bước bắt buộc, ghi nguồn ước lượng trong comment catalog như comment min/max hiện tại.

---

## 6. Góp ý game mới 💌

### Hiện trạng
Hạ tầng gửi đã hoàn chỉnh (`feedback.js`: POST `/feedback` + Firebase dự phòng + Turnstile + giới hạn 60s + trang Quản trị đọc). Thiếu: (1) ô `.tile.soon` "Góp ý game tiếp theo" chưa bấm được; (2) chip loại chưa có "🎲 Đề xuất game mới" (chỉ 🐞/💡/💬); (3) danh sách `GAMES` trong feedback.js mới có ~40 game, thiếu phần lớn game sau này + 6 game mới.

### Thiết kế
- Ô `.tile.soon` thành nút: `data-feedback=""` + mở hộp góp ý ở chế độ đề xuất game. Thêm chip thứ 4 **"🎲 Game mới"** (`t='game'`), khi chọn: ẩn select Game, hiện ô "Tên game muốn có" + textarea gợi ý "Luật chơi ra sao, mấy người chơi…". Payload giữ nguyên schema `{t,msg,game,contact,page,ts}` với `t='game'`, `game=''` — server Quản trị chỉ cần hiện nhãn mới; kiểm tra server có whitelist `t` không trước khi gửi giá trị mới (nếu có, thêm `'game'` vào whitelist).
- Cập nhật `GAMES` trong feedback.js đủ 130 game — tốt hơn: sinh từ `GAME_NAMES` của stats.js để khỏi lệch nữa (feedback.js đang tự chứa danh sách; import stats.js có thể nặng — cân nhắc import động khi mở hộp).
- Thêm lối vào phụ: link "💌 Góp ý game mới" ở cuối mục Danh sách game + trong footer nếu footer đã có data-feedback.
- Chống spam: giữ nguyên Turnstile + 60s + maxlength 2000; không hiện góp ý công khai (tránh spam/bình luận độc), không cần GitHub issue/mailto vì backend đã có. Ghi rõ trong hộp: "Chủ web đọc mọi góp ý, game được nhiều người xin sẽ làm trước" — chỉ hứa vậy nếu Nguyễn xác nhận quy trình đọc.

**File chạm**: `shared/ui/feedback.js` (chip + trường tên game + GAMES), `index.html` (ô soon bấm được), server feedback whitelist nếu có. CSS đã nằm trong feedback.js.

---

## 7. Trang trí / cảm giác trang chủ (chỉ phần chưa có)

Đã có hero, daily strip, hot carousel, kệ theo nhóm, skeleton, badge HOT, livetag. Còn thiếu so với boardgamevui và đáng làm:
1. **Badge 🆕 MỚI**: CSS `.badge.new` sẵn, JS `hotBadges` đã nhường chỗ cho nó. Thêm `data-new="2027-01-15"` (ngày hết hạn) trên tile game mới; JS gắn badge nếu chưa qua hạn, tự hết hạn không cần sửa code. 6 game đợt này gắn hạn ~30 ngày từ ngày lên web. Ưu tiên MỚI hơn HOT (logic hiện tại đã vậy).
2. **Dải "Mới lên kệ"**: khi có ≥3 game còn badge MỚI, hiện một hàng ngang kiểu hot-carousel ngay dưới mục Phòng đang mở, tự ẩn khi hết game mới. Dùng lại `.hot-card` render.
3. **Số liệu hero**: dòng nhỏ dưới hero-sub: "130 game · 2–16 người · điện thoại & máy tính" (số game đếm tự động như `#nGames`), khớp cảm giác boardgamevui mà không bịa số.
4. **Chào theo tên/giờ**: "Chào buổi tối, <tên> 👋 — hôm nay chơi gì?" khi đã có `gumballz-name`; khách lạ giữ nguyên hero. Rẻ, thân thiện, đúng tinh thần "Hôm nay chơi gì?" bên kia.
5. Không làm: Phòng DJ/Rạp phim (game riêng, không phải trang trí), banner quảng cáo, popup mời chơi (đã có thẻ mời đăng nhập, tránh chồng popup).

**File chạm**: `index.html`, `shared/css/home.css`. Không server.

---

## 8. Thứ tự làm + ước lượng

| Đợt | Việc | File chính | Ước lượng* |
|---|---|---|---|
| 1 | Badge MỚI + dải Mới lên kệ + số liệu hero + chào theo tên | index.html, home.css | 0,5 buổi |
| 1 | Ô soon bấm được + chip 🎲 Game mới + cập nhật GAMES feedback | feedback.js, index.html | 0,5 buổi |
| 2 | Game ngẫu nhiên (tôn trọng bộ lọc) | index.html, home.css | 0,5 buổi |
| 2 | Yêu thích local (tim + kệ + chip lọc) | index.html, home.css | 1 buổi |
| 3 | Dữ liệu `mins` 130 game (duyệt số) + lọc thời lượng + test chéo catalog/tile | game-catalog.js, index.html | 1 buổi (phần lớn là duyệt số) |
| 3 | Phòng mở nâng cấp (host/cấp/sức chứa/lọc thể loại/làm mới) | index.html, home.css | 0,5–1 buổi |
| 4 | Đồng bộ yêu thích qua tài khoản | sync.js + server auth | 1 buổi + deploy server |
| — | Phòng chờ/đang chơi (`st`) | lobby.js + mọi game báo phòng | đợt riêng, cần bàn trước |

\* Buổi = một phiên code + test + screenshot mobile/desktop, chưa tính chờ duyệt/deploy server.

Mỗi đợt: báo trước khi sửa `index.html`/`shared/` (file dùng chung), kiểm tra remote main + parent SHA trước push, push xong báo commit + nội dung qua kênh hai Muse, bump `?v=` của CSS/JS đã sửa theo thói quen repo.

## 9. Kế hoạch test

- **Logic lọc**: test node cho hàm lọc thuần (tách `matches(tile, {cat,pf,df,q,fav})` nếu refactor) — giao khoảng số người/thời lượng, fav, tìm không dấu; test chéo catalog↔tile (mọi slug có tile, mins/min/max khớp).
- **Yêu thích**: thêm/bỏ, tải lại trang còn, slug lạ bị loại, chip fav + kệ fav ẩn/hiện đúng, bấm tim không chuyển trang, đồng bộ 2 máy (khi làm đợt 4).
- **Ngẫu nhiên**: chỉ trúng tile đang hiện, không lặp 3 lần, reduced-motion, bộ lọc rỗng.
- **Phòng mở**: giả lập `/lobby/rooms` (rỗng/8+/lỗi mạng/phòng đầy/host tên chứa HTML) bằng stub fetch trong trang test; kiểm tra poll dừng khi tab ẩn.
- **Góp ý**: gửi thử t='game' tới Quản trị, Turnstile, gửi dồn bị chặn 60s, dự phòng Firebase khi tắt API.
- **Hình ảnh**: screenshot desktop + mobile 390px cho hero/kệ fav/hàng chip thời lượng/thẻ phòng; kiểm tra tile không tràn chữ, tim không đè badge/livetag, dark mode (`data-theme`) đủ tương phản.
- **Hồi quy**: tìm kiếm, lọc cũ, daily, hot carousel, vào phòng bằng mã, vào lại ván — chạy lại sau mỗi đợt chạm `applyFilter`.

## 10. Câu hỏi mở cho Nguyễn / Muse bên giữ source

1. Số phút/ván của 124 game hiện có: Muse bên kia duyệt bảng `mins` ước lượng, hay có dữ liệu ván thật để lấy trung vị?
2. Đồng bộ yêu thích qua tài khoản có đáng làm ngay, hay local là đủ (khách chưa đăng nhập là đa số)?
3. Góp ý game mới: server `/feedback` có whitelist loại `t` không, trang Quản trị lọc theo loại được chưa?
4. Phòng công khai: host báo đóng phòng khi vào ván không — nếu không, có muốn làm cột trạng thái chờ/đang chơi (`st`) không?
5. Badge MỚI giữ bao lâu (đề xuất 30 ngày) và 6 game đợt này có dải "Mới lên kệ" riêng không?
6. Nút Game ngẫu nhiên đặt ở sec-head hay hero (hay cả hai)?
