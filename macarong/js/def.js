// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js) + máy chủ (server/src/srvhost.js).
// Tách khỏi main.js để máy chủ dùng được – file này không đụng tới trình duyệt.
import * as E from './engine.js?v=1';
import { botAction, botDelay } from './bot.js?v=1';
export const DEF = {
  srv: true, /* phòng online do máy chủ giữ ván (server/src/srvhost.js) */
  game: 'macarong', min: 2, max: 2, minMsg: 'Cần 2 người: mời bạn vào phòng hoặc thêm máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay,
  botNames: ['Mochi', 'Bơ', 'Pudding', 'Kẹo'],
};
