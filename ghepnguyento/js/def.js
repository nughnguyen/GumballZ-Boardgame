// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js) + máy chủ (server/src/srvhost.js) – không đụng tới trình duyệt.
// Phòng thi đấu KHÔNG giới hạn 2 người: bao nhiêu người cũng vào chung 1 phòng được (tối đa theo hệ thống phòng).
import * as E from './engine.js?v=1';
import { botAction } from './bot.js?v=1';
export const DEF = {
  srv: true, /* phòng online do máy chủ giữ ván */
  game: 'ghepnguyento', min: 1, max: 16, maxSeats: 22, minMsg: 'Cần ít nhất 1 người.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: botAction,
  botDelay: (s, pid) => { const p = s.players && s.players.find(x => x.id === pid); const lv = (p && p.level) || 2; return [0, 6500, 4200, 2200][lv] + Math.random() * 2500; },
  botNames: ['Mochi', 'Bơ', 'Pudding', 'Kẹo', 'Xôi', 'Nấm', 'Đậu', 'Gấu Bông', 'Sữa', 'Táo'],
};
