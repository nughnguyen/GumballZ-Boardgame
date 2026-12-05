// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js). Tách khỏi main.js để máy chủ (server/src/srvhost.js) dùng được – file này không đụng tới trình duyệt.
import * as E from './engine.js?v=1';
import { botAction } from './bot.js?v=1';
export const DEF = {
  srv: true, /* phòng online do máy chủ giữ ván (server/src/srvhost.js) */
  game: 'huyetno', min: 2, max: 5, minMsg: 'Cần ít nhất 2 tộc: mời bạn vào phòng hoặc thêm máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay: () => 900 + Math.random() * 1200, botNames: ['Mochi', 'Bơ', 'Kẹo', 'Tôm', 'Pudding', 'Na', 'Xoài'],
};
