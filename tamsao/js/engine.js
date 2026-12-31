// 🌀 Tam Sao Thất Bản — luật chơi (engine thuần, không đụng DOM,
// chạy được ngoài trình duyệt để test và máy chủ phòng dùng chung).
//
// LUẬT (2–12 người, kiểu truyền câu → vẽ → đoán):
// - Mỗi người mở đầu một "chuỗi" bằng một câu tự viết (bước 0).
// - Chuỗi được chuyền vòng quanh bàn: người kế tiếp VẼ câu đó,
//   người kế nữa chỉ nhìn tranh rồi ĐOÁN lại thành câu, rồi lại vẽ
//   câu đoán… cứ thế tới khi chuỗi đi đủ một vòng (số bước = số
//   người). Mỗi bước, mỗi người nhận đúng một chuỗi khác nhau.
// - Hết vòng, mở album: từng chuỗi hiện đủ câu → tranh → câu đoán
//   → tranh… xem câu gốc đã "thất bản" tới đâu. Thả tim cho chuỗi
//   buồn cười nhất. Không có thắng thua — vui là chính.
// - Hết giờ một bước: ai chưa nộp bị nộp hộ câu/tranh trống ghi
//   rõ "(hết giờ…)" để chuỗi vẫn đi tiếp được.
//
// GIẤU THÔNG TIN: viewFor(s, pid) chỉ cho người chơi thấy đúng
// phần việc của mình ở bước hiện tại (câu cần vẽ hoặc tranh cần
// đoán), không thấy chuỗi của người khác tới lúc mở album. Riêng
// chủ phòng (ghế đầu) nhận thêm phần việc của các ghế "cùng máy"
// (local) vì họ chuyền tay nhau trên cùng một thiết bị — các ghế
// local chỉ tồn tại trên máy chủ phòng nên không lộ sang máy khác.
//
// TRANH: nét vẽ là dữ liệu gọn { c: chỉ số màu, w: cỡ bút 0–2,
// p: [x0,y0,x1,y1,…] toạ độ tuyệt đối trên khung 800×600 }.
// Giới hạn 40 nét / 500 điểm mỗi tranh để gói tin phòng đông
// (12 người × 6 tranh) vẫn nhẹ.
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối):
// - ts-finish: chơi hết một ván tới lúc mở album (phase reveal/ended).
// - ts-loved: chuỗi của mình được thả tim nhiều nhất (final.topChains).
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const CANVAS_W = 800;
export const CANVAS_H = 600;
export const MAX_TEXT = 120;
export const MAX_STROKES = 40;
export const MAX_POINTS = 500;
export const PALETTE = ['#2a2340', '#ef2b3a', '#ff7a1a', '#e8b400', '#22b852', '#18a6c9', '#2a63e8', '#8b4fe3', '#e64ec8', '#a0582d'];
export const COLOR_NAMES = ['Đen mực', 'Đỏ', 'Cam', 'Vàng', 'Xanh lá', 'Xanh ngọc', 'Xanh dương', 'Tím', 'Hồng', 'Nâu'];
export const BRUSHES = [4, 9, 18];
export const DEFAULT_OPTS = { seconds: '90' };
export const CHOICES = { seconds: ['60', '90', '150'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

/* loại việc ở một bước: 0 viết câu mở đầu, lẻ vẽ, chẵn đoán */
export const kindAt = step => (step === 0 ? 'write' : step % 2 === 1 ? 'draw' : 'guess');
export const KIND_LABEL = { write: '✍️ Viết câu', draw: '🎨 Vẽ tranh', guess: '🔎 Đoán câu' };

let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 40) s.log.shift(); };
/* ghế nhận chuỗi `chain` ở bước `step` (xoay vòng quanh bàn) */
export const assigneeIndex = (chain, step, n) => (chain + step) % n;
export const assigneeOf = (s, chain, step = s.step) => s.players[assigneeIndex(chain, step, s.players.length)].id;
/* chuỗi mà một ghế phải làm ở bước hiện tại (nghịch đảo phép xoay) */
export function chainFor(s, pid, step = s.step) {
  const i = s.players.findIndex(p => p.id === pid);
  if (i < 0) return -1;
  const n = s.players.length;
  return (((i - step) % n) + n) % n;
}
export const cleanText = t => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);

/* làm sạch tranh gửi lên: chặn nét/điểm quá tay, kẹp toạ độ */
export function cleanStrokes(strokes) {
  if (!Array.isArray(strokes)) return null;
  const out = [];
  let points = 0;
  for (const st of strokes.slice(0, MAX_STROKES)) {
    if (!st || !Array.isArray(st.p) || st.p.length < 2) continue;
    const c = Number.isInteger(st.c) && st.c >= 0 && st.c < PALETTE.length ? st.c : 0;
    const w = Number.isInteger(st.w) && st.w >= 0 && st.w < BRUSHES.length ? st.w : 1;
    const p = [];
    for (let i = 0; i + 1 < st.p.length && points < MAX_POINTS; i += 2) {
      const x = Math.round(+st.p[i]), y = Math.round(+st.p[i + 1]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      p.push(Math.max(0, Math.min(CANVAS_W, x)), Math.max(0, Math.min(CANVAS_H, y)));
      points++;
    }
    if (p.length >= 2) out.push({ c, w, p });
    if (points >= MAX_POINTS) break;
  }
  return out;
}

function startStep(s, now) {
  s.phase = kindAt(s.step);
  s.stepStartedAt = now;
  s.deadline = now + s.seconds * 1000;
  pushLog(s, `${KIND_LABEL[s.phase]} — bước ${s.step + 1}/${s.totalSteps}. ${s.phase === 'write' ? 'Viết một câu thật "có hình" nhé!' : s.phase === 'draw' ? 'Vẽ câu bạn nhận được, cấm viết chữ!' : 'Nhìn tranh và đoán lại thành câu!'}`);
}
export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Tam Sao Thất Bản chơi 2–12 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const n = players.length;
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, phase: 'write', opts: o, seconds: +o.seconds,
    step: 0, totalSteps: n,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    /* chains[c][step] = { by, kind, text } hoặc { by, kind, strokes } */
    chains: Array.from({ length: n }, () => []),
    likes: {}, /* chainIndex -> [pid…] */
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, stepStartedAt: now, deadline: now, endedAt: null,
    log: [],
  };
  startStep(s, now);
  return s;
}

/* phần việc hiện tại của một ghế (chỉ dữ liệu được phép thấy) */
export function assignmentFor(s, pid) {
  const chain = chainFor(s, pid);
  if (chain < 0 || s.phase === 'reveal' || s.phase === 'ended') return null;
  const kind = kindAt(s.step);
  const done = !!s.chains[chain][s.step];
  const prev = s.step > 0 ? s.chains[chain][s.step - 1] : null;
  return {
    chain, kind, done,
    promptText: kind === 'draw' && prev ? prev.text || '' : null,
    promptStrokes: kind === 'guess' && prev ? prev.strokes || [] : null,
  };
}
const stepDone = s => s.chains.every(ch => ch[s.step]);
function advance(s, now) {
  if (s.step + 1 >= s.totalSteps) {
    s.phase = 'reveal';
    s.endedAt = now;
    s.endReason = 'album';
    pushLog(s, '📖 Mở album! Xem câu gốc đã thất bản tới đâu nào.', 'win');
    return;
  }
  s.step++;
  startStep(s, now);
}
/* nộp hộ cho ai chưa nộp khi hết giờ — ghi rõ là hết giờ */
function fillMissing(s) {
  const kind = kindAt(s.step);
  for (let c = 0; c < s.chains.length; c++) {
    if (s.chains[c][s.step]) continue;
    const by = assigneeOf(s, c);
    if (kind === 'draw') s.chains[c][s.step] = { by, kind, strokes: [], timeout: true };
    else s.chains[c][s.step] = { by, kind, text: kind === 'write' ? '(hết giờ — một điều bí ẩn)' : '(hết giờ — chưa đoán được)', timeout: true };
  }
}

export function applyAction(s, pid, a) {
  if (!s || !a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  const p = pOf(s, pid);
  if (s.phase === 'reveal') {
    if (a.type === 'like') {
      if (!p) return { ok: false, reason: 'Bạn đang xem.' };
      const c = a.chain;
      if (!Number.isInteger(c) || c < 0 || c >= s.chains.length) return { ok: false, reason: 'Chuỗi không hợp lệ.' };
      const arr = s.likes[c] || (s.likes[c] = []);
      const i = arr.indexOf(pid);
      if (i >= 0) arr.splice(i, 1); else arr.push(pid);
      s.seq++;
      return { ok: true };
    }
    if (a.type === 'finish') {
      /* chỉ ghế chủ phòng (ghế đầu) đóng album → ván kết thúc hẳn */
      if (pid !== s.players[0].id) return { ok: false, reason: 'Chỉ chủ phòng đóng album được.' };
      const counts = s.chains.map((_, c) => (s.likes[c] || []).length);
      const top = Math.max(0, ...counts);
      s.final = {
        likeCounts: counts,
        topChains: top > 0 ? counts.map((v, c) => (v === top ? c : -1)).filter(c => c >= 0) : [],
        summary: Object.fromEntries(s.players.map((q, i) => [q.id, { likes: counts[i], entries: s.chains.reduce((m, ch) => m + ch.filter(e => e && e.by === q.id).length, 0) }])),
      };
      s.phase = 'ended';
      s.seq++;
      pushLog(s, '🏁 Đóng album — ván xong, cảm ơn cả bàn!', 'win');
      return { ok: true };
    }
    return { ok: false, reason: 'Đang mở album.' };
  }
  if (s.phase === 'ended') return { ok: false, reason: 'Ván đã kết thúc.' };
  /* hết giờ: bất kỳ hành động nào tới sau hạn cũng chốt bước */
  if (now >= s.deadline) {
    fillMissing(s);
    s.seq++;
    pushLog(s, '⏰ Hết giờ — chuyển bước tiếp theo!', 'out');
    advance(s, now);
    return { ok: true, timeup: true };
  }
  if (a.type === 'timeup') return { ok: false, reason: 'Chưa hết giờ.' };
  if (a.type !== 'submit') return { ok: false, reason: 'Hành động không hợp lệ.' };
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const chain = chainFor(s, pid);
  if (s.chains[chain][s.step]) return { ok: false, reason: 'Bạn nộp bước này rồi, chờ cả bàn nhé.' };
  const kind = kindAt(s.step);
  if (kind === 'draw') {
    const strokes = cleanStrokes(a.strokes);
    if (!strokes || !strokes.length) return { ok: false, reason: 'Vẽ ít nhất một nét rồi hãy nộp nhé.' };
    s.chains[chain][s.step] = { by: pid, kind, strokes };
  } else {
    const text = cleanText(a.text);
    if (!text) return { ok: false, reason: kind === 'write' ? 'Viết một câu đã nhé.' : 'Đoán một câu đã nhé.' };
    s.chains[chain][s.step] = { by: pid, kind, text };
  }
  s.seq++;
  pushLog(s, `✅ ${p.name} đã nộp ${kind === 'draw' ? 'tranh' : 'câu'} (${s.chains.filter(ch => ch[s.step]).length}/${s.players.length}).`);
  if (stepDone(s)) advance(s, now);
  return { ok: true };
}

export const actors = s => {
  if (!s) return [];
  if (s.phase === 'reveal') return [s.players[0].id];
  if (s.phase === 'ended') return [];
  return s.players.filter(p => !s.chains[chainFor(s, p.id)][s.step]).map(p => p.id);
};

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  const reveal = s.phase === 'reveal' || s.phase === 'ended';
  const isHostSeat = me && pid === s.players[0].id;
  const view = {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts }, seconds: s.seconds,
    step: s.step, totalSteps: s.totalSteps, kind: reveal ? null : kindAt(s.step),
    stepStartedAt: s.stepStartedAt, deadline: s.deadline,
    startedAt: s.startedAt, endedAt: s.endedAt,
    me: pid, spec: !me, hostId: s.players[0].id,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    players: s.players.map((p, i) => ({
      id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
      done: reveal ? true : !!s.chains[chainFor(s, p.id)][s.step],
      likes: (s.likes[i] || []).length,
    })),
    you: me && !reveal ? assignmentFor(s, pid) : null,
    /* ghế cùng máy trên thiết bị chủ phòng: chủ phòng cầm máy chuyền tay */
    localAssignments: isHostSeat && !reveal
      ? s.players.filter(p => p.local).map(p => ({ pid: p.id, ...assignmentFor(s, p.id) }))
      : [],
    album: reveal ? s.chains.map((ch, c) => ({
      chain: c, ownerId: s.players[c].id,
      likes: (s.likes[c] || []).length, likedByMe: (s.likes[c] || []).includes(pid),
      entries: ch.map(e => (e ? { ...e, strokes: e.strokes ? JSON.parse(JSON.stringify(e.strokes)) : undefined } : null)),
    })) : null,
    log: s.log.slice(-20),
  };
  return view;
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || !Array.isArray(s.chains) || s.chains.length !== s.players.length
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || typeof s.step !== 'number') {
    throw new Error('Trạng thái Tam Sao Thất Bản không hợp lệ.');
  }
  return s;
}
