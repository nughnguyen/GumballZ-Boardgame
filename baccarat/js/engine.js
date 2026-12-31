// 🎴 Baccarat — luật chơi (engine thuần, không đụng DOM, chạy được
// ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (1–8 người, xu ẢO cho vui — không nạp, không rút, không
// tiền thật): mỗi người bắt đầu 1.000 xu, hết số lượt đã chọn ai
// nhiều xu nhất thắng. Đầu mỗi lượt ai còn dưới 10 xu được cứu
// trợ 200 xu.
// - Điểm bài: Át = 1, 2–9 theo số, 10/J/Q/K = 0; cộng rồi chỉ
//   lấy hàng đơn vị, cao nhất 9.
// - Cửa đặt: Con 1 ăn 1 · Cái 1 ăn 0,95 (trừ 5% phí) · Hoà
//   1 ăn 8 · Đôi Con / Đôi Cái (2 lá đầu cùng số) 1 ăn 11.
//   Đặt nhiều cửa cùng lúc được. Bấm Chốt khoá cược; cả bàn chốt
//   xong (hoặc hết giờ) thì chia Con/Cái mỗi tay 2 lá. Ra Hoà
//   thì xu cửa Con/Cái được trả lại.
// - Lá thứ ba tự động: một bên 8/9 "tự nhiên" thì dừng. Con
//   0–5 rút, 6–7 đứng. Cái: Con đứng thì 0–5 rút; Con đã rút
//   lá v thì Cái 0–2 luôn rút, 3 rút trừ v=8, 4 rút khi v 2–7,
//   5 rút khi v 4–7, 6 rút khi v 6–7, 7 đứng.
// - Bài chia từ hộp 8 bộ xào chung; đầu lượt còn dưới 52 lá thì
//   xào lại hộp mới. Bảng cầu ghi kết quả: Con/Cái/Hoà.
// - Xu cược chưa trừ khi đặt (chỉ kiểm tra tổng cược ≤ xu đang
//   có), thắng/thua cộng/trừ lúc lật bài. Nhà cái (house) đối
//   ứng ngược tổng thắng thua của người chơi để kiểm toán:
//   tổng xu người chơi + house − cứu trợ = 1.000 × số người.
//
// GIẤU THÔNG TIN: viewFor giấu thứ tự hộp bài (chỉ hiện số lá
// còn lại) và cửa cược của người khác tới lúc lật bài (chỉ hiện
// tổng xu đã đặt + đã chốt hay chưa).
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - bc-win: thắng 1 ván (w).
// - bc-tie: ăn cửa Hoà ít nhất 1 lần (sum.tieHits >= 1).
// - bc-pair: ăn cửa Đôi ít nhất 1 lần (sum.pairHits >= 1).
// - bc-rich: kết ván từ 2.000 xu (sum.finalXu >= 2000).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 8;
export const START_XU = 1000;
export const RELIEF_BELOW = 10;
export const RELIEF_XU = 200;
export const DECKS = 8;
export const RESHUFFLE_BELOW = 52;
export const CHIPS = [10, 25, 50, 100, 250];
export const SPOTS = {
  con: { name: 'Con', pay: 1, label: '1 ăn 1' },
  cai: { name: 'Cái', pay: 0.95, label: '1 ăn 0,95' },
  hoa: { name: 'Hoà', pay: 8, label: '1 ăn 8' },
  doiCon: { name: 'Đôi Con', pay: 11, label: '1 ăn 11' },
  doiCai: { name: 'Đôi Cái', pay: 11, label: '1 ăn 11' },
};
export const SPOT_IDS = Object.keys(SPOTS);
export const DEFAULT_OPTS = { rounds: '20', seconds: '30' };
export const CHOICES = { rounds: ['10', '20', '30'], seconds: ['15', '30', '60'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

/* ---------- bài ---------- */
export const cardValue = c => (c.r >= 10 ? 0 : c.r);
export const handTotal = cards => cards.reduce((n, c) => n + cardValue(c), 0) % 10;
export const isPair = cards => cards.length >= 2 && cards[0].r === cards[1].r;
export const RANK_LABEL = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const SUITS = ['♠', '♥', '♦', '♣'];
export const cardLabel = c => RANK_LABEL[c.r] + SUITS[c.s];

/* LCG lưu trong state */
function nextRand(s) {
  s.seed = (s.seed * 1103515245 + 12345) % 2147483648;
  return s.seed / 2147483648;
}
export function buildShoe(s) {
  const shoe = [];
  for (let d = 0; d < DECKS; d++)
    for (let suit = 0; suit < 4; suit++)
      for (let r = 1; r <= 13; r++) shoe.push({ r, s: suit });
  for (let i = shoe.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand(s) * (i + 1));
    [shoe[i], shoe[j]] = [shoe[j], shoe[i]];
  }
  return shoe;
}

/* ---------- bảng rút lá thứ ba ---------- */
export function playerDraws(total) { return total <= 5; }
export function bankerDraws(bankerTotal, playerThirdValue) {
  if (playerThirdValue == null) return bankerTotal <= 5; /* Con đứng */
  const v = playerThirdValue;
  if (bankerTotal <= 2) return true;
  if (bankerTotal === 3) return v !== 8;
  if (bankerTotal === 4) return v >= 2 && v <= 7;
  if (bankerTotal === 5) return v >= 4 && v <= 7;
  if (bankerTotal === 6) return v === 6 || v === 7;
  return false; /* 7 đứng */
}
/* chia một tay từ đầu hộp bài (pop cuối mảng) */
export function dealHand(s) {
  const con = [s.shoe.pop()], cai = [s.shoe.pop()];
  con.push(s.shoe.pop()); cai.push(s.shoe.pop());
  const pairCon = isPair(con), pairCai = isPair(cai);
  let conTotal = handTotal(con), caiTotal = handTotal(cai);
  const natural = conTotal >= 8 || caiTotal >= 8;
  let conThird = null;
  if (!natural) {
    if (playerDraws(conTotal)) {
      conThird = s.shoe.pop(); con.push(conThird);
      conTotal = handTotal(con);
    }
    if (bankerDraws(caiTotal, conThird ? cardValue(conThird) : null)) {
      cai.push(s.shoe.pop());
      caiTotal = handTotal(cai);
    }
  }
  const result = conTotal > caiTotal ? 'con' : caiTotal > conTotal ? 'cai' : 'hoa';
  return { con, cai, conTotal, caiTotal, pairCon, pairCai, natural, result };
}
/* thắng/thua một bộ cược; trả {delta, detail:{spot:{bet,delta}}} */
export function settleBets(bets, hand) {
  const detail = {};
  let delta = 0;
  for (const spot of SPOT_IDS) {
    const bet = bets[spot] || 0;
    if (!bet) continue;
    let d;
    if (spot === 'con' || spot === 'cai') {
      d = hand.result === 'hoa' ? 0 /* trả lại */
        : hand.result === spot ? Math.floor(bet * SPOTS[spot].pay) : -bet;
    } else if (spot === 'hoa') {
      d = hand.result === 'hoa' ? bet * 8 : -bet;
    } else if (spot === 'doiCon') {
      d = hand.pairCon ? bet * 11 : -bet;
    } else {
      d = hand.pairCai ? bet * 11 : -bet;
    }
    detail[spot] = { bet, delta: d };
    delta += d;
  }
  return { delta, detail };
}
export const emptyBets = () => ({ con: 0, cai: 0, hoa: 0, doiCon: 0, doiCai: 0 });
export const totalBet = bets => SPOT_IDS.reduce((n, k) => n + (bets[k] || 0), 0);

let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 40) s.log.shift(); };

function startRound(s, now) {
  s.round++;
  s.phase = 'betting';
  if (s.shoe.length < RESHUFFLE_BELOW) {
    s.shoe = buildShoe(s);
    s.reshuffles++;
    pushLog(s, '🃏 Hộp bài gần hết — xào lại 8 bộ mới.');
  }
  s.hand = null;
  s.roundStartedAt = now;
  s.deadline = now + s.seconds * 1000;
  for (const p of s.players) {
    const pr = s.prog[p.id];
    pr.bets = emptyBets();
    pr.locked = pr.resigned;
    pr.roundDelta = null;
    pr.roundDetail = null;
    if (!pr.resigned && pr.xu < RELIEF_BELOW) {
      pr.xu += RELIEF_XU;
      pr.reliefs++;
      s.reliefTotal += RELIEF_XU;
      pushLog(s, `🆘 ${p.name} còn dưới ${RELIEF_BELOW} xu — cứu trợ +${RELIEF_XU} xu.`);
    }
  }
  pushLog(s, `🎴 Lượt ${s.round}/${s.roundsTotal} — đặt xu vào Con, Cái, Hoà hay Đôi rồi bấm Chốt!`);
}
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Baccarat chơi 1–8 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  const seed = (opts.seed >>> 0) || (Math.floor(Math.random() * 2147483646) + 1);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, seed, phase: 'betting', opts: o,
    roundsTotal: +o.rounds, seconds: +o.seconds, round: 0,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    prog: {}, shoe: null, hand: null, road: [],
    stats: { con: 0, cai: 0, hoa: 0, pairCon: 0, pairCai: 0, naturals: 0 },
    house: 0, reliefTotal: 0, reshuffles: 0,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, roundStartedAt: now, deadline: now, endedAt: null,
    log: [],
  };
  s.shoe = buildShoe(s);
  for (const p of s.players) {
    s.prog[p.id] = {
      xu: START_XU, bets: emptyBets(), locked: false, resigned: false,
      roundDelta: null, roundDetail: null,
      net: 0, bestWin: 0, tieHits: 0, pairHits: 0, reliefs: 0, roundsBet: 0,
    };
  }
  startRound(s, now);
  return s;
}
export const actors = s => {
  if (!s) return [];
  if (s.phase === 'reveal') return s.players.filter(p => !s.prog[p.id].resigned).map(p => p.id);
  if (s.phase !== 'betting') return [];
  return s.players.filter(p => !s.prog[p.id].resigned && !s.prog[p.id].locked).map(p => p.id);
};
function summaryOf(s, p) {
  const pr = s.prog[p.id];
  return {
    finalXu: pr.xu, net: pr.net, bestWin: pr.bestWin,
    tieHits: pr.tieHits, pairHits: pr.pairHits,
    reliefs: pr.reliefs, roundsBet: pr.roundsBet,
  };
}
function endGame(s, now) {
  s.phase = 'ended';
  s.endedAt = now;
  const alive = s.players.filter(p => !s.prog[p.id].resigned);
  const top = alive.length ? Math.max(...alive.map(p => s.prog[p.id].xu)) : -1;
  s.winnerIds = alive.filter(p => s.prog[p.id].xu === top).map(p => p.id);
  s.winner = s.winnerIds[0] || null;
  s.losers = s.players.filter(p => !s.winnerIds.includes(p.id)).map(p => p.id);
  s.endReason = 'rounds';
  s.final = { summary: {}, stats: { ...s.stats }, road: s.road.slice() };
  for (const p of s.players) s.final.summary[p.id] = summaryOf(s, p);
  if (s.winnerIds.length) pushLog(s, `🏆 ${s.winnerIds.map(id => pOf(s, id).name).join(', ')} thắng với ${top} xu!`, 'win');
}
/* chia bài + trả thưởng, lật kết quả lượt */
function dealAndSettle(s, now) {
  const hand = dealHand(s);
  s.hand = hand;
  s.road.push(hand.result);
  s.stats[hand.result]++;
  if (hand.pairCon) s.stats.pairCon++;
  if (hand.pairCai) s.stats.pairCai++;
  if (hand.natural) s.stats.naturals++;
  for (const p of s.players) {
    const pr = s.prog[p.id];
    const { delta, detail } = settleBets(pr.bets, hand);
    pr.roundDelta = delta;
    pr.roundDetail = detail;
    pr.xu += delta;
    pr.net += delta;
    s.house -= delta;
    if (totalBet(pr.bets) > 0) pr.roundsBet++;
    if (delta > pr.bestWin) pr.bestWin = delta;
    if (detail.hoa && detail.hoa.delta > 0) pr.tieHits++;
    if ((detail.doiCon && detail.doiCon.delta > 0) || (detail.doiCai && detail.doiCai.delta > 0)) pr.pairHits++;
    pr.locked = true;
  }
  s.phase = 'reveal';
  const name = hand.result === 'con' ? '🔵 Con' : hand.result === 'cai' ? '🔴 Cái' : '🟢 Hoà';
  pushLog(s, `🎴 Con ${hand.conTotal} điểm — Cái ${hand.caiTotal} điểm: ${name} thắng${hand.natural ? ' (tự nhiên!)' : ''}${hand.pairCon ? ' · Đôi Con' : ''}${hand.pairCai ? ' · Đôi Cái' : ''}.`, 'win');
}
const allLocked = s => s.players.every(p => s.prog[p.id].resigned || s.prog[p.id].locked);

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  const p = pOf(s, pid);
  if (a.type === 'next') {
    if (s.phase !== 'reveal') return { ok: false, reason: 'Chưa lật bài xong.' };
    if (!p) return { ok: false, reason: 'Bạn đang xem.' };
    s.seq++;
    if (s.round >= s.roundsTotal) endGame(s, now);
    else startRound(s, now);
    return { ok: true };
  }
  if (s.phase !== 'betting') return { ok: false, reason: 'Đang lật bài.' };
  /* hết giờ đặt cược: chốt luôn cược đang có rồi chia bài */
  if (now >= s.deadline) {
    s.seq++;
    dealAndSettle(s, now);
    return { ok: true, timeup: true };
  }
  if (a.type === 'timeup') return { ok: false, reason: 'Chưa hết giờ.' };
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const pr = s.prog[pid];
  if (a.type === 'resign') {
    if (pr.resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
    pr.resigned = true;
    pr.locked = true;
    pr.bets = emptyBets();
    s.seq++;
    pushLog(s, `🏳️ ${p.name} xin thua, giữ ${pr.xu} xu.`, 'out');
    if (allLocked(s)) dealAndSettle(s, now);
    return { ok: true };
  }
  if (pr.resigned) return { ok: false, reason: 'Bạn đã xin thua rồi.' };
  if (pr.locked) return { ok: false, reason: 'Đã chốt cược rồi.' };
  if (a.type === 'bet') {
    if (!SPOT_IDS.includes(a.spot)) return { ok: false, reason: 'Cửa đặt không hợp lệ.' };
    const amount = a.amount;
    if (!Number.isInteger(amount) || amount === 0 || Math.abs(amount) > 100000) {
      return { ok: false, reason: 'Số xu đặt không hợp lệ.' };
    }
    if (amount > 0 && totalBet(pr.bets) + amount > pr.xu) {
      return { ok: false, reason: `Không đủ xu — bạn còn ${pr.xu} xu.` };
    }
    if (amount < 0 && pr.bets[a.spot] + amount < 0) {
      return { ok: false, reason: 'Cửa này chưa đặt đủ xu để rút.' };
    }
    pr.bets[a.spot] += amount;
    s.seq++;
    return { ok: true };
  }
  if (a.type === 'clear') {
    pr.bets = emptyBets();
    s.seq++;
    return { ok: true };
  }
  if (a.type === 'lock') {
    if (!totalBet(pr.bets)) return { ok: false, reason: 'Đặt xu vào một cửa trước đã rồi mới chốt.' };
    pr.locked = true;
    s.seq++;
    pushLog(s, `✅ ${p.name} đã chốt cược${totalBet(pr.bets) ? ` (${totalBet(pr.bets)} xu)` : ' (không đặt)'}.`);
    if (allLocked(s)) dealAndSettle(s, now);
    return { ok: true };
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
    startedAt: s.startedAt, endedAt: s.endedAt,
    me: pid, spec: !me,
    shoeLeft: s.shoe.length, reshuffles: s.reshuffles,
    road: s.road.slice(), stats: { ...s.stats },
    hand: revealAll && s.hand ? JSON.parse(JSON.stringify(s.hand)) : null,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    players: s.players.map(p => {
      const q = s.prog[p.id];
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        xu: q.xu, locked: q.locked, resigned: q.resigned,
        betTotal: totalBet(q.bets),
        bets: revealAll || p.id === pid ? { ...q.bets } : null,
        roundDelta: revealAll ? q.roundDelta : null,
        roundDetail: revealAll && q.roundDetail ? JSON.parse(JSON.stringify(q.roundDetail)) : null,
      };
    }),
    you: pr ? {
      xu: pr.xu, bets: { ...pr.bets }, betTotal: totalBet(pr.bets),
      available: pr.xu - totalBet(pr.bets),
      locked: pr.locked, resigned: pr.resigned,
      net: pr.net, reliefs: pr.reliefs,
    } : null,
    log: s.log.slice(-20),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !Array.isArray(s.shoe) || !CHOICES.rounds.includes(s.opts && s.opts.rounds)) {
    throw new Error('Trạng thái Baccarat không hợp lệ.');
  }
  return s;
}
