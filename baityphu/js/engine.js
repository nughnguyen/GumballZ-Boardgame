// 💰 Bài Tỷ Phú (Monopoly Deal) – thuần logic, 2–5 người. Không đụng tới trình duyệt.
// Lượt: rút 2 lá (tay trống rút 5) → đánh tối đa 3 lá (nạp ngân hàng / hạ đất / dùng lá
// hành động) → hết lượt bỏ bớt còn 7 lá. Ai đủ 3 bộ đất khác màu thì thắng ngay.
// Trả nợ chỉ bằng thứ trên bàn (ngân hàng + đất), không thối tiền. Lá "Không Đời Nào!"
// huỷ 1 hành động nhắm vào mình, chặn qua chặn lại được (chuỗi chặn chẵn/lẻ).
export const COLS = [
  { id: 'br', name: 'Nâu', need: 2, rent: [1, 2], val: 1, places: ['Hà Giang', 'Cao Bằng'] },
  { id: 'lb', name: 'Xanh nhạt', need: 3, rent: [1, 2, 3], val: 1, places: ['Lạng Sơn', 'Lào Cai', 'Điện Biên'] },
  { id: 'pk', name: 'Hồng', need: 3, rent: [1, 2, 4], val: 2, places: ['Huế', 'Hội An', 'Quảng Bình'] },
  { id: 'or', name: 'Cam', need: 3, rent: [1, 3, 5], val: 2, places: ['Nha Trang', 'Quy Nhơn', 'Phan Thiết'] },
  { id: 'rd', name: 'Đỏ', need: 3, rent: [2, 3, 6], val: 3, places: ['Đà Lạt', 'Vũng Tàu', 'Cần Thơ'] },
  { id: 'ye', name: 'Vàng', need: 3, rent: [2, 4, 6], val: 3, places: ['Hải Phòng', 'Hạ Long', 'Ninh Bình'] },
  { id: 'gr', name: 'Xanh lá', need: 3, rent: [2, 4, 7], val: 4, places: ['Đà Nẵng', 'Phú Quốc', 'Sa Pa'] },
  { id: 'db', name: 'Xanh đậm', need: 2, rent: [3, 8], val: 4, places: ['Hà Nội', 'Sài Gòn'] },
  { id: 'rr', name: 'Nhà ga', need: 4, rent: [1, 2, 3, 4], val: 2, places: ['Ga Hà Nội', 'Ga Sài Gòn', 'Ga Đà Nẵng', 'Ga Huế'] },
  { id: 'ut', name: 'Tiện ích', need: 2, rent: [1, 2], val: 2, places: ['Nhà máy điện', 'Nhà máy nước'] },
];
export const COL_IDS = COLS.map(c => c.id);
export const COL_NAME = Object.fromEntries(COLS.map(c => [c.id, c.name]));
export const NEED = Object.fromEntries(COLS.map(c => [c.id, c.need]));
export const RENT = Object.fromEntries(COLS.map(c => [c.id, c.rent]));
export const ACT_NAME = { go: 'Qua Ô Xuất Phát', sly: 'Mượn Đất', force: 'Đổi Đất', brk: 'Phá Kèo', debt: 'Đòi Nợ', bday: 'Sinh Nhật Tôi', no: 'Không Đời Nào!', dbl: 'Gấp Đôi Tiền Thuê', house: 'Nhà', hotel: 'Khách Sạn' };
export const ACT_TXT = {
  go: 'Rút thêm 2 lá.', sly: 'Lấy 1 lô đất của người khác (không lấy được từ bộ đã đủ).',
  force: 'Đổi 1 lô đất của bạn lấy 1 lô của người khác (không đụng bộ đã đủ).',
  brk: 'Cướp trọn 1 bộ đất đã đủ (kèm nhà, khách sạn).', debt: '1 người trả bạn 5 triệu.',
  bday: 'Mọi người trả bạn 2 triệu.', no: 'Huỷ 1 hành động nhắm vào bạn (đánh lúc nào cũng được, không tốn lượt).',
  dbl: 'Đánh cùng lá thu tiền thuê: tiền thuê ×2.', house: 'Thêm vào bộ đủ (trừ Nhà ga, Tiện ích): +3 triệu tiền thuê.',
  hotel: 'Thêm vào bộ đủ đã có Nhà: +4 triệu tiền thuê.',
};
export const WIN_SETS = 3;

/* ---- bộ 106 lá ---- */
function buildDeck() {
  const d = [];
  const push = (card, n = 1) => { for (let i = 0; i < n; i++) d.push({ ...card }); };
  [[1, 6], [2, 5], [3, 3], [4, 3], [5, 2], [10, 1]].forEach(([v, n]) => push({ t: 'm', v }, n));
  for (const c of COLS) for (const nm of c.places) push({ t: 'p', cols: [c.id], v: c.val, nm });
  // đất đổi màu (2 màu): mỗi dòng là 1 lá, v = giá trị khi trả nợ
  push({ t: 'w', cols: ['db', 'gr'], v: 4 }); push({ t: 'w', cols: ['gr', 'rr'], v: 4 });
  push({ t: 'w', cols: ['ut', 'rr'], v: 2 }); push({ t: 'w', cols: ['lb', 'rr'], v: 4 });
  push({ t: 'w', cols: ['lb', 'br'], v: 1 }); push({ t: 'w', cols: ['pk', 'or'], v: 2 }, 2);
  push({ t: 'w', cols: ['rd', 'ye'], v: 3 }, 2);
  push({ t: 'w', cols: COL_IDS, v: 0, all: true }, 2); // đất đa sắc: mọi màu, trị giá 0
  // lá hành động: k = loại, v = giá trị khi nạp ngân hàng
  push({ t: 'a', k: 'go', v: 1 }, 10); push({ t: 'a', k: 'sly', v: 3 }, 3);
  push({ t: 'a', k: 'force', v: 3 }, 3); push({ t: 'a', k: 'brk', v: 5 }, 2);
  push({ t: 'a', k: 'debt', v: 3 }, 3); push({ t: 'a', k: 'bday', v: 2 }, 3);
  push({ t: 'a', k: 'no', v: 4 }, 3); push({ t: 'a', k: 'dbl', v: 1 }, 2);
  push({ t: 'a', k: 'house', v: 3 }, 3); push({ t: 'a', k: 'hotel', v: 4 }, 2);
  // lá thu tiền thuê: 2 lá cho mỗi màu đôi (rr/ut dùng chung 1 lá), 3 lá đa sắc
  for (const pair of [['db', 'gr'], ['rd', 'ye'], ['pk', 'or'], ['lb', 'br'], ['rr', 'ut']]) push({ t: 'r', cols: pair, v: 1 }, 2);
  push({ t: 'r', cols: COL_IDS, v: 3, all: true }, 3);
  return d;
}
export const CARDS = buildDeck();
export const C = id => CARDS[id];
export const DEFAULT_OPTS = { level: 2 };
export const CHOICES = { level: [1, 2, 3] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);

const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
const isPropCard = id => C(id).t === 'p' || C(id).t === 'w';

/* ---- đất trên bàn ---- */
export const group = (p, col) => p.props.filter(x => x.col === col);
// bộ đủ: đủ số lô, và có ít nhất 1 lô không phải đất đa sắc (đất đa sắc một mình không thành bộ)
export const full = (p, col) => { const g = group(p, col); return g.length >= NEED[col] && g.some(x => !C(x.c).all); };
export const sets = p => COL_IDS.filter(c => full(p, c));
export function rentOf(p, col) {
  const g = group(p, col);
  if (!g.length || g.every(x => C(x.c).all)) return 0;
  const colDef = COLS.find(c => c.id === col);
  let r = colDef.rent[Math.min(g.length, colDef.need) - 1];
  if (full(p, col)) { const b = p.bld[col] || {}; if (b.house != null) r += 3; if (b.hotel != null) r += 4; }
  return r;
}
export const worth = p => p.bank.reduce((a, c) => a + C(c).v, 0) + p.props.reduce((a, x) => a + C(x.c).v, 0);
const inFull = (p, x) => full(p, x.col);
// bộ không còn đủ → nhà/khách sạn rời bộ, vào ngân hàng
function fixBld(p) {
  for (const col of Object.keys(p.bld)) {
    if (full(p, col)) continue;
    const b = p.bld[col];
    if (b.house != null) p.bank.push(b.house);
    if (b.hotel != null) p.bank.push(b.hotel);
    delete p.bld[col];
  }
}

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = {
    gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, phase: 'play', winner: null,
    last: null, log: [], fx: [], fxId: 0, pend: null, plays: 0,
    deck: shuffle(CARDS.map((_, i) => i), rnd), disc: [],
    players: players.slice(0, 5).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, hand: [], bank: [], props: [], bld: {} })),
  };
  for (const p of s.players) p.hand = drawCards(s, 5, rnd);
  s.turn = Math.floor(rnd() * s.players.length);
  startTurn(s, rnd);
  return s;
}
function drawCards(s, n, rnd = Math.random) {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { s.deck = shuffle(s.disc, rnd); s.disc = []; }
    if (!s.deck.length) break;
    out.push(s.deck.pop());
  }
  return out;
}
function startTurn(s, rnd = Math.random) {
  const p = s.players[s.turn];
  p.hand.push(...drawCards(s, p.hand.length ? 2 : 5, rnd));
  s.plays = 0; s.phase = 'play'; s.pend = null;
}
function endTurn(s, rnd = Math.random) { s.turn = (s.turn + 1) % s.players.length; startTurn(s, rnd); }
function log(s, e) {
  s.log.push(e); if (s.log.length > 30) s.log.shift();
  s.fx.push({ id: ++s.fxId, ...e }); if (s.fx.length > 12) s.fx.shift();
}
function checkWin(s) {
  for (const p of s.players) {
    if (new Set(sets(p)).size >= WIN_SETS) {
      s.phase = 'ended'; s.winner = [p.id]; s.pend = null;
      log(s, { t: 'win', by: p.id });
      return true;
    }
  }
  return false;
}
const takeFromHand = (p, c) => { const i = p.hand.indexOf(c); if (i < 0) return false; p.hand.splice(i, 1); return true; };

/* ---- hành động nhắm người khác: hàng đợi mục tiêu + chuỗi "Không Đời Nào!" ---- */
function startHit(s, by, act, targets) {
  s.pend = { by, act, targets, idx: 0, chain: 0, step: 'resp' };
  advancePend(s);
}
function advancePend(s) {
  const q = s.pend;
  while (q.idx < q.targets.length) {
    const t = P(s, q.targets[q.idx]);
    // mục tiêu trắng tay (không tiền, không đất có giá trị) thì bỏ qua, không bắt trả
    if (q.act.amt && !t.bank.length && !t.props.some(x => C(x.c).v > 0)) {
      log(s, { t: 'broke', by: t.id });
      q.idx++;
      continue;
    }
    q.chain = 0; q.step = 'resp';
    return;
  }
  s.pend = null; s.phase = 'play';
  checkWin(s);
}
// ai phải trả lời: chuỗi chẵn = mục tiêu, chuỗi lẻ = người tấn công (chặn qua chặn lại)
export const responder = s => {
  const q = s.pend;
  if (!q) return null;
  if (q.step === 'pay') return q.targets[q.idx];
  return q.chain % 2 ? q.by : q.targets[q.idx];
};
// hành động được chấp nhận với mục tiêu hiện tại (không phải loại trả tiền)
function settleHit(s) {
  const q = s.pend, by = P(s, q.by), t = P(s, q.targets[q.idx]), a = q.act;
  if (a.amt) { q.step = 'pay'; return; }
  if (a.kind === 'sly') {
    const x = t.props.find(y => y.c === a.pc);
    if (x && !inFull(t, x)) { t.props.splice(t.props.indexOf(x), 1); by.props.push(x); fixBld(t); log(s, { t: 'sly', by: by.id, to: t.id, c: x.c }); }
  } else if (a.kind === 'force') {
    const x = t.props.find(y => y.c === a.pc), m = by.props.find(y => y.c === a.mine);
    if (x && m && !inFull(t, x) && !inFull(by, m)) {
      t.props.splice(t.props.indexOf(x), 1); by.props.splice(by.props.indexOf(m), 1);
      by.props.push(x); t.props.push(m); fixBld(t); fixBld(by);
      log(s, { t: 'force', by: by.id, to: t.id, c: x.c, m: m.c });
    }
  } else if (a.kind === 'brk' && full(t, a.col)) {
    const g = group(t, a.col).sort((x, y) => (C(x.c).all ? 1 : 0) - (C(y.c).all ? 1 : 0)).slice(0, NEED[a.col]);
    for (const x of g) { t.props.splice(t.props.indexOf(x), 1); by.props.push(x); }
    const b = t.bld[a.col];
    if (b) {
      delete t.bld[a.col];
      if (by.bld[a.col]) { if (b.house != null) by.bank.push(b.house); if (b.hotel != null) by.bank.push(b.hotel); }
      else by.bld[a.col] = b;
    }
    fixBld(t);
    log(s, { t: 'brk', by: by.id, to: t.id, col: a.col });
  }
  q.idx++;
  advancePend(s);
}
// kiểm tra lá trả nợ: phải là lá trên bàn mình, đất đa sắc (v=0) không trả được,
// tổng >= số nợ, hoặc trả hết mọi thứ trên bàn thì được
export function payOk(t, cards, amt) {
  const onTable = [...t.bank, ...t.props.filter(x => C(x.c).v > 0).map(x => x.c)];
  const own = new Set(onTable);
  if (!Array.isArray(cards) || new Set(cards).size !== cards.length || !cards.every(c => own.has(c)))
    return 'Chọn lá trên bàn của bạn (lá đất đa sắc không dùng trả nợ được).';
  const sum = cards.reduce((a, c) => a + C(c).v, 0);
  if (sum >= amt || cards.length === onTable.length) return '';
  return `Phải trả đủ ${amt} triệu (không đủ thì trả hết).`;
}

export function applyAction(s, pid, a, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (!a || typeof a !== 'object') return { ok: false };
  const me = P(s, pid);
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };

  /* ---- đang chờ trả lời hành động ---- */
  if (s.pend) {
    const q = s.pend;
    if (responder(s) !== pid) return { ok: false, reason: 'Đang chờ người khác trả lời.' };
    if (q.step === 'pay') {
      if (a.type !== 'pay' || !Array.isArray(a.cards)) return { ok: false };
      const err = payOk(me, a.cards, q.act.amt);
      if (err) return { ok: false, reason: err };
      s.seq++;
      const to = P(s, q.by);
      let sum = 0;
      for (const c of a.cards) {
        sum += C(c).v;
        const bi = me.bank.indexOf(c);
        if (bi >= 0) { me.bank.splice(bi, 1); to.bank.push(c); continue; }
        const pi = me.props.findIndex(x => x.c === c);
        if (pi >= 0) { const x = me.props.splice(pi, 1)[0]; to.props.push(x); }
      }
      fixBld(me);
      log(s, { t: 'pay', by: pid, to: to.id, amt: sum, n: a.cards.length });
      q.idx++;
      if (checkWin(s)) return { ok: true };
      advancePend(s);
      return { ok: true };
    }
    if (a.type === 'no') {
      if (!me.hand.includes(a.c) || C(a.c).k !== 'no') return { ok: false, reason: 'Không có lá Không Đời Nào!' };
      s.seq++; takeFromHand(me, a.c); s.disc.push(a.c); q.chain++;
      log(s, { t: 'no', by: pid });
      return { ok: true };
    }
    if (a.type !== 'ok') return { ok: false };
    s.seq++;
    if (q.chain % 2) { // người tấn công chịu thua chuỗi chặn → hành động bị huỷ với mục tiêu này
      log(s, { t: 'blocked', by: q.targets[q.idx] });
      q.idx++; advancePend(s);
    } else settleHit(s);
    return { ok: true };
  }

  if (s.players[s.turn].id !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };

  /* ---- bỏ bài thừa cuối lượt ---- */
  if (s.phase === 'discard') {
    if (a.type !== 'disc' || !Array.isArray(a.cards)) return { ok: false };
    const need = me.hand.length - 7;
    if (a.cards.length !== need || new Set(a.cards).size !== need || !a.cards.every(c => me.hand.includes(c)))
      return { ok: false, reason: `Bỏ đúng ${need} lá.` };
    s.seq++;
    for (const c of a.cards) { takeFromHand(me, c); s.disc.push(c); }
    endTurn(s, rnd);
    return { ok: true };
  }

  /* ---- đổi màu lá đất đổi màu trên bàn: miễn phí trong lượt mình ---- */
  if (a.type === 'move') {
    const x = me.props.find(y => y.c === a.c);
    if (!x || C(a.c).t !== 'w' || !C(a.c).cols.includes(a.col) || x.col === a.col) return { ok: false };
    s.seq++; x.col = a.col; fixBld(me); checkWin(s);
    return { ok: true };
  }
  if (a.type === 'end') {
    s.seq++;
    if (me.hand.length > 7) { s.phase = 'discard'; return { ok: true }; }
    endTurn(s, rnd);
    return { ok: true };
  }
  if (s.plays >= 3) return { ok: false, reason: 'Đã đánh đủ 3 lá – bấm Hết lượt.' };
  const c = a.c, card = C(c);
  if (!card || !me.hand.includes(c)) return { ok: false, reason: 'Không có lá đó trên tay.' };

  /* ---- nạp ngân hàng: tiền / hành động / thuê được nạp, đất thì không ---- */
  if (a.type === 'bank') {
    if (card.t === 'p' || card.t === 'w') return { ok: false, reason: 'Không được nạp đất vào ngân hàng.' };
    s.seq++; takeFromHand(me, c); me.bank.push(c); s.plays++;
    log(s, { t: 'bank', by: pid, c });
    return { ok: true };
  }
  /* ---- hạ đất ---- */
  if (a.type === 'prop') {
    if (!isPropCard(c) || !card.cols.includes(a.col)) return { ok: false, reason: 'Chọn màu đúng của lá đất.' };
    s.seq++; takeFromHand(me, c); me.props.push({ c, col: a.col }); s.plays++;
    log(s, { t: 'prop', by: pid, c, col: a.col });
    checkWin(s);
    return { ok: true };
  }
  if (a.type !== 'act') return { ok: false, reason: 'Thao tác lạ.' };
  const others = s.players.filter(p => p.id !== pid), tgt = a.tgt ? P(s, a.tgt) : null;

  /* ---- thu tiền thuê ---- */
  if (card.t === 'r') {
    if (!card.cols.includes(a.col) || !rentOf(me, a.col)) return { ok: false, reason: 'Chọn màu bạn có đất.' };
    const dbl = Array.isArray(a.dbl) ? [...new Set(a.dbl)] : [];
    if (dbl.length > 2 || !dbl.every(d => me.hand.includes(d) && C(d).k === 'dbl') || s.plays + 1 + dbl.length > 3)
      return { ok: false, reason: 'Gấp đôi tiền thuê cũng tốn 1 lượt đánh.' };
    if (card.all && (!tgt || tgt.id === pid)) return { ok: false, reason: 'Thuê đa sắc: chọn 1 người.' };
    s.seq++;
    takeFromHand(me, c); s.disc.push(c);
    for (const d of dbl) { takeFromHand(me, d); s.disc.push(d); }
    s.plays += 1 + dbl.length;
    const amt = rentOf(me, a.col) * (dbl.length ? 2 ** dbl.length : 1);
    log(s, { t: 'rent', by: pid, col: a.col, amt, n: dbl.length });
    startHit(s, pid, { kind: 'rent', amt, col: a.col }, card.all ? [tgt.id] : others.map(p => p.id));
    return { ok: true };
  }
  if (card.t !== 'a') return { ok: false };
  const k = card.k;
  if (k === 'no' || k === 'dbl') return { ok: false, reason: k === 'no' ? 'Lá này chỉ dùng để chặn (hoặc nạp ngân hàng).' : 'Đánh cùng lá thu tiền thuê.' };

  /* ---- nhà / khách sạn ---- */
  if (k === 'house' || k === 'hotel') {
    const col = a.col;
    if (!col || !full(me, col) || col === 'rr' || col === 'ut') return { ok: false, reason: 'Chỉ đặt vào bộ đất đã đủ (trừ Nhà ga, Tiện ích).' };
    const b = me.bld[col] || {};
    if (k === 'house' && b.house != null) return { ok: false, reason: 'Bộ này đã có Nhà.' };
    if (k === 'hotel' && (b.house == null || b.hotel != null)) return { ok: false, reason: 'Cần có Nhà trước, mỗi bộ 1 Khách sạn.' };
    s.seq++; takeFromHand(me, c); me.bld[col] = { ...b, [k]: c }; s.plays++;
    log(s, { t: k, by: pid, col });
    return { ok: true };
  }
  /* ---- qua ô xuất phát: rút 2 ---- */
  if (k === 'go') {
    s.seq++; takeFromHand(me, c); s.disc.push(c); s.plays++;
    me.hand.push(...drawCards(s, 2, rnd));
    log(s, { t: 'go', by: pid });
    return { ok: true };
  }
  /* ---- sinh nhật: mọi người trả 2 ---- */
  if (k === 'bday') {
    s.seq++; takeFromHand(me, c); s.disc.push(c); s.plays++;
    log(s, { t: 'bday', by: pid });
    startHit(s, pid, { kind: 'bday', amt: 2 }, others.map(p => p.id));
    return { ok: true };
  }
  if (!tgt || tgt.id === pid) return { ok: false, reason: 'Chọn 1 người.' };
  /* ---- đòi nợ: 1 người trả 5 ---- */
  if (k === 'debt') {
    s.seq++; takeFromHand(me, c); s.disc.push(c); s.plays++;
    log(s, { t: 'debt', by: pid, to: tgt.id });
    startHit(s, pid, { kind: 'debt', amt: 5 }, [tgt.id]);
    return { ok: true };
  }
  if (k === 'sly') {
    const x = tgt.props.find(y => y.c === a.pc);
    if (!x || inFull(tgt, x)) return { ok: false, reason: 'Chọn lô đất không thuộc bộ đã đủ.' };
  }
  if (k === 'force') {
    const x = tgt.props.find(y => y.c === a.pc), m = me.props.find(y => y.c === a.mine);
    if (!x || !m || inFull(tgt, x) || inFull(me, m)) return { ok: false, reason: 'Chọn 2 lô không thuộc bộ đã đủ.' };
  }
  if (k === 'brk' && !full(tgt, a.col)) return { ok: false, reason: 'Chọn 1 bộ đất đã đủ của người đó.' };
  s.seq++; takeFromHand(me, c); s.disc.push(c); s.plays++;
  log(s, { t: k + '0', by: pid, to: tgt.id });
  startHit(s, pid, { kind: k, pc: a.pc, mine: a.mine, col: a.col }, [tgt.id]);
  return { ok: true };
}

export function actors(s) {
  if (s.phase === 'ended') return [];
  if (s.pend) return [responder(s)];
  return [s.players[s.turn].id];
}
export function viewFor(s, pid) {
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, cur: s.players[s.turn].id, plays: s.plays,
    deck: s.deck.length, disc: s.disc.length, top: s.disc[s.disc.length - 1] ?? null,
    pend: s.pend ? {
      by: s.pend.by, act: s.pend.act, tgt: s.pend.targets[s.pend.idx], step: s.pend.step,
      chain: s.pend.chain, who: responder(s), left: s.pend.targets.length - s.pend.idx,
    } : null,
    winner: s.winner, log: s.log.slice(-10), fx: s.fx.slice(-6), me: P(s, pid) ? pid : null,
    solo: s.players.filter(p => !p.isBot).length <= 1,
    players: s.players.map(p => ({
      id: p.id, name: p.name, isBot: p.isBot, n: p.hand.length, bank: p.bank, props: p.props, bld: p.bld,
      hand: p.id === pid ? p.hand : null,
    })),
  };
}
