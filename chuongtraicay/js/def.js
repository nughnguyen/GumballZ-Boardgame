// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js). Tách khỏi main.js để máy chủ (server/src/srvhost.js) dùng được – file này không đụng tới trình duyệt.
import * as E from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
export const DEF = {
  srv: true, /* phòng online do máy chủ giữ ván (server/src/srvhost.js) */
  game: 'chuongtraicay', min: 2, max: 6, minMsg: 'Chuông Trái Cây cần 2–6 người: thêm máy, thêm người chơi cùng máy, hoặc mời bạn vào phòng.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay,
  botNames: BOT_NAMES,
};
