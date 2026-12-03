// 🌈 Bảy Sắc (Red7) – thuần logic, 2–4 người. Không đụng tới trình duyệt.
// Lá 0..48: số n = floor(c/7)+1 (1–7), màu m = c%7 (0 Đỏ mạnh nhất … 6 Tím yếu nhất).
// Mỗi người có tay bài + "bảng màu" (palette) ngửa trước mặt; giữa bàn là "luật" (canvas):
// lá trên cùng của chồng luật quyết định cách so ai đang dẫn đầu.
// Lượt: đặt 1 lá vào bảng màu và/hoặc bỏ 1 lá ra giữa để đổi luật – cuối lượt phải
// đang dẫn đầu theo luật hiện tại, không thì bị loại. Người trụ lại cuối cùng thắng vòng,
// ăn điểm bằng tổng số trên các lá hợp luật của mình; các lá đó rời khỏi ván.
export const COLORS = ['r', 'o', 'y', 'g', 'b', 'i', 'v'];
export const COLOR_NAME = ['Đỏ', 'Cam', 'Vàng', 'Lục', 'Lam', 'Chàm', 'Tím'];
export const RULE_TXT = ['Lá cao nhất', 'Nhiều lá cùng số nhất', 'Nhiều lá cùng màu nhất', 'Nhiều lá số chẵn nhất', 'Nhiều màu khác nhau nhất', 'Dãy số liên tiếp dài nhất', 'Nhiều lá dưới 4 nhất'];
export const num = c => Math.floor(c / 7) + 1;
export const col = c => c % 7;
/* sức lá: số quyết định trước, cùng số thì màu mạnh hơn (Đỏ > … > Tím) */
export const pow = c => num(c) * 7 + (6 - col(c));
export const GOAL = { 2: 40, 3: 35, 4: 30 };
export const DEFAULT_OPTS = { level: 2, adv: 1, exp: 0, goal: 1 };
/* level: độ khó máy · adv: luật nâng cao (đổi luật bằng lá lớn → rút 1) · exp: hành động chuyên gia
   goal: 1 = đích chuẩn · 0 = ván nhanh (một nửa) · 2 = ván dài (gấp rưỡi) */
export const CHOICES = { level: [1, 2, 3], adv: [0, 1], exp: [0, 1], goal: [0, 1, 2] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const SCORE_MS = 15000;
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
const strongest = cards => cards.reduce((b, c) => (b == null || pow(c) > pow(b) ? c : b), null);

/* các lá trong bảng màu "ăn điểm" theo luật r – dùng để so dẫn đầu + tính điểm cuối vòng */
export function qualify(pal, r) {
  if (!pal.length) return [];
  const groupBy = f => { const g = {}; for (const c of pal) (g[f(c)] = g[f(c)] || []).push(c); return Object.values(g); };
  /* nhóm đông nhất; hòa thì nhóm có lá mạnh nhất thắng */
  const biggest = gs => gs.reduce((b, g) => (!b || g.length > b.length || (g.length === b.length && pow(strongest(g)) > pow(strongest(b))) ? g : b), null) || [];
  if (r === 0) return [strongest(pal)];
  if (r === 1) return biggest(groupBy(num));
  if (r === 2) return biggest(groupBy(col));
  if (r === 3) return pal.filter(c => num(c) % 2 === 0);
  if (r === 4) return groupBy(col).map(g => strongest(g));
  if (r === 5) { /* dãy liên tiếp: mỗi số chỉ tính lá mạnh nhất của số đó */
    const top = {}; for (const c of pal) if (top[num(c)] == null || pow(c) > pow(top[num(c)])) top[num(c)] = c;
    let best = [], cur = [];
    for (let n = 1; n <= 7; n++) {
      if (top[n] != null) { cur.push(top[n]); if (cur.length > best.length || (cur.length === best.length && pow(cur[cur.length - 1]) > pow(best[best.length - 1]))) best = cur.slice(); }
      else cur = [];
    }
    return best;
  }
  return pal.filter(c => num(c) < 4);
}
/* điểm so sánh của một bảng màu theo luật r: số lá hợp luật trước, lá mạnh nhất sau */
export const keyOf = (pal, r) => { const q = qualify(pal, r); return q.length ? q.length * 100 + pow(strongest(q)) : 0; };
/* id người đang dẫn đầu trong số người còn chơi (hòa điểm là không thể: mỗi lá có sức riêng) */
export function leader(players, r) {
  let best = null, bk = 0;
  for (const p of players) { if (p.out) continue; const k = keyOf(p.pal, r); if (k > bk) { bk = k; best = p.id; } }
  return best;
}
export const ruleOf = s => s.canvas.length ? col(s.canvas[s.canvas.length - 1]) : 0;
export const goalOf = s => { const g = GOAL[s.players.length] || 30; return s.opts.goal === 2 ? Math.round(g * 1.5) : s.opts.goal ? g : Math.round(g / 2); };

export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, round: 0, phase: 'play', winner: null, last: null, fx: [], fxId: 0, gone: [],
    players: players.slice(0, 4).map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, score: 0, won: [], hand: [], pal: [], out: false })) };
  newRound(s, rnd); return s;
}
function newRound(s, rnd = Math.random) {
  s.round++; const deck = shuffle(Array.from({ length: 49 }, (_, i) => i).filter(c => !s.gone.includes(c)), rnd);
  for (const p of s.players) { p.hand = deck.splice(0, 7).sort((a, b) => pow(b) - pow(a)); p.pal = [deck.shift()]; p.out = false; }
  s.deck = deck; s.canvas = []; s.phase = 'play'; s.res = null; s.ready = [];
  const lead = s.players.findIndex(p => p.id === leader(s.players, 0));
  s.turn = (lead + 1) % s.players.length; /* người ngồi sau người đang dẫn đầu (luật Đỏ) đi trước */
  s.fx.push({ id: ++s.fxId, t: 'round', n: s.round });
}
const canDeal = s => 49 - s.gone.length >= s.players.length * 8;
const alive = s => s.players.filter(p => !p.out);
function nextTurn(s) { do s.turn = (s.turn + 1) % s.players.length; while (s.players[s.turn].out); }
function draw(s, p) { if (s.deck.length) { p.hand.push(s.deck.shift()); p.hand.sort((a, b) => pow(b) - pow(a)); return 1; } return 0; }
function eliminate(s, p, why) {
  p.out = true; s.fx.push({ id: ++s.fxId, t: 'out', pid: p.id, why });
  const a = alive(s);
  if (a.length === 1) endRound(s, a[0]); else nextTurn(s);
}
function endRound(s, w) {
  const r = ruleOf(s), q = qualify(w.pal, r), pts = q.reduce((a, c) => a + num(c), 0);
  w.score += pts; w.won.push(...q); s.gone.push(...q);
  s.res = { round: s.round, win: w.id, rule: r, cards: q, pts };
  s.fx.push({ id: ++s.fxId, t: 'win', pid: w.id, pts });
  if (w.score >= goalOf(s) || !canDeal(s)) {
    s.phase = 'ended';
    const top = Math.max(...s.players.map(p => p.score));
    s.winner = s.players.filter(p => p.score === top).map(p => p.id);
  } else if (!s.players.some(p => !p.isBot)) newRound(s); /* toàn máy: vòng sau bắt đầu ngay */
  else { s.phase = 'scored'; s.ready = []; s.deadline = Date.now() + SCORE_MS; }
}

/* Thử một lượt trên bản sao (dùng chung cho kiểm tra + máy + giao diện xem trước).
   mv = { play, act, canvas }: play = lá đặt vào bảng màu, canvas = lá đổi luật,
   act = hành động chuyên gia, chỉ khi lá đặt vào bảng màu là số lẻ (cần opts.exp):
     { k: 7, pc, to: 'canvas'|'deck' } – chuyển 1 lá khác trên bảng màu mình ra giữa đổi luật / lên đầu chồng bài
     { k: 5, c2 } – đặt thêm 1 lá nữa vào bảng màu
     { k: 3 } – rút 1 lá
     { k: 1, from, pc } – lấy 1 lá trên bảng màu của người có bảng màu nhiều lá bằng hoặc hơn mình (lá đó lên đầu chồng bài)
   Trả { ok, reason, players, canvas, win, rule } – players/canvas là bản sao sau lượt (chưa rút bài). */
export function tryMove(st, pid, mv, expOn) {
  const players = st.players.map(p => ({ ...p, hand: p.hand ? p.hand.slice() : null, pal: p.pal.slice() }));
  const me = players.find(p => p.id === pid), canvas = st.canvas.slice();
  if (!me || me.out) return { ok: false, reason: 'Bạn không còn trong vòng.' };
  const has = c => me.hand && me.hand.includes(c);
  const take = c => { me.hand.splice(me.hand.indexOf(c), 1); };
  if (mv.play == null && mv.canvas == null) return { ok: false, reason: 'Phải đặt lá vào bảng màu hoặc đổi luật.' };
  if (mv.play != null) { if (!has(mv.play)) return { ok: false, reason: 'Không có lá đó trên tay.' }; take(mv.play); me.pal.push(mv.play); }
  const a = mv.act;
  if (a) {
    if (!expOn || mv.play == null || num(mv.play) % 2 === 0 || a.k !== num(mv.play)) return { ok: false, reason: 'Hành động chuyên gia không hợp lệ.' };
    if (a.k === 7) {
      if (!me.pal.includes(a.pc) || a.pc === mv.play || (a.to !== 'canvas' && a.to !== 'deck')) return { ok: false, reason: 'Chọn 1 lá khác trên bảng màu của bạn.' };
      me.pal.splice(me.pal.indexOf(a.pc), 1);
      if (a.to === 'canvas') { if (mv.canvas != null) return { ok: false, reason: 'Đã đổi luật bằng lá 7 rồi.' }; canvas.push(a.pc); }
    } else if (a.k === 5) {
      if (a.c2 == null || !has(a.c2)) return { ok: false, reason: 'Chọn lá thứ hai trên tay để đặt thêm.' };
      take(a.c2); me.pal.push(a.c2);
    } else if (a.k === 1) {
      const o = players.find(p => p.id === a.from);
      if (!o || o.out || o.id === pid || o.pal.length < me.pal.length || !o.pal.includes(a.pc)) return { ok: false, reason: 'Chỉ lấy được lá của người có bảng màu nhiều lá bằng hoặc hơn bạn.' };
      if (o.pal.length < 2) return { ok: false, reason: 'Bảng màu người đó chỉ còn 1 lá.' };
      o.pal.splice(o.pal.indexOf(a.pc), 1);
    } else if (a.k !== 3) return { ok: false, reason: 'Hành động lạ.' };
  }
  if (mv.canvas != null) { if (!has(mv.canvas)) return { ok: false, reason: 'Không có lá đó trên tay.' }; take(mv.canvas); canvas.push(mv.canvas); }
  const r = canvas.length ? col(canvas[canvas.length - 1]) : 0, win = leader(players, r);
  return { ok: win === pid, reason: win === pid ? '' : 'Sau lượt này bạn chưa dẫn đầu.', players, canvas, win, rule: r };
}
export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  const me = P(s, pid); if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  if (s.phase === 'scored') {
    if (a.type === 'timeout') { if (Date.now() < s.deadline - 250) return { ok: false }; s.seq++; newRound(s); return { ok: true }; }
    if (a.type !== 'next' || s.ready.includes(pid)) return { ok: false };
    s.seq++; s.ready.push(pid);
    if (s.players.filter(p => !p.isBot).every(p => s.ready.includes(p.id))) newRound(s);
    return { ok: true };
  }
  if (s.players[s.turn].id !== pid) return { ok: false, reason: 'Chưa tới lượt bạn.' };
  if (a.type === 'fold') { s.seq++; s.last = { t: 'fold', by: pid }; eliminate(s, me, 'fold'); return { ok: true }; }
  if (a.type !== 'move') return { ok: false, reason: 'Thao tác lạ.' };
  const mv = { play: a.play ?? null, act: a.act || null, canvas: a.canvas ?? null };
  const r = tryMove(s, pid, mv, !!s.opts.exp);
  if (!r.ok) return { ok: false, reason: r.reason };
  s.seq++;
  for (const p of s.players) { const q = r.players.find(x => x.id === p.id); p.hand = q.hand; p.pal = q.pal; }
  s.canvas = r.canvas;
  let drew = 0;
  if (mv.act && mv.act.k === 7 && mv.act.to === 'deck') s.deck.unshift(mv.act.pc);
  if (mv.act && mv.act.k === 1) s.deck.unshift(mv.act.pc);
  if (mv.act && mv.act.k === 3) drew += draw(s, me);
  /* luật nâng cao: đổi luật bằng lá có số lớn hơn số lá trên bảng màu mình → rút 1 lá */
  if (s.opts.adv && mv.canvas != null && num(mv.canvas) > me.pal.length) drew += draw(s, me);
  s.last = { t: 'move', by: pid, play: mv.play, canvas: mv.canvas ?? (mv.act && mv.act.k === 7 && mv.act.to === 'canvas' ? mv.act.pc : null), act: mv.act, drew };
  s.fx.push({ id: ++s.fxId, t: 'move', ...s.last }); if (s.fx.length > 20) s.fx.splice(0, s.fx.length - 20);
  nextTurn(s);
  return { ok: true };
}
export function actors(s) {
  if (s.phase === 'scored') return s.players.filter(p => !p.isBot && !s.ready.includes(p.id)).map(p => p.id);
  if (s.phase !== 'play') return [];
  return [s.players[s.turn].id];
}
export function viewFor(s, pid) {
  return { gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, round: s.round, goal: goalOf(s), cur: s.phase === 'play' ? s.players[s.turn].id : null, canvas: s.canvas, rule: ruleOf(s),
    deck: s.deck.length, gone: s.gone.length, res: s.res, winner: s.winner, last: s.last, fx: s.fx.slice(-6), me: P(s, pid) ? pid : null, ready: s.ready || [], solo: s.players.filter(p => !p.isBot).length <= 1,
    left: s.phase === 'scored' ? Math.max(0, s.deadline - Date.now()) : -1, lead: s.phase === 'play' ? leader(s.players, ruleOf(s)) : null,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, score: p.score, n: p.hand.length, pal: p.pal, out: p.out, won: p.won, hand: p.id === pid ? p.hand : null })) };
}

/* liệt kê mọi lượt đi được mà cuối lượt mình đang dẫn đầu (máy + gợi ý dùng chung) */
export function winningMoves(v, pid) {
  const me = v.players.find(p => p.id === pid); if (!me || !me.hand) return [];
  const exp = !!v.opts.exp, H = me.hand, out = [];
  for (const pl of [null, ...H]) {
    const acts = [null];
    if (exp && pl != null && num(pl) % 2 === 1) {
      const k = num(pl), palAfter = [...me.pal, pl];
      if (k === 7) for (const pc of me.pal) { acts.push({ k, pc, to: 'deck' }); acts.push({ k, pc, to: 'canvas' }); }
      if (k === 5) for (const c2 of H) if (c2 !== pl) acts.push({ k, c2 });
      if (k === 3) acts.push({ k });
      if (k === 1) for (const o of v.players) if (!o.out && o.id !== pid && o.pal.length >= palAfter.length && o.pal.length > 1) for (const pc of o.pal) acts.push({ k, from: o.id, pc });
    }
    for (const act of acts) for (const cv of [null, ...H]) {
      if (cv != null && (cv === pl || (act && act.c2 === cv) || (act && act.k === 7 && act.to === 'canvas'))) continue;
      const mv = { play: pl, act, canvas: cv }, r = tryMove(v, pid, mv, exp);
      if (r.ok) out.push({ mv, r });
    }
  }
  return out;
}
