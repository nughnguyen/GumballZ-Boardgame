// 📄 Gấp Giấy Origami — luật chơi (engine thuần, không đụng DOM,
// chạy được ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (1–10 người, cả phòng gấp cùng một hình mẫu):
// - Mỗi vòng hiện một hình đích (mèo/thỏ/máy bay/hạc/thuyền/hoa…)
//   kèm các bước gấp. Người chơi kéo (hoặc chạm) điểm gấp trên tờ
//   giấy SVG tới vị trí đích của bước hiện tại rồi thả — phải gấp
//   đúng thứ tự bước, không nhảy bước.
// - Mỗi nếp gấp chấm độ chính xác theo khoảng cách tới điểm đích:
//   chạm trong vòng 2 đơn vị giấy được 100, càng lệch càng ít.
//   Điểm vòng = 80% trung bình chính xác các bước (thiếu bước thì
//   tính 0 cho bước chưa gấp) + tối đa 20 điểm thưởng tốc độ nếu
//   bấm Hoàn thành trước khi hết giờ (càng sớm càng nhiều).
//   Tối đa 100 điểm/vòng. Hết giờ chưa hoàn thành thì chấm luôn
//   phần đã gấp, không có thưởng tốc độ.
// - Mặc định 5 vòng (chọn 3/5/8), mỗi vòng 60 giây (45/60/90).
//   Hình các vòng rút không trùng nhau theo seed xác định: cùng
//   seed + cùng dãy hành động thì mọi máy ra kết quả giống hệt.
// - GIẤU THÔNG TIN: viewFor giấu tờ giấy/nếp gấp của người khác
//   (chỉ hiện đã gấp tới bước mấy, đã hoàn thành chưa) tới lúc
//   lật kết quả vòng mới hiện giấy của từng người.
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - gg-win: thắng 1 ván (w).
// - gg-perfect: có vòng đạt 100 điểm (sum.bestRound >= 100).
// - gg-steady: mọi vòng >= 70 điểm (sum.minRound >= 70).
// - gg-crowd: thắng ván 10 người (w && v.players.length === 10).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 10;
export const PERFECT_DIST = 2; /* lệch <= 2 đơn vị giấy: nếp gấp hoàn hảo */
export const ACC_WEIGHT = 0.8; /* 80 điểm chính xác + 20 tốc độ */
export const SPEED_MAX = 20;

/* 8 hình gấp — mỗi bước: lời chỉ dẫn, điểm bắt đầu kéo (from),
   điểm đích (to), đường nếp gợi ý (crease), toạ độ giấy 0–100. */
export const SHAPES = [
  { id: 'meo', name: 'Mèo', icon: '🐱', color: '#F59E0B', steps: [
    { label: 'Gấp đôi tờ giấy theo đường chéo', from: [8, 92], to: [92, 8], crease: [[8, 8], [92, 92]] },
    { label: 'Gấp góc trái lên làm tai trái', from: [10, 62], to: [30, 18], crease: [[12, 40], [38, 34]] },
    { label: 'Gấp góc phải lên làm tai phải', from: [90, 62], to: [70, 18], crease: [[88, 40], [62, 34]] },
    { label: 'Gấp mép dưới lên làm cằm mèo', from: [50, 94], to: [50, 72], crease: [[24, 82], [76, 82]] },
    { label: 'Gấp nhẹ hai bên má cho tròn mặt', from: [14, 70], to: [30, 66], crease: [[22, 52], [24, 84]] },
    { label: 'Vuốt nếp cuối giữa trán', from: [50, 30], to: [50, 46], crease: [[34, 38], [66, 38]] },
  ] },
  { id: 'tho', name: 'Thỏ', icon: '🐰', color: '#EC4899', steps: [
    { label: 'Gấp đôi tờ giấy từ trái sang phải', from: [6, 50], to: [94, 50], crease: [[50, 6], [50, 94]] },
    { label: 'Gấp góc trên trái xuống giữa', from: [12, 8], to: [50, 42], crease: [[14, 34], [42, 14]] },
    { label: 'Gấp góc trên phải xuống giữa', from: [88, 8], to: [50, 42], crease: [[86, 34], [58, 14]] },
    { label: 'Dựng tai trái: gấp chéo lên cao', from: [30, 44], to: [24, 10], crease: [[18, 30], [42, 34]] },
    { label: 'Dựng tai phải: gấp chéo lên cao', from: [70, 44], to: [76, 10], crease: [[82, 30], [58, 34]] },
    { label: 'Gấp mép dưới lên làm mõm thỏ', from: [50, 94], to: [50, 74], crease: [[28, 84], [72, 84]] },
  ] },
  { id: 'maybay', name: 'Máy bay', icon: '✈️', color: '#0EA5E9', steps: [
    { label: 'Gấp đôi tờ giấy theo chiều dọc', from: [6, 50], to: [94, 50], crease: [[50, 6], [50, 94]] },
    { label: 'Gấp góc trên trái vào trục giữa', from: [10, 8], to: [50, 34], crease: [[12, 36], [40, 12]] },
    { label: 'Gấp góc trên phải vào trục giữa', from: [90, 8], to: [50, 34], crease: [[88, 36], [60, 12]] },
    { label: 'Gấp hai mép xiên vào giữa lần nữa', from: [26, 30], to: [50, 52], crease: [[28, 52], [48, 34]] },
    { label: 'Gấp đôi máy bay ra phía sau', from: [16, 60], to: [84, 60], crease: [[50, 30], [50, 94]] },
    { label: 'Bẻ cánh trái xuống ngang thân', from: [50, 44], to: [14, 66], crease: [[50, 40], [24, 84]] },
    { label: 'Bẻ cánh phải xuống ngang thân', from: [50, 44], to: [86, 66], crease: [[50, 40], [76, 84]] },
  ] },
  { id: 'hac', name: 'Hạc giấy', icon: '🕊️', color: '#8B5CF6', steps: [
    { label: 'Gấp đôi theo đường chéo, mở ra lấy nếp', from: [8, 92], to: [92, 8], crease: [[8, 8], [92, 92]] },
    { label: 'Gấp hai góc bên vào trục giữa', from: [10, 50], to: [50, 50], crease: [[30, 18], [30, 82]] },
    { label: 'Gấp hai mép dưới lên thành hình thoi', from: [50, 94], to: [50, 30], crease: [[24, 66], [76, 66]] },
    { label: 'Kéo cổ hạc lên phía trước', from: [50, 66], to: [26, 22], crease: [[34, 40], [58, 58]] },
    { label: 'Kéo đuôi hạc lên phía sau', from: [50, 66], to: [78, 26], crease: [[66, 44], [46, 60]] },
    { label: 'Bẻ đầu hạc xuống', from: [26, 22], to: [16, 36], crease: [[18, 24], [32, 34]] },
    { label: 'Mở hai cánh hạc ra hai bên', from: [50, 52], to: [12, 40], crease: [[44, 40], [30, 72]] },
  ] },
  { id: 'thuyen', name: 'Thuyền', icon: '⛵', color: '#14B8A6', steps: [
    { label: 'Gấp đôi tờ giấy từ trên xuống', from: [50, 6], to: [50, 94], crease: [[6, 50], [94, 50]] },
    { label: 'Gấp góc trên trái vào giữa', from: [10, 12], to: [50, 44], crease: [[12, 40], [40, 14]] },
    { label: 'Gấp góc trên phải vào giữa', from: [90, 12], to: [50, 44], crease: [[88, 40], [60, 14]] },
    { label: 'Gấp mép dưới phía trước lên', from: [50, 92], to: [50, 58], crease: [[18, 74], [82, 74]] },
    { label: 'Gấp mép dưới phía sau lên', from: [50, 92], to: [50, 64], crease: [[22, 78], [78, 78]] },
    { label: 'Kéo hai đầu thuyền ra hai phía', from: [50, 60], to: [12, 48], crease: [[38, 44], [34, 78]] },
    { label: 'Vuốt đáy thuyền cho phẳng', from: [50, 84], to: [50, 68], crease: [[26, 76], [74, 76]] },
  ] },
  { id: 'hoa', name: 'Hoa', icon: '🌸', color: '#F43F5E', steps: [
    { label: 'Gấp đôi tờ giấy theo đường chéo', from: [8, 8], to: [92, 92], crease: [[92, 8], [8, 92]] },
    { label: 'Gấp góc dưới lên đỉnh trên', from: [50, 94], to: [50, 14], crease: [[20, 58], [80, 58]] },
    { label: 'Gấp cánh hoa trái ra ngoài', from: [50, 52], to: [16, 34], crease: [[34, 34], [40, 70]] },
    { label: 'Gấp cánh hoa phải ra ngoài', from: [50, 52], to: [84, 34], crease: [[66, 34], [60, 70]] },
    { label: 'Gấp cuống hoa xuống dưới', from: [50, 72], to: [50, 92], crease: [[34, 82], [66, 82]] },
    { label: 'Uốn nhẹ đỉnh cánh hoa giữa', from: [50, 14], to: [50, 28], crease: [[36, 22], [64, 22]] },
  ] },
  { id: 'cho', name: 'Chó', icon: '🐶', color: '#B45309', steps: [
    { label: 'Gấp đôi tờ giấy theo đường chéo', from: [92, 92], to: [8, 8], crease: [[8, 92], [92, 8]] },
    { label: 'Gấp tai trái rủ xuống', from: [16, 26], to: [30, 58], crease: [[14, 44], [38, 34]] },
    { label: 'Gấp tai phải rủ xuống', from: [84, 26], to: [70, 58], crease: [[86, 44], [62, 34]] },
    { label: 'Gấp mõm chó lên phía trước', from: [50, 92], to: [50, 70], crease: [[26, 80], [74, 80]] },
    { label: 'Gấp nhẹ chỏm đầu xuống', from: [50, 16], to: [50, 30], crease: [[34, 24], [66, 24]] },
  ] },
  { id: 'buom', name: 'Bướm', icon: '🦋', color: '#6366F1', steps: [
    { label: 'Gấp đôi tờ giấy theo chiều ngang', from: [50, 6], to: [50, 94], crease: [[6, 50], [94, 50]] },
    { label: 'Gấp hai góc trên xuống giữa', from: [12, 10], to: [50, 46], crease: [[14, 38], [42, 14]] },
    { label: 'Gấp hai góc dưới lên giữa', from: [88, 90], to: [50, 54], crease: [[86, 62], [58, 86]] },
    { label: 'Gấp đôi bướm theo trục dọc', from: [8, 50], to: [92, 50], crease: [[50, 8], [50, 92]] },
    { label: 'Mở cánh trên ra hai bên', from: [50, 36], to: [14, 20], crease: [[42, 24], [36, 56]] },
    { label: 'Mở cánh dưới ra hai bên', from: [50, 64], to: [86, 82], crease: [[58, 44], [64, 76]] },
  ] },
];
export const shapeOf = id => SHAPES.find(x => x.id === id) || SHAPES[0];

export const DEFAULT_OPTS = { rounds: '5', seconds: '60' };
export const CHOICES = { rounds: ['3', '5', '8'], seconds: ['45', '60', '90'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

/* điểm một nếp gấp theo khoảng cách tới điểm đích (0–100) */
export function foldScore(dist) {
  if (!Number.isFinite(dist) || dist < 0) return 0;
  if (dist <= PERFECT_DIST) return 100;
  return Math.max(0, Math.round(100 - (dist - PERFECT_DIST) * 2));
}
export const distTo = (x, y, to) => Math.hypot(x - to[0], y - to[1]);

/* LCG lưu trong state */
function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 40) s.log.shift(); };
const clampPaper = v => Math.max(0, Math.min(100, Math.round(v * 10) / 10));

function startRound(s, now) {
  s.round++;
  s.phase = 'folding';
  /* rút hình không trùng: xáo trộn theo seed, lấy theo thứ tự vòng */
  if (!s.shapeOrder || s.round > s.shapeOrder.length) {
    const ids = SHAPES.map(x => x.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand(s) * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    s.shapeOrder = (s.shapeOrder || []).concat(ids);
  }
  s.shapeId = s.shapeOrder[s.round - 1];
  s.roundStartedAt = now;
  s.deadline = now + s.seconds * 1000;
  s.reveal = null;
  for (const p of s.players) {
    const pr = s.prog[p.id];
    pr.folds = []; pr.step = 0; pr.finished = false;
    pr.finishedAt = null; pr.roundScore = null;
    pr.accuracy = null; pr.speedBonus = 0;
  }
  const sh = shapeOf(s.shapeId);
  pushLog(s, `📄 Vòng ${s.round}/${s.roundsTotal} — gấp ${sh.icon} ${sh.name} (${sh.steps.length} bước). Kéo điểm gấp tới vòng đích rồi thả!`);
}
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Gấp Giấy chơi 1–10 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'folding', opts: o,
    roundsTotal: +o.rounds, seconds: +o.seconds, round: 0,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    prog: {}, shapeId: null, shapeOrder: [], reveal: null,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, roundStartedAt: now, deadline: now, endedAt: null,
    log: [],
  };
  for (const p of s.players) {
    s.prog[p.id] = {
      folds: [], step: 0, finished: false, finishedAt: null,
      roundScore: null, accuracy: null, speedBonus: 0,
      total: 0, roundScores: [], bestRound: 0, perfectFolds: 0, resigned: false,
    };
  }
  startRound(s, now);
  return s;
}
export const actors = s => {
  if (!s) return [];
  if (s.phase === 'reveal') return s.players.filter(p => !s.prog[p.id].resigned).map(p => p.id);
  if (s.phase !== 'folding') return [];
  return s.players.filter(p => !s.prog[p.id].resigned && !s.prog[p.id].finished).map(p => p.id);
};
function summaryOf(s, p) {
  const pr = s.prog[p.id];
  return {
    total: pr.total, roundScores: pr.roundScores.slice(),
    bestRound: pr.bestRound,
    minRound: pr.roundScores.length ? Math.min(...pr.roundScores) : 0,
    perfectFolds: pr.perfectFolds,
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
/* chấm một vòng, lật giấy của mọi người */
function revealRound(s, now) {
  const sh = shapeOf(s.shapeId);
  const rows = [];
  for (const p of s.players) {
    const pr = s.prog[p.id];
    const sum = pr.folds.reduce((n, f) => n + f.score, 0);
    pr.accuracy = Math.round(sum / sh.steps.length); /* bước chưa gấp = 0 */
    const complete = pr.folds.length >= sh.steps.length;
    pr.speedBonus = pr.finished && complete && pr.finishedAt != null
      ? Math.max(0, Math.round(SPEED_MAX * (s.deadline - pr.finishedAt) / (s.seconds * 1000)))
      : 0;
    pr.roundScore = pr.resigned ? 0
      : Math.min(100, Math.round(pr.accuracy * ACC_WEIGHT) + pr.speedBonus);
    pr.total += pr.roundScore;
    pr.roundScores.push(pr.roundScore);
    pr.bestRound = Math.max(pr.bestRound, pr.roundScore);
    rows.push({
      id: p.id, folds: pr.folds.map(f => ({ ...f })),
      stepsDone: pr.folds.length, stepsTotal: sh.steps.length,
      accuracy: pr.accuracy, speedBonus: pr.speedBonus,
      finished: pr.finished,
      secondsUsed: pr.finishedAt != null ? Math.round((pr.finishedAt - s.roundStartedAt) / 100) / 10 : null,
      score: pr.roundScore, total: pr.total,
    });
  }
  s.reveal = { round: s.round, shapeId: s.shapeId, rows };
  s.phase = 'reveal';
  const best = rows.slice().sort((a, b) => b.score - a.score)[0];
  pushLog(s, `🔎 Vòng ${s.round} ${sh.icon} ${sh.name}: ${pOf(s, best.id).name} gấp đẹp nhất ${best.score} điểm!`, 'win');
}
const allDone = s => s.players.every(p => s.prog[p.id].resigned || s.prog[p.id].finished);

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
  if (s.phase !== 'folding') return { ok: false, reason: 'Đang lật kết quả.' };
  /* hết giờ: chấm luôn phần đã gấp */
  if (now >= s.deadline) {
    s.seq++;
    revealRound(s, now);
    return { ok: true, timeup: true };
  }
  if (a.type === 'timeup') return { ok: false, reason: 'Chưa hết giờ.' };
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const pr = s.prog[pid];
  const sh = shapeOf(s.shapeId);
  if (a.type === 'resign') {
    if (pr.resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
    pr.resigned = true;
    pr.finished = true;
    s.seq++;
    pushLog(s, `🏳️ ${p.name} xin thua.`, 'out');
    if (allDone(s)) revealRound(s, now);
    return { ok: true };
  }
  if (pr.resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
  if (pr.finished) return { ok: false, reason: 'Đã hoàn thành vòng này rồi.' };
  if (a.type === 'fold') {
    if (a.step !== pr.step) return { ok: false, reason: 'Phải gấp đúng thứ tự bước nhé.' };
    if (pr.step >= sh.steps.length) return { ok: false, reason: 'Đã gấp đủ bước, bấm Hoàn thành nhé.' };
    if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) return { ok: false, reason: 'Điểm gấp không hợp lệ.' };
    const x = clampPaper(a.x), y = clampPaper(a.y);
    const dist = Math.round(distTo(x, y, sh.steps[pr.step].to) * 10) / 10;
    const score = foldScore(dist);
    pr.folds.push({ step: pr.step, x, y, dist, score, at: now });
    if (score === 100) pr.perfectFolds++;
    pr.step++;
    s.seq++;
    return { ok: true, score, dist, step: pr.step, stepsTotal: sh.steps.length };
  }
  if (a.type === 'finish') {
    pr.finished = true;
    pr.finishedAt = now;
    s.seq++;
    pushLog(s, pr.folds.length >= sh.steps.length
      ? `✅ ${p.name} gấp xong ${sh.icon} ${sh.name}!`
      : `📄 ${p.name} nộp giấy sớm (${pr.folds.length}/${sh.steps.length} bước).`);
    if (allDone(s)) revealRound(s, now);
    return { ok: true };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const pr = me ? s.prog[pid] : null;
  const revealAll = s.phase === 'reveal' || s.phase === 'ended';
  const sh = shapeOf(s.shapeId);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    round: s.round, roundsTotal: s.roundsTotal, seconds: s.seconds,
    roundStartedAt: s.roundStartedAt, deadline: s.deadline,
    startedAt: s.startedAt, endedAt: s.endedAt,
    me: pid, spec: !me,
    /* hình đích + các bước là đề chung, ai cũng thấy */
    shape: { id: sh.id, name: sh.name, icon: sh.icon, color: sh.color,
      steps: sh.steps.map(st => ({ label: st.label, from: st.from.slice(), to: st.to.slice(), crease: st.crease.map(c => c.slice()) })) },
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    reveal: revealAll && s.reveal ? JSON.parse(JSON.stringify(s.reveal)) : null,
    players: s.players.map(p => {
      const q = s.prog[p.id];
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        total: q.total, step: q.step, stepsTotal: sh.steps.length,
        finished: q.finished, resigned: q.resigned,
        roundScore: revealAll ? q.roundScore : null,
      };
    }),
    you: pr ? {
      folds: pr.folds.map(f => ({ ...f })),
      step: pr.step, stepsTotal: sh.steps.length,
      finished: pr.finished, resigned: pr.resigned,
      total: pr.total, roundScores: pr.roundScores.slice(),
      perfectFolds: pr.perfectFolds,
    } : null,
    log: s.log.slice(-20),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !SHAPES.some(x => x.id === s.shapeId)) {
    throw new Error('Trạng thái Gấp Giấy không hợp lệ.');
  }
  return s;
}
