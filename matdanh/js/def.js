// Khai báo luật cho lớp mạng dùng chung (shared/net/simplenet.js) + máy chủ (server/src/srvhost.js).
import * as E from './engine.js?v=1';
import { botAction } from './bot.js?v=1';
export const DEF = {
  srv: true,
  game: 'matdanh', min: 2, max: 16, maxSeats: 20, allowLocal: true,
  minMsg: 'Cần ít nhất 2 người (2–3 người chơi kiểu hợp tác): mời bạn vào phòng hoặc thêm người chơi cùng máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk,
  create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction, away: E.awayAction,
  botDelay: () => 1400 + Math.random() * 2200,
  botNames: ['Mochi', 'Bơ', 'Pudding', 'Xôi', 'Kẹo', 'Nấm', 'Sữa', 'Đậu', 'Bánh', 'Tôm'],
};
