// Khai báo luật + máy chủ cho lớp mạng dùng chung (shared/net/simplenet.js) + máy chủ (server/src/srvhost.js).
// Phòng KHÔNG giới hạn 2 người: bao nhiêu người cũng vào chung 1 phòng được (tối đa theo hệ thống phòng).
// Không có máy (bot): phá án là suy luận của người, máy không chơi thay được.
import * as E from './engine.js?v=1';
export const DEF = {
  srv: true, /* phòng online do máy chủ giữ ván */
  game: 'phaan', min: 1, max: 16, maxSeats: 22, minMsg: 'Cần ít nhất 1 người.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
};
