// 🗂️ Hồ Sơ Phá Án – luật chơi escape-room, thuần logic (chạy được bằng Node).
// Mỗi vụ: tài liệu chia theo chặng, ổ khoá mã chặn bớt tài liệu, mỗi chặng 1 câu hỏi
// (pick / who / text) + nộp 1 tài liệu chứng minh. Điểm bắt đầu 1000, sai bị trừ,
// gợi ý 3 mức KHÔNG bao giờ chứa đáp án. Chế độ Thám tử (hard): mọi tài liệu lên
// bàn từ đầu, câu "who" phải gõ tên, nộp chứng minh phải đúng CẶP, sai mã khoá bị
// khoá 30 giây, gợi ý tối đa 2 mức. Timer: đếm ngược 60 phút (tùy chọn).
import { CASES, caseById } from './cases.js?v=1';

export { CASES, caseById };
export const START = 1000, PEN = { lock: 20, ans: 100, proof: 50, hint: 100 }, LOCK_WAIT = 30, TIMER = 3600;

/* chuẩn hoá chuỗi để so đáp án: bỏ dấu, thường hoá đ, chỉ giữ chữ + số */
export const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]/g, '');

export const docOf = (C, id) => C.docs.find(d => d.id === id);
export const lockOf = (C, id) => C.docs.find(d => d.lock && d.id === id);
/* tài liệu nằm sau ổ khoá nào (ổ khoá mở ra nó) */
export const behind = (C, id) => C.docs.find(d => d.lock && d.lock.opens.includes(id));

export function newRun(C, o = {}) {
  return { v: 1, cid: C.id, hard: !!o.hard, timer: o.timer ? TIMER : 0, score: START,
    stage: 0, sub: 'ans', open: [], read: [], pin: [], shared: [], tries: {}, hints: {}, lh: {},
    cd: {}, wrong: 0, done: false, lost: false, t0: Date.now(), t1: 0, stars: 0, log: [] };
}
const pay = (r, p, why) => { r.score = Math.max(0, r.score - p); r.log.push([why, -p]); };

/* tài liệu đang nhìn thấy: đúng chặng (hoặc hard: tất cả từ đầu) và đã mở khoá chặn nó */
export function visibleDocs(C, r) {
  return C.docs.filter(d => (r.hard || (d.stage || 0) <= r.stage) && (!behind(C, d.id) || r.open.includes(behind(C, d.id).id)));
}
export const isOpen = (r, id) => r.open.includes(id);
export const lockWait = (r, id) => { const t = ((r.cd || {})[id] || 0) - Date.now(); return t > 0 ? Math.ceil(t / 1000) : 0; };

/* 🔒 thử mã khoá */
export function tryLock(C, r, id, code) {
  const L = lockOf(C, id);
  if (!L || r.done || r.open.includes(id) || (!r.hard && (L.stage || 0) > r.stage)) return { ok: false };
  const w = lockWait(r, id);
  if (w) return { ok: true, right: false, wait: w };
  if (L.lock.ans.some(a => norm(a) === norm(code))) { r.open.push(id); return { ok: true, right: true, opens: L.lock.opens }; }
  r.tries[id] = (r.tries[id] || 0) + 1; r.wrong++; pay(r, PEN.lock, 'lock');
  if (r.hard) r.cd[id] = Date.now() + LOCK_WAIT * 1000;
  return { ok: true, right: false };
}

/* 💡 gợi ý cho ổ khoá: tối đa 2 mức (hard: 1 mức) */
export function lockHint(C, r, id) {
  const L = lockOf(C, id);
  if (!L || r.done) return { none: true };
  const lv = (r.lh[id] || 0) + 1;
  if (lv > (r.hard ? 1 : L.lock.hint.length)) return { none: true };
  r.lh[id] = lv; pay(r, PEN.hint, 'hint');
  return { lv, t: L.lock.hint[lv - 1] };
}

export const stageOf = (C, r) => C.stages[r.stage];
export const needPair = (r, S) => !!(r.hard && S.proof2 && S.proof2.length);

/* trả lời câu của chặng: pick = chỉ số, who = mã người (hard: gõ tên), text = chữ gõ */
export function answer(C, r, a) {
  if (r.done || r.sub !== 'ans') return { ok: false };
  const S = stageOf(C, r);
  if (!S) return { ok: false };
  const right = S.kind === 'text' ? S.ans.some(x => norm(x) === norm(a))
    : S.kind === 'who' && typeof a === 'string' && r.hard ? nameOk(C, S.ok, a)
    : S.kind === 'who' ? a === S.ok
    : a === S.ok;
  if (right) { r.sub = 'proof'; return { ok: true, right: true }; }
  r.wrong++; pay(r, PEN.ans, 'ans');
  return { ok: true, right: false };
}

/* nộp tài liệu chứng minh cho chặng (hard: phải nộp đúng CẶP) */
export function proof(C, r, id) {
  if (r.done || r.sub !== 'proof') return { ok: false };
  const S = stageOf(C, r);
  if (!S) return { ok: false };
  const ids = Array.isArray(id) ? id : [id];
  if (!ids.length || !ids.every(x => visibleDocs(C, r).some(d => d.id === x))) return { ok: false };
  const good = needPair(r, S)
    ? ids.length === 2 && S.proof2.some(p => p.every(x => ids.includes(x)))
    : S.proof.includes(ids[0]);
  if (!good) { r.wrong++; pay(r, PEN.proof, 'proof'); return { ok: true, right: false }; }
  r.stage++; r.sub = 'ans';
  if (r.stage >= C.stages.length) {
    r.done = true; r.t1 = Date.now();
    r.stars = r.score >= 850 ? 3 : r.score >= 600 ? 2 : 1;
  }
  return { ok: true, right: true, done: r.done };
}

/* 💡 gợi ý 3 mức cho chặng hiện tại (hard: tối đa 2 mức) */
export function hint(C, r) {
  if (r.done) return null;
  const S = stageOf(C, r);
  if (!S) return null;
  const lv = (r.hints[r.stage] || 0) + 1;
  if (lv > S.hint.length) return { none: true };
  if (r.hard && lv > 2) return { none: true };
  r.hints[r.stage] = lv; pay(r, PEN.hint, 'hint');
  return { lv, t: S.hint[lv - 1] };
}

export const elapsed = r => Math.floor(((r.t1 || Date.now()) - r.t0) / 1000);
export const clock = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
export const timeLeft = r => r.timer ? Math.max(0, r.timer - elapsed(r)) : null;
export const timeUp = r => !!(r.timer && !r.done && elapsed(r) >= r.timer);
export const hintMax = (r, S) => r.hard ? Math.min(2, S.hint.length) : S.hint.length;

/* chế độ Thám tử: gõ tên người – nhận họ tên đủ, tên gọi (chữ cuối) hoặc hai chữ cuối */
export function nameOk(C, id, a) {
  const s = C.sus.find(x => x.id === id);
  if (!s) return false;
  const w = s.n.replace(/^(bà|ông|anh|chị|cô)\s+/i, '').split(/\s+/), v = norm(a);
  return [w.join(''), w.slice(-1).join(''), w.slice(-2).join('')].some(x => norm(x) === v);
}

/* 🧩 chế độ Chia hồ sơ (online): tài liệu tổng quan / ổ khoá giữ chung, tài liệu manh
   mối chia đều theo từng chặng & từng ổ khoá cho các máy trong phòng */
export const SHARED_KINDS = new Set(['cv', 'ds', 'lock']);
export function splitDocs(C, playerIds = []) {
  if (!C || !Array.isArray(playerIds) || playerIds.length <= 1) return {};
  const groups = new Map();
  for (const d of C.docs) {
    if (d.lock || SHARED_KINDS.has(d.k)) continue;
    const bh = behind(C, d.id), key = `${d.stage || 0}:${bh ? bh.id : ''}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(d.id);
  }
  const owners = {};
  let offset = 0;
  for (const [, list] of [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    list.forEach((id, i) => { owners[id] = playerIds[(i + offset) % playerIds.length]; });
    offset = (offset + list.length) % playerIds.length;
  }
  return owners;
}
export function canRead(C, r, id, pid, owners) {
  if (!owners || !owners[id] || !pid || r.done) return true;
  if (owners[id] === pid) return true;
  return !!(r.shared && r.shared.includes(id));
}

/* ---------- kiểm tra tính hợp lệ của một vụ (dùng cho test + main.js lúc tải) ---------- */
export function validateCase(C) {
  const errs = [];
  if (!C || typeof C.id !== 'string' || !C.id) errs.push('thiếu id');
  if (!C || !Array.isArray(C.stages) || !C.stages.length) errs.push('không có stages');
  if (!C || !Array.isArray(C.docs) || !C.docs.length) errs.push('không có docs');
  if (!C || ![1, 2, 3].includes(C.d)) errs.push('d phải là 1/2/3');
  if (!C || !Array.isArray(C.sus) || !C.sus.length) errs.push('không có sus');
  if (!C || !Array.isArray(C.truth) || !C.truth.length) errs.push('không có truth');
  if (!C || !Array.isArray(C.tl) || !C.tl.length) errs.push('không có tl');
  if (errs.length) return errs;
  const ids = new Set();
  for (const d of C.docs) {
    if (!d.id || ids.has(d.id)) errs.push(`doc id trùng/thiếu: ${d.id}`);
    ids.add(d.id);
    if (typeof d.stage !== 'number' || d.stage < 0 || d.stage >= C.stages.length) errs.push(`doc ${d.id}: stage ${d.stage} ngoài 0..${C.stages.length - 1}`);
    if (!d.t) errs.push(`doc ${d.id}: thiếu tiêu đề`);
  }
  const visAt = (docId, stageIdx) => {
    const d = docOf(C, docId);
    if (!d) return false;
    if ((d.stage || 0) > stageIdx) return false;
    const bh = behind(C, docId);
    return !bh || (bh.stage || 0) <= stageIdx;
  };
  for (const d of C.docs) {
    if (!d.lock) continue;
    const L = d.lock;
    if (!Array.isArray(L.ans) || !L.ans.length || L.ans.some(a => !String(a).trim())) errs.push(`lock ${d.id}: ans rỗng`);
    if (!Array.isArray(L.opens) || !L.opens.length) errs.push(`lock ${d.id}: opens rỗng`);
    for (const o of L.opens || []) {
      if (!docOf(C, o)) errs.push(`lock ${d.id}: opens tới doc không có: ${o}`);
      else if ((docOf(C, o).stage || 0) < (d.stage || 0)) errs.push(`lock ${d.id}: opens doc ${o} ở chặng sớm hơn khoá`);
    }
    if (!Array.isArray(L.hint) || L.hint.length !== 2) errs.push(`lock ${d.id}: hint phải đúng 2 mức`);
    for (const h of L.hint || []) {
      for (const a of L.ans || []) {
        if (norm(h).includes(norm(a))) errs.push(`lock ${d.id}: gợi ý lộ đáp án "${a}"`);
      }
    }
    if (L.kind !== 'num' && L.kind !== 'text') errs.push(`lock ${d.id}: kind lạ ${L.kind}`);
  }
  C.stages.forEach((S, i) => {
    if (!['pick', 'who', 'text'].includes(S.kind)) errs.push(`stage ${i}: kind lạ ${S.kind}`);
    if (!S.q) errs.push(`stage ${i}: thiếu câu hỏi`);
    if (S.kind === 'pick') {
      if (!Array.isArray(S.opts) || S.opts.length < 2) errs.push(`stage ${i}: pick cần >= 2 lựa chọn`);
      if (typeof S.ok !== 'number' || S.ok < 0 || S.ok >= (S.opts || []).length) errs.push(`stage ${i}: ok ngoài khoảng`);
    }
    if (S.kind === 'who' && !C.sus.some(x => x.id === S.ok)) errs.push(`stage ${i}: who ok không phải nghi phạm`);
    if (S.kind === 'text' && (!Array.isArray(S.ans) || !S.ans.length)) errs.push(`stage ${i}: text cần ans`);
    if (!Array.isArray(S.proof) || !S.proof.length) errs.push(`stage ${i}: thiếu proof`);
    for (const p of S.proof || []) {
      if (!docOf(C, p)) errs.push(`stage ${i}: proof tới doc không có: ${p}`);
      else if (!visAt(p, i)) errs.push(`stage ${i}: proof ${p} chưa nhìn thấy được ở chặng này`);
    }
    for (const pair of S.proof2 || []) {
      if (!Array.isArray(pair) || pair.length !== 2) errs.push(`stage ${i}: proof2 phải là cặp`);
      for (const p of pair) {
        if (!docOf(C, p)) errs.push(`stage ${i}: proof2 tới doc không có: ${p}`);
        else if (!visAt(p, i)) errs.push(`stage ${i}: proof2 ${p} chưa nhìn thấy được ở chặng này`);
      }
    }
    if (!Array.isArray(S.hint) || S.hint.length !== 3) errs.push(`stage ${i}: hint phải đúng 3 mức`);
    for (const h of S.hint || []) {
      if (S.kind === 'pick' && norm(h).includes(norm(S.opts[S.ok]))) errs.push(`stage ${i}: gợi ý lộ đáp án "${S.opts[S.ok]}"`);
      if (S.kind === 'who') {
        const s = C.sus.find(x => x.id === S.ok);
        if (s && norm(h).includes(norm(s.n))) errs.push(`stage ${i}: gợi ý lộ tên "${s.n}"`);
      }
      if (S.kind === 'text') for (const a of S.ans || []) {
        if (norm(h).includes(norm(a))) errs.push(`stage ${i}: gợi ý lộ đáp án "${a}"`);
      }
    }
  });
  return errs;
}

/* ---------- bọc simplenet: create / apply / view / actors ---------- */
export const DEFAULT_OPTS = { cid: CASES[0].id, mode: 'shared', hard: false, timer: false };
export const optOk = (k, v) => {
  if (k === 'cid') return CASES.some(c => c.id === v);
  if (k === 'mode') return v === 'shared' || v === 'split';
  if (k === 'hard' || k === 'timer') return typeof v === 'boolean';
  return false;
};
export function createGame(players, opts = {}) {
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(DEFAULT_OPTS)) if (opts[k] !== undefined && optOk(k, opts[k])) o[k] = opts[k];
  const C = caseById(o.cid);
  const run = newRun(C, { hard: o.hard, timer: o.timer });
  const owners = o.mode === 'split' ? splitDocs(C, players.map(p => p.id)) : {};
  return {
    gid: 'pha' + Math.random().toString(36).slice(2, 8),
    cid: C.id, mode: o.mode, run, owners,
    players: players.map(p => ({ id: p.id, name: p.name })),
    seq: 0, ev: null,
  };
}
const nameOf = (s, pid) => ((s.players.find(p => p.id === pid) || {}).name || 'Đồng đội');
export function applyAction(s, pid, a) {
  if (!s || !a || typeof a.type !== 'string') return { ok: false };
  const C = caseById(s.cid), r = s.run, who = nameOf(s, pid);
  const bump = (kind, msg, extra = {}) => { s.seq++; s.ev = { seq: s.seq, by: pid, who, kind, msg, ...extra }; };
  if (a.type === 'lock') {
    const d = docOf(C, a.id);
    if (!d || !d.lock) return { ok: false, reason: 'Không thấy ổ khoá.' };
    const res = tryLock(C, r, a.id, String(a.code || ''));
    if (!res.ok) return { ok: false, reason: 'Chưa mở được ổ khoá này.' };
    if (res.wait) return { ok: false, reason: `Ổ khoá đang bị tạm khoá thêm ${res.wait} giây.` };
    bump('lock', res.right ? `🔓 ${who} vừa mở khoá "${d.t}"` : `✘ ${who} thử sai mã "${d.t}"`, { id: a.id, right: !!res.right });
    return { ok: true, right: res.right };
  }
  if (a.type === 'lockHint') {
    const d = docOf(C, a.id);
    if (!d || !d.lock) return { ok: false, reason: 'Không thấy ổ khoá.' };
    const h = lockHint(C, r, a.id);
    if (!h || h.none) return { ok: false, reason: 'Đã hết gợi ý cho ổ khoá này.' };
    bump('lockHint', `💡 ${who} xin gợi ý ổ khoá "${d.t}"`, { id: a.id, lv: h.lv, text: h.t });
    return { ok: true, hint: h };
  }
  if (a.type === 'hint') {
    if (r.done || r.sub !== 'ans') return { ok: false, reason: 'Chưa tới lúc xin gợi ý.' };
    const h = hint(C, r);
    if (!h) return { ok: false, reason: 'Không xin được gợi ý.' };
    if (h.none) return { ok: false, reason: 'Đã hết gợi ý cho chặng này.' };
    bump('hint', `💡 ${who} xin gợi ý chặng ${r.stage + 1}`, { lv: h.lv, text: h.t });
    return { ok: true, hint: h };
  }
  if (a.type === 'answer') {
    if (r.done || r.sub !== 'ans') return { ok: false, reason: 'Chưa tới lúc trả lời.' };
    const st = r.stage + 1, res = answer(C, r, a.val);
    if (!res.ok) return { ok: false, reason: 'Không trả lời được lúc này.' };
    bump('answer', res.right ? `✅ ${who} trả lời đúng chặng ${st}!` : `📻 ${who} trả lời chưa đúng ở chặng ${st}`, { right: !!res.right, stage: r.stage });
    return { ok: true, right: res.right };
  }
  if (a.type === 'proof') {
    if (r.done || r.sub !== 'proof') return { ok: false, reason: 'Chưa tới bước nộp bằng chứng.' };
    const was = r.stage, res = proof(C, r, a.ids);
    if (!res.ok) return { ok: false, reason: 'Không nộp được bằng chứng này.' };
    bump('proof', res.right ? `📎 ${who} nộp đúng bằng chứng chặng ${was + 1}!` : `📎 ${who} nộp sai bằng chứng chặng ${was + 1}`, { right: !!res.right, stage: r.stage, done: !!res.done });
    return { ok: true, right: res.right, done: !!res.done };
  }
  if (a.type === 'share') {
    if (s.mode !== 'split') return { ok: false, reason: 'Chỉ chế độ Chia hồ sơ mới chia sẻ tài liệu.' };
    const d = docOf(C, a.id);
    if (!d || !visibleDocs(C, r).some(x => x.id === a.id)) return { ok: false, reason: 'Không thấy tài liệu.' };
    if (s.owners[a.id] !== pid) return { ok: false, reason: 'Tài liệu này không phải của bạn.' };
    if (!r.shared.includes(a.id)) r.shared.push(a.id);
    bump('share', `📤 ${who} chia sẻ tài liệu "${d.t}" lên bàn`, { id: a.id });
    return { ok: true };
  }
  if (a.type === 'timeout') {
    if (s.players[0] && s.players[0].id !== pid) return { ok: false };
    if (timeUp(r)) { r.done = true; r.lost = true; r.t1 = Date.now(); bump('timeout', '⏰ Hết giờ!'); return { ok: true }; }
    return { ok: false };
  }
  if (a.type === 'end') {
    if (s.players[0] && s.players[0].id !== pid) return { ok: false };
    if (r.done) return { ok: false };
    r.done = true; r.lost = true; r.t1 = Date.now();
    bump('end', `🏳️ ${who} kết thúc vụ án sớm`);
    return { ok: true };
  }
  return { ok: false };
}
export function actors(s) {
  if (!s || s.run.done) return [];
  return s.players.map(p => p.id);
}
/* view đã lọc đáp án: client không bao giờ nhận ans/ok/proof của chặng và khoá */
export function viewFor(s, pid) {
  if (!s) return null;
  const C = caseById(s.cid), r = s.run;
  const vis = visibleDocs(C, r).map(d => {
    const out = { ...d };
    if (out.lock) { const { ans, ...rest } = out.lock; out.lock = rest; }
    out.mine = canRead(C, r, d.id, pid, s.owners);
    return out;
  });
  const S = stageOf(C, r);
  const stage = r.done ? null : S ? {
    n: r.stage + 1, total: C.stages.length, order: S.order, q: S.q, kind: S.kind,
    opts: S.kind === 'pick' ? S.opts : undefined,
    sub: r.sub, pq: S.pq, hintMax: hintMax(r, S), hintUsed: r.hints[r.stage] || 0,
    needPair: needPair(r, S),
  } : null;
  return {
    gid: s.gid, seq: s.seq, cid: s.cid, mode: s.mode, ev: s.ev, solo: s.players.length <= 1,
    players: s.players.map(p => ({ id: p.id, name: p.name })),
    title: C.t, where: C.where, mins: C.mins, difficulty: C.d,
    score: r.score, stage: r.stage, total: C.stages.length, sub: r.sub,
    done: r.done, lost: r.lost, stars: r.stars, hard: r.hard, open: [...r.open],
    timer: r.timer, elapsed: elapsed(r), left: timeLeft(r),
    wrong: r.wrong, docs: vis, stage, sus: C.sus, log: r.log.slice(-8),
  };
}
