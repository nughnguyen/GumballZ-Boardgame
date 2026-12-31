// 🧱 Đoán Thợ Săn Khổng Lồ — luật chơi (engine thuần, không đụng DOM).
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
// - Thợ săn hôm nay: mỗi ngày một nhân vật chung đề cho cả web
//   (dailyTarget theo ngày), 8 lượt, lưu trên máy người chơi.
// - Dữ liệu 100% tự chế cho GumballZ (tên/đội/câu nói bịa), không
//   dùng ảnh hay dữ liệu người thật/nhân vật có bản quyền.
//
// GIẤU THÔNG TIN: viewFor giấu nhân vật bí ẩn và lượt đoán của
// người khác tới lúc lật kết quả; chỉ hiện số lượt + đã đoán ra
// chưa để đua. Bot chỉ đọc phản hồi của chính nó (bot.js).
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - da-win: thắng 1 ván (w).
// - da-sharp: đoán đúng trong ≤3 lượt (sum.bestGuesses <= 3).
// - da-perfect: mọi vòng đều đoán đúng (sum.solved === rounds).
// - da-first: đoán đúng đầu tiên ít nhất 1 vòng (sum.firstSolves >= 1).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 16;
export const MAX_GUESSES = 8;
export const ATTRS = [
  { key: 'faction', label: 'Phe', type: 'cat' },
  { key: 'clan', label: 'Gia tộc', type: 'cat' },
  { key: 'form', label: 'Dạng khổng lồ', type: 'cat' },
  { key: 'height', label: 'Chiều cao (cm)', type: 'num', close: 3 },
  { key: 'emoji', label: 'Biểu tượng', type: 'cat' },
  { key: 'quote', label: 'Câu nói', type: 'cat' },
  { key: 'eyes', label: 'Màu mắt', type: 'cat' },
];
export const ROSTER = [
 {
  "name": "Kaen Ashvale",
  "faction": "Đội Gác Thành",
  "clan": "Gia tộc Stormwall",
  "form": "Không biến hình",
  "height": 166,
  "emoji": "🦅",
  "quote": "Tường cao đến đâu, lòng người còn cao hơn.",
  "eyes": "Xanh dương"
 },
 {
  "name": "Yuna Stormwall",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Gia tộc Ravenwood",
  "form": "Khổng Lồ Phi Tốc",
  "height": 180,
  "emoji": "🐺",
  "quote": "Đừng nhìn xuống, cứ bước tiếp.",
  "eyes": "Đen"
 },
 {
  "name": "Rin Ironhart",
  "faction": "Quân Đoàn Tường",
  "clan": "Không gia tộc",
  "form": "Không biến hình",
  "height": 180,
  "emoji": "🦊",
  "quote": "Sợ thì cứ sợ, nhưng tay đừng run.",
  "eyes": "Nâu"
 },
 {
  "name": "Sora Nightbloom",
  "faction": "Hội Thợ Rèn",
  "clan": "Gia tộc Ironhart",
  "form": "Khổng Lồ Phi Tốc",
  "height": 175,
  "emoji": "🐻",
  "quote": "Một người ngã, cả đội đỡ dậy.",
  "eyes": "Hổ phách"
 },
 {
  "name": "Hana Stonefist",
  "faction": "Đội Yểm Trợ",
  "clan": "Gia tộc Thornfield",
  "form": "Khổng Lồ Chiến Binh",
  "height": 188,
  "emoji": "🦉",
  "quote": "Chúng ta không sinh ra để trốn sau tường.",
  "eyes": "Xám"
 },
 {
  "name": "Ren Windrunner",
  "faction": "Đội Gác Thành",
  "clan": "Gia tộc Ashvale",
  "form": "Không biến hình",
  "height": 169,
  "emoji": "🐴",
  "quote": "Gió ngoài kia mới là nhà của ta.",
  "eyes": "Xanh lá"
 },
 {
  "name": "Mika Emberfall",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Gia tộc Nightbloom",
  "form": "Khổng Lồ Chiến Binh",
  "height": 173,
  "emoji": "🦌",
  "quote": "Đánh không lại thì chạy, sống mới thắng.",
  "eyes": "Xanh dương"
 },
 {
  "name": "Taro Frostveil",
  "faction": "Quân Đoàn Tường",
  "clan": "Gia tộc Mistral",
  "form": "Không biến hình",
  "height": 186,
  "emoji": "🐗",
  "quote": "Lời hứa với người đã khuất phải giữ.",
  "eyes": "Đen"
 },
 {
  "name": "Akira Goldcrest",
  "faction": "Hội Thợ Rèn",
  "clan": "Gia tộc Stormwall",
  "form": "Khổng Lồ Chiến Binh",
  "height": 154,
  "emoji": "🦁",
  "quote": "Kiếm cùn thì mài, chí cùn thì rèn.",
  "eyes": "Nâu"
 },
 {
  "name": "Nami Ravenwood",
  "faction": "Đội Yểm Trợ",
  "clan": "Gia tộc Ravenwood",
  "form": "Khổng Lồ Phi Tốc",
  "height": 180,
  "emoji": "🐯",
  "quote": "Bầu trời rộng thế, sao phải cúi đầu?",
  "eyes": "Hổ phách"
 },
 {
  "name": "Kaito Thornfield",
  "faction": "Đội Gác Thành",
  "clan": "Không gia tộc",
  "form": "Không biến hình",
  "height": 194,
  "emoji": "🦄",
  "quote": "Hôm nay sống sót, mai tính tiếp.",
  "eyes": "Xám"
 },
 {
  "name": "Yuki Mistral",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Gia tộc Ironhart",
  "form": "Khổng Lồ Phi Tốc",
  "height": 191,
  "emoji": "🐲",
  "quote": "Đừng để nỗi sợ cầm lái thay mình.",
  "eyes": "Xanh lá"
 },
 {
  "name": "Haru Highgarden",
  "faction": "Quân Đoàn Tường",
  "clan": "Gia tộc Thornfield",
  "form": "Không biến hình",
  "height": 187,
  "emoji": "🦇",
  "quote": "Ai cũng có một bức tường phải vượt qua.",
  "eyes": "Xanh dương"
 },
 {
  "name": "Mei Lowland",
  "faction": "Hội Thợ Rèn",
  "clan": "Gia tộc Ashvale",
  "form": "Khổng Lồ Phi Tốc",
  "height": 176,
  "emoji": "🐍",
  "quote": "Tiếng chuông thành là tiếng gọi về nhà.",
  "eyes": "Đen"
 },
 {
  "name": "Sho Brightwater",
  "faction": "Đội Yểm Trợ",
  "clan": "Gia tộc Nightbloom",
  "form": "Khổng Lồ Chiến Binh",
  "height": 190,
  "emoji": "🦂",
  "quote": "Mạnh không phải không biết đau.",
  "eyes": "Nâu"
 },
 {
  "name": "Aoi Darkmoor",
  "faction": "Đội Gác Thành",
  "clan": "Gia tộc Mistral",
  "form": "Không biến hình",
  "height": 170,
  "emoji": "🕷️",
  "quote": "Ta chọn đứng ở hàng đầu tiên.",
  "eyes": "Hổ phách"
 },
 {
  "name": "Daichi Fairwind",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Gia tộc Stormwall",
  "form": "Khổng Lồ Chiến Binh",
  "height": 159,
  "emoji": "🦈",
  "quote": "Khổng lồ lớn, nhưng tim ta không nhỏ.",
  "eyes": "Xám"
 },
 {
  "name": "Emi Grimshaw",
  "faction": "Quân Đoàn Tường",
  "clan": "Gia tộc Ravenwood",
  "form": "Không biến hình",
  "height": 159,
  "emoji": "🐙",
  "quote": "Đường về nhà luôn ở phía mặt trời mọc.",
  "eyes": "Xanh lá"
 },
 {
  "name": "Goro Holloway",
  "faction": "Hội Thợ Rèn",
  "clan": "Không gia tộc",
  "form": "Khổng Lồ Chiến Binh",
  "height": 196,
  "emoji": "🦋",
  "quote": "Giữ lấy nhau, đừng buông tay.",
  "eyes": "Xanh dương"
 },
 {
  "name": "Hina Kingsley",
  "faction": "Đội Yểm Trợ",
  "clan": "Gia tộc Ironhart",
  "form": "Khổng Lồ Phi Tốc",
  "height": 156,
  "emoji": "🌙",
  "quote": "Một mũi tên không hạ được cả bầu trời.",
  "eyes": "Đen"
 },
 {
  "name": "Isamu Longshore",
  "faction": "Đội Gác Thành",
  "clan": "Gia tộc Thornfield",
  "form": "Không biến hình",
  "height": 173,
  "emoji": "⭐",
  "quote": "Thua một trận không phải thua cả đời.",
  "eyes": "Nâu"
 },
 {
  "name": "Jin Marshwood",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Gia tộc Ashvale",
  "form": "Khổng Lồ Phi Tốc",
  "height": 158,
  "emoji": "🔥",
  "quote": "Hãy nhớ tên những người đã đi trước.",
  "eyes": "Hổ phách"
 },
 {
  "name": "Kana Northwind",
  "faction": "Quân Đoàn Tường",
  "clan": "Gia tộc Nightbloom",
  "form": "Không biến hình",
  "height": 152,
  "emoji": "❄️",
  "quote": "Cánh cổng mở ra là để bước qua.",
  "eyes": "Xám"
 },
 {
  "name": "Leo Oakenshield",
  "faction": "Hội Thợ Rèn",
  "clan": "Gia tộc Mistral",
  "form": "Khổng Lồ Phi Tốc",
  "height": 193,
  "emoji": "🌿",
  "quote": "Ta không hứa thắng, ta hứa không bỏ chạy.",
  "eyes": "Xanh lá"
 },
 {
  "name": "Mina Pinecrest",
  "faction": "Đội Yểm Trợ",
  "clan": "Gia tộc Stormwall",
  "form": "Khổng Lồ Chiến Binh",
  "height": 188,
  "emoji": "⚡",
  "quote": "Mưa rồi sẽ tạnh, tường rồi sẽ qua.",
  "eyes": "Xanh dương"
 },
 {
  "name": "Nao Quickstep",
  "faction": "Đội Gác Thành",
  "clan": "Gia tộc Ravenwood",
  "form": "Không biến hình",
  "height": 173,
  "emoji": "🌊",
  "quote": "Sức mạnh thật là bảo vệ được người yếu.",
  "eyes": "Đen"
 },
 {
  "name": "Oto Redhaven",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Không gia tộc",
  "form": "Khổng Lồ Chiến Binh",
  "height": 170,
  "emoji": "🗡️",
  "quote": "Đừng hỏi vì sao, hỏi làm thế nào.",
  "eyes": "Nâu"
 },
 {
  "name": "Ryo Silverton",
  "faction": "Quân Đoàn Tường",
  "clan": "Gia tộc Ironhart",
  "form": "Không biến hình",
  "height": 189,
  "emoji": "🛡️",
  "quote": "Mỗi vết sẹo là một bài học.",
  "eyes": "Hổ phách"
 },
 {
  "name": "Saki Tallgrass",
  "faction": "Hội Thợ Rèn",
  "clan": "Gia tộc Thornfield",
  "form": "Khổng Lồ Chiến Binh",
  "height": 169,
  "emoji": "🏹",
  "quote": "Tự do có mùi của gió và cỏ.",
  "eyes": "Xám"
 },
 {
  "name": "Toma Underhill",
  "faction": "Đội Yểm Trợ",
  "clan": "Gia tộc Ashvale",
  "form": "Khổng Lồ Phi Tốc",
  "height": 158,
  "emoji": "🔨",
  "quote": "Đội của ta, ta không để ai lại phía sau.",
  "eyes": "Xanh lá"
 },
 {
  "name": "Umi Valemont",
  "faction": "Đội Gác Thành",
  "clan": "Gia tộc Nightbloom",
  "form": "Không biến hình",
  "height": 192,
  "emoji": "🪓",
  "quote": "Nhìn thẳng vào mắt nó mà tiến lên.",
  "eyes": "Xanh dương"
 },
 {
  "name": "Wren Westbrook",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Gia tộc Mistral",
  "form": "Khổng Lồ Phi Tốc",
  "height": 194,
  "emoji": "🧭",
  "quote": "Hôm nay ta là lá chắn của thành này.",
  "eyes": "Đen"
 },
 {
  "name": "Yara Yarrow",
  "faction": "Quân Đoàn Tường",
  "clan": "Gia tộc Stormwall",
  "form": "Không biến hình",
  "height": 165,
  "emoji": "🗝️",
  "quote": "Chậm mà chắc còn hơn nhanh mà ngã.",
  "eyes": "Nâu"
 },
 {
  "name": "Zane Zephyr",
  "faction": "Hội Thợ Rèn",
  "clan": "Gia tộc Ravenwood",
  "form": "Khổng Lồ Phi Tốc",
  "height": 171,
  "emoji": "🔭",
  "quote": "Nghe tiếng tim mình, nó chỉ đúng hướng.",
  "eyes": "Hổ phách"
 },
 {
  "name": "Anya Aldergrove",
  "faction": "Đội Yểm Trợ",
  "clan": "Không gia tộc",
  "form": "Khổng Lồ Chiến Binh",
  "height": 184,
  "emoji": "📯",
  "quote": "Không ai sinh ra đã là anh hùng.",
  "eyes": "Xám"
 },
 {
  "name": "Bram Blackthorn",
  "faction": "Đội Gác Thành",
  "clan": "Gia tộc Ironhart",
  "form": "Không biến hình",
  "height": 160,
  "emoji": "🎺",
  "quote": "Ta rèn kiếm để không phải dùng kiếm.",
  "eyes": "Xanh lá"
 },
 {
  "name": "Cora Copperfield",
  "faction": "Đội Săn Khổng Lồ",
  "clan": "Gia tộc Thornfield",
  "form": "Khổng Lồ Chiến Binh",
  "height": 178,
  "emoji": "🥁",
  "quote": "Bình minh nào cũng đáng để chờ.",
  "eyes": "Xanh dương"
 },
 {
  "name": "Dain Dunmore",
  "faction": "Quân Đoàn Tường",
  "clan": "Gia tộc Ashvale",
  "form": "Không biến hình",
  "height": 189,
  "emoji": "🪶",
  "quote": "Giữ lửa trong tim, đừng để tắt.",
  "eyes": "Đen"
 },
 {
  "name": "Elin Elderwood",
  "faction": "Hội Thợ Rèn",
  "clan": "Gia tộc Nightbloom",
  "form": "Khổng Lồ Chiến Binh",
  "height": 154,
  "emoji": "🍀",
  "quote": "Một bước nhỏ cũng là tiến lên.",
  "eyes": "Nâu"
 },
 {
  "name": "Finn Foxglove",
  "faction": "Đội Yểm Trợ",
  "clan": "Gia tộc Mistral",
  "form": "Khổng Lồ Phi Tốc",
  "height": 174,
  "emoji": "🌸",
  "quote": "Về nhà thôi, mọi người đang chờ.",
  "eyes": "Hổ phách"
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
export const dailyIndex = dateStr => hashStr('doanaot-daily-' + dateStr) % ROSTER.length;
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
  pushLog(s, `🕵️ Vòng ${s.round}/${s.roundsTotal} — Thợ săn bí ẩn đang chờ. Ai đoán ra trước?`);
}
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Đoán Thợ Săn Khổng Lồ chơi 1–16 người.');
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
    throw new Error('Trạng thái Đoán Thợ Săn Khổng Lồ không hợp lệ.');
  }
  return s;
}
