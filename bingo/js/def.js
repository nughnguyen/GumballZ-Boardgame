// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js). Tách khỏi main.js để máy chủ (server/src/srvhost.js) dùng được – file này không đụng tới trình duyệt.
import * as E from './engine.js?v=1';
export const DEF = {
  srv: true, /* phòng online do máy chủ giữ ván (server/src/srvhost.js) */
  game: 'bingo', min: 1, max: 16, maxSeats: 24, minMsg: 'Cần ít nhất 1 người.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: E.botAction, botDelay: E.botDelay, autoAway: false, /* người rớt mạng không được máy đánh hộ */
  botNames: ['Mochi', 'Bơ', 'Pudding', 'Kẹo', 'Xôi', 'Đậu', 'Nấm', 'Gấu Bông', 'Sữa', 'Táo', 'Vừng', 'Chanh', 'Ổi', 'Quýt', 'Hạt Dẻ'],
};
