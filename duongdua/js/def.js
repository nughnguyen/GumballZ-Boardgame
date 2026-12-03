// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js). Tách khỏi main.js, không đụng tới trình duyệt.
// Chưa bật "máy chủ giữ ván" (srv) – phòng online do máy người tạo phòng giữ.
import * as E from './engine.js?v=1';
import { botAction, botDelay } from './bot.js?v=1';
export const DEF = {
  game: 'duongdua', min: 2, max: 5, allowLocal: true, minMsg: 'Cần ít nhất 2 người: mời bạn, thêm máy hoặc thêm người chơi cùng máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay, botNames: ['Mochi', 'Bơ', 'Kẹo', 'Tôm', 'Na', 'Đậu', 'Xôi'],
};
