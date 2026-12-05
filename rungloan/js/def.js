// Khai báo luật + máy cho lớp mạng dùng chung (shared/net/simplenet.js). Phòng online do máy người tạo phòng giữ ván.
import * as E from './engine.js?v=1';
export const DEF = {
  game: 'rungloan', min: 2, max: 4, minMsg: 'Cần ít nhất 2 phe: mời bạn hoặc thêm máy.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: E.botAction, botDelay: E.botDelay, botNames: ['Mochi', 'Bơ', 'Kẹo', 'Tôm', 'Na', 'Xôi'],
};
