// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js) + máy chủ (server/src/srvhost.js) – không đụng tới trình duyệt.
import * as E from './engine.js?v=1';
import { botAction } from './bot.js?v=1';
export const DEF = {
  srv: true, /* phòng online do máy chủ giữ ván (server/src/srvhost.js) */
  game: 'nayso', min: 3, max: 8, minMsg: 'Cần ít nhất 3 người: mời bạn vào phòng hoặc thêm máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay: s => 2200 + Math.random() * Math.min(9000, s.opts.time * 250),
  botNames: ['Mochi', 'Bơ', 'Pudding', 'Kẹo', 'Dâu', 'Tôm', 'Xôi'],
};
