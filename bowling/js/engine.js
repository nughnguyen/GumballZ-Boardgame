// 🎳 Bowling — luật chơi (engine thuần, không đụng DOM, chạy được
// ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (1–6 người, 10 frame chuẩn bowling):
// - Lần lượt từng người chơi hết frame của mình rồi mới tới người
//   kế (frame 1 cả bàn, rồi frame 2…). Mỗi frame ném tối đa 2 bóng:
//   strike (đổ hết 10 pin bóng đầu) thì qua frame luôn, spare
//   (đổ hết ở bóng hai) được cộng bóng kế tiếp.
// - Frame 10 đặc biệt: strike/spare được ném bóng thứ ba, pin dựng
//   lại theo luật chuẩn (strike -> dựng lại; bóng hai strike ->
//   dựng lại cho bóng ba; spare -> dựng lại cho bóng ba).
// - Chấm điểm chuẩn: strike = 10 + 2 bóng kế, spare = 10 + 1 bóng
//   kế, frame thường = số pin đổ; frame 10 cộng cả 3 bóng.
//   Điểm tối đa 300.
// - Ném bóng: chỉnh Ngắm (aim -50..50, vị trí bóng vào hàng pin,
//   0 là giữa), Lực (power 0..100) và Xoáy (spin -50..50, bóng cong
//   thêm theo hướng xoáy khi lăn vào pin, quét pin góc tốt hơn).
//   Vật lý rút gọn xác định: bóng chạm trực tiếp pin gần đường lăn,
//   pin đổ dây chuyền sang pin kề với xác suất theo lực/xoáy và
//   hạt giống (seed) lưu trong state — cùng seed + cùng dãy cú ném
//   thì mọi máy cho kết quả giống hệt. Ngắm/xoáy quá tay bóng rơi
//   rãnh (gutter), lực quá yếu pin khó đổ dây chuyền.
// - Đường băng: Thường / Khó (dầu nhiều: xoáy ăn ít hơn, bóng
//   trượt thẳng hơn nên khó quét pin góc).
// - Sau mỗi cú ném ván dừng ở pha 'thrown' để giao diện chạy hoạt
//   hình bóng lăn/pin đổ (lastThrow có pin trước/sau), người ném
//   bấm 'next' mới qua lượt. Bảng điểm công khai cho cả phòng.
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - bw-win: thắng 1 ván (w).
// - bw-200: đạt từ 200 điểm (sum.total >= 200).
// - bw-turkey: 3 strike liên tiếp (sum.bestStreak >= 3).
// - bw-clean: không frame nào mở (sum.openFrames === 0).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 6;
export const FRAMES = 10;
export const PIN_COUNT = 10;
/* toạ độ pin (đơn vị khoảng pin): hàng 0 là pin đầu (pin 1) */
export const PINS = [
  { n: 1, x: 0, y: 0 },
  { n: 2, x: -0.5, y: 1 }, { n: 3, x: 0.5, y: 1 },
  { n: 4, x: -1, y: 2 }, { n: 5, x: 0, y: 2 }, { n: 6, x: 1, y: 2 },
  { n: 7, x: -1.5, y: 3 }, { n: 8, x: -0.5, y: 3 }, { n: 9, x: 0.5, y: 3 }, { n: 10, x: 1.5, y: 3 },
];
export const LANES = {
  thuong: { name: '🛣️ Đường thường', spinFactor: 1 },
  kho: { name: '🧊 Đường khó (dầu nhiều)', spinFactor: 0.45 },
};
export const DEFAULT_OPTS = { lane: 'thuong' };
export const CHOICES = { lane: ['thuong', 'kho'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

/* LCG lưu trong state */
function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 60) s.log.shift(); };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const allStanding = () => Array.from({ length: PIN_COUNT }, () => true);
export const standingCount = standing => standing.filter(Boolean).length;

/* ---------- vật lý pin rút gọn, xác định theo seed ---------- */
// Trả về mảng chỉ số pin bị đổ thêm trong cú ném này.
// standing: bool[10] trước khi ném. aim -50..50, power 0..100, spin -50..50.
export function simulateThrow(s, standing, aim, power, spin) {
  const lane = LANES[s.opts.lane] || LANES.thuong;
  const spinEff = spin * lane.spinFactor;
  /* vị trí ngang của bóng khi tới hàng pin y: ngắm quyết định điểm
     vào, xoáy làm bóng cong dần theo chiều sâu */
  const ballX = y => aim / 28 + (spinEff / 50) * (0.22 + 0.24 * y);
  /* rơi rãnh: bóng ra ngoài mép hàng pin ngay từ đầu */
  if (Math.abs(ballX(0)) > 2.05) return [];
  /* lực có điểm ngọt 75–90: quá tay pin bay qua nhau, dây chuyền kém */
  const powerEff = power - Math.max(0, power - 90) * 2.6;
  const radius = 0.3 + (powerEff / 100) * 0.28 - Math.max(0, Math.abs(spinEff) - 30) * 0.007 - Math.max(0, power - 92) * 0.012;
  /* vào túi pin lệch tâm (|entry| ~0,28) quét đẹp nhất; đâm thẳng
     giữa dễ để lại split hai góc */
  const entry = ballX(0);
  const pocket = Math.exp(-((Math.abs(entry) - 0.28) ** 2) / 0.08);
  const knocked = new Set();
  const queue = [];
  /* chạm trực tiếp: pin đứng gần đường lăn của bóng */
  for (let i = 0; i < PIN_COUNT; i++) {
    if (!standing[i]) continue;
    const pin = PINS[i];
    if (Math.abs(pin.x - ballX(pin.y)) <= radius) { knocked.add(i); queue.push(i); }
  }
  /* dây chuyền: pin đổ kéo pin kề, xác suất theo lực + xoáy,
     giảm theo khoảng cách; duyệt theo thứ tự pin cho xác định */
  while (queue.length) {
    const from = PINS[queue.shift()];
    for (let i = 0; i < PIN_COUNT; i++) {
      if (!standing[i] || knocked.has(i)) continue;
      const pin = PINS[i];
      const d = Math.hypot(pin.x - from.x, pin.y - from.y);
      if (d > 1.3) continue;
      let p = 0.07 + (powerEff / 100) * 0.8 - d * 0.3
        + Math.min(Math.abs(spinEff), 30) / 420 - Math.max(0, Math.abs(spinEff) - 32) / 90
        + pocket * 0.08 - Math.max(0, 0.12 - Math.abs(entry)) * 0.9;
      if (pin.y < from.y) p *= 0.22; /* pin bay chủ yếu về phía sau */
      if (power < 35) p -= 0.22; /* bóng yếu: pin đổ hời hợt */
      p = clamp(p, 0.02, 0.92);
      if (nextRand(s) < p) { knocked.add(i); queue.push(i); }
    }
  }
  return [...knocked].sort((a, b) => a - b);
}

/* ---------- chấm điểm chuẩn ---------- */
// rolls: mảng phẳng số pin từng bóng. Trả về từng frame
// {rolls:[...], cumulative: số|null} + total (cộng dồn xác định được).
export function scorecard(rolls) {
  const frames = [];
  let i = 0, total = 0, determined = true;
  for (let f = 0; f < FRAMES; f++) {
    if (f < FRAMES - 1) {
      const r1 = rolls[i];
      if (r1 == null) { frames.push({ rolls: [], cumulative: null }); determined = false; continue; }
      if (r1 === 10) {
        const b1 = rolls[i + 1], b2 = rolls[i + 2];
        if (determined && b1 != null && b2 != null) total += 10 + b1 + b2;
        else determined = false;
        frames.push({ rolls: [10], cumulative: determined ? total : null });
        i += 1;
      } else {
        const r2 = rolls[i + 1];
        if (r2 == null) { frames.push({ rolls: [r1], cumulative: null }); determined = false; i += 1; continue; }
        if (r1 + r2 === 10) {
          const b1 = rolls[i + 2];
          if (determined && b1 != null) total += 10 + b1;
          else determined = false;
        } else if (determined) total += r1 + r2;
        frames.push({ rolls: [r1, r2], cumulative: determined ? total : null });
        i += 2;
      }
    } else {
      const rest = rolls.slice(i, i + 3);
      const done = rest.length === 3 || (rest.length === 2 && rest[0] !== 10 && rest[0] + rest[1] < 10);
      if (determined && done) total += rest.reduce((a, b) => a + b, 0);
      else determined = false;
      frames.push({ rolls: rest, cumulative: determined ? total : null });
    }
  }
  return { frames, total };
}
export const totalScore = rolls => scorecard(rolls).total;

function summaryOf(s, p) {
  const pr = s.prog[p.id];
  const card = scorecard(pr.rolls);
  let streak = 0, bestStreak = 0, strikes = 0, spares = 0, openFrames = 0;
  card.frames.forEach((fr, idx) => {
    const r = fr.rolls;
    if (idx < 9) {
      if (r[0] === 10) { strikes++; streak++; }
      else if (r.length === 2 && r[0] + r[1] === 10) { spares++; streak = 0; }
      else { if (r.length === 2) openFrames++; streak = 0; }
    } else {
      strikes += r.filter(x => x === 10).length;
      if (r.length >= 2 && r[0] !== 10 && r[0] + r[1] === 10) spares++;
      if (r.length === 2 && r[0] + r[1] < 10) openFrames++;
      streak = r[0] === 10 ? streak + 1 : 0;
      if (r[0] === 10 && r[1] === 10) streak++;
      if (r[0] === 10 && r[1] === 10 && r[2] === 10) streak++;
    }
    bestStreak = Math.max(bestStreak, streak);
  });
  return { total: card.total, strikes, spares, openFrames, bestStreak, rolls: pr.rolls.slice() };
}

export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Bowling chơi 1–6 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'aiming', opts: o,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    prog: {},
    frame: 1, turnIdx: 0, ball: 1, /* bóng thứ mấy trong frame của người hiện tại */
    standing: allStanding(),
    lastThrow: null,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, endedAt: null,
    log: [],
  };
  for (const p of s.players) s.prog[p.id] = { rolls: [], resigned: false };
  pushLog(s, `🎳 Bowling bắt đầu — ${LANES[o.lane].name}, 10 frame. ${s.players[0].name} ném trước!`);
  return s;
}
export const currentId = s => s.players[s.turnIdx] && s.players[s.turnIdx].id;
export const actors = s => {
  if (!s || s.phase === 'ended') return [];
  if (s.phase === 'thrown') return s.lastThrow ? [s.lastThrow.pid] : [];
  return [currentId(s)];
};
function endGame(s, now) {
  s.phase = 'ended';
  s.endedAt = now;
  const alive = s.players.filter(p => !s.prog[p.id].resigned);
  const totals = alive.map(p => totalScore(s.prog[p.id].rolls));
  const top = totals.length ? Math.max(...totals) : -1;
  s.winnerIds = alive.filter(p => totalScore(s.prog[p.id].rolls) === top).map(p => p.id);
  s.winner = s.winnerIds[0] || null;
  s.losers = s.players.filter(p => !s.winnerIds.includes(p.id)).map(p => p.id);
  s.endReason = 'frames';
  s.final = { summary: {} };
  for (const p of s.players) s.final.summary[p.id] = summaryOf(s, p);
  pushLog(s, `🏆 ${s.winnerIds.map(id => pOf(s, id).name).join(', ')} thắng với ${top} điểm!`, 'win');
}
/* frame của người hiện tại đã xong chưa, dựa trên rolls của họ */
function frameRollsOf(s, pid) {
  const card = scorecard(s.prog[pid].rolls);
  return card.frames[s.frame - 1].rolls;
}
function frameDone(s, pid) {
  const r = frameRollsOf(s, pid);
  if (s.frame < FRAMES) return r[0] === 10 || r.length >= 2;
  return r.length === 3 || (r.length === 2 && r[0] !== 10 && r[0] + r[1] < 10);
}
/* dựng pin cho bóng kế trong frame 10 theo luật chuẩn */
function setupNextBall(s, pid) {
  const r = frameRollsOf(s, pid);
  s.ball = r.length + 1;
  if (s.frame < FRAMES) return; /* pin còn lại của bóng 1 giữ nguyên */
  if (r.length === 1 && r[0] === 10) s.standing = allStanding();
  else if (r.length === 2) {
    if (r[0] === 10 && r[1] === 10) s.standing = allStanding();
    else if (r[0] !== 10 && r[0] + r[1] === 10) s.standing = allStanding();
    else if (r[0] === 10 && r[1] !== 10) { /* bóng 3 ném vào pin còn lại sau bóng 2 */ }
  }
}
function advanceTurn(s, now) {
  const pid = currentId(s);
  if (!frameDone(s, pid)) { setupNextBall(s, pid); s.phase = 'aiming'; return; }
  /* qua người kế (bỏ qua người xin thua); hết vòng người thì qua frame */
  let idx = s.turnIdx, frame = s.frame, guard = 0;
  do {
    idx++;
    if (idx >= s.players.length) { idx = 0; frame++; }
    guard++;
  } while (frame <= FRAMES && s.prog[s.players[idx].id].resigned && guard <= s.players.length * FRAMES);
  if (frame > FRAMES) { endGame(s, now); return; }
  s.turnIdx = idx;
  s.frame = frame;
  s.ball = 1;
  s.standing = allStanding();
  s.phase = 'aiming';
  pushLog(s, `🎳 Frame ${frame} — tới lượt ${s.players[idx].name}.`);
}
const throwLabel = (s, pid, knockedCount, before) => {
  const r = frameRollsOf(s, pid);
  if (knockedCount === 0) return 'Rãnh! Không đổ pin nào 😱';
  if (before === 10 && knockedCount === 10) return 'STRIKE! 🎳💥';
  if (s.frame < FRAMES && r.length === 2 && r[0] + r[1] === 10) return 'SPARE! ✨';
  if (s.frame === FRAMES && r.length === 2 && r[0] !== 10 && r[0] + r[1] === 10) return 'SPARE! ✨';
  return `Đổ ${knockedCount} pin`;
};

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  const p = pOf(s, pid);
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'resign') {
    if (s.prog[pid].resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
    s.prog[pid].resigned = true;
    s.seq++;
    pushLog(s, `🏳️ ${p.name} xin thua.`, 'out');
    if (s.players.every(q => s.prog[q.id].resigned)) { endGame(s, now); return { ok: true }; }
    /* đang tới lượt mình (hoặc vừa ném xong) thì chuyển lượt luôn */
    if (pid === currentId(s)) {
      /* coi như frame này xong: lấp rolls còn thiếu bằng 0 để bảng điểm đủ */
      const pr = s.prog[pid];
      while (!frameDone(s, pid)) pr.rolls.push(0);
      if (s.phase === 'thrown') { /* lastThrow giữ nguyên cho hoạt hình */ }
      advanceTurn(s, now);
    }
    return { ok: true };
  }
  if (s.prog[pid].resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
  if (a.type === 'throw') {
    if (s.phase !== 'aiming') return { ok: false, reason: 'Chờ xem kết quả cú ném trước đã.' };
    if (pid !== currentId(s)) return { ok: false, reason: 'Chưa tới lượt bạn.' };
    if (![a.aim, a.power, a.spin].every(Number.isFinite)) return { ok: false, reason: 'Thông số ném không hợp lệ.' };
    const aim = clamp(Math.round(a.aim), -50, 50);
    const power = clamp(Math.round(a.power), 0, 100);
    const spin = clamp(Math.round(a.spin), -50, 50);
    const before = s.standing.slice();
    const knocked = simulateThrow(s, before, aim, power, spin);
    for (const i of knocked) s.standing[i] = false;
    s.prog[pid].rolls.push(knocked.length);
    s.lastThrow = {
      pid, frame: s.frame, ball: s.ball, aim, power, spin,
      knocked, pinsBefore: before, pinsAfter: s.standing.slice(),
      count: knocked.length,
      label: throwLabel(s, pid, knocked.length, standingCount(before)),
      at: now,
    };
    s.phase = 'thrown';
    s.seq++;
    pushLog(s, `🎳 ${p.name} frame ${s.frame} bóng ${s.ball}: ${s.lastThrow.label}`,
      knocked.length === 10 ? 'win' : '');
    return { ok: true, knocked, count: knocked.length, label: s.lastThrow.label };
  }
  if (a.type === 'next') {
    if (s.phase !== 'thrown') return { ok: false, reason: 'Chưa ném bóng.' };
    if (!s.lastThrow || pid !== s.lastThrow.pid) return { ok: false, reason: 'Người vừa ném mới bấm tiếp được.' };
    s.seq++;
    advanceTurn(s, now);
    return { ok: true };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    lane: { id: s.opts.lane, name: (LANES[s.opts.lane] || LANES.thuong).name },
    frame: s.frame, framesTotal: FRAMES, ball: s.ball,
    currentId: currentId(s),
    standing: s.standing.slice(),
    pins: PINS.map(pin => ({ ...pin })),
    lastThrow: s.lastThrow ? JSON.parse(JSON.stringify(s.lastThrow)) : null,
    startedAt: s.startedAt, endedAt: s.endedAt,
    me: pid, spec: !me,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    players: s.players.map(p => {
      const card = scorecard(s.prog[p.id].rolls);
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        resigned: s.prog[p.id].resigned,
        rolls: s.prog[p.id].rolls.slice(),
        frames: card.frames,
        total: card.total,
      };
    }),
    you: me ? {
      rolls: s.prog[pid].rolls.slice(),
      total: totalScore(s.prog[pid].rolls),
      resigned: s.prog[pid].resigned,
      myTurn: pid === currentId(s) && s.phase === 'aiming',
    } : null,
    log: s.log.slice(-20),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !LANES[s.opts && s.opts.lane] || !Array.isArray(s.standing)) {
    throw new Error('Trạng thái Bowling không hợp lệ.');
  }
  return s;
}
