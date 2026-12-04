// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js).
// Tách khỏi main.js để máy chủ (server/src/srvhost.js) dùng được — file này không đụng tới trình duyệt.
import * as E from './engine.js?v=1';
import { botAction, botDelay } from './bot.js?v=1';
export const DEF = {
  srv: true, autoAway: false, /* người rớt mạng: hết giờ thì quản trò tự chọn hộ, không để máy "nói" thay */
  game: 'thapdongho', min: 5, max: 12, minMsg: 'Cần ít nhất 5 người: mời bạn hoặc thêm máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay, botNames: ['Mochi', 'Bơ', 'Kẹo', 'Tôm', 'Pudding', 'Na', 'Gấu', 'Dừa', 'Xôi', 'Lựu', 'Hến'],
};
