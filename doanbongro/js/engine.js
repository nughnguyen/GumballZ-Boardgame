// 🏀 Đoán Bóng Rổ — luật chơi (engine thuần, không đụng DOM).
//
// LUẬT (1–16 người, cả phòng đua đoán CÙNG một nhân vật bí ẩn):
// - Mỗi người có 8 lượt đoán tên (gõ tìm kiếm tự gợi ý). Sau mỗi
//   lượt, từng thuộc tính hiện phản hồi: xanh = khớp (=), số thì
//   ↑ nghĩa là đáp án LỚN hơn số bạn đoán, ↓ là NHỎ hơn, vàng là
//   gần đúng. Đoán đúng tên là xong vòng đó.
// - Điểm vòng: đoán đúng ở lượt k được (10−k)×10 điểm, người đoán
//   đúng ĐẦU TIÊN trong phòng được thêm 10 điểm thưởng đua (tối đa
//   100). Hết 8 lượt hoặc bỏ cuộc: 0 điểm vòng.
// - Hết giờ vòng: ai chưa xong tính như chưa đoán ra. Lật kết quả
//   mới hiện nhân vật bí ẩn và lượt đoán của mọi người.
// - Cầu thủ hôm nay: mỗi ngày một nhân vật chung đề cho cả web
//   (dailyTarget theo ngày), 8 lượt, lưu trên máy người chơi.
// - Dữ liệu 100% tự chế cho GumballZ (tên/đội/câu nói bịa), không
//   dùng ảnh hay dữ liệu người thật/nhân vật có bản quyền.
//
// GIẤU THÔNG TIN: viewFor giấu nhân vật bí ẩn và lượt đoán của
// người khác tới lúc lật kết quả; chỉ hiện số lượt + đã đoán ra
// chưa để đua. Bot chỉ đọc phản hồi của chính nó (bot.js).
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - db-win: thắng 1 ván (w).
// - db-sharp: đoán đúng trong ≤3 lượt (sum.bestGuesses <= 3).
// - db-perfect: mọi vòng đều đoán đúng (sum.solved === rounds).
// - db-first: đoán đúng đầu tiên ít nhất 1 vòng (sum.firstSolves >= 1).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 16;
export const MAX_GUESSES = 8;
export const ATTRS = [
  { key: 'conf', label: 'Khu vực', type: 'cat' },
  { key: 'team', label: 'Đội', type: 'cat' },
  { key: 'pos', label: 'Vị trí', type: 'cat' },
  { key: 'birth', label: 'Năm sinh', type: 'num', close: 2 },
  { key: 'jersey', label: 'Số áo', type: 'num', close: 5 },
  { key: 'height', label: 'Chiều cao (cm)', type: 'num', close: 3 },
];
export const ROSTER = [
 {
  "name": "Emil Nightingale",
  "conf": "Đông",
  "team": "Cảng Sương Cá Mập Sương",
  "pos": "PG · Dẫn bóng",
  "birth": 2005,
  "jersey": 17,
  "height": 191
 },
 {
  "name": "Luca Ravensworth",
  "conf": "Đông",
  "team": "Đồi Lửa Phượng Hoàng Lửa",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1999,
  "jersey": 95,
  "height": 197
 },
 {
  "name": "Kian Corvane",
  "conf": "Đông",
  "team": "Thung Tuyết Sói Tuyết",
  "pos": "C · Trung phong",
  "birth": 2002,
  "jersey": 32,
  "height": 221
 },
 {
  "name": "Mateo Sterling",
  "conf": "Đông",
  "team": "Đỉnh Vàng Đại Bàng Vàng",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 1992,
  "jersey": 16,
  "height": 195
 },
 {
  "name": "Amari Corvane",
  "conf": "Đông",
  "team": "Vịnh Ngọc Rồng Biển",
  "pos": "PF · Tiền đạo chính",
  "birth": 1993,
  "jersey": 56,
  "height": 213
 },
 {
  "name": "Dario Thistledown",
  "conf": "Đông",
  "team": "Đồng Cỏ Ngựa Hoang",
  "pos": "PG · Dẫn bóng",
  "birth": 1993,
  "jersey": 46,
  "height": 192
 },
 {
  "name": "Dario Larkspur",
  "conf": "Tây",
  "team": "Ốc Cát Hổ Sa Mạc",
  "pos": "SF · Tiền đạo phụ",
  "birth": 2001,
  "jersey": 31,
  "height": 198
 },
 {
  "name": "Ruben Ironwood",
  "conf": "Tây",
  "team": "Dãy Đá Gấu Núi",
  "pos": "C · Trung phong",
  "birth": 1998,
  "jersey": 91,
  "height": 224
 },
 {
  "name": "Reno Junipero",
  "conf": "Tây",
  "team": "Bến Sóng Cá Voi Xanh",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 2002,
  "jersey": 87,
  "height": 191
 },
 {
  "name": "Mateo Vexley",
  "conf": "Tây",
  "team": "Rừng Đen Báo Đêm",
  "pos": "PF · Tiền đạo chính",
  "birth": 1988,
  "jersey": 89,
  "height": 211
 },
 {
  "name": "Amari Bellamy",
  "conf": "Tây",
  "team": "Lò Rèn Trâu Sắt",
  "pos": "PG · Dẫn bóng",
  "birth": 1995,
  "jersey": 38,
  "height": 182
 },
 {
  "name": "Alonzo Ravensworth",
  "conf": "Tây",
  "team": "Cao Nguyên Chim Ưng",
  "pos": "SF · Tiền đạo phụ",
  "birth": 2003,
  "jersey": 82,
  "height": 198
 },
 {
  "name": "Ezra Umberton",
  "conf": "Đông",
  "team": "Cảng Sương Cá Mập Sương",
  "pos": "PG · Dẫn bóng",
  "birth": 1988,
  "jersey": 49,
  "height": 181
 },
 {
  "name": "Soren Frosthaven",
  "conf": "Đông",
  "team": "Đồi Lửa Phượng Hoàng Lửa",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1988,
  "jersey": 27,
  "height": 198
 },
 {
  "name": "Dante Tidewater",
  "conf": "Đông",
  "team": "Thung Tuyết Sói Tuyết",
  "pos": "C · Trung phong",
  "birth": 1990,
  "jersey": 40,
  "height": 222
 },
 {
  "name": "Felix Vexley",
  "conf": "Đông",
  "team": "Đỉnh Vàng Đại Bàng Vàng",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 2002,
  "jersey": 35,
  "height": 201
 },
 {
  "name": "Iker Kestrel",
  "conf": "Đông",
  "team": "Vịnh Ngọc Rồng Biển",
  "pos": "PF · Tiền đạo chính",
  "birth": 1991,
  "jersey": 64,
  "height": 203
 },
 {
  "name": "Silas Larkspur",
  "conf": "Đông",
  "team": "Đồng Cỏ Ngựa Hoang",
  "pos": "PG · Dẫn bóng",
  "birth": 2006,
  "jersey": 20,
  "height": 186
 },
 {
  "name": "Ruben Northgate",
  "conf": "Tây",
  "team": "Ốc Cát Hổ Sa Mạc",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1989,
  "jersey": 68,
  "height": 197
 },
 {
  "name": "Cedric Oceanside",
  "conf": "Tây",
  "team": "Dãy Đá Gấu Núi",
  "pos": "C · Trung phong",
  "birth": 1989,
  "jersey": 41,
  "height": 219
 },
 {
  "name": "Felix Quarryman",
  "conf": "Tây",
  "team": "Bến Sóng Cá Voi Xanh",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 2006,
  "jersey": 48,
  "height": 199
 },
 {
  "name": "Marlon Moonhaven",
  "conf": "Tây",
  "team": "Rừng Đen Báo Đêm",
  "pos": "PF · Tiền đạo chính",
  "birth": 2001,
  "jersey": 54,
  "height": 205
 },
 {
  "name": "Jonas Thistledown",
  "conf": "Tây",
  "team": "Lò Rèn Trâu Sắt",
  "pos": "PG · Dẫn bóng",
  "birth": 2006,
  "jersey": 55,
  "height": 181
 },
 {
  "name": "Tavian Corvane",
  "conf": "Tây",
  "team": "Cao Nguyên Chim Ưng",
  "pos": "SF · Tiền đạo phụ",
  "birth": 2002,
  "jersey": 25,
  "height": 196
 },
 {
  "name": "Dante Moonhaven",
  "conf": "Đông",
  "team": "Cảng Sương Cá Mập Sương",
  "pos": "PG · Dẫn bóng",
  "birth": 2004,
  "jersey": 58,
  "height": 178
 },
 {
  "name": "Luca Quarryman",
  "conf": "Đông",
  "team": "Đồi Lửa Phượng Hoàng Lửa",
  "pos": "SF · Tiền đạo phụ",
  "birth": 2002,
  "jersey": 62,
  "height": 198
 },
 {
  "name": "Tavian Frosthaven",
  "conf": "Đông",
  "team": "Thung Tuyết Sói Tuyết",
  "pos": "C · Trung phong",
  "birth": 1992,
  "jersey": 15,
  "height": 210
 },
 {
  "name": "Mateo Northgate",
  "conf": "Đông",
  "team": "Đỉnh Vàng Đại Bàng Vàng",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 2004,
  "jersey": 12,
  "height": 195
 },
 {
  "name": "Luca Corvane",
  "conf": "Đông",
  "team": "Vịnh Ngọc Rồng Biển",
  "pos": "PF · Tiền đạo chính",
  "birth": 1996,
  "jersey": 95,
  "height": 211
 },
 {
  "name": "Dorian Bellamy",
  "conf": "Đông",
  "team": "Đồng Cỏ Ngựa Hoang",
  "pos": "PG · Dẫn bóng",
  "birth": 1991,
  "jersey": 33,
  "height": 187
 },
 {
  "name": "Marlon Quillon",
  "conf": "Tây",
  "team": "Ốc Cát Hổ Sa Mạc",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1990,
  "jersey": 45,
  "height": 208
 },
 {
  "name": "Felix Junipero",
  "conf": "Tây",
  "team": "Dãy Đá Gấu Núi",
  "pos": "C · Trung phong",
  "birth": 1998,
  "jersey": 68,
  "height": 216
 },
 {
  "name": "Orlando Emberly",
  "conf": "Tây",
  "team": "Bến Sóng Cá Voi Xanh",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 1995,
  "jersey": 79,
  "height": 195
 },
 {
  "name": "Luca Ashford",
  "conf": "Tây",
  "team": "Rừng Đen Báo Đêm",
  "pos": "PF · Tiền đạo chính",
  "birth": 1997,
  "jersey": 31,
  "height": 201
 },
 {
  "name": "Kian Umberton",
  "conf": "Tây",
  "team": "Lò Rèn Trâu Sắt",
  "pos": "PG · Dẫn bóng",
  "birth": 2005,
  "jersey": 69,
  "height": 180
 },
 {
  "name": "Soren Tidewater",
  "conf": "Tây",
  "team": "Cao Nguyên Chim Ưng",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1996,
  "jersey": 67,
  "height": 197
 },
 {
  "name": "Dorian Moonhaven",
  "conf": "Đông",
  "team": "Cảng Sương Cá Mập Sương",
  "pos": "PG · Dẫn bóng",
  "birth": 1988,
  "jersey": 31,
  "height": 191
 },
 {
  "name": "Malik Quillon",
  "conf": "Đông",
  "team": "Đồi Lửa Phượng Hoàng Lửa",
  "pos": "SF · Tiền đạo phụ",
  "birth": 2000,
  "jersey": 48,
  "height": 198
 },
 {
  "name": "Felix Ashford",
  "conf": "Đông",
  "team": "Thung Tuyết Sói Tuyết",
  "pos": "C · Trung phong",
  "birth": 2006,
  "jersey": 13,
  "height": 220
 },
 {
  "name": "Kian Bellamy",
  "conf": "Đông",
  "team": "Đỉnh Vàng Đại Bàng Vàng",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 1999,
  "jersey": 60,
  "height": 193
 },
 {
  "name": "Cedric Valewood",
  "conf": "Đông",
  "team": "Vịnh Ngọc Rồng Biển",
  "pos": "PF · Tiền đạo chính",
  "birth": 2002,
  "jersey": 12,
  "height": 204
 },
 {
  "name": "Silas Ironwood",
  "conf": "Đông",
  "team": "Đồng Cỏ Ngựa Hoang",
  "pos": "PG · Dẫn bóng",
  "birth": 2006,
  "jersey": 7,
  "height": 193
 },
 {
  "name": "Tobias Quillon",
  "conf": "Tây",
  "team": "Ốc Cát Hổ Sa Mạc",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1999,
  "jersey": 63,
  "height": 196
 },
 {
  "name": "Amari Nightingale",
  "conf": "Tây",
  "team": "Dãy Đá Gấu Núi",
  "pos": "C · Trung phong",
  "birth": 2004,
  "jersey": 60,
  "height": 216
 },
 {
  "name": "Iker Ridgeway",
  "conf": "Tây",
  "team": "Bến Sóng Cá Voi Xanh",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 1991,
  "jersey": 60,
  "height": 199
 },
 {
  "name": "Tavian Ashford",
  "conf": "Tây",
  "team": "Rừng Đen Báo Đêm",
  "pos": "PF · Tiền đạo chính",
  "birth": 1988,
  "jersey": 60,
  "height": 213
 },
 {
  "name": "Mateo Pemberton",
  "conf": "Tây",
  "team": "Lò Rèn Trâu Sắt",
  "pos": "PG · Dẫn bóng",
  "birth": 2001,
  "jersey": 58,
  "height": 190
 },
 {
  "name": "Jonas Marlowe",
  "conf": "Tây",
  "team": "Cao Nguyên Chim Ưng",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1989,
  "jersey": 99,
  "height": 199
 },
 {
  "name": "Alonzo Ashford",
  "conf": "Đông",
  "team": "Cảng Sương Cá Mập Sương",
  "pos": "PG · Dẫn bóng",
  "birth": 2002,
  "jersey": 90,
  "height": 188
 },
 {
  "name": "Dorian Umberton",
  "conf": "Đông",
  "team": "Đồi Lửa Phượng Hoàng Lửa",
  "pos": "SF · Tiền đạo phụ",
  "birth": 2005,
  "jersey": 20,
  "height": 203
 },
 {
  "name": "Tavian Emberly",
  "conf": "Đông",
  "team": "Thung Tuyết Sói Tuyết",
  "pos": "C · Trung phong",
  "birth": 1988,
  "jersey": 58,
  "height": 221
 },
 {
  "name": "Hugo Pemberton",
  "conf": "Đông",
  "team": "Đỉnh Vàng Đại Bàng Vàng",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 2000,
  "jersey": 88,
  "height": 196
 },
 {
  "name": "Ruben Ashford",
  "conf": "Đông",
  "team": "Vịnh Ngọc Rồng Biển",
  "pos": "PF · Tiền đạo chính",
  "birth": 1997,
  "jersey": 19,
  "height": 211
 },
 {
  "name": "Ezra Frosthaven",
  "conf": "Đông",
  "team": "Đồng Cỏ Ngựa Hoang",
  "pos": "PG · Dẫn bóng",
  "birth": 1997,
  "jersey": 71,
  "height": 183
 },
 {
  "name": "Mateo Ravensworth",
  "conf": "Tây",
  "team": "Ốc Cát Hổ Sa Mạc",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1990,
  "jersey": 17,
  "height": 208
 },
 {
  "name": "Kian Quarryman",
  "conf": "Tây",
  "team": "Dãy Đá Gấu Núi",
  "pos": "C · Trung phong",
  "birth": 2000,
  "jersey": 80,
  "height": 212
 },
 {
  "name": "Dorian Stonebridge",
  "conf": "Tây",
  "team": "Bến Sóng Cá Voi Xanh",
  "pos": "SG · Hậu vệ ghi điểm",
  "birth": 1995,
  "jersey": 21,
  "height": 196
 },
 {
  "name": "Amari Fenwick",
  "conf": "Tây",
  "team": "Rừng Đen Báo Đêm",
  "pos": "PF · Tiền đạo chính",
  "birth": 2004,
  "jersey": 14,
  "height": 203
 },
 {
  "name": "Jonas Larkspur",
  "conf": "Tây",
  "team": "Lò Rèn Trâu Sắt",
  "pos": "PG · Dẫn bóng",
  "birth": 2004,
  "jersey": 18,
  "height": 179
 },
 {
  "name": "Luca Emberly",
  "conf": "Tây",
  "team": "Cao Nguyên Chim Ưng",
  "pos": "SF · Tiền đạo phụ",
  "birth": 1991,
  "jersey": 8,
  "height": 204
 }
];
export const DEFAULT_OPTS = { rounds: '3', seconds: '150' };
export const CHOICES = { rounds: ['1', '3', '5'], seconds: ['90', '150', '240'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

/* bỏ dấu + thường hoá để tìm tên không cần gõ dấu */
export const normName = s => String(s || '').trim().toLowerCase()
  .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ');
export const findEntry = name => ROSTER.find(r => normName(r.name) === normName(name)) || null;
/* gợi ý tìm kiếm: khớp chuỗi con không dấu, tối đa limit */
export function searchRoster(query, limit = 8) {
  const q = normName(query);
  if (!q) return ROSTER.slice(0, limit);
  return ROSTER.filter(r => normName(r.name).includes(q)).slice(0, limit);
}
/* phản hồi từng thuộc tính của một lượt đoán so với đáp án */
export function compareGuess(guess, target) {
  return ATTRS.map(a => {
    const gv = guess[a.key], tv = target[a.key];
    if (gv === tv) return { key: a.key, value: gv, result: 'eq', close: false };
    if (a.type === 'num') {
      return { key: a.key, value: gv, result: tv > gv ? 'up' : 'down', close: Math.abs(tv - gv) <= (a.close || 0) };
    }
    return { key: a.key, value: gv, result: 'ne', close: false };
  });
}
/* ứng viên còn khớp với mọi phản hồi đã nhận (bot + đếm gợi ý) */
export function consistentCandidates(guesses) {
  return ROSTER.filter(cand => guesses.every(g => {
    const entry = findEntry(g.name);
    if (!entry || entry.name === cand.name) return false;
    const fb = compareGuess(entry, cand);
    return fb.every((f, i) => f.result === g.feedback[i].result && f.close === g.feedback[i].close);
  }));
}
function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/* nhân vật hôm nay: cùng ngày cùng đề cho cả web */
export const dailyIndex = dateStr => hashStr('doanbongro-daily-' + dateStr) % ROSTER.length;
export const dailyTarget = dateStr => ROSTER[dailyIndex(dateStr)];

function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 40) s.log.shift(); };
export const targetOf = s => ROSTER[s.targetIndex];

function startRound(s, now) {
  s.round++;
  s.phase = 'guessing';
  s.targetIndex = s.order[(s.round - 1) % s.order.length];
  s.firstSolverId = null;
  s.roundStartedAt = now;
  s.deadline = now + s.seconds * 1000;
  s.reveal = null;
  for (const p of s.players) {
    const pr = s.prog[p.id];
    pr.guesses = []; pr.done = false; pr.solved = false; pr.solvedIn = null;
    pr.gaveUp = false; pr.roundPoints = null;
  }
  pushLog(s, `🕵️ Vòng ${s.round}/${s.roundsTotal} — Cầu thủ bí ẩn đang chờ. Ai đoán ra trước?`);
}
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Đoán Bóng Rổ chơi 1–16 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'guessing', opts: o,
    roundsTotal: +o.rounds, seconds: +o.seconds, round: 0,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    prog: {}, order: ROSTER.map((_, i) => i), targetIndex: 0,
    firstSolverId: null, reveal: null,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, roundStartedAt: now, deadline: now, endedAt: null,
    daily: typeof opts.daily === 'string' ? opts.daily : null,
    log: [],
  };
  /* xáo thứ tự đáp án theo seed (không lặp trong ván) */
  for (let i = s.order.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(s) * (i + 1));
    [s.order[i], s.order[j]] = [s.order[j], s.order[i]];
  }
  if (s.daily) {
    const di = dailyIndex(s.daily);
    s.order = [di, ...s.order.filter(x => x !== di)];
    s.roundsTotal = 1;
  }
  for (const p of s.players) {
    s.prog[p.id] = {
      guesses: [], done: false, solved: false, solvedIn: null, gaveUp: false,
      roundPoints: null, total: 0, roundScores: [], solvedCount: 0,
      bestGuesses: null, firstSolves: 0,
    };
  }
  startRound(s, now);
  return s;
}
export const actors = s => {
  if (!s) return [];
  if (s.phase === 'reveal') return s.players.map(p => p.id);
  if (s.phase !== 'guessing') return [];
  return s.players.filter(p => !s.prog[p.id].done).map(p => p.id);
};
function summaryOf(s, p) {
  const pr = s.prog[p.id];
  return {
    total: pr.total, roundScores: pr.roundScores.slice(),
    solved: pr.solvedCount, rounds: s.roundsTotal,
    bestGuesses: pr.bestGuesses, firstSolves: pr.firstSolves,
  };
}
function endGame(s, now) {
  s.phase = 'ended';
  s.endedAt = now;
  const top = Math.max(...s.players.map(p => s.prog[p.id].total));
  s.winnerIds = s.players.filter(p => s.prog[p.id].total === top).map(p => p.id);
  s.winner = s.winnerIds[0] || null;
  s.losers = s.players.filter(p => !s.winnerIds.includes(p.id)).map(p => p.id);
  s.endReason = 'rounds';
  s.final = { summary: {} };
  for (const p of s.players) s.final.summary[p.id] = summaryOf(s, p);
  pushLog(s, `🏆 ${s.winnerIds.map(id => pOf(s, id).name).join(', ')} thắng với ${top} điểm!`, 'win');
}
function revealRound(s, now, reason) {
  const rows = [];
  for (const p of s.players) {
    const pr = s.prog[p.id];
    pr.done = true;
    pr.roundPoints = pr.solved
      ? (10 - pr.solvedIn) * 10 + (s.players.length > 1 && s.firstSolverId === p.id ? 10 : 0)
      : 0;
    pr.total += pr.roundPoints;
    pr.roundScores.push(pr.roundPoints);
    if (pr.solved) {
      pr.solvedCount++;
      pr.bestGuesses = pr.bestGuesses == null ? pr.solvedIn : Math.min(pr.bestGuesses, pr.solvedIn);
      if (s.firstSolverId === p.id) pr.firstSolves++;
    }
    rows.push({
      id: p.id, solved: pr.solved, solvedIn: pr.solvedIn, gaveUp: pr.gaveUp,
      points: pr.roundPoints, total: pr.total,
      first: s.firstSolverId === p.id,
      guesses: JSON.parse(JSON.stringify(pr.guesses)),
    });
  }
  s.reveal = { round: s.round, target: { ...targetOf(s) }, reason, rows };
  s.phase = 'reveal';
  const solvers = rows.filter(r => r.solved);
  pushLog(s, solvers.length
    ? `🔎 Đáp án là ${targetOf(s).name}! ${solvers.map(r => pOf(s, r.id).name).join(', ')} đoán ra.`
    : `🔎 Đáp án là ${targetOf(s).name} — vòng này không ai đoán ra!`, 'win');
}
const allDone = s => s.players.every(p => s.prog[p.id].done);

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  const p = pOf(s, pid);
  if (a.type === 'next') {
    if (s.phase !== 'reveal') return { ok: false, reason: 'Chưa lật kết quả xong.' };
    if (!p) return { ok: false, reason: 'Bạn đang xem.' };
    s.seq++;
    if (s.round >= s.roundsTotal) endGame(s, now);
    else startRound(s, now);
    return { ok: true };
  }
  if (s.phase !== 'guessing') return { ok: false, reason: 'Đang lật kết quả.' };
  if (now >= s.deadline) {
    s.seq++;
    revealRound(s, now, 'timeup');
    return { ok: true, timeup: true };
  }
  if (a.type === 'timeup') return { ok: false, reason: 'Chưa hết giờ.' };
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const pr = s.prog[pid];
  if (pr.done) return { ok: false, reason: 'Bạn đã xong vòng này rồi.' };
  if (a.type === 'giveup') {
    pr.done = true; pr.gaveUp = true;
    s.seq++;
    pushLog(s, `🏳️ ${p.name} bỏ cuộc vòng ${s.round}.`, 'out');
    if (allDone(s)) revealRound(s, now, 'alldone');
    return { ok: true };
  }
  if (a.type === 'guess') {
    const entry = findEntry(a.name);
    if (!entry) return { ok: false, reason: 'Không có nhân vật này trong danh sách — gõ để chọn gợi ý nhé.' };
    if (pr.guesses.some(g => g.name === entry.name)) return { ok: false, reason: 'Bạn đã đoán người này rồi.' };
    const feedback = compareGuess(entry, targetOf(s));
    const correct = entry.name === targetOf(s).name;
    pr.guesses.push({ name: entry.name, feedback, correct });
    s.seq++;
    if (correct) {
      pr.done = true; pr.solved = true; pr.solvedIn = pr.guesses.length;
      if (!s.firstSolverId) s.firstSolverId = pid;
      pushLog(s, `🎉 ${p.name} đoán đúng ở lượt ${pr.solvedIn}!`, 'win');
    } else if (pr.guesses.length >= MAX_GUESSES) {
      pr.done = true;
      pushLog(s, `😵 ${p.name} hết ${MAX_GUESSES} lượt mà chưa ra.`, 'out');
    }
    if (allDone(s)) revealRound(s, now, 'alldone');
    return { ok: true, correct, guessesUsed: pr.guesses.length };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const pr = me ? s.prog[pid] : null;
  const revealAll = s.phase === 'reveal' || s.phase === 'ended';
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    round: s.round, roundsTotal: s.roundsTotal, seconds: s.seconds,
    roundStartedAt: s.roundStartedAt, deadline: s.deadline,
    startedAt: s.startedAt, endedAt: s.endedAt, daily: s.daily,
    me: pid, spec: !me, maxGuesses: MAX_GUESSES,
    target: revealAll ? { ...targetOf(s) } : null,
    firstSolverId: revealAll ? s.firstSolverId : null,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    reveal: revealAll && s.reveal ? JSON.parse(JSON.stringify(s.reveal)) : null,
    players: s.players.map(p => {
      const q = s.prog[p.id];
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        total: q.total, done: q.done, solved: q.solved,
        solvedIn: q.solved ? q.solvedIn : null, gaveUp: q.gaveUp,
        guessesUsed: q.guesses.length,
        roundPoints: revealAll ? q.roundPoints : null,
      };
    }),
    you: pr ? {
      guesses: JSON.parse(JSON.stringify(pr.guesses)),
      guessesLeft: Math.max(0, MAX_GUESSES - pr.guesses.length),
      candidatesLeft: pr.done ? null : consistentCandidates(pr.guesses).length,
      done: pr.done, solved: pr.solved, solvedIn: pr.solvedIn, gaveUp: pr.gaveUp,
      total: pr.total, roundScores: pr.roundScores.slice(),
    } : null,
    log: s.log.slice(-20),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !Array.isArray(s.order) || typeof s.targetIndex !== 'number') {
    throw new Error('Trạng thái Đoán Bóng Rổ không hợp lệ.');
  }
  return s;
}
