// ⚔️ Huyết Nộ Viking – thuần logic, 2–5 người. Luật theo Blood Rage (Eric M. Lang, CMON 2015) bản cơ bản.
// 3 Kỷ, mỗi Kỷ: chọn bài (draft 8 lá, giữ 6) → hành động (xuất quân / hành quân / nâng cấp / nhận nhiệm vụ / cướp bóc / bỏ lượt)
// → giữ lại 1 lá → tính nhiệm vụ → Ragnarök huỷ 1 tỉnh → quân trong Valhalla trở về. Nhiều vinh quang nhất sau Kỷ III thắng.
// Rút gọn so với bản gốc (ghi ở hướng dẫn): chỉ số được tăng tự chọn cái đang thấp nhất;
// hành quân chỉ sang tỉnh kề (đúng luật gốc); không có bản mở rộng Pháp sư / Thần / tộc thứ 5 ngoài bộ bài 5 người.
import { PROV, FJORD, adj, STAT, TOKENS, CLANS, CARD, cardsFor } from './cards.js?v=1';
export { PROV, FJORD, STAT, CLANS, CARD };
export const DEFAULT_OPTS = { level: 2 };
export const CHOICES = { level: [1, 2, 3] };
export const MAXP = 5;
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const RAG_GLORY = [2, 3, 4];
export const KIND = { L: 'Thủ lĩnh', W: 'Chiến binh', S: 'Thuyền', M: 'Quái vật' };
const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

export const isF = at => typeof at === 'string' && at[0] === 'f';
export const onBoard = f => typeof f.at === 'number' || isF(f.at);
export const up = (p, k) => p.ups.lead === k || p.ups.war === k || p.ups.ship === k || p.ups.mon.includes(k) || p.ups.clan.includes(k);
export const statV = (p, k) => STAT[k][p.st[k]];
const figsOf = (s, pi) => s.figs.filter(f => f.cl === pi);
export const boardN = (s, pi) => s.figs.filter(f => f.cl === pi && onBoard(f)).length;
export const alive = (s, prov) => !s.dead.includes(prov);
export const fjOk = (s, fj) => FJORD[fj].some(p => alive(s, p));
/* quân "có mặt" ở một tỉnh: đứng trong tỉnh + thuyền ở vịnh hỗ trợ tỉnh đó */
export const present = (s, prov) => s.figs.filter(f => f.at === prov || (prov !== 0 && isF(f.at) && FJORD[+f.at.slice(1)].includes(prov)));
export const room = (s, prov) => !alive(s, prov) ? 0 : prov === 0 ? 99 : PROV[prov].v - s.figs.filter(f => f.at === prov).length;
const monCard = f => f.m != null ? CARD(f.m) : null;
export function strOf(s, pi, list, prov) {
  const p = s.players[pi]; let t = 0, w = 0;
  for (const f of list) {
    if (f.cl !== pi) continue;
    if (f.k === 'L') t += 3; else if (f.k === 'S') t += 2; else if (f.k === 'W') w++;
    else if (f.k === 'M') { const c = monCard(f); t += c.k === 'darkelf' && (prov === 0 || f.at === 0) ? 3 : c.str; }
  }
  if (up(p, 'masters')) t += Math.floor(w / 2) * 6 + (w % 2) * 2;
  else if (up(p, 'brothers')) t += Math.floor(w / 2) * 3 + (w % 2);
  else t += w * (up(p, 'experts') ? 2 : 1);
  return t;
}
export function invadeCost(s, pi, f) {
  const p = s.players[pi];
  if (f.at === 'V') return 1; /* Lãnh Địa Frigga */
  if (f.k === 'L') return 0; if (f.k === 'S') return 2;
  if (f.k === 'W') return up(p, 'experts') || up(p, 'masters') ? 2 : 1;
  const c = monCard(f); return c.k === 'dwarf' || c.k === 'hel' ? 0 : c.c;
}
export function upCost(s, pi, card) {
  const c = CARD(card);
  if (c.k === 'dwarf' || c.k === 'hel') return 0;
  return Math.max(0, c.c - (up(s.players[pi], 'charm') ? 1 : 0));
}
const isShip = f => f.k === 'S' || (f.k === 'M' && monCard(f).k === 'serpent');
export function invadeSpots(s, pi, f) {
  if (isShip(f)) return FJORD.map((_, i) => fjOk(s, i) ? 'f' + i : null).filter(Boolean);
  const out = []; for (let pr = 1; pr <= 8; pr++) if (room(s, pr) > 0) out.push(pr);
  if (alive(s, 0) && f.k === 'M' && monCard(f).k === 'darkelf') out.push(0);
  return out;
}
const log = (s, t) => { s.log.push(t); if (s.log.length > 80) s.log.shift(); };
const nm = (s, pi) => s.players[pi].name;
const ev = (s, e) => { s.evN = (s.evN || 0) + 1; s.evs.push({ id: s.evN, ...e }); if (s.evs.length > 40) s.evs.shift(); };
function inc(s, pi, k, why) { const p = s.players[pi]; if (p.st[k] < 5) { p.st[k]++; ev(s, { k: 'stat', pi, st: k, why }); } }
const lowest = (p, not) => ['rage', 'axes', 'horns'].filter(k => k !== not && p.st[k] < 5).sort((a, b) => p.st[a] - p.st[b])[0] || 'axes';
function glory(s, pi, n, why) { if (!n) return; s.players[pi].glory = Math.max(0, s.players[pi].glory + n); ev(s, { k: 'glory', pi, n, why }); }

// ---------- tạo ván ----------
export function createGame(players, opts = {}, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const o = { ...DEFAULT_OPTS }; for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const ps = players.slice(0, MAXP), np = ps.length;
  const nPre = np >= 5 ? 0 : np === 4 ? 1 : np === 3 ? 2 : 3; /* ít người: một số tỉnh bị huỷ sẵn */
  const ring = shuffle([1, 2, 3, 4, 5, 6, 7, 8], rnd), rag = ring.slice(0, 3), pre = ring.slice(3, 3 + nPre);
  const toks = shuffle(TOKENS.slice(), rnd), tok = {}; for (let pr = 1; pr <= 8; pr++) tok[pr] = toks[pr - 1]; tok[0] = 'all';
  const s = { gid: Math.floor(rnd() * 1e9), seq: 0, opts: o, age: -1, phase: 'draft', round: 0, first: Math.floor(rnd() * np), turn: 0,
    rag, dead: pre.slice(), tok, pil: [], figs: [], battle: null, pend: null, pq: [],
    log: [], evs: [], evN: 0, lastBattle: null, winner: null, final: null,
    players: ps.map((p, i) => ({ id: p.id, name: p.name, isBot: !!p.isBot, cl: i, glory: 0, rage: 0, st: { rage: 0, axes: 0, horns: 0 }, hand: [], pack: [], picked: false, ups: { lead: null, war: null, ship: null, mon: [], clan: [] }, quests: [], passed: false, keep: undefined })) };
  let id = 0;
  for (let i = 0; i < np; i++) { s.figs.push({ id: id++, cl: i, k: 'L', at: 'R' }); for (let k = 0; k < 8; k++) s.figs.push({ id: id++, cl: i, k: 'W', at: 'R' }); s.figs.push({ id: id++, cl: i, k: 'S', at: 'R' }); }
  s.figN = id;
  log(s, `Ragnarök sẽ huỷ ${rag.map(p => PROV[p].n).join(' → ')}.${pre.length ? ` ${pre.map(p => PROV[p].n).join(', ')} đã bị huỷ từ đầu.` : ''}`);
  newAge(s, rnd);
  return s;
}
function newAge(s, rnd = Math.random) {
  s.age++; s.phase = 'draft'; s.round = 0; s.pil = []; s.battle = null; s.pend = null; s.pq = [];
  const deck = shuffle(cardsFor(s.age, s.players.length), rnd);
  for (const p of s.players) { p.pack = deck.splice(0, 8); p.picked = false; p.passed = false; p.quests = []; p.hand = []; }
  ev(s, { k: 'age', age: s.age }); log(s, `⚔️ Kỷ ${['I', 'II', 'III'][s.age]} bắt đầu – chọn bài.`);
}
function draftDone(s) {
  for (const p of s.players) p.picked = false;
  s.round++;
  if (s.round >= 6) { for (const p of s.players) p.pack = []; startAction(s); return; }
  const packs = s.players.map(p => p.pack);
  s.players.forEach((p, i) => { p.pack = packs[(i - 1 + packs.length) % packs.length]; }); /* chuyền xấp sang trái */
}
function startAction(s) {
  s.phase = 'action';
  for (const p of s.players) { p.rage = statV(p, 'rage'); p.passed = false; }
  s.turn = s.first; ev(s, { k: 'act' });
  log(s, '🔥 Pha hành động: mỗi lượt làm 1 việc, hết thịnh nộ hoặc bỏ lượt thì thôi.');
}
const canAct = p => !p.passed && p.rage > 0;
function nextTurn(s) {
  if (s.phase !== 'action' || s.battle || s.pend) return;
  const all = [1, 2, 3, 4, 5, 6, 7, 8, 0].filter(pr => alive(s, pr));
  if (all.every(pr => s.pil.includes(pr)) || !s.players.some(canAct)) { endAction(s); return; }
  const n = s.players.length;
  for (let k = 1; k <= n; k++) { const i = (s.turn + k) % n; if (canAct(s.players[i])) { s.turn = i; return; } }
  endAction(s);
}
function endAction(s) {
  s.phase = 'discard'; ev(s, { k: 'discard' });
  for (const p of s.players) { p.keep = p.hand.length ? undefined : null; }
  if (s.players.every(p => p.keep !== undefined)) endAge(s);
}
function endAge(s) {
  for (const p of s.players) { p.hand = p.keep != null ? [p.keep] : []; p.keep = undefined; }
  /* nhiệm vụ */
  for (const [pi, p] of s.players.entries()) for (const q of p.quests) {
    const c = CARD(q); let ok = false;
    if (c.q === 'D') ok = s.figs.filter(f => f.cl === pi && f.at === 'V').length >= 4;
    else if (c.q === 'W') ok = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(pr => alive(s, pr) && topOf(s, pr) === pi).length >= 2;
    else { const provs = c.q === 'Y' ? [0] : [1, 2, 3, 4, 5, 6, 7, 8].filter(pr => PROV[pr].r === c.q); ok = provs.some(pr => alive(s, pr) && topOf(s, pr) === pi); }
    ev(s, { k: 'quest', pi, card: q, ok });
    if (ok) { glory(s, pi, c.g * (up(p, 'throne') ? 2 : 1), 'quest'); inc(s, pi, lowest(p), 'quest'); log(s, `📜 ${nm(s, pi)} hoàn thành ${c.n}: +${c.g * (up(p, 'throne') ? 2 : 1)} vinh quang.`); }
  }
  for (const p of s.players) p.quests = [];
  /* Ragnarök */
  const rp = s.rag[s.age], victims = s.figs.filter(f => f.at === rp || (isF(f.at) && FJORD[+f.at.slice(1)].includes(rp)));
  for (const f of victims) { const p = s.players[f.cl]; glory(s, f.cl, RAG_GLORY[s.age] * (up(p, 'odininsp') ? 2 : 1), 'ragnarok'); kill(s, f, true); }
  s.dead.push(rp); ev(s, { k: 'ragnarok', prov: rp, n: victims.length });
  log(s, `🌋 Ragnarök nuốt chửng ${PROV[rp].n}${victims.length ? ` – ${victims.length} quân hy sinh vinh quang` : ''}.`);
  if (s.age >= 2) return finish(s);
  /* Valhalla trả quân */
  for (const f of s.figs.filter(f => f.at === 'V')) {
    f.at = 'R'; const p = s.players[f.cl];
    const g = (up(p, 'lokidomain') ? 1 : 0) + (up(p, 'eminence') ? 2 : 0) + (up(p, 'lokiwrath') ? 3 : 0);
    glory(s, f.cl, g, 'release');
  }
  s.first = (s.first + 1) % s.players.length;
  newAge(s);
}
function kill(s, f, rag) {
  if (isShip(f)) {
    const p = s.players[f.cl], g = (up(p, 'lokidragons') ? 4 : 0) + (up(p, 'firedragons') ? 8 : 0) + (up(p, 'eternal') ? 12 : 0);
    glory(s, f.cl, g, 'ship');
  }
  f.at = 'V'; ev(s, { k: 'die', f: f.id, rag: !!rag });
}
function destroy(s, f) { kill(s, f); return true; }
/* tộc mạnh nhất (không hoà) ở tỉnh, -1 nếu không có / hoà */
export function topOf(s, pr) {
  const list = present(s, pr), sc = s.players.map((_, pi) => strOf(s, pi, list, pr)), m = Math.max(...sc);
  if (m <= 0 || sc.filter(x => x === m).length > 1) return -1;
  return sc.indexOf(m);
}
function finish(s) {
  s.phase = 'ended'; s.pend = null; s.battle = null;
  s.final = s.players.map((p, pi) => {
    let st = 0;
    for (const k of ['rage', 'axes', 'horns']) st += p.st[k] === 5 ? 20 : p.st[k] >= 3 ? 10 : 0;
    const cq = up(p, 'conquest') ? 3 * boardN(s, pi) : 0;
    p.glory += st + cq;
    return { pi, id: p.id, base: p.glory - st - cq, st, cq, total: p.glory };
  }).sort((a, b) => b.total - a.total);
  const top = s.final[0].total;
  s.winner = s.final.filter(r => r.total === top).map(r => r.id);
  ev(s, { k: 'end' });
}

// ---------- hành động ----------
function placeFig(s, pi, f, to, free) {
  const p = s.players[pi];
  if (!free) p.rage -= invadeCost(s, pi, f);
  f.at = to; ev(s, { k: 'invade', pi, f: f.id, to });
  const c = f.k === 'M' ? monCard(f) : null;
  if (c && typeof to === 'number' && (c.k === 'troll' || c.k === 'firegiant')) {
    const vict = c.k === 'troll'
      ? s.figs.filter(x => x.at === to && x.cl !== pi && x.k === 'W')
      : present(s, to).filter(x => x.cl !== pi && x.k !== 'M');
    for (const x of vict) destroy(s, x);
    if (vict.length) log(s, `💥 ${c.n} của ${nm(s, pi)} diệt ${vict.length} quân địch ở ${PROV[to].n}.`);
  }
  /* Cứu Viện Frigga: thêm 1 chiến binh miễn phí */
  if (!free && up(p, 'succor') && boardN(s, pi) < statV(p, 'horns')) {
    const w = s.figs.find(x => x.cl === pi && x.k === 'W' && x.at === 'R');
    const dst = typeof to === 'number' ? to : FJORD[+to.slice(1)].find(pr => room(s, pr) > 0);
    if (w && dst != null && room(s, dst) > 0) { w.at = dst; ev(s, { k: 'invade', pi, f: w.id, to: dst, free: 1 }); }
  }
}
export function applyAction(s, pid, a, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  if (!a || typeof a !== 'object') return { ok: false, reason: 'Thao tác lạ.' };
  const pi = s.players.findIndex(p => p.id === pid), me = s.players[pi];
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const r = applyOne(s, pid, a);
  if (!r.ok) return r;
  s.seq++;
  return r;
}
function applyOne(s, pid, a) {
  const pi = s.players.findIndex(p => p.id === pid), me = s.players[pi];
  const no = reason => ({ ok: false, reason });
  if (s.phase === 'draft') {
    if (a.type !== 'draft' || me.picked) return no('Bạn chọn rồi.');
    const i = me.pack.indexOf(a.card);
    if (i < 0) return no('Lá không có trong xấp.');
    me.pack.splice(i, 1); me.hand.push(a.card); me.picked = true;
    if (s.players.every(p => p.picked)) draftDone(s);
    return { ok: true };
  }
  if (s.phase === 'discard') {
    if (a.type !== 'keep' || me.keep !== undefined) return no('Bạn chọn rồi.');
    if (a.card != null && !me.hand.includes(a.card)) return no('Lá không có trên tay.');
    me.keep = a.card == null ? null : a.card;
    if (s.players.every(p => p.keep !== undefined)) endAge(s);
    return { ok: true };
  }
  if (s.phase !== 'action') return no('Chưa tới lúc hành động.');
  /* chọn bài khi đánh nhau (cùng lúc, úp) */
  if (s.battle && s.battle.step === 'cards') {
    const b = s.battle;
    if (a.type !== 'bcard' || !b.parts.includes(pi) || b.cards[pi] !== undefined) return no('Chờ mọi người chọn bài.');
    if (a.card != null && !me.hand.includes(a.card)) return no('Lá không có trên tay.');
    b.cards[pi] = a.card == null ? null : a.card;
    if (a.card != null) me.hand.splice(me.hand.indexOf(a.card), 1);
    if (b.parts.every(x => b.cards[x] !== undefined)) resolve(s);
    return { ok: true };
  }
  if (s.pend) {
    const pd = s.pend;
    if (pd.pi !== pi) return no('Chờ người khác.');
    if (pd.k === 'call') {
      const ids = Array.isArray(a.figs) ? a.figs : [];
      if (a.type !== 'call' || ids.length > pd.cap || !ids.every(id => pd.opts.includes(id)) || new Set(ids).size !== ids.length) return no('Chọn quân ở tỉnh kề (tối đa ' + pd.cap + ').');
      for (const id of ids) { const f = s.figs[id]; f.at = s.battle.prov; }
      if (ids.length) { ev(s, { k: 'call', pi, n: ids.length, prov: s.battle.prov }); log(s, `📯 ${nm(s, pi)} gọi ${ids.length} quân vào ${PROV[s.battle.prov].n}.`); }
      s.pend = null; s.battle.ci++; callNext(s);
      return { ok: true };
    }
    if (pd.k === 'place') {
      if (a.type !== 'place') return no('Chưa chọn chỗ đặt quái vật.');
      s.pend = null;
      const f = s.figs[pd.f];
      if (a.to != null) {
        if (!invadeSpots(s, pi, f).includes(a.to)) return no('Chỗ đó không vào được.');
        placeFig(s, pi, f, a.to, true);
      }
      afterAct(s, pi);
      return { ok: true };
    }
    if (pd.k === 'hammer') {
      if (a.type !== 'hammer') return no('Chưa chọn chỗ dời thủ lĩnh.');
      s.pend = null;
      if (a.to != null && pd.opts.includes(a.to)) {
        const L = s.figs.find(f => f.cl === pi && f.k === 'L' && f.at === pd.from);
        if (L) { L.at = a.to; ev(s, { k: 'march', pi, from: pd.from, to: a.to, n: 1 }); }
      }
      flowOn(s, pd.next);
      return { ok: true };
    }
    if (pd.k === 'tdom') {
      if (a.type !== 'tdom') return no('Chưa trả lời.');
      s.pend = null;
      if (a.yes && me.rage >= 2 && !s.pil.includes(pd.prov)) { me.rage -= 2; startPillage(s, pi, pd.prov); return { ok: true }; }
      afterAct(s, pi);
      return { ok: true };
    }
    return no('Chờ xử lý.');
  }
  if (s.battle) return no('Đang đánh nhau.');
  if (s.turn !== pi) return no('Chưa tới lượt bạn.');
  if (!canAct(me)) return no('Bạn hết thịnh nộ.');
  if (a.type === 'pass') {
    me.passed = true; me.rage = 0; ev(s, { k: 'pass', pi });
    log(s, `💤 ${nm(s, pi)} bỏ lượt.`);
    nextTurn(s);
    return { ok: true };
  }
  if (a.type === 'invade') {
    const f = s.figs[a.fig];
    if (!f || f.cl !== pi) return no('Quân lạ.');
    if (!(f.at === 'R' || (f.at === 'V' && up(me, 'friggadomain')))) return no('Quân này không ở hậu phương.');
    if (boardN(s, pi) >= statV(me, 'horns')) return no('Đủ số quân tù và cho phép rồi.');
    const cost = invadeCost(s, pi, f);
    if (cost > me.rage) return no('Không đủ thịnh nộ.');
    if (!invadeSpots(s, pi, f).includes(a.to)) return no('Chỗ đó không vào được.');
    placeFig(s, pi, f, a.to);
    log(s, `⚔️ ${nm(s, pi)} xuất ${f.k === 'M' ? monCard(f).n : KIND[f.k]} vào ${typeof a.to === 'number' ? PROV[a.to].n : 'vịnh'}.`);
    if (up(me, 'thorsdomain') && typeof a.to === 'number' && me.rage >= 2 && !s.pil.includes(a.to) && a.to !== 0) { s.pend = { k: 'tdom', pi, prov: a.to }; return { ok: true }; }
    afterAct(s, pi);
    return { ok: true };
  }
  if (a.type === 'march') {
    if (me.rage < 1) return no('Không đủ thịnh nộ.');
    const ids = Array.isArray(a.figs) ? a.figs : [];
    if (!ids.length) return no('Chọn quân để đi.');
    const fs = ids.map(id => s.figs[id]);
    if (fs.some(f => !f || f.cl !== pi || f.at !== a.from || isShip(f)) || new Set(ids).size !== ids.length) return no('Quân không đi được.');
    if (a.to === a.from || typeof a.to !== 'number' || !adj(a.from, a.to) || room(s, a.to) < fs.length) return no('Tỉnh đó không đi được (chỉ sang tỉnh kề, cần đủ làng trống).');
    me.rage--;
    for (const f of fs) f.at = a.to;
    ev(s, { k: 'march', pi, from: a.from, to: a.to, n: fs.length });
    log(s, `🥾 ${nm(s, pi)} hành quân ${fs.length} quân ${PROV[a.from].n} → ${PROV[a.to].n}.`);
    afterAct(s, pi);
    return { ok: true };
  }
  if (a.type === 'upgrade') {
    const c = a.card;
    if (!me.hand.includes(c) || CARD(c).t !== 'U') return no('Lá nâng cấp không có trên tay.');
    const cost = upCost(s, pi, c);
    if (cost > me.rage) return no('Không đủ thịnh nộ.');
    me.rage -= cost; me.hand.splice(me.hand.indexOf(c), 1);
    const cd = CARD(c);
    if (cd.s === 'mon') {
      if (me.ups.mon.length >= 2) {
        const old = me.ups.mon.shift();
        const of = s.figs.find(f => f.cl === pi && f.k === 'M' && f.m != null && CARD(f.m).k === old);
        if (of) of.at = 'X';
      }
      me.ups.mon.push(cd.k);
      const f = { id: s.figN++, cl: pi, k: 'M', m: c, at: 'R' };
      s.figs.push(f);
      ev(s, { k: 'upgrade', pi, card: c });
      log(s, `✨ ${nm(s, pi)} triệu hồi ${cd.n}.`);
      if (boardN(s, pi) < statV(me, 'horns') && invadeSpots(s, pi, f).length) { s.pend = { k: 'place', pi, f: f.id }; return { ok: true }; }
    } else if (cd.s === 'clan') {
      if (me.ups.clan.length >= 3) me.ups.clan.shift();
      me.ups.clan.push(cd.k);
      ev(s, { k: 'upgrade', pi, card: c });
      log(s, `✨ ${nm(s, pi)} nâng cấp ${cd.n}.`);
    } else {
      me.ups[cd.s] = cd.k;
      ev(s, { k: 'upgrade', pi, card: c });
      log(s, `✨ ${nm(s, pi)} nâng cấp ${cd.n}.`);
    }
    afterAct(s, pi);
    return { ok: true };
  }
  if (a.type === 'quest') {
    const c = a.card;
    if (!me.hand.includes(c) || CARD(c).t !== 'Q') return no('Lá nhiệm vụ không có trên tay.');
    me.hand.splice(me.hand.indexOf(c), 1);
    me.quests.push(c);
    ev(s, { k: 'questc', pi });
    log(s, `📜 ${nm(s, pi)} nhận 1 nhiệm vụ (úp).`);
    afterAct(s, pi);
    return { ok: true };
  }
  if (a.type === 'pillage') {
    const pr = a.prov;
    if (!(pr >= 0 && pr <= 8) || !alive(s, pr)) return no('Tỉnh đó không cướp được.');
    const again = s.pil.includes(pr);
    if (again && !(up(me, 'challenge') && me.rage >= 2)) return no('Tỉnh này bị cướp rồi.');
    if (!present(s, pr).some(f => f.cl === pi)) return no('Phải có quân ở tỉnh (hoặc thuyền ở vịnh kề).');
    if (again) me.rage -= 2;
    startPillage(s, pi, pr);
    return { ok: true };
  }
  if (a.type === 'sac') {
    if (!up(me, 'sacrifice')) return no('Cần lá Hiến Tế Frigga.');
    const ids = a.figs || [];
    if (ids.length !== 2 || ids[0] === ids[1] || ids.some(id => !s.figs[id] || s.figs[id].cl !== pi || !onBoard(s.figs[id]))) return no('Chọn 2 quân của bạn trên bản đồ.');
    for (const id of ids) kill(s, s.figs[id]);
    inc(s, pi, lowest(me), 'sac');
    log(s, `🩸 ${nm(s, pi)} hiến tế 2 quân.`);
    afterAct(s, pi);
    return { ok: true };
  }
  return no('Thao tác lạ.');
}
function afterAct(s, pi) { s.turn = pi; nextTurn(s); }
function flowOn(s, by) {
  while (s.pq && s.pq.length) {
    const q = s.pq.shift();
    s.pend = q;
    return;
  }
  s.turn = by; nextTurn(s);
}

// ---------- cướp bóc + đánh nhau ----------
function startPillage(s, pi, pr) {
  s.battle = { prov: pr, by: pi, step: 'call', order: s.players.map((_, k) => (pi + k) % s.players.length), ci: 0, cards: {} };
  ev(s, { k: 'pillage', pi, prov: pr });
  log(s, `🔥 ${nm(s, pi)} cướp bóc ${PROV[pr].n}!`);
  callNext(s);
}
function callNext(s) {
  const b = s.battle;
  while (b.ci < b.order.length) {
    const pi = b.order[b.ci], cap = room(s, b.prov);
    const opts = s.figs.filter(f => f.cl === pi && typeof f.at === 'number' && f.at !== b.prov && adj(f.at, b.prov) && !isShip(f)).map(f => f.id);
    if (cap > 0 && opts.length) { s.pend = { k: 'call', pi, opts, cap: Math.min(cap, 99) }; return; }
    b.ci++;
  }
  const parts = s.players.map((_, pi) => pi).filter(pi => present(s, b.prov).some(f => f.cl === pi));
  b.parts = parts;
  if (parts.length <= 1) { b.step = 'done'; settle(s, parts[0] != null ? parts[0] : -1, {}, []); return; }
  b.step = 'cards';
  for (const x of parts) if (!s.players[x].hand.length) b.cards[x] = null;
  if (parts.every(x => b.cards[x] !== undefined)) resolve(s);
}
function resolve(s) {
  const b = s.battle, pr = b.prov, parts = b.parts, cards = b.cards;
  const cd = pi => cards[pi] != null ? CARD(cards[pi]) : null;
  const P = pi => s.players[pi];
  const prim = parts.filter(pi => cd(pi) && cd(pi).k === 'primacy');
  const textOk = pi => !prim.some(x => x !== pi);
  const watcher = parts.find(pi => cd(pi) && cd(pi).k === 'watch' && textOk(pi));
  const bstr = pi => {
    const c = cd(pi);
    if (!c) return 0;
    if (c.t === 'B') return c.k === 'sight' ? 0 : c.str;
    if (c.t === 'Q') return up(P(pi), 'tyrswrath') ? 5 : up(P(pi), 'tyrsdomain') ? 3 : 0;
    return 0;
  };
  let cancelled = false, watchG = 0;
  if (watcher != null) { cancelled = true; watchG = parts.reduce((a, pi) => a + bstr(pi), 0); }
  const eff = pi => !cancelled && cd(pi) && textOk(pi) ? cd(pi).k : null;
  const dead = [];
  const die = f => { if (f.at === 'V') return; dead.push(f); };
  for (const pi of parts) if (eff(pi) === 'odinsmite') for (const o of parts) if (o !== pi) { const w = s.figs.find(f => f.cl === o && f.at === pr && f.k === 'W' && !dead.includes(f)); if (w) die(w); }
  if (parts.some(pi => eff(pi) === 'tide')) for (const o of parts) {
    const mine = present(s, pr).filter(f => f.cl === o && !dead.includes(f)).sort((x, y) => strOf(s, o, [y], pr) - strOf(s, o, [x], pr));
    for (const f of mine.slice(1)) die(f);
  }
  const preK = dead.filter(f => destroy(s, f));
  const list = present(s, pr);
  const sc = {};
  for (const pi of parts) {
    let card = cancelled ? 0 : bstr(pi);
    if (!cancelled && eff(pi) === 'sight') card = Math.max(0, ...parts.filter(o => o !== pi).map(o => cd(o) && cd(o).t === 'B' && cd(o).k !== 'sight' ? cd(o).str : 0));
    sc[pi] = strOf(s, pi, list, pr) + card;
  }
  const m = Math.max(...parts.map(pi => sc[pi])), tops = parts.filter(pi => sc[pi] === m), w = tops.length === 1 ? tops[0] : -1;
  if (watcher != null) glory(s, watcher, watchG, 'watch');
  b.res = { sc, cards: { ...cards }, w, watch: watcher != null ? watcher : null };
  settle(s, w, sc, parts, preK, eff);
}
function settle(s, w, sc, parts, preK = [], eff = () => null) {
  const b = s.battle, pr = b.prov, P = pi => s.players[pi], fight = parts.length >= 2;
  const losers = w < 0 ? parts : parts.filter(pi => pi !== w);
  const valkHere = pi => present(s, pr).some(f => f.cl === pi && f.k === 'M' && monCard(f).k === 'valkyrie');
  const leaderHere = present(s, pr).some(f => f.cl === b.by && f.k === 'L');
  const frostHere = present(s, pr).some(f => f.cl === b.by && f.k === 'M' && monCard(f).k === 'frostgiant');
  const leaderAt = (s.figs.find(f => f.cl === b.by && f.k === 'L' && f.at === pr) || {}).at;
  let died = []; const killed = {};
  for (const pi of losers) {
    const p = P(pi);
    for (const f of present(s, pr).filter(f => f.cl === pi)) {
      if (f.k === 'M' && monCard(f).k === 'volur' && pr !== 0 && alive(s, 0)) { f.at = 0; ev(s, { k: 'retreat', f: f.id }); continue; }
      if (up(p, 'protection') && p.rage >= 1 && (f.k === 'L' || f.k === 'M')) { p.rage--; ev(s, { k: 'saved', pi, f: f.id }); continue; }
      if (destroy(s, f)) { died.push(f); killed[pi] = (killed[pi] || 0) + 1; }
    }
  }
  const allDead = preK.concat(died), total = allDead.length;
  for (const pi of parts) {
    const enemyLost = died.filter(f => f.cl !== pi).length;
    if (up(P(pi), 'thorsglory') && enemyLost >= 2) glory(s, pi, 2, 'thorsglory');
    if (valkHere(pi) && pi === w) glory(s, pi, 2 * enemyLost, 'valkyrie');
    if (eff(pi) === 'judgement') glory(s, pi, 2 * total, 'judgement');
  }
  let next = null;
  if (w >= 0) {
    const p = P(w);
    glory(s, w, statV(p, 'axes'), 'battle');
    if (eff(w) === 'hammer') glory(s, w, 3, 'hammer');
    if (eff(w) === 'oath') inc(s, w, lowest(p), 'oath');
    if (eff(w) === 'ascension') { p.rage += 3; glory(s, w, 3, 'ascension'); }
    if (w === b.by) {
      const t = s.tok[pr], times = frostHere ? 2 : 1;
      for (let k = 0; k < times; k++) {
        if (t === 'glory') glory(s, w, 5, 'token');
        else if (t === 'all') { inc(s, w, 'rage', 'token'); inc(s, w, 'axes', 'token'); inc(s, w, 'horns', 'token'); }
        else inc(s, w, t, 'token');
      }
      if (!s.pil.includes(pr)) s.pil.push(pr);
      if (eff(w) === 'grace') inc(s, w, lowest(p, t), 'grace');
      if (leaderHere) {
        if (up(p, 'axeslord')) inc(s, w, lowest(p), 'lead');
        if (up(p, 'spears')) { inc(s, w, 'rage', 'lead'); inc(s, w, 'axes', 'lead'); inc(s, w, 'horns', 'lead'); }
      }
      if (leaderHere && leaderAt === pr && up(p, 'hammers')) {
        const opts = [1, 2, 3, 4, 5, 6, 7, 8, 0].filter(x => x !== pr && adj(x, pr) && room(s, x) > 0);
        if (opts.length) next = { k: 'hammer', pi: w, from: pr, opts, next: b.by };
      }
    }
    for (const l of losers) {
      if (eff(l) === 'trickery' && p.rage > 0) { p.rage--; P(l).rage++; }
      if (eff(l) === 'backstab') { const g = Math.min(2, p.glory); p.glory -= g; glory(s, l, g, 'backstab'); }
      if (eff(l) === 'poison' && b.cards && b.cards[w] != null) { P(l).hand.push(b.cards[w]); b.cards[w] = null; }
    }
    if (b.cards && b.cards[w] != null && up(p, 'prowess') && p.rage >= 2) { p.rage--; p.hand.push(b.cards[w]); }
  }
  for (const pi of losers) if (b.cards && b.cards[pi] != null) P(pi).hand.push(b.cards[pi]);
  for (const pi of losers) if (up(P(pi), 'lokiblessing') && room(s, pr) > 0 && boardN(s, pi) < statV(P(pi), 'horns')) {
    const wf = s.figs.find(f => f.cl === pi && f.k === 'W' && f.at === 'R');
    if (wf) { wf.at = pr; ev(s, { k: 'invade', pi, f: wf.id, to: pr, free: 1 }); }
  }
  ev(s, { k: 'battle', prov: pr, by: b.by, w, sc, cards: b.res ? b.res.cards : {}, died: total, parts, watch: b.res ? b.res.watch : null });
  log(s, w < 0 ? `⚔️ Hoà ở ${PROV[pr].n} – mọi bên đều chết.` : `🏆 ${nm(s, w)} thắng trận ở ${PROV[pr].n}${w === b.by ? ' và cướp được chiến lợi phẩm' : ''}.`);
  s.lastBattle = { id: s.evN, prov: pr, by: b.by, w, sc, cards: b.res ? b.res.cards : {}, parts, died: total, watch: b.res ? b.res.watch : null };
  const by = b.by;
  s.battle = null;
  s.pq = [];
  if (next) s.pq.push(next);
  flowOn(s, by);
}

export function actors(s) {
  if (s.phase === 'draft') return s.players.filter(p => !p.picked).map(p => p.id);
  if (s.phase === 'discard') return s.players.filter(p => p.keep === undefined).map(p => p.id);
  if (s.phase !== 'action') return [];
  if (s.pend) return [s.players[s.pend.pi].id];
  if (s.battle && s.battle.step === 'cards') {
    const b = s.battle;
    return b.parts.filter(pi => b.cards[pi] === undefined).map(pi => s.players[pi].id);
  }
  return [s.players[s.turn].id];
}
/* Mỗi người chỉ thấy tay bài / xấp / nhiệm vụ của mình; bài đánh trận giữ kín tới lúc lật. */
export function viewFor(s, pid) {
  const me = s.players.findIndex(p => p.id === pid), end = s.phase === 'ended';
  const b = s.battle;
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, age: s.age, round: s.round, turn: s.turn, first: s.first, solo: s.players.filter(p => !p.isBot).length <= 1,
    rag: s.rag, dead: s.dead, tok: s.tok, pil: s.pil, figs: s.figs,
    battle: b ? { prov: b.prov, by: b.by, step: b.step, parts: b.parts || null, done: b.parts ? b.parts.filter(pi => b.cards[pi] !== undefined) : [] } : null,
    pend: s.pend || null, last: s.lastBattle || null, evs: s.evs, evN: s.evN, log: s.log.slice(-14), me: me >= 0 ? me : null,
    acts: actors(s), final: s.final, winner: s.winner,
    players: s.players.map((p, i) => ({
      id: p.id, name: p.name, isBot: p.isBot, cl: p.cl, glory: p.glory, rage: p.rage, st: p.st, ups: p.ups,
      passed: p.passed, picked: p.picked, kept: p.keep !== undefined,
      handN: p.hand.length, questN: p.quests.length,
      hand: i === me ? p.hand : null, pack: i === me ? p.pack : null, quests: i === me || end ? p.quests : null,
    })),
  };
}
