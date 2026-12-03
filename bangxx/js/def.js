// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js) + máy chủ (server/src/srvhost.js).
import * as E from './engine.js?v=1';
import { botAction, botDelay } from './bot.js?v=1';
export const DEF = {
  srv: true,
  game: 'bangxx', min: 4, max: 8, minMsg: 'Cần ít nhất 4 người: mời bạn hoặc thêm máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, botDelay, botNames: ['Django', 'Clint', 'Tuco', 'Wyatt', 'Billy', 'Jesse', 'Ringo', 'Hank'],
};
