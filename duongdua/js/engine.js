// 🏁 Đường Đua Kỳ Ảo – luật chơi (thuần logic, chạy ở máy chủ phòng).
// Bốc tay đua (bốc rắn, mỗi người 4 con) → 4 chặng: mỗi chặng ai cũng chọn kín 1 tay đua
// chưa dùng → lần lượt tung xúc xắc. Khả năng tự kích hoạt (không phải chọn gì).
// Hai tay đua về đích là hết chặng: nhất 4 điểm, nhì 2 điểm. Sau 4 chặng ai nhiều điểm nhất thắng.
// Mỗi lượt ghi danh sách sự kiện s.ev (id tăng dần) để giao diện diễn lại từng bước nhảy.
import { RACERS, RACER, LEN, SQ, TRACKS, RACES, HAND, PTS } from './racers.js?v=1';
export { RACERS, RACER, LEN, SQ, TRACKS, RACES, HAND, PTS };

export const DEFAULT_OPTS = { draft: 'snake', botLevel: 'vua' };
export const CHOICES = { draft: ['snake', 'random'], botLevel: ['de', 'vua', 'kho'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
/* thời lượng diễn từng loại sự kiện (ms) – giao diện dùng đúng số này để bot chờ diễn xong mới đi */
export const DUR = { turn: 250, roll: 900, hop: 190, back: 480, swap: 700, abil: 1150, sq: 520, fin: 1300, end: 600 };
const MAX_TURNS = 400;

let _rnd = Math.random;
export function setRandom(fn) { _rnd = fn || Math.random; }
const rnd = n => 1 + Math.floor(_rnd() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(_rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function createGame(players, opts) {
  const o = { ...DEFAULT_OPTS, ...opts };
  if (players.length < 2) throw new Error('Cần ít nhất 2 người.');
  if (players.length > 5) throw new Error('Tối đa 5 người.');
  const s = {
    gid: Math.random().toString(36).slice(2, 9), seq: 0, opts: o, phase: 'draft',
    players: players.map((p, i) => ({
      id: p.id, name: p.name, local: !!p.local, isBot: !!p.isBot,
      level: p.level || o.botLevel || 'vua',
      col: i, score: 0, golds: 0, silvers: 0, hand: [], used: [], pick: null, ready: false,
    })),
    draft: null, race: null, results: [], ev: [], evId: 0, dur: 0, winner: [], log: [],
  };
  const n = s.players.length, start = Math.floor(_rnd() * n);
  const base = [...Array(n)].map((_, i) => (start + i) % n);
  // thứ tự bốc rắn: vòng lẻ xuôi, vòng chẵn ngược (1-2-3-3-2-1…)
  const order = [];
  for (let r = 0; r < HAND; r++) order.push(...(r % 2 ? base.slice().reverse() : base));
  s.draft = { pool: RACERS.map(r => r.id), order, at: 0 };
  if (o.draft === 'random') {
    const pool = shuffle(RACERS.map(r => r.id));
    for (const i of order) s.players[i].hand.push(pool.pop());
    s.draft.pool = pool; s.draft.at = order.length;
    startPick(s);
  }
  return s;
}
const pOf = (s, id) => s.players.find(p => p.id === id);
const emit = (s, e) => {
  e.id = ++s.evId; s.ev.push(e); s.dur += DUR[e.t] || 0;
  if (e.t === 'hop' || e.t === 'back') s.dur += Math.max(0, Math.abs(e.to - e.from) - 1) * (e.t === 'hop' ? DUR.hop : 60);
};

function startPick(s) {
  s.phase = 'pick';
  for (const p of s.players) { p.pick = null; p.ready = false; }
  const no = s.results.length + 1;
  s.log.push(`🏁 Chặng ${no}: ${TRACKS[(no - 1) % TRACKS.length].name} – mọi người chọn tay đua.`);
}
function startRace(s) {
  const no = s.results.length + 1, n = s.players.length, first = (no - 1) % n;
  const runners = s.players.map((p, i) => ({ rid: p.pick, pi: i, pos: p.pick === 'ga' ? 4 : 0, fin: 0, sw: false }));
  for (const p of s.players) p.used.push(p.pick);
  const order = [...Array(n)].map((_, i) => (first + i) % n);
  s.race = { no, track: (no - 1) % TRACKS.length, runners, order, turn: 0, places: 0, slime: null, turns: 0, last: null };
  s.phase = 'race'; s.ev = []; s.dur = 0;
  emit(s, { t: 'start', no });
  for (const r of runners) if (r.rid === 'ga') emit(s, { t: 'abil', ri: runners.indexOf(r), say: RACER.ga.say });
}
const curRunner = s => s.race.runners[s.race.order[s.race.turn]];
const say = (s, r, txt) => emit(s, { t: 'abil', ri: s.race.runners.indexOf(r), say: txt || RACER[r.rid].say });

function finish(s, r) {
  const R = s.race;
  r.pos = LEN; r.fin = ++R.places;
  emit(s, { t: 'fin', ri: R.runners.indexOf(r), place: r.fin });
}
/* đi tới d ô (không tính vượt mặt) */
function fwd(s, r, d) {
  if (r.fin || d <= 0) return;
  const from = r.pos, to = Math.min(LEN, from + d);
  r.pos = to;
  emit(s, { t: 'hop', ri: s.race.runners.indexOf(r), from, to });
  if (to >= LEN) finish(s, r);
}
/* lùi d ô – Mèo miễn nhiễm mọi lần lùi */
function back(s, r, d) {
  if (r.fin || d <= 0) return false;
  const ri = s.race.runners.indexOf(r);
  if (r.rid === 'meo') { emit(s, { t: 'abil', ri, say: RACER.meo.say }); return false; }
  const from = r.pos, to = Math.max(0, from - d);
  if (to === from) return false;
  r.pos = to;
  emit(s, { t: 'back', ri, from, to });
  return true;
}

function takeTurn(s) {
  const R = s.race, r = curRunner(s), ri = R.runners.indexOf(r), id = r.rid;
  R.turns++; s.ev = []; s.dur = 0;
  emit(s, { t: 'turn', ri });
  const others = () => R.runners.filter(o => o !== r && !o.fin);
  let bonus = 0;
  // khả năng đầu lượt
  if (id === 'cao' && others().some(o => o.pos > r.pos && o.pos <= r.pos + 2)) { bonus += 2; say(s, r); }
  if (id === 'cong' && others().length && others().every(o => o.pos > r.pos)) { bonus += 3; say(s, r); }
  let n, dice;
  if (id === 'hama') {
    n = 4; dice = [4];
    emit(s, { t: 'roll', ri, d: dice, n, fixed: true });
    say(s, r);
  } else {
    const d1 = rnd(6); dice = [d1]; n = d1;
    if (id === 'cu') { const d2 = rnd(6); dice.push(d2); n = Math.min(5, Math.max(d1, d2)); }
    if (id === 'heo' && d1 === 6) { const d2 = rnd(6); dice.push(d2); n = 6 + d2; }
    emit(s, { t: 'roll', ri, d: dice, n });
    if (id === 'cu' || (id === 'heo' && d1 === 6)) say(s, r, id === 'cu' ? `Mắt cú chọn ${n}!` : `Lăn tròn! ${d1} + ${dice[1]} = ${n}`);
    // Sóc: tung 1 thì đổi chỗ với người dẫn đầu (một lần mỗi chặng, Mèo không bị đổi)
    if (id === 'soc' && d1 === 1 && !r.sw) {
      const lead = others().filter(o => o.pos > r.pos).sort((a, b) => b.pos - a.pos)[0];
      if (lead) {
        r.sw = true; say(s, r);
        if (lead.rid === 'meo') say(s, lead, 'Đổi cái gì mà đổi!');
        else {
          const a = r.pos; r.pos = lead.pos; lead.pos = a;
          emit(s, { t: 'swap', a: ri, b: R.runners.indexOf(lead), pa: r.pos, pb: lead.pos });
        }
        return endTurn(s);
      }
    }
    if (id === 'tho' && LEN - r.pos <= 10) { n += 2; say(s, r); }
    if (id === 'rua' && d1 <= 3) { n += 1; say(s, r); }
    if (id === 'gau' && d1 <= 2) { n = 4; say(s, r); }
    if (id === 'bao') {
      if (d1 >= 5) { n += 2; say(s, r); }
      else if (d1 <= 2) { n = 0; say(s, r, 'Hụt hơi… đứng nghỉ'); }
    }
  }
  if (id === 'oc' && dice[0] % 2) { bonus += 1; say(s, r, 'Số lẻ, trườn thêm 1 ô~'); }
  const total = n + bonus;
  if (total <= 0) return endTurn(s);
  // bước chính: nhảy tới, ghi lại ai bị vượt qua
  const p0 = r.pos, p1 = Math.min(LEN, p0 + total);
  const passed = others().filter(o => o.pos > p0 && o.pos < p1);
  r.pos = p1;
  emit(s, { t: 'hop', ri, from: p0, to: p1 });
  if (id === 'oc' && p0 > 0) R.slime = p0;
  if (p1 >= LEN) finish(s, r);
  // khả năng khi vượt mặt / bị vượt
  if (!r.fin && id === 'ech' && passed.length) {
    const b = Math.min(3, passed.length);
    say(s, r, `Nhảy qua ${b} bạn! +${b}`);
    fwd(s, r, b);
  }
  for (const o of passed) if (o.rid === 'chuot' && !o.fin) { say(s, o); fwd(s, o, 1); }
  const nh = passed.find(o => o.rid === 'nhim');
  if (nh && !r.fin) { say(s, nh); back(s, r, 2); }
  // khả năng khi dừng chung ô
  if (!r.fin) {
    const there = others().filter(o => o.pos === r.pos && o.pos > 0);
    if (id === 'voi' && there.length) { say(s, r); for (const o of there) back(s, o, 3); fwd(s, r, 1); }
    else if (id !== 'khi' && there.some(o => o.rid === 'khi')) {
      const k = there.find(o => o.rid === 'khi');
      say(s, k);
      if (back(s, r, 2)) fwd(s, k, 1);
    }
    if (id === 'de' && there.length && !r.fin) { say(s, r); fwd(s, r, 3); }
  }
  // ô đặc biệt
  if (!r.fin) {
    const k = TRACKS[R.track].sq[r.pos];
    if (k) {
      emit(s, { t: 'sq', ri, k });
      if (k === 'bun' && id === 'vit') { say(s, r); fwd(s, r, 3); }
      else if (SQ[k].d > 0) fwd(s, r, SQ[k].d);
      else back(s, r, -SQ[k].d);
    }
  }
  // vệt nhớt của Ốc Sên
  if (!r.fin && R.slime != null && r.pos === R.slime && id !== 'oc') {
    const oc = R.runners.find(o => o.rid === 'oc');
    if (oc) say(s, oc);
    back(s, r, 2);
  }
  return endTurn(s);
}
function endTurn(s) {
  const R = s.race, n = R.runners.length, done = R.runners.filter(r => r.fin).length;
  if (done >= Math.min(2, n) || R.turns >= MAX_TURNS || done >= n) return endRace(s);
  for (let k = 1; k <= n; k++) {
    const t = (R.turn + k) % n;
    if (!R.runners[R.order[t]].fin) { R.turn = t; break; }
  }
}
function endRace(s) {
  const R = s.race;
  // quá số lượt (hiếm): xếp hạng phần còn lại theo vị trí
  const rest = R.runners.filter(r => !r.fin).sort((a, b) => b.pos - a.pos);
  for (const r of rest) if (R.places < 2) r.fin = ++R.places;
  const res = {
    no: R.no, track: R.track,
    rows: R.runners.map(r => ({
      pid: s.players[r.pi].id, rid: r.rid, fin: r.fin, pos: r.pos,
      pts: r.fin && r.fin <= PTS.length ? PTS[r.fin - 1] : 0,
    })),
  };
  for (const row of res.rows) {
    const p = pOf(s, row.pid);
    p.score += row.pts;
    if (row.fin === 1) p.golds++;
    if (row.fin === 2) p.silvers++;
  }
  s.results.push(res);
  const w = res.rows.filter(x => x.fin).sort((a, b) => a.fin - b.fin)
    .map(x => `${s.players.find(p => p.id === x.pid).name.replace(' 🤖', '')} (${RACER[x.rid].name}) hạng ${x.fin}`);
  s.log.push(`🏆 Hết chặng ${R.no}: ${w.join(', ')}.`);
  emit(s, { t: 'end' });
  s.phase = 'raceEnd';
  for (const p of s.players) p.ready = false;
}
function afterRaceEnd(s) {
  if (s.results.length >= RACES) {
    s.phase = 'ended'; s.race = null;
    const key = p => p.score * 100 + p.golds * 10 + p.silvers;
    const top = Math.max(...s.players.map(key));
    s.winner = s.players.filter(p => key(p) === top).map(p => p.id);
    return;
  }
  s.race = null; s.ev = [];
  startPick(s);
}

export function applyAction(s, pid, a) {
  if (!a || s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  const p = pOf(s, pid);
  if (!p) return { ok: false, reason: 'Bạn đang xem thôi.' };
  if (a.type === 'draft') {
    if (s.phase !== 'draft') return { ok: false };
    if (s.players[s.draft.order[s.draft.at]] !== p) return { ok: false, reason: 'Chưa tới lượt bạn bốc.' };
    if (!s.draft.pool.includes(a.rid)) return { ok: false, reason: 'Tay đua này đã có người bốc.' };
    s.draft.pool = s.draft.pool.filter(x => x !== a.rid);
    p.hand.push(a.rid); s.draft.at++;
    s.draft.last = { pid, rid: a.rid };
    if (s.draft.at >= s.draft.order.length) startPick(s);
  } else if (a.type === 'pick') {
    if (s.phase !== 'pick') return { ok: false };
    if (!p.hand.includes(a.rid) || p.used.includes(a.rid)) return { ok: false, reason: 'Tay đua này không dùng được.' };
    p.pick = a.rid;
    if (s.players.every(q => q.pick)) startRace(s);
  } else if (a.type === 'roll') {
    if (s.phase !== 'race') return { ok: false };
    if (s.players[curRunner(s).pi] !== p) return { ok: false, reason: 'Chưa tới lượt bạn.' };
    takeTurn(s);
  } else if (a.type === 'next') {
    if (s.phase !== 'raceEnd') return { ok: false };
    p.ready = true;
    if (s.players.every(q => q.ready)) afterRaceEnd(s);
  } else return { ok: false };
  s.seq++;
  return { ok: true };
}

export function actors(s) {
  if (s.phase === 'draft') return [s.players[s.draft.order[s.draft.at]].id];
  if (s.phase === 'pick') return s.players.filter(p => !p.pick).map(p => p.id);
  if (s.phase === 'race') return [s.players[curRunner(s).pi].id];
  if (s.phase === 'raceEnd') return s.players.filter(p => !p.ready).map(p => p.id);
  return [];
}
/* người xem / người khác không thấy tay đua người ta vừa chọn kín (chỉ thấy "đã chọn") */
export function viewFor(s, pid) {
  const v = JSON.parse(JSON.stringify(s));
  if (s.phase === 'pick') for (const p of v.players) if (p.id !== pid) { p.picked = !!p.pick; p.pick = null; }
  v.me = pid;
  v.solo = s.players.filter(p =>!p.isBot).length <= 1;
  v.cur = s.phase === 'race' ? s.players[curRunner(s).pi].id : null;
  return v;
}
