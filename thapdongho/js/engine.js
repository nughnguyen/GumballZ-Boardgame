// 🕰️ Đêm Tháp Đồng Hồ — bản Trouble Brewing (Blood on the Clocktower).
// Luật thuần túy, không đụng tới trình duyệt. Máy làm quản trò: chia vai,
// gọi từng vai vào ban đêm, đưa thông tin riêng cho từng người, rồi ban ngày
// cả thị trấn đề cử – bỏ phiếu – xử tử. Người chết vẫn được nói và giữ 1 phiếu ma.
// Phe Thiện thắng khi Quỷ chết; phe Ác thắng khi chỉ còn 2 người sống.
// (Vai trò + luật theo bản Trouble Brewing gốc; phần mềm viết lại từ đầu.)
let rand = Math.random;
export function setRandom(fn) { rand = fn; }
const pick = a => a[Math.floor(rand() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const MINP = 5, MAXP = 12, NIGHT_MIN = 7000, VOTE_MS = 16000, RAVEN_MS = 25000;
export const LEVEL_NAME = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };

// team: town = Dân làng · out = Ngoại đạo · min = Tay sai · dem = Quỷ
export const ROLES = {
  washerwoman: { t: 'town', n: 'Thợ giặt', e: '🧺', d: 'Đêm đầu: biết 1 trong 2 người là một vai Dân làng cụ thể.' },
  librarian:   { t: 'town', n: 'Thủ thư', e: '📚', d: 'Đêm đầu: biết 1 trong 2 người là một vai Ngoại đạo cụ thể (hoặc không có Ngoại đạo).' },
  investigator:{ t: 'town', n: 'Điều tra viên', e: '🔎', d: 'Đêm đầu: biết 1 trong 2 người là một vai Tay sai cụ thể.' },
  chef:        { t: 'town', n: 'Đầu bếp', e: '🍳', d: 'Đêm đầu: biết có bao nhiêu cặp người phe Ác ngồi cạnh nhau.' },
  empath:      { t: 'town', n: 'Người thấu cảm', e: '💗', d: 'Mỗi đêm: biết 2 người sống ngồi cạnh mình có mấy người phe Ác (0, 1, 2).' },
  fortune:     { t: 'town', n: 'Thầy bói', e: '🔮', d: 'Mỗi đêm: chọn 2 người, biết có Quỷ trong đó không. Có 1 người Thiện bị "nhìn nhầm" thành Quỷ.' },
  undertaker:  { t: 'town', n: 'Người lo hậu sự', e: '⚰️', d: 'Mỗi đêm (trừ đêm đầu): biết vai của người bị xử tử hôm nay.' },
  monk:        { t: 'town', n: 'Thầy tu', e: '🙏', d: 'Mỗi đêm (trừ đêm đầu): chọn 1 người khác, Quỷ giết họ đêm nay không được.' },
  ravenkeeper: { t: 'town', n: 'Người nuôi quạ', e: '🐦‍⬛', d: 'Nếu chết trong đêm: được chọn 1 người và biết vai của họ.' },
  virgin:      { t: 'town', n: 'Trinh nữ', e: '🕊️', d: 'Lần đầu bị đề cử: nếu người đề cử là Dân làng thì người đó bị xử tử ngay.' },
  slayer:      { t: 'town', n: 'Thợ săn quỷ', e: '🏹', d: 'Một lần cả ván, ban ngày: chỉ 1 người – nếu là Quỷ thì Quỷ chết.' },
  soldier:     { t: 'town', n: 'Người lính', e: '🛡️', d: 'Quỷ không giết được bạn.' },
  mayor:       { t: 'town', n: 'Thị trưởng', e: '🎩', d: 'Còn 3 người mà ngày đó không xử tử ai thì phe Thiện thắng. Bị giết đêm thì có thể người khác chết thay.' },
  butler:      { t: 'out', n: 'Quản gia', e: '🤵', d: 'Mỗi đêm chọn 1 chủ nhân. Hôm sau chỉ được bỏ phiếu đồng ý nếu chủ nhân cũng đồng ý.' },
  drunk:       { t: 'out', n: 'Kẻ say', e: '🍺', d: 'Bạn tưởng mình là một vai Dân làng nhưng thật ra say khướt: khả năng không chạy, thông tin có thể sai.' },
  recluse:     { t: 'out', n: 'Kẻ ẩn dật', e: '🧟', d: 'Có thể bị nhìn nhầm là phe Ác, là Tay sai hay Quỷ – kể cả khi đã chết.' },
  saint:       { t: 'out', n: 'Thánh nhân', e: '😇', d: 'Nếu bạn bị xử tử, phe Thiện thua.' },
  poisoner:    { t: 'min', n: 'Kẻ đầu độc', e: '🧪', d: 'Mỗi đêm: đầu độc 1 người tới tối hôm sau – khả năng của họ không chạy, thông tin có thể sai.' },
  spy:         { t: 'min', n: 'Gián điệp', e: '🕵️', d: 'Mỗi đêm được xem sổ quản trò (vai của mọi người). Có thể bị nhìn nhầm là phe Thiện.' },
  scarlet:     { t: 'min', n: 'Người đàn bà áo đỏ', e: '💃', d: 'Còn từ 5 người sống trở lên mà Quỷ chết thì bạn thành Quỷ.' },
  baron:       { t: 'min', n: 'Nam tước', e: '🎖️', d: 'Ván có bạn thì thêm 2 Ngoại đạo (bớt 2 Dân làng).' },
  imp:         { t: 'dem', n: 'Tiểu quỷ', e: '😈', d: 'Mỗi đêm (trừ đêm đầu): giết 1 người. Tự giết mình thì 1 Tay sai thành Tiểu quỷ.' },
};
export const TEAM = { town: 'Dân làng', out: 'Ngoại đạo', min: 'Tay sai', dem: 'Quỷ' };
export const TEAM_SIDE = { town: 'good', out: 'good', min: 'evil', dem: 'evil' };
const byTeam = t => Object.keys(ROLES).filter(k => ROLES[k].t === t);
// [Dân làng, Ngoại đạo, Tay sai] theo số người — luôn có đúng 1 Quỷ.
export const SETUP = { 5: [3, 0, 1], 6: [3, 1, 1], 7: [5, 0, 1], 8: [5, 1, 1], 9: [5, 2, 1], 10: [7, 0, 2], 11: [7, 1, 2], 12: [7, 2, 2] };
export const DEFAULT_OPTS = { day: 300, night: 45, level: 2 };
export const CHOICES = { day: [180, 300, 480, 600], night: [30, 45, 60], level: [1, 2, 3] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(v);
export const isEvil = p => ROLES[p.role].t === 'min' || ROLES[p.role].t === 'dem';
export const isGood = p => !isEvil(p);
const living = s => s.players.filter(p => p.alive);
const findP = (s, id) => s.players.find(p => p.id === id);
const fx = (s, o) => { s.fx.push({ id: ++s.fxId, ...o }); if (s.fx.length > 40) s.fx.splice(0, s.fx.length - 40); };
const say = (s, o) => { s.log.push({ day: s.day, ...o }); if (s.log.length > 80) s.log.shift(); };
const note = (s, p, text, data) => { p.notes.push({ at: s.day ? 'Ngày ' + s.day : 'Đêm ' + s.night, text, ...(data ? { data } : {}) }); };
// Vai người đó TƯỞNG mình là (Kẻ say tưởng mình là vai Dân làng giả).
const faceOf = p => p.role === 'drunk' ? p.fake : p.role;
// Khả năng có chạy không: say hoặc trúng độc thì không.
const sober = (s, p) => p.role !== 'drunk' && s.poison !== p.id;
// Người này "trông như" phe Ác / Quỷ / thuộc nhóm nào — Kẻ ẩn dật và Gián điệp có thể bị nhìn nhầm.
const looksEvil = p => p.role === 'recluse' ? rand() < .5 : p.role === 'spy' ? rand() < .6 : isEvil(p);
const looksDemon = (s, p) => p.role === 'imp' || (p.role === 'recluse' && rand() < .4) || p.id === s.herring;
const looksTeam = (p, t) => {
  if (ROLES[p.role].t === t) return !(p.role === 'spy' && rand() < .3);
  if (p.role === 'recluse' && (t === 'min' || t === 'dem')) return rand() < .5;
  if (p.role === 'spy' && (t === 'town' || t === 'out')) return rand() < .3;
  return false;
};
const neighbours = (s, p) => {
  const all = s.players, i = all.indexOf(p), n = all.length, out = [];
  for (let k = 1; k < n && out.length < 1; k++) { const q = all[(i + k) % n]; if (q.alive && q !== p) out.push(q); }
  for (let k = 1; k < n && out.length < 2; k++) { const q = all[(i - k + n) % n]; if (q.alive && q !== p && !out.includes(q)) out.push(q); }
  return out;
};

export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = opts[k];
  const ps = players.slice(0, MAXP), n = ps.length;
  const [tN, oN, mN] = SETUP[Math.max(MINP, Math.min(MAXP, n))];
  const mins = shuffle(byTeam('min')).slice(0, mN);
  let townsN = tN, outsN = oN;
  if (mins.includes('baron')) { townsN -= 2; outsN += 2; } // Nam tước: +2 Ngoại đạo, −2 Dân làng
  const outs = shuffle(byTeam('out')).slice(0, outsN);
  const towns = shuffle(byTeam('town')).slice(0, townsN);
  const roles = shuffle([...towns, ...outs, ...mins, 'imp']);
  const s = { gid: Math.random().toString(36).slice(2, 8), seq: 0, opts: o, phase: 'night', night: 1, day: 0,
    fx: [], fxId: 0, log: [], winner: null, side: null, why: '', deadline: 0, dayEnd: 0, hard: 0, t0: 0,
    poison: null, protect: null, herring: null, bluffs: [], noms: [], nomd: [], block: null, blockV: 0,
    vote: null, lastVote: null, slain: false, executed: null, ready: [], dawnDead: [], raven: null,
    players: ps.map((p, i) => ({ id: p.id, name: p.name, isBot: !!p.isBot, level: p.level || o.level || 2,
      role: roles[i], fake: null, alive: true, ghost: true, notes: [], pick: null, need: null,
      used: false, master: null, claim: null, sus: {} })) };
  // Kẻ say tưởng mình là 1 vai Dân làng không có trong ván.
  const townNotIn = byTeam('town').filter(k => !roles.includes(k));
  for (const p of s.players) if (p.role === 'drunk') p.fake = pick(townNotIn);
  // 1 người Thiện (không phải Thầy bói) bị Thầy bói "nhìn nhầm" thành Quỷ.
  const goods = s.players.filter(isGood);
  const herringPool = goods.filter(p => p.role !== 'fortune');
  s.herring = pick(herringPool.length ? herringPool : goods).id;
  s.bluffs = shuffle([...byTeam('town'), ...byTeam('out')].filter(k => !roles.includes(k) && !s.players.some(p => p.fake === k))).slice(0, 3);
  // Phe Ác biết nhau (từ 7 người trở lên) + 3 vai giả để đóng kịch.
  const evil = s.players.filter(isEvil), dem = s.players.find(p => p.role === 'imp');
  const bluffTxt = s.bluffs.map(k => ROLES[k].e + ' ' + ROLES[k].n).join(', ');
  if (n >= 7) {
    for (const p of evil) if (p !== dem)
      note(s, p, `😈 Quỷ là <@${dem.id}>.${evil.length > 2 ? ` Tay sai khác: ${evil.filter(q => q !== p && q !== dem).map(q => `<@${q.id}>`).join(', ')}.` : ''}`);
    note(s, dem, `Tay sai của bạn: ${evil.filter(q => q !== dem).map(q => `<@${q.id}>`).join(', ')}. 3 vai không có trong ván để giả làm: ${bluffTxt}.`);
  } else {
    note(s, dem, `Ván ít người nên phe Ác không biết nhau. 3 vai không có trong ván để giả làm: ${bluffTxt}.`);
  }
  beginNight(s);
  return s;
}

// Đêm nay ai phải chọn gì (theo vai họ tưởng mình là).
function nightNeed(s, p) {
  if (!p.alive) return null;
  const r = faceOf(p), first = s.night === 1;
  if (r === 'poisoner') return { k: 'poison', n: 1 };
  if (r === 'monk' && !first) return { k: 'protect', n: 1, other: true };
  if (r === 'imp' && !first) return { k: 'kill', n: 1 };
  if (r === 'fortune') return { k: 'fortune', n: 2 };
  if (r === 'butler') return { k: 'master', n: 1, other: true };
  return null;
}
function beginNight(s) {
  s.phase = 'night'; s.vote = null; s.ready = []; s.protect = null;
  if (s.night > 1) s.poison = null; // độc hết hạn vào đêm sau
  for (const p of s.players) { p.need = nightNeed(s, p); p.pick = null; }
  s.t0 = Date.now(); s.deadline = s.t0 + NIGHT_MIN; s.hard = s.t0 + s.opts.night * 1000;
  fx(s, { t: 'night', n: s.night });
}
const nightPending = s => s.players.filter(p => p.need && !p.pick);
function maybeEndNight(s, force) {
  if (s.phase !== 'night') return;
  if (nightPending(s).length && !force) { if (Date.now() >= s.deadline - 300) s.deadline = s.hard; return; }
  if (Date.now() < s.t0 + NIGHT_MIN - 300 && !force) return;
  for (const p of nightPending(s)) p.pick = autoPick(s, p);
  resolveNight(s);
}
function autoPick(s, p) {
  const pool = shuffle(living(s).filter(q => !(p.need.other && q === p)).map(q => q.id));
  return pool.slice(0, p.need.n);
}
function die(s, p, how, deadList) {
  if (!p.alive) return;
  p.alive = false; if (how === 'night') p.nk = true;
  if (deadList) deadList.push(p);
  fx(s, { t: 'die', who: p.id, how });
  // Quỷ chết mà còn ≥5 người sống: Người đàn bà áo đỏ lên làm Quỷ.
  if (p.role === 'imp') {
    const sw = s.players.find(q => q.alive && q.role === 'scarlet' && s.poison !== q.id);
    if (sw && living(s).length + 1 >= 5) { sw.role = 'imp'; note(s, sw, '💃 Quỷ vừa chết – <b>bạn đã thành Tiểu quỷ</b>.'); }
  }
}
function resolveNight(s) {
  const first = s.night === 1, dead = [];
  const actorWith = r => s.players.find(p => p.alive && faceOf(p) === r && p.pick);
  // 1. Kẻ đầu độc chọn nạn nhân trước (độc có hiệu lực ngay đêm nay).
  const poisoner = s.players.find(p => p.alive && p.role === 'poisoner' && p.pick);
  if (poisoner && s.poison !== poisoner.id) s.poison = poisoner.pick[0];
  // 2. Thầy tu che chở.
  const monk = actorWith('monk');
  if (monk && sober(s, monk)) s.protect = monk.pick[0];
  // 3. Quản gia chọn chủ nhân cho ngày mai.
  const butler = s.players.find(p => p.alive && faceOf(p) === 'butler' && p.pick);
  if (butler) butler.master = butler.pick[0];
  // 4. Quỷ giết.
  const imp = s.players.find(p => p.alive && p.role === 'imp' && p.pick);
  if (imp && !first && s.poison !== imp.id) {
    let target = findP(s, imp.pick[0]);
    if (target === imp) {
      // Tự sát: 1 Tay sai (ưu tiên Người đàn bà áo đỏ) thành Quỷ mới.
      die(s, imp, 'night', dead);
      const heir = shuffle(living(s).filter(q => ROLES[q.role].t === 'min'))
        .sort((a, b) => (b.role === 'scarlet') - (a.role === 'scarlet'))[0];
      if (heir) { heir.role = 'imp'; note(s, heir, '😈 Tiểu quỷ đã tự sát và truyền ngôi: <b>bạn giờ là Tiểu quỷ</b>.'); }
    } else if (target && target.alive && s.protect !== target.id && !(target.role === 'soldier' && sober(s, target))) {
      // Thị trưởng bị giết: 50% người khác chết thay.
      if (target.role === 'mayor' && sober(s, target) && rand() < .5) {
        const alt = living(s).filter(q => q !== target && q !== imp);
        if (alt.length) target = pick(alt);
      }
      if (s.protect !== target.id && !(target.role === 'soldier' && sober(s, target))) die(s, target, 'night', dead);
    }
  }
  // 5. Thông tin riêng cho từng vai.
  for (const p of s.players) {
    if (!p.alive) continue;
    const r = faceOf(p), ok = sober(s, p);
    if (first && (r === 'washerwoman' || r === 'librarian' || r === 'investigator'))
      infoPair(s, p, r === 'washerwoman' ? 'town' : r === 'librarian' ? 'out' : 'min', ok);
    if (first && r === 'chef') {
      const all = s.players; let c = 0;
      for (let i = 0; i < all.length; i++) if (looksEvil(all[i]) && looksEvil(all[(i + 1) % all.length])) c++;
      if (!ok) c = Math.max(0, c + pick([-1, 1, 1, 2]));
      note(s, p, `🍳 Có <b>${c}</b> cặp người phe Ác ngồi cạnh nhau.`, { k: 'chef', n: c });
    }
    if (r === 'empath') {
      const nb = neighbours(s, p);
      let c = nb.filter(looksEvil).length;
      if (!ok) c = pick([0, 1, 2].filter(x => x !== c));
      note(s, p, `💗 Hai người sống cạnh bạn (${nb.map(q => `<@${q.id}>`).join(', ')}) có <b>${c}</b> người phe Ác.`, { ids: nb.map(q => q.id), k: c ? 'evil' : 'clear', w: c ? c / nb.length : .6 });
    }
    if (r === 'fortune' && p.pick) {
      const [a, b] = p.pick.map(id => findP(s, id));
      let yes = looksDemon(s, a) || looksDemon(s, b);
      if (!ok) yes = rand() < .5;
      note(s, p, `🔮 <@${a.id}> và <@${b.id}>: ${yes ? '<b>CÓ</b> Quỷ trong hai người này' : '<b>không</b> có Quỷ'}.`, { ids: [a.id, b.id], k: yes ? 'evil' : 'clear', w: yes ? .9 : .7 });
    }
    if (r === 'undertaker' && !first && s.executed) {
      const x = findP(s, s.executed);
      const rr = ok ? (x.role === 'recluse' && rand() < .4 ? pick(['imp', ...byTeam('min')]) : x.role) : pick(Object.keys(ROLES));
      note(s, p, `⚰️ Người bị xử tử hôm qua (<@${x.id}>) là <b>${ROLES[rr].e} ${ROLES[rr].n}</b>.`, { ids: [x.id], k: 'role', role: rr });
    }
    if (r === 'spy' && ok)
      note(s, p, '🕵️ Sổ quản trò: ' + s.players.map(q => `<@${q.id}> ${ROLES[q.role].e}${q.role === 'drunk' ? `(tưởng ${ROLES[q.fake].n})` : ''}${s.poison === q.id ? '🧪' : ''}${q.alive ? '' : '☠️'}`).join(' · '));
  }
  s.executed = null;
  s.dawnDead = dead.map(p => p.id);
  if (checkWin(s)) return;
  // Người nuôi quạ chết trong đêm: được soi 1 người trước khi trời sáng.
  const rk = dead.find(p => faceOf(p) === 'ravenkeeper');
  if (rk) {
    s.phase = 'raven'; s.raven = rk.id;
    rk.need = { k: 'raven', n: 1 }; rk.pick = null;
    s.deadline = Date.now() + RAVEN_MS;
    return;
  }
  dawn(s);
}
// Đêm đầu: "A hoặc B là vai X" — 1 người đúng, 1 người ngẫu nhiên.
function infoPair(s, p, team, ok) {
  const roleName = ROLES[faceOf(p)].n;
  const others = s.players.filter(q => q !== p);
  if (!ok) {
    const fakeRole = pick(byTeam(team === 'min' ? 'min' : team));
    const two = shuffle([...others]).slice(0, 2);
    return note(s, p, `${ROLES[faceOf(p)].e} <@${two[0].id}> hoặc <@${two[1].id}> là <b>${ROLES[fakeRole].e} ${ROLES[fakeRole].n}</b>.`, { ids: two.map(q => q.id), k: team === 'min' ? 'evil' : 'good', w: .5 });
  }
  const cands = others.filter(q => looksTeam(q, team));
  if (!cands.length) return note(s, p, team === 'out' ? '📚 Ván này <b>không có</b> Ngoại đạo nào.' : `${ROLES[faceOf(p)].e} Không thấy ai.`);
  const x = pick(cands), y = pick(others.filter(q => q !== x));
  const role = ROLES[x.role].t === team ? x.role : pick(byTeam(team));
  const two = shuffle([x, y]);
  note(s, p, `${ROLES[faceOf(p)].e} <@${two[0].id}> hoặc <@${two[1].id}> là <b>${ROLES[role].e} ${ROLES[role].n}</b>.`, { ids: two.map(q => q.id), k: team === 'min' ? 'evil' : 'good', w: .5 });
}
function dawn(s) {
  s.phase = 'day'; s.day++; s.noms = []; s.nomd = []; s.block = null; s.blockV = 0;
  s.ready = []; s.vote = null;
  const d = s.dawnDead || [];
  say(s, { t: 'dawn', dead: d }); fx(s, { t: 'dawn', dead: d }); s.dawnDead = [];
  s.deadline = s.dayEnd = Date.now() + s.opts.day * 1000;
  checkWin(s);
}
function checkWin(s) {
  if (s.phase === 'ended') return true;
  const al = living(s);
  let side = null;
  if (!s.players.some(p => p.alive && p.role === 'imp')) side = 'good';
  else if (al.length <= 2) side = 'evil';
  if (!side) return false;
  return end(s, side);
}
function end(s, side, why) {
  s.side = side; s.why = why || ''; s.phase = 'ended'; s.deadline = 0;
  s.winner = s.players.filter(p => side === 'good' ? isGood(p) : isEvil(p)).map(p => p.id);
  fx(s, { t: 'win', side });
  return true;
}
function endDay(s) {
  const x = s.block ? findP(s, s.block) : null;
  if (x) {
    say(s, { t: 'exec', who: x.id }); s.executed = x.id; die(s, x, 'exec');
    if (x.role === 'saint' && s.poison !== x.id) return end(s, 'evil', 'saint');
  } else {
    say(s, { t: 'noexec' });
    const m = s.players.find(p => p.alive && p.role === 'mayor' && s.poison !== p.id);
    if (m && living(s).length === 3) return end(s, 'good', 'mayor');
  }
  if (checkWin(s)) return;
  s.night++; beginNight(s);
}
const voters = s => s.players.filter(p => p.alive || p.ghost);
function closeVote(s) {
  const V = s.vote; if (!V) return;
  const need = Math.ceil(living(s).length / 2);
  let yes = 0;
  for (const p of voters(s)) {
    let y = !!V.v[p.id];
    // Quản gia chỉ được bỏ phiếu đồng ý nếu chủ nhân cũng đồng ý.
    if (y && faceOf(p) === 'butler' && p.role !== 'drunk' && s.poison !== p.id && p.master && !V.v[p.master]) y = false;
    if (y) { yes++; if (!p.alive) p.ghost = false; } // dùng phiếu ma
  }
  V.yes = yes; V.need = need; V.done = true;
  if (yes >= need && yes > s.blockV) { s.block = V.nominee; s.blockV = yes; }
  else if (yes >= need && yes === s.blockV) s.block = null; // hòa phiếu cao nhất: hủy
  say(s, { t: 'vote', by: V.by, nominee: V.nominee, yes, need, ids: voters(s).filter(p => V.v[p.id]).map(p => p.id) });
  s.lastVote = V; s.vote = null; s.phase = 'day';
  s.deadline = Math.max(s.dayEnd, Date.now() + 15000);
}
function ravenResolve(s, r) {
  const t = findP(s, r.pick[0]);
  const rr = sober(s, r) ? (t.role === 'recluse' && rand() < .4 ? pick(['imp', ...byTeam('min')]) : t.role) : pick(Object.keys(ROLES));
  note(s, r, `🐦‍⬛ Quạ báo: <@${t.id}> là <b>${ROLES[rr].e} ${ROLES[rr].n}</b>.`, { ids: [t.id], k: 'role', role: rr });
  r.need = null; s.raven = null;
  dawn(s);
}

export function applyAction(s, pid, a) {
  if (!a || typeof a !== 'object') return { ok: false };
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã xong.' };
  const me = findP(s, pid);
  if (a.type === 'timeout') {
    if (!me || !s.deadline || Date.now() < s.deadline - 300) return { ok: false };
    s.seq++;
    if (s.phase === 'night') { if (Date.now() >= s.hard - 300) maybeEndNight(s, true); else maybeEndNight(s); }
    else if (s.phase === 'raven') { const r = findP(s, s.raven); r.pick = autoPick(s, r); ravenResolve(s, r); }
    else if (s.phase === 'vote') closeVote(s);
    else if (s.phase === 'day') endDay(s);
    return { ok: true };
  }
  if (!me) return { ok: false, reason: 'Bạn đang xem.' };
  if (a.type === 'pick') {
    if (!(s.phase === 'night' || s.phase === 'raven') || !me.need || me.pick) return { ok: false, reason: 'Không phải lúc chọn.' };
    const ids = [...new Set(a.ids || [])];
    if (ids.length !== me.need.n) return { ok: false, reason: `Chọn ${me.need.n} người.` };
    if (!ids.every(id => { const q = findP(s, id); return q && (q.alive || me.need.k === 'raven') && !(me.need.other && q === me); }))
      return { ok: false, reason: 'Chọn người hợp lệ.' };
    s.seq++; me.pick = ids;
    if (s.phase === 'raven') { ravenResolve(s, me); return { ok: true }; }
    maybeEndNight(s);
    return { ok: true };
  }
  if (a.type === 'claim') {
    // Tự nhận vai ban ngày (thông tin có cấu trúc để bot khác đọc).
    if (s.phase !== 'day' || (me.claim && me.claim.day === s.day)) return { ok: false };
    s.seq++;
    me.claim = { day: s.day, role: a.role || null, text: String(a.text || '').slice(0, 300), about: Array.isArray(a.about) ? a.about.slice(0, 6) : [] };
    say(s, { t: 'claim', by: pid, role: a.role, text: me.claim.text });
    return { ok: true };
  }
  if (a.type === 'nominate') {
    if (s.phase !== 'day') return { ok: false, reason: 'Chỉ đề cử ban ngày.' };
    if (!me.alive) return { ok: false, reason: 'Người chết không đề cử được.' };
    if (s.noms.includes(pid)) return { ok: false, reason: 'Hôm nay bạn đã đề cử rồi.' };
    const t = findP(s, a.target);
    if (!t || !t.alive) return { ok: false, reason: 'Chọn người còn sống.' };
    if (s.nomd.includes(t.id)) return { ok: false, reason: 'Người này hôm nay đã bị đề cử.' };
    s.seq++; s.noms.push(pid); s.nomd.push(t.id);
    fx(s, { t: 'nom', by: pid, to: t.id });
    // Trinh nữ: lần đầu bị đề cử, người đề cử là Dân làng thì người đó chết ngay.
    if (t.role === 'virgin' && !t.used) {
      t.used = true;
      if (s.poison !== t.id && looksTeam(me, 'town')) {
        say(s, { t: 'virgin', by: pid, to: t.id });
        s.block = null; s.executed = me.id; die(s, me, 'exec');
        if (checkWin(s)) return { ok: true };
        s.night++; beginNight(s);
        return { ok: true };
      }
    }
    s.phase = 'vote'; s.vote = { by: pid, nominee: t.id, v: {}, t0: Date.now() };
    s.deadline = Date.now() + VOTE_MS;
    return { ok: true };
  }
  if (a.type === 'vote') {
    if (s.phase !== 'vote') return { ok: false };
    if (!me.alive && !me.ghost) return { ok: false, reason: 'Bạn đã dùng phiếu ma rồi.' };
    s.seq++; s.vote.v[pid] = !!a.yes;
    if (voters(s).every(p => p.id in s.vote.v)) closeVote(s);
    return { ok: true };
  }
  if (a.type === 'slay') {
    if (s.phase !== 'day' || !me.alive || faceOf(me) !== 'slayer' || me.used) return { ok: false, reason: 'Không dùng được.' };
    const t = findP(s, a.target);
    if (!t || !t.alive) return { ok: false };
    s.seq++; me.used = true;
    const hit = sober(s, me) && (t.role === 'imp' || (t.role === 'recluse' && rand() < .4));
    say(s, { t: 'slay', by: pid, to: t.id, hit });
    if (hit) { die(s, t, 'slay'); checkWin(s); }
    return { ok: true };
  }
  if (a.type === 'ready') {
    if (s.phase !== 'day' || !me.alive) return { ok: false };
    s.seq++;
    if (s.ready.includes(pid)) s.ready = s.ready.filter(x => x !== pid);
    else s.ready.push(pid);
    if (living(s).every(p => s.ready.includes(p.id))) endDay(s);
    return { ok: true };
  }
  return { ok: false };
}

export function actors(s) {
  if (s.phase === 'night' || s.phase === 'raven') return s.players.filter(p => p.need && !p.pick).map(p => p.id);
  if (s.phase === 'vote') return voters(s).filter(p => !(p.id in s.vote.v)).map(p => p.id);
  if (s.phase === 'day') return s.players.filter(p => p.isBot && p.alive && !s.ready.includes(p.id)).map(p => p.id);
  return [];
}

export function viewFor(s, pid) {
  const me = findP(s, pid), end = s.phase === 'ended';
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: s.opts, night: s.night, day: s.day,
    left: s.deadline ? Math.max(0, s.deadline - Date.now()) : -1,
    winner: s.winner, side: s.side, why: s.why, fx: s.fx.slice(-16), log: s.log.slice(-40),
    solo: s.players.filter(p => !p.isBot).length <= 1,
    noms: s.noms, nomd: s.nomd, block: s.block, blockV: s.blockV, ready: s.ready,
    vote: s.vote ? { by: s.vote.by, nominee: s.vote.nominee, v: s.vote.v } : null,
    lastVote: s.lastVote ? { by: s.lastVote.by, nominee: s.lastVote.nominee, yes: s.lastVote.yes, need: s.lastVote.need } : null,
    need: Math.ceil(living(s).length / 2),
    setup: SETUP[Math.max(MINP, Math.min(MAXP, s.players.length))],
    me: me ? { id: pid, role: end ? me.role : faceOf(me),
      team: me.role === 'drunk' && !end ? 'town' : ROLES[me.role].t,
      alive: me.alive, ghost: me.ghost, notes: me.notes,
      need: (s.phase === 'night' || s.phase === 'raven') && me.need && !me.pick ? me.need : null,
      picked: me.pick, used: me.used } : null,
    players: s.players.map(p => ({ id: p.id, name: p.name, isBot: p.isBot, alive: p.alive, ghost: p.ghost,
      claim: p.claim ? p.claim.role : null,
      role: end ? p.role : null, fake: end ? p.fake : null, poisoned: end && s.poison === p.id })),
  };
}
