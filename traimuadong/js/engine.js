// ❄️ Trại Mùa Đông — luật chơi (engine thuần, không đụng DOM,
// chạy được ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (2–6 người, hợp tác sinh tồn, có thể có kẻ phản bội —
// bản rút gọn tự sáng tác, lấy cảm hứng thể loại chứ không sao
// chép luật/tên gọi của game thương mại nào):
// - Cả trại chung: ❤️ tinh thần (0 là trại sụp), 🍞 lương thực,
//   🧱 hàng rào, 🧟 áp lực zombie mỗi vòng.
// - Mỗi vòng lật 1 thẻ KHỦNG HOẢNG: cần cả trại đóng góp đủ số lá
//   đúng loại (úp mặt, chỉ hiện số lá đã góp). Đủ thì được thưởng,
//   thiếu thì mất tinh thần. Lá sai loại không tính — kẻ phản bội
//   có thể lén góp lá sai mà không ai biết là của ai.
// - Tới lượt mình, mỗi người có 2 xúc xắc hành động (trại 2–3 người: 3 xúc xắc). Tiêu 1 xúc
//   xắc để: 🔎 lục đồ (rút lá vật phẩm), 🧱 xây hàng rào,
//   ⚔️ chống zombie, 🤲 chia sẻ (đưa lá cho bạn / dùng lá cho
//   trại / nấu ăn chung). Đóng góp khủng hoảng: miễn phí, 1 lá
//   mỗi vòng, chỉ trong lượt mình.
// - Hết lượt cả trại: mở bài đóng góp, zombie tràn vào (áp lực
//   trừ hàng rào + số zombie đã hạ; lọt lưới thì mất tinh thần),
//   ăn lương thực (thiếu thì mất tinh thần).
// - Sau đó BỎ PHIẾU trục xuất (từ 3 người còn trong trại): quá
//   nửa phiếu bầu một người thì người đó bị đuổi và lật mục tiêu
//   bí mật. Đuổi đúng kẻ phản bội +1 tinh thần, đuổi oan −1.
// - Mỗi người có 1 MỤC TIÊU BÍ MẬT riêng (tích trữ, xây dựng,
//   săn zombie, chia sẻ, lục đồ, góp khủng hoảng). Kẻ phản bội
//   (nếu có) thắng khi trại sụp, hoặc trại sống sót mà tinh thần
//   còn ≤2 và đã phá hoại đủ 3 lần. Người thường thắng cá nhân
//   khi trại sống sót hết số vòng VÀ xong mục tiêu của mình.
// - 2 người chơi: không có kẻ phản bội, không bỏ phiếu.
//
// GIẤU THÔNG TIN: viewFor(s, pid) giấu bài trên tay + mục tiêu +
// thân phận phản bội của người khác, giấu loại lá đóng góp tới
// lúc mở bài, giấu thứ tự chồng bài. Người bị trục xuất / ván
// kết thúc thì lật hết. Bot chỉ đọc bài + mục tiêu của chính nó
// và thông tin công khai (xem bot.js).
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - tmd-win: thắng cá nhân 1 ván (w).
// - tmd-traitor: thắng với vai kẻ phản bội (sum.isTraitor && w).
// - tmd-expose: bỏ phiếu đuổi đúng kẻ phản bội (sum.exposedTraitor).
// - tmd-untouched: trại sống sót mà tinh thần cuối >= 6.
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 6;
export const HAND_MAX = 6;
export const DICE_PER_ROUND = 2;
export const ITEMS = {
  food: { name: 'Lương thực', icon: '🍞' },
  tool: { name: 'Dụng cụ', icon: '🔧' },
  medicine: { name: 'Thuốc', icon: '💊' },
  weapon: { name: 'Vũ khí', icon: '🪓' },
};
export const OBJECTIVES = {
  stockpile: { name: 'Tích trữ', icon: '🎒', desc: 'Cuối ván còn giữ ít nhất 3 lá trên tay.', goal: 3 },
  builder: { name: 'Thợ xây', icon: '🧱', desc: 'Xây hàng rào ít nhất 3 lần.', goal: 3 },
  hunter: { name: 'Thợ săn zombie', icon: '⚔️', desc: 'Hạ ít nhất 4 zombie bằng hành động chống đỡ.', goal: 4 },
  sharer: { name: 'Người hào phóng', icon: '🤲', desc: 'Chia sẻ ít nhất 3 lần.', goal: 3 },
  scavenger: { name: 'Kẻ lục đồ', icon: '🔎', desc: 'Lục đồ ít nhất 4 lần.', goal: 4 },
  contributor: { name: 'Trụ cột trại', icon: '🙌', desc: 'Đóng góp đúng loại cho khủng hoảng ít nhất 3 lần.', goal: 3 },
};
export const TRAITOR_OBJECTIVE = {
  name: 'Kẻ phản bội', icon: '🎭',
  desc: 'Trại sụp (tinh thần về 0) là bạn thắng. Hoặc trại sống sót nhưng tinh thần cuối ≤2 và bạn đã phá hoại đủ 3 lần (góp lá sai / bỏ mặc khủng hoảng). Đừng để bị trục xuất!',
};
export const CRISES = [
  { id: 'cold', name: 'Đợt rét đậm', icon: '🥶', need: 'tool', text: 'Gió rét lùa qua khe lều — cần dụng cụ vá trại.', failMorale: 2 },
  { id: 'flu', name: 'Cúm mùa đông', icon: '🤒', need: 'medicine', text: 'Cả trại ho sù sụ — cần thuốc.', failMorale: 2 },
  { id: 'hunger', name: 'Kho lương cạn', icon: '🍲', need: 'food', text: 'Bữa tối chỉ còn nước lã — cần lương thực góp vào bếp chung.', failMorale: 2, okFood: 3 },
  { id: 'horde', name: 'Đàn zombie kéo tới', icon: '🧟', need: 'weapon', text: 'Tiếng rên rỉ ngoài hàng rào — cần vũ khí cho đội gác.', failMorale: 2 },
  { id: 'storm', name: 'Bão tuyết', icon: '🌨️', need: 'tool', text: 'Tuyết đè sập mái kho — cần dụng cụ chống đỡ.', failMorale: 2 },
  { id: 'fever', name: 'Sốt cao không hạ', icon: '🌡️', need: 'medicine', text: 'Một người sốt mê man — cần thuốc gấp.', failMorale: 2 },
  { id: 'feast', name: 'Tiệc giữa đông', icon: '🎉', need: 'food', text: 'Một bữa no sẽ vực dậy cả trại — góp lương thực nhé.', failMorale: 1, okMorale: 1 },
  { id: 'raid', name: 'Zombie phá rào', icon: '🚧', need: 'weapon', text: 'Hàng rào rung bần bật — cần thêm vũ khí.', failMorale: 2 },
];
export const DEFAULT_OPTS = { rounds: '6', traitor: 'maybe' };
export const CHOICES = {
  rounds: ['4', '6', '8'],
  traitor: ['maybe', 'always', 'never'],
};
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

/* LCG lưu trong state */
function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
function shuffleWith(s, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(s) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 60) s.log.shift(); };
export const activePlayers = s => s.players.filter(p => !s.prog[p.id].exiled && !s.prog[p.id].resigned);
const clampMorale = s => { s.morale = Math.max(0, Math.min(10, s.morale)); };

function buildDeck(s) {
  const deck = [];
  const add = (t, k) => { for (let i = 0; i < k; i++) deck.push(t); };
  add('food', 22); add('tool', 16); add('medicine', 14); add('weapon', 16);
  return shuffleWith(s, deck);
}
function drawCard(s, pr) {
  if (!s.deck.length) s.deck = buildDeck(s);
  if (pr.hand.length >= HAND_MAX) return null;
  const c = s.deck.pop();
  pr.hand.push(c);
  return c;
}
export function objectiveProgress(s, pid) {
  const pr = s.prog[pid];
  if (!pr) return 0;
  if (pr.isTraitor) return pr.sabotage;
  switch (pr.objective) {
    case 'stockpile': return pr.hand.length;
    case 'builder': return pr.stats.builds;
    case 'hunter': return pr.stats.kills;
    case 'sharer': return pr.stats.shares;
    case 'scavenger': return pr.stats.scavenges;
    case 'contributor': return pr.stats.goodContrib;
    default: return 0;
  }
}
export function objectiveDone(s, pid) {
  const pr = s.prog[pid];
  if (!pr || pr.exiled || pr.resigned) return false;
  if (pr.isTraitor) return false; /* kẻ phản bội tính thắng riêng */
  return objectiveProgress(s, pid) >= OBJECTIVES[pr.objective].goal;
}

function startRound(s) {
  s.round++;
  s.phase = 'action';
  s.crisis = CRISES[Math.floor(nextRand(s) * CRISES.length)];
  const act = activePlayers(s).length;
  s.crisisNeed = Math.max(1, Math.ceil(act / 2));
  s.pressure = 1 + s.round + Math.floor(act / 4);
  s.killsThisRound = 0;
  s.contributions = []; /* [{pid, card}] — card giấu tới lúc mở */
  s.votes = {};
  s.report = null;
  for (const p of s.players) {
    const pr = s.prog[p.id];
    pr.contributed = false;
    pr.dice = (pr.exiled || pr.resigned)
      ? []
      : Array.from({ length: act <= 3 ? 3 : DICE_PER_ROUND }, () => 1 + Math.floor(nextRand(s) * 6));
  }
  const first = activePlayers(s)[(s.round - 1) % Math.max(1, act)];
  s.turn = first ? first.id : null;
  pushLog(s, `❄️ Vòng ${s.round}/${s.roundsTotal}: ${s.crisis.icon} ${s.crisis.name} — cần ${s.crisisNeed} lá ${ITEMS[s.crisis.need].icon} ${ITEMS[s.crisis.need].name}. 🧟 Áp lực zombie ${s.pressure}.`);
}
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Trại Mùa Đông chơi 2–6 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'action', opts: o,
    roundsTotal: +o.rounds, round: 0,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    prog: {}, deck: [],
    morale: 6, food: players.length * 2, barricade: 1,
    crisis: null, crisisNeed: 0, pressure: 0, killsThisRound: 0,
    contributions: [], votes: {}, report: null, turn: null,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, endedAt: null, log: [],
  };
  s.deck = buildDeck(s);
  /* kẻ phản bội: 2 người thì không có; maybe = 60% có 1 người */
  let traitorId = null;
  if (players.length >= 3 && o.traitor !== 'never') {
    if (o.traitor === 'always' || nextRand(s) < 0.6) {
      traitorId = players[Math.floor(nextRand(s) * players.length)].id;
    }
  }
  const objIds = shuffleWith(s, Object.keys(OBJECTIVES));
  players.forEach((p, i) => {
    s.prog[p.id] = {
      hand: [], dice: [], contributed: false,
      objective: objIds[i % objIds.length],
      isTraitor: p.id === traitorId,
      exiled: false, resigned: false, sabotage: 0,
      stats: { scavenges: 0, builds: 0, kills: 0, shares: 0, goodContrib: 0, contribRounds: 0, votesCast: 0 },
      exposedTraitor: false,
    };
    drawCard(s, s.prog[p.id]);
    drawCard(s, s.prog[p.id]);
    drawCard(s, s.prog[p.id]);
  });
  pushLog(s, `🏕️ Trại dựng xong: ❤️ tinh thần ${s.morale}, 🍞 lương thực ${s.food}. Sống sót ${s.roundsTotal} vòng và xong mục tiêu bí mật của mình nhé!`);
  startRound(s);
  return s;
}
export const actors = s => {
  if (!s || s.phase === 'ended') return [];
  if (s.phase === 'action') return s.turn ? [s.turn] : [];
  if (s.phase === 'vote') return activePlayers(s).filter(p => !(p.id in s.votes)).map(p => p.id);
  if (s.phase === 'report') return activePlayers(s).map(p => p.id);
  return [];
};

function endGame(s, now, reason) {
  s.phase = 'ended';
  s.endedAt = now;
  s.endReason = reason;
  const traitor = s.players.find(p => s.prog[p.id].isTraitor);
  const traitorPr = traitor ? s.prog[traitor.id] : null;
  let winners = [];
  if (reason === 'morale') {
    if (traitor && !traitorPr.exiled && !traitorPr.resigned) winners = [traitor.id];
    pushLog(s, '💀 Tinh thần trại về 0 — trại tan rã giữa mùa đông…', 'out');
  } else {
    winners = s.players.filter(p => objectiveDone(s, p.id)).map(p => p.id);
    if (traitor && !traitorPr.exiled && !traitorPr.resigned
      && s.morale <= 2 && traitorPr.sabotage >= 3) {
      winners.push(traitor.id);
      pushLog(s, `🎭 ${traitor.name} là kẻ phản bội — trại sống sót nhưng kiệt quệ, hắn thắng theo cách của mình!`, 'out');
    }
    pushLog(s, `🌅 Trại sống sót hết ${s.roundsTotal} vòng mùa đông!`, 'win');
  }
  if (traitor) pushLog(s, `🎭 Kẻ phản bội là ${traitor.name}.`, 'out');
  s.winnerIds = winners;
  s.winner = winners[0] || null;
  s.losers = s.players.filter(p => !winners.includes(p.id)).map(p => p.id);
  s.final = { summary: {} };
  for (const p of s.players) {
    const pr = s.prog[p.id];
    s.final.summary[p.id] = {
      isTraitor: pr.isTraitor, objective: pr.objective,
      objectiveDone: objectiveDone(s, p.id),
      progress: objectiveProgress(s, p.id),
      sabotage: pr.sabotage, exiled: pr.exiled,
      exposedTraitor: pr.exposedTraitor,
      morale: s.morale, stats: { ...pr.stats },
    };
  }
  if (winners.length) pushLog(s, `🏆 ${winners.map(id => pOf(s, id).name).join(', ')} thắng!`, 'win');
  else pushLog(s, '🏁 Không ai hoàn thành mục tiêu cá nhân.', 'out');
}

/* mở bài đóng góp + zombie + lương thực, rồi sang bỏ phiếu/báo cáo */
function resolveRound(s, now) {
  const good = s.contributions.filter(c => c.card === s.crisis.need).length;
  const bad = s.contributions.length - good;
  const crisisOk = good >= s.crisisNeed;
  const rep = {
    round: s.round, crisis: s.crisis.id, need: s.crisisNeed,
    contributed: s.contributions.map(c => c.card), good, bad, crisisOk,
    pressure: s.pressure, kills: s.killsThisRound,
    barricadeBefore: s.barricade, moraleBefore: s.morale, foodBefore: s.food,
    exiledId: null, exiledWasTraitor: null,
  };
  for (const c of s.contributions) {
    const pr = s.prog[c.pid];
    if (c.card === s.crisis.need) pr.stats.goodContrib++;
    else if (pr.isTraitor) pr.sabotage++;
  }
  /* kẻ phản bội bỏ mặc khủng hoảng cũng tính phá hoại */
  for (const p of activePlayers(s)) {
    const pr = s.prog[p.id];
    if (pr.isTraitor && !pr.contributed) pr.sabotage++;
  }
  if (crisisOk) {
    if (s.crisis.okMorale) s.morale += s.crisis.okMorale;
    if (s.crisis.okFood) s.food += s.crisis.okFood;
    pushLog(s, `✅ Khủng hoảng qua: ${good}/${s.crisisNeed} lá đúng loại${bad ? ` (có ${bad} lá sai loại!)` : ''}.`, 'win');
  } else {
    s.morale -= s.crisis.failMorale;
    pushLog(s, `❌ Khủng hoảng vỡ: chỉ ${good}/${s.crisisNeed} lá đúng loại${bad ? `, ${bad} lá sai loại` : ''} — tinh thần −${s.crisis.failMorale}.`, 'out');
  }
  /* zombie tràn vào */
  const defense = s.barricade + s.killsThisRound;
  const breach = Math.max(0, s.pressure - defense);
  rep.defense = defense; rep.breach = breach;
  if (breach > 0) {
    const loss = Math.ceil(breach / 2);
    s.morale -= loss;
    pushLog(s, `🧟 Zombie lọt lưới ${breach} con (áp lực ${s.pressure} > phòng thủ ${defense}) — tinh thần −${loss}.`, 'out');
  } else {
    pushLog(s, `🛡️ Hàng rào giữ vững: phòng thủ ${defense} ≥ áp lực ${s.pressure}.`, 'win');
  }
  s.barricade = Math.floor(s.barricade / 2);
  /* ăn uống */
  const eaters = activePlayers(s).length;
  const need = Math.ceil(eaters / 2);
  rep.foodNeed = need;
  if (s.food >= need) {
    s.food -= need;
    pushLog(s, `🍞 Cả trại ăn hết ${need} lương thực, kho còn ${s.food}.`);
  } else {
    const missing = need - s.food;
    s.food = 0;
    s.morale -= missing;
    pushLog(s, `😖 Thiếu ${missing} lương thực — bụng đói, tinh thần −${missing}.`, 'out');
  }
  clampMorale(s);
  rep.moraleAfter = s.morale; rep.foodAfter = s.food; rep.barricadeAfter = s.barricade;
  s.report = rep;
  if (s.morale <= 0) { endGame(s, now, 'morale'); return; }
  s.votes = {};
  s.phase = activePlayers(s).length >= 3 ? 'vote' : 'report';
  if (s.phase === 'vote') pushLog(s, '🗳️ Bỏ phiếu trục xuất: ai đáng ngờ nhất? Quá nửa phiếu thì bị đuổi khỏi trại.');
}
function resolveVote(s, now) {
  const tally = {};
  for (const [voter, target] of Object.entries(s.votes)) {
    if (target) tally[target] = (tally[target] || 0) + 1;
  }
  const voters = activePlayers(s).length;
  let exiledId = null;
  for (const [target, cnt] of Object.entries(tally)) {
    if (cnt * 2 > voters) exiledId = target;
  }
  if (exiledId) {
    const pr = s.prog[exiledId];
    pr.exiled = true;
    pr.dice = [];
    s.report.exiledId = exiledId;
    s.report.exiledWasTraitor = pr.isTraitor;
    for (const [voter, target] of Object.entries(s.votes)) {
      if (target === exiledId && pr.isTraitor) s.prog[voter].exposedTraitor = true;
    }
    if (pr.isTraitor) {
      s.morale += 1;
      pushLog(s, `🎭 ${pOf(s, exiledId).name} bị trục xuất — đúng là kẻ phản bội! Tinh thần +1.`, 'win');
    } else {
      s.morale -= 1;
      pushLog(s, `😢 ${pOf(s, exiledId).name} bị trục xuất oan — mục tiêu của họ là ${OBJECTIVES[pr.objective].icon} ${OBJECTIVES[pr.objective].name}. Tinh thần −1.`, 'out');
    }
    clampMorale(s);
    s.report.moraleAfter = s.morale;
    if (s.morale <= 0) { endGame(s, now, 'morale'); return; }
  } else {
    pushLog(s, '🤝 Không ai bị trục xuất vòng này.');
  }
  s.phase = 'report';
}
function nextTurn(s, now) {
  const act = activePlayers(s);
  const idx = act.findIndex(p => p.id === s.turn);
  /* người chưa hành động vòng này = còn xúc xắc hoặc chưa qua lượt */
  for (let step = 1; step <= act.length; step++) {
    const cand = act[(idx + step) % act.length];
    if (!s.prog[cand.id].doneTurn) { s.turn = cand.id; return; }
  }
  s.turn = null;
  resolveRound(s, now);
}

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  const p = pOf(s, pid);
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const pr = s.prog[pid];

  if (a.type === 'next') {
    if (s.phase !== 'report') return { ok: false, reason: 'Chưa tới lúc sang vòng mới.' };
    if (pr.exiled || pr.resigned) return { ok: false, reason: 'Bạn đã rời trại.' };
    s.seq++;
    if (s.round >= s.roundsTotal) endGame(s, now, 'survived');
    else {
      for (const q of s.players) s.prog[q.id].doneTurn = false;
      startRound(s);
    }
    return { ok: true };
  }
  if (a.type === 'resign') {
    if (pr.resigned || pr.exiled) return { ok: false, reason: 'Bạn đã rời trại rồi.' };
    pr.resigned = true;
    pr.dice = [];
    s.seq++;
    pushLog(s, `🏳️ ${p.name} bỏ trại ra đi.`, 'out');
    if (activePlayers(s).length === 0) { endGame(s, now, 'morale'); return { ok: true }; }
    if (s.phase === 'action' && s.turn === pid) { pr.doneTurn = true; nextTurn(s, now); }
    else if (s.phase === 'vote' && actors(s).length === 0) resolveVote(s, now);
    return { ok: true };
  }
  if (a.type === 'vote') {
    if (s.phase !== 'vote') return { ok: false, reason: 'Chưa tới lúc bỏ phiếu.' };
    if (pr.exiled || pr.resigned) return { ok: false, reason: 'Bạn đã rời trại.' };
    if (pid in s.votes) return { ok: false, reason: 'Bạn đã bỏ phiếu rồi.' };
    const target = a.target || null;
    if (target !== null) {
      const tp = pOf(s, target);
      if (!tp || target === pid || s.prog[target].exiled || s.prog[target].resigned) {
        return { ok: false, reason: 'Không bỏ phiếu cho người này được.' };
      }
    }
    s.votes[pid] = target;
    pr.stats.votesCast++;
    s.seq++;
    pushLog(s, `🗳️ ${p.name} đã bỏ phiếu.`);
    if (actors(s).length === 0) resolveVote(s, now);
    return { ok: true };
  }

  /* các hành động trong lượt của mình */
  if (s.phase !== 'action') return { ok: false, reason: 'Không phải giai đoạn hành động.' };
  if (s.turn !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (a.type === 'contribute') {
    if (pr.contributed) return { ok: false, reason: 'Vòng này bạn đã đóng góp rồi.' };
    const i = a.card;
    if (!Number.isInteger(i) || i < 0 || i >= pr.hand.length) return { ok: false, reason: 'Lá bài không hợp lệ.' };
    const [card] = pr.hand.splice(i, 1);
    s.contributions.push({ pid, card });
    pr.contributed = true;
    pr.stats.contribRounds++;
    s.seq++;
    pushLog(s, `🙌 ${p.name} đóng góp 1 lá úp cho khủng hoảng (${s.contributions.length} lá).`);
    return { ok: true };
  }
  if (a.type === 'pass') {
    pr.dice = [];
    pr.doneTurn = true;
    s.seq++;
    pushLog(s, `⏭️ ${p.name} kết thúc lượt.`);
    nextTurn(s, now);
    return { ok: true };
  }
  const dieIdx = a.die;
  if (!Number.isInteger(dieIdx) || dieIdx < 0 || dieIdx >= pr.dice.length) {
    return { ok: false, reason: 'Hãy chọn một xúc xắc còn lại.' };
  }
  const die = pr.dice[dieIdx];
  const spendDie = () => { pr.dice.splice(dieIdx, 1); };
  if (a.type === 'scavenge') {
    spendDie();
    pr.stats.scavenges++;
    const c1 = drawCard(s, pr);
    let extra = '';
    if (die >= 5) { const c2 = drawCard(s, pr); if (c2) extra = ' Lục được thêm 1 lá nữa!'; }
    if (die === 1) { s.pressure += 1; extra += ' Gây tiếng động — áp lực zombie +1!'; }
    s.seq++;
    pushLog(s, `🔎 ${p.name} lục đồ (🎲${die})${c1 ? '' : ' nhưng tay đã đầy'}.${extra}`);
    return { ok: true };
  }
  if (a.type === 'build') {
    spendDie();
    const gain = die >= 4 ? 2 : 1;
    s.barricade += gain;
    pr.stats.builds++;
    s.seq++;
    pushLog(s, `🧱 ${p.name} xây hàng rào +${gain} (🎲${die}) — hàng rào ${s.barricade}.`);
    return { ok: true };
  }
  if (a.type === 'defend') {
    spendDie();
    const kills = die >= 5 ? 2 : 1;
    s.killsThisRound += kills;
    pr.stats.kills += kills;
    s.seq++;
    pushLog(s, `⚔️ ${p.name} hạ ${kills} zombie (🎲${die}).`);
    return { ok: true };
  }
  if (a.type === 'share') {
    const hasCard = Number.isInteger(a.card) && a.card >= 0 && a.card < pr.hand.length;
    if (a.card != null && !hasCard) return { ok: false, reason: 'Lá bài không hợp lệ.' };
    if (a.target) {
      if (!hasCard) return { ok: false, reason: 'Hãy chọn lá để đưa.' };
      const tp = pOf(s, a.target);
      if (!tp || a.target === pid || s.prog[a.target].exiled || s.prog[a.target].resigned) {
        return { ok: false, reason: 'Không đưa cho người này được.' };
      }
      if (s.prog[a.target].hand.length >= HAND_MAX) return { ok: false, reason: `${tp.name} đã đầy tay.` };
      spendDie();
      const [card] = pr.hand.splice(a.card, 1);
      s.prog[a.target].hand.push(card);
      pr.stats.shares++;
      s.seq++;
      pushLog(s, `🤲 ${p.name} đưa 1 lá cho ${tp.name}.`);
      return { ok: true };
    }
    spendDie();
    pr.stats.shares++;
    s.seq++;
    if (hasCard) {
      const [card] = pr.hand.splice(a.card, 1);
      if (card === 'food') { s.food += 2; pushLog(s, `🍞 ${p.name} góp lương thực vào kho (+2, kho ${s.food}).`); }
      else if (card === 'medicine') { s.morale = Math.min(10, s.morale + 1); pushLog(s, `💊 ${p.name} dùng thuốc cho cả trại — tinh thần +1.`); }
      else if (card === 'tool') { s.barricade += 2; pushLog(s, `🔧 ${p.name} dùng dụng cụ gia cố hàng rào +2.`); }
      else { s.killsThisRound += 2; pr.stats.kills += 2; pushLog(s, `🪓 ${p.name} vung vũ khí hạ thêm 2 zombie.`); }
    } else if (die >= 5) {
      s.morale = Math.min(10, s.morale + 1);
      pushLog(s, `🍲 ${p.name} nấu bữa ấm cúng (🎲${die}) — tinh thần +1.`);
    } else {
      pushLog(s, `🫖 ${p.name} pha trà cho cả trại (🎲${die}) — ấm lòng nhưng chưa đủ vực tinh thần.`);
    }
    return { ok: true };
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const pr = me ? s.prog[pid] : null;
  const ended = s.phase === 'ended';
  const revealAll = ended;
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    round: s.round, roundsTotal: s.roundsTotal,
    morale: s.morale, food: s.food, barricade: s.barricade,
    pressure: s.pressure, killsThisRound: s.killsThisRound,
    crisis: s.crisis ? { ...s.crisis } : null,
    crisisNeed: s.crisisNeed,
    contributionsCount: s.contributions.length,
    turn: s.turn,
    votesCast: Object.keys(s.votes).length,
    report: s.report ? JSON.parse(JSON.stringify(s.report)) : null,
    startedAt: s.startedAt, endedAt: s.endedAt,
    me: pid, spec: !me,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    players: s.players.map(p => {
      const q = s.prog[p.id];
      const revealed = revealAll || q.exiled || p.id === pid;
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        handCount: q.hand.length,
        dice: q.dice.slice(),
        contributed: q.contributed,
        exiled: q.exiled, resigned: q.resigned,
        voted: p.id in s.votes,
        /* thống kê công khai — KHÔNG lộ goodContrib (ai góp đúng loại) */
        stats: { scavenges: q.stats.scavenges, builds: q.stats.builds, kills: q.stats.kills, shares: q.stats.shares, contribRounds: q.stats.contribRounds },
        objective: revealed ? q.objective : null,
        isTraitor: revealed ? q.isTraitor : null,
      };
    }),
    you: pr ? {
      hand: pr.hand.slice(),
      dice: pr.dice.slice(),
      contributed: pr.contributed,
      exiled: pr.exiled, resigned: pr.resigned,
      objective: pr.objective,
      isTraitor: pr.isTraitor,
      progress: objectiveProgress(s, pid),
      goal: pr.isTraitor ? 3 : OBJECTIVES[pr.objective].goal,
      objectiveDone: objectiveDone(s, pid),
      sabotage: pr.sabotage,
      stats: { ...pr.stats },
    } : null,
    log: s.log.slice(-24),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !optOk('rounds', s.opts && s.opts.rounds)) {
    throw new Error('Trạng thái Trại Mùa Đông không hợp lệ.');
  }
  return s;
}
