// 🎨 Pha Màu — luật chơi (engine thuần, không đụng DOM, chạy được
// ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (1–12 người, cả phòng pha cùng một màu mẫu):
// - Bên trái màu mẫu, bên phải chén của bạn. Bấm hũ màu để nhỏ
//   giọt (đỏ/vàng/xanh/trắng/đen), bấm trừ để bớt, 🚿 rửa chén
//   pha lại. Thấy giống thì bấm Chốt — chốt rồi không sửa được.
// - Màu tính theo TỈ LỆ giọt: 1 đỏ 1 vàng giống hệt 3 đỏ 3 vàng.
//   Mỗi chén tối đa 16 giọt. Càng giống càng nhiều điểm, giống hệt
//   100 điểm. Hết ván ai nhiều điểm nhất thắng. Hết giờ chưa chốt
//   thì tính luôn màu đang có trong chén.
// - Màu mẫu luôn pha được từ chính 5 hũ: mẫu sinh từ một công
//   thức giọt bí mật, lật kết quả mới hiện công thức + màu từng
//   người.
// - Chế độ: 👀 look (nhìn mẫu) · 👂 name (chỉ nghe tên màu) ·
//   🧠 memory (mẫu hiện 4 giây rồi giấu) · 🙈 blind (không thấy
//   chén của mình, 3 lần thử, tính lần giống nhất) · 💬 hint (một
//   người thấy màu, gợi ý 1–3 chữ không nói tên màu, cả bàn pha
//   theo; người gợi ý được điểm trung bình của cả bàn).
// - Pha giống từ 90% một vòng thì được dán hình vòng đó vào sổ
//   (16 bạn sưu tầm — main.js lưu localStorage).
// - Màu hôm nay: mỗi ngày 5 màu chung đề (dailyColors theo ngày),
//   3 lượt lấy lượt cao nhất — main.js lo phần lưu lượt.
//
// MÔ HÌNH MÀU: trộn trừ (kiểu sơn) bằng trung bình nhân có trọng
// số theo tỉ lệ giọt trên RGB của 5 màu gốc — đỏ+vàng ra cam,
// vàng+xanh ra xanh lá, đỏ+xanh ra tím, thêm trắng nhạt đi, thêm
// đen tối lại (đen rất mạnh), cả ba màu chính ra nâu. Chấm điểm
// theo khoảng cách màu ΔE (Lab): điểm = max(0, 100 − 1,8·ΔE),
// đúng tỉ lệ công thức thì ΔE = 0 → 100 điểm.
//
// GIẤU THÔNG TIN: viewFor(s, pid) giấu công thức mẫu tới lúc lật
// kết quả, giấu chén người khác (chỉ hiện đã chốt hay chưa), chế
// độ name/blind/hint giấu màu mẫu theo luật từng chế độ.
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - pm-win: thắng 1 ván (w).
// - pm-perfect: có vòng đạt 100 điểm (sum.bestRound >= 100).
// - pm-sticker: có vòng >= 90 điểm (sum.bestRound >= 90).
// - pm-steady: mọi vòng >= 70 điểm (sum.minRound >= 70).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 12;
export const MAX_DROPS = 16;
export const BLIND_TRIES = 3;
export const MEMORY_SHOW_MS = 4000;
export const STICKER_MIN = 90;
/* 16 bạn trong sổ dán hình — emoji tự chọn */
export const STICKERS = ['🦊', '🐼', '🦉', '🐢', '🦋', '🐙', '🦄', '🐸', '🦁', '🐨', '🦩', '🐳', '🦔', '🐿️', '🦜', '🐞'];
export const PAINTS = [
  { id: 'red', name: 'Đỏ', rgb: [214, 36, 36] },
  { id: 'yellow', name: 'Vàng', rgb: [246, 198, 32] },
  { id: 'blue', name: 'Xanh', rgb: [36, 84, 204] },
  { id: 'white', name: 'Trắng', rgb: [252, 252, 250] },
  { id: 'black', name: 'Đen', rgb: [28, 26, 34] },
];
export const MODES = {
  look: { name: '👀 Nhìn mẫu' },
  name: { name: '👂 Nghe tên' },
  memory: { name: '🧠 Nhớ màu' },
  blind: { name: '🙈 Pha mù' },
  hint: { name: '💬 Gợi ý' },
};
export const DEFAULT_OPTS = { mode: 'look', rounds: '5', seconds: '60' };
export const CHOICES = {
  mode: ['look', 'name', 'memory', 'blind', 'hint'],
  rounds: ['3', '5', '8'],
  seconds: ['30', '60', '90'],
};
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

/* ---------- màu sắc ---------- */
export const emptyBowl = () => [0, 0, 0, 0, 0];
export const totalDrops = bowl => bowl.reduce((a, b) => a + b, 0);
/* trộn trừ: trung bình nhân theo tỉ lệ giọt; chén trống = giấy trắng */
export function mixColor(bowl) {
  const t = totalDrops(bowl);
  if (!t) return [250, 248, 240];
  return [0, 1, 2].map(ch => {
    let log = 0;
    for (let i = 0; i < 5; i++) if (bowl[i]) log += (bowl[i] / t) * Math.log(Math.max(1, PAINTS[i].rgb[ch]));
    return Math.round(Math.exp(log));
  });
}
export const rgbCss = rgb => `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
function rgbToLab([r, g, b]) {
  const f = c => { c /= 255; return c > 0.04045 ? Math.pow((c + 0.055) / 1.055, 2.4) : c / 12.92; };
  const R = f(r), G = f(g), B = f(b);
  let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
  let y = (R * 0.2126 + G * 0.7152 + B * 0.0722) / 1.0;
  let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
  const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
  x = t(x); y = t(y); z = t(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function colorDistance(rgbA, rgbB) {
  const a = rgbToLab(rgbA), b = rgbToLab(rgbB);
  return Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
}
/* điểm 0–100 của một chén so với công thức mẫu */
export function scoreMix(bowl, recipe) {
  const d = colorDistance(mixColor(bowl), mixColor(recipe));
  return Math.max(0, Math.min(100, Math.round(100 - 1.8 * d)));
}
/* tên màu tiếng Việt từ RGB (cho chế độ Nghe tên) */
export function colorName(rgb) {
  const [r, g, b] = rgb.map(v => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx - mn < 0.08) return l > 0.92 ? 'trắng' : l < 0.12 ? 'đen' : l > 0.65 ? 'xám nhạt' : l < 0.35 ? 'xám đậm' : 'xám';
  let h;
  if (mx === r) h = ((g - b) / (mx - mn)) % 6;
  else if (mx === g) h = (b - r) / (mx - mn) + 2;
  else h = (r - g) / (mx - mn) + 4;
  h = (h * 60 + 360) % 360;
  const sat = (mx - mn) / (1 - Math.abs(2 * l - 1) || 1);
  let base;
  if (h < 15 || h >= 345) base = sat < 0.45 && l < 0.45 ? 'nâu' : 'đỏ';
  else if (h < 45) base = l < 0.32 ? 'nâu' : 'cam';
  else if (h < 70) base = 'vàng';
  else if (h < 160) base = 'xanh lá';
  else if (h < 200) base = 'xanh ngọc';
  else if (h < 255) base = 'xanh dương';
  else if (h < 290) base = 'tím';
  else base = 'hồng';
  if (base === 'nâu' || base === 'xám') return base;
  return l > 0.72 ? base + ' nhạt' : l < 0.28 ? base + ' đậm' : base;
}
const COLOR_WORDS = ['đỏ', 'vàng', 'xanh', 'trắng', 'đen', 'cam', 'tím', 'hồng', 'nâu', 'xám'];
export const hintOk = text => {
  if (typeof text !== 'string') return false;
  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length < 1 || words.length > 3) return false;
  return !words.some(w => COLOR_WORDS.includes(w.replace(/[^\p{L}]/gu, '')));
};

/* LCG lưu trong state */
function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 40) s.log.shift(); };

/* công thức mẫu: 2–4 loại màu, luôn có màu chính, tổng 3–12 giọt */
export function genRecipe(s) {
  const recipe = emptyBowl();
  const primaries = [0, 1, 2].filter(() => nextRand(s) < 0.72);
  if (!primaries.length) primaries.push(Math.floor(nextRand(s) * 3));
  for (const i of primaries) recipe[i] = 1 + Math.floor(nextRand(s) * 4);
  if (nextRand(s) < 0.55) recipe[3] = Math.floor(nextRand(s) * 5); /* trắng */
  if (nextRand(s) < 0.3) recipe[4] = 1 + Math.floor(nextRand(s) * 2); /* đen ít thôi */
  while (totalDrops(recipe) > 12) {
    const i = recipe.findIndex(v => v > 1);
    if (i < 0) break;
    recipe[i]--;
  }
  return recipe;
}
/* 5 màu hôm nay: cùng ngày cùng đề cho cả web */
export function dailyColors(dateStr) {
  let h = 2166136261;
  const key = 'phamau-daily-' + dateStr;
  for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
  const s = { seed: (h >>> 0) % 2147483647 || 1 };
  return Array.from({ length: 5 }, () => {
    const recipe = genRecipe(s);
    return { recipe, rgb: mixColor(recipe), name: colorName(mixColor(recipe)) };
  });
}

function startRound(s, now) {
  s.round++;
  s.phase = 'mixing';
  s.recipe = genRecipe(s);
  s.targetRgb = mixColor(s.recipe);
  s.targetName = colorName(s.targetRgb);
  s.hinterId = s.opts.mode === 'hint' && s.players.length > 1
    ? s.players[(s.round - 1) % s.players.length].id : null;
  s.hintText = null;
  s.roundStartedAt = now;
  s.deadline = now + s.seconds * 1000;
  s.reveal = null;
  for (const p of s.players) {
    const pr = s.prog[p.id];
    pr.bowl = emptyBowl();
    pr.locked = false;
    pr.tries = []; /* pha mù: điểm từng lần thử */
    pr.roundScore = null;
  }
  pushLog(s, `🎨 Vòng ${s.round}/${s.roundsTotal} — ${MODES[s.opts.mode].name}${s.hinterId ? `, ${pOf(s, s.hinterId).name} gợi ý` : ''}. Pha cho giống màu mẫu nhé!`);
}
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Pha Màu chơi 1–12 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  if (o.mode === 'hint' && players.length < 2) o.mode = 'look';
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'mixing', opts: o,
    roundsTotal: +o.rounds, seconds: +o.seconds, round: 0,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    prog: {}, recipe: null, targetRgb: null, targetName: null,
    hinterId: null, hintText: null, reveal: null,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, roundStartedAt: now, deadline: now, endedAt: null,
    log: [],
  };
  for (const p of s.players) {
    s.prog[p.id] = {
      bowl: emptyBowl(), locked: false, tries: [], roundScore: null,
      total: 0, roundScores: [], bestRound: 0, stickers: [], resigned: false,
    };
  }
  startRound(s, now);
  return s;
}
export const actors = s => {
  if (!s) return [];
  if (s.phase === 'reveal') return s.players.filter(p => !s.prog[p.id].resigned).map(p => p.id);
  if (s.phase !== 'mixing') return [];
  return s.players.filter(p => {
    const pr = s.prog[p.id];
    if (pr.resigned || pr.locked) return false;
    if (p.id === s.hinterId) return !s.hintText;
    return true;
  }).map(p => p.id);
};
function summaryOf(s, p) {
  const pr = s.prog[p.id];
  return {
    total: pr.total, roundScores: pr.roundScores.slice(),
    bestRound: pr.bestRound,
    minRound: pr.roundScores.length ? Math.min(...pr.roundScores) : 0,
    stickers: pr.stickers.slice(),
  };
}
function endGame(s, now) {
  s.phase = 'ended';
  s.endedAt = now;
  const alive = s.players.filter(p => !s.prog[p.id].resigned);
  const top = alive.length ? Math.max(...alive.map(p => s.prog[p.id].total)) : -1;
  s.winnerIds = alive.filter(p => s.prog[p.id].total === top).map(p => p.id);
  s.winner = s.winnerIds[0] || null;
  s.losers = s.players.filter(p => !s.winnerIds.includes(p.id)).map(p => p.id);
  s.endReason = 'rounds';
  s.final = { summary: {} };
  for (const p of s.players) s.final.summary[p.id] = summaryOf(s, p);
  pushLog(s, `🏆 ${s.winnerIds.map(id => pOf(s, id).name).join(', ')} thắng với ${top} điểm!`, 'win');
}
/* chốt điểm một vòng, lật kết quả */
function revealRound(s, now) {
  const rows = [];
  for (const p of s.players) {
    const pr = s.prog[p.id];
    if (p.id === s.hinterId) continue;
    if (s.opts.mode === 'blind') {
      if (!pr.locked) pr.tries.push(scoreMix(pr.bowl, s.recipe));
      pr.roundScore = pr.tries.length ? Math.max(...pr.tries) : 0;
    } else {
      pr.roundScore = scoreMix(pr.bowl, s.recipe);
    }
    pr.locked = true;
  }
  if (s.hinterId) {
    const others = s.players.filter(p => p.id !== s.hinterId);
    const avg = others.length
      ? Math.round(others.reduce((n, p) => n + s.prog[p.id].roundScore, 0) / others.length) : 0;
    s.prog[s.hinterId].roundScore = avg;
    s.prog[s.hinterId].locked = true;
  }
  for (const p of s.players) {
    const pr = s.prog[p.id];
    pr.total += pr.roundScore;
    pr.roundScores.push(pr.roundScore);
    pr.bestRound = Math.max(pr.bestRound, pr.roundScore);
    const sticker = pr.roundScore >= STICKER_MIN ? STICKERS[(s.round - 1) % STICKERS.length] : null;
    if (sticker && !pr.stickers.includes(sticker)) pr.stickers.push(sticker);
    rows.push({
      id: p.id, bowl: pr.bowl.slice(), rgb: mixColor(pr.bowl),
      score: pr.roundScore, total: pr.total, sticker,
      tries: pr.tries.slice(), hinter: p.id === s.hinterId,
    });
  }
  s.reveal = {
    round: s.round, recipe: s.recipe.slice(), targetRgb: s.targetRgb.slice(),
    targetName: s.targetName, hintText: s.hintText, rows,
  };
  s.phase = 'reveal';
  const best = rows.slice().sort((a, b) => b.score - a.score)[0];
  pushLog(s, `🔎 Vòng ${s.round}: ${pOf(s, best.id).name} giống nhất ${best.score}%!`, 'win');
}
const allLocked = s => s.players.every(p => {
  const pr = s.prog[p.id];
  return pr.resigned || pr.locked || (p.id === s.hinterId && !!s.hintText && s.players.every(q => q.id === p.id || s.prog[q.id].locked || s.prog[q.id].resigned));
});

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
  if (s.phase !== 'mixing') return { ok: false, reason: 'Đang lật kết quả.' };
  /* hết giờ: chốt luôn màu đang có trong chén */
  if (now >= s.deadline) {
    s.seq++;
    revealRound(s, now);
    return { ok: true, timeup: true };
  }
  if (a.type === 'timeup') return { ok: false, reason: 'Chưa hết giờ.' };
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const pr = s.prog[pid];
  if (a.type === 'resign') {
    if (pr.resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
    pr.resigned = true;
    pr.locked = true;
    s.seq++;
    pushLog(s, `🏳️ ${p.name} xin thua.`, 'out');
    if (allLocked(s)) revealRound(s, now);
    return { ok: true };
  }
  if (pr.resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
  if (pid === s.hinterId) {
    if (a.type !== 'hint') return { ok: false, reason: 'Bạn là người gợi ý, không pha vòng này.' };
    if (s.hintText) return { ok: false, reason: 'Đã gợi ý rồi.' };
    if (!hintOk(a.text)) return { ok: false, reason: 'Gợi ý 1–3 chữ và không được nói tên màu nhé.' };
    s.hintText = a.text.trim();
    s.seq++;
    pushLog(s, `💬 ${p.name} gợi ý: “${s.hintText}”`);
    return { ok: true };
  }
  if (pr.locked) return { ok: false, reason: 'Đã chốt rồi, không sửa được nữa.' };
  if (a.type === 'drop') {
    const i = a.paint;
    if (!Number.isInteger(i) || i < 0 || i > 4) return { ok: false, reason: 'Hũ màu không hợp lệ.' };
    const delta = a.delta === -1 ? -1 : 1;
    if (delta > 0 && totalDrops(pr.bowl) >= MAX_DROPS) return { ok: false, reason: `Chén tối đa ${MAX_DROPS} giọt.` };
    if (delta < 0 && pr.bowl[i] <= 0) return { ok: false, reason: 'Hũ này chưa có giọt nào trong chén.' };
    pr.bowl[i] += delta;
    s.seq++;
    return { ok: true };
  }
  if (a.type === 'wash') {
    pr.bowl = emptyBowl();
    s.seq++;
    return { ok: true };
  }
  if (a.type === 'lock') {
    if (s.opts.mode === 'blind') {
      pr.tries.push(scoreMix(pr.bowl, s.recipe));
      s.seq++;
      if (pr.tries.length >= BLIND_TRIES) {
        pr.locked = true;
        pushLog(s, `🙈 ${p.name} đã thử đủ ${BLIND_TRIES} lần.`);
      } else {
        pr.bowl = emptyBowl();
        pushLog(s, `🙈 ${p.name} chốt lần thử ${pr.tries.length}/${BLIND_TRIES}.`);
      }
      if (allLocked(s)) revealRound(s, now);
      return { ok: true, tries: pr.tries.length };
    }
    pr.locked = true;
    s.seq++;
    pushLog(s, `✅ ${p.name} đã chốt màu.`);
    if (allLocked(s)) revealRound(s, now);
    return { ok: true };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const pr = me ? s.prog[pid] : null;
  const revealAll = s.phase === 'reveal' || s.phase === 'ended';
  const mode = s.opts.mode;
  /* ai thấy màu mẫu lúc đang pha */
  const seesTarget = revealAll || mode === 'look' || mode === 'blind' || mode === 'memory'
    || (mode === 'hint' && pid === s.hinterId);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    round: s.round, roundsTotal: s.roundsTotal, seconds: s.seconds,
    roundStartedAt: s.roundStartedAt, deadline: s.deadline,
    startedAt: s.startedAt, endedAt: s.endedAt,
    me: pid, spec: !me,
    hinterId: s.hinterId, hintText: s.hintText,
    targetRgb: seesTarget ? s.targetRgb.slice() : null,
    targetName: (mode === 'name' || revealAll) ? s.targetName : null,
    /* nhớ màu: client giấu mẫu sau mốc này */
    targetShowUntil: mode === 'memory' && !revealAll ? s.roundStartedAt + MEMORY_SHOW_MS : null,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    reveal: revealAll && s.reveal ? JSON.parse(JSON.stringify(s.reveal)) : null,
    players: s.players.map(p => {
      const q = s.prog[p.id];
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        total: q.total, locked: q.locked, resigned: q.resigned,
        hinter: p.id === s.hinterId,
        triesUsed: q.tries.length,
        roundScore: revealAll ? q.roundScore : null,
        stickers: q.stickers.slice(),
      };
    }),
    you: pr ? {
      bowl: pr.bowl.slice(),
      /* pha mù: không thấy màu chén của mình */
      bowlRgb: mode === 'blind' && !revealAll ? null : mixColor(pr.bowl),
      drops: totalDrops(pr.bowl), locked: pr.locked, resigned: pr.resigned,
      hinter: pid === s.hinterId,
      triesUsed: pr.tries.length, triesLeft: Math.max(0, BLIND_TRIES - pr.tries.length),
      total: pr.total, roundScores: pr.roundScores.slice(),
      stickers: pr.stickers.slice(),
    } : null,
    log: s.log.slice(-20),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !MODES[s.opts && s.opts.mode]) {
    throw new Error('Trạng thái Pha Màu không hợp lệ.');
  }
  return s;
}
