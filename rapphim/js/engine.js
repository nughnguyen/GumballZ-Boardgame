// 🎬 Rạp Phim — luật/phòng xem chung (engine thuần, không đụng
// DOM, chạy được ngoài trình duyệt để test và máy chủ phòng dùng
// chung). Đây là phòng xem-together: không ai thắng thua, cả rạp
// cùng xem một video YouTube nhúng (youtube-nocookie), đồng bộ
// phát/tạm dừng/tua theo trạng thái chung. Game KHÔNG lưu trữ
// hay phát nội dung có bản quyền — chỉ giữ mã video do người
// chơi dán vào và nhúng trình phát chính thức của YouTube.
//
// LUẬT (1–30 người):
// - Chủ rạp (người đầu tiên) dán link/mã YouTube để chiếu. Tùy
//   chế độ phòng: chỉ chủ rạp điều khiển, hoặc ai cũng điều
//   khiển được (setVideo/play/pause/seek/next).
// - Trạng thái đồng bộ: videoId + playing + position (giây tại
//   thời điểm updatedAt). Vị trí hiện tại = position + thời gian
//   đã trôi nếu đang phát (positionAt). Giao diện tự sửa lệch
//   (drift) khi trình phát của mình chạy lệch quá vài giây.
// - Ai cũng thả được reaction 🍿😂😮… và câu chat mẫu sẵn, đề
//   xuất video vào hàng chờ và bỏ phiếu (bấm lại để rút phiếu).
//   Video nhiều phiếu nhất được ưu tiên chiếu tiếp.
// - Bot là khán giả ambient: thỉnh thoảng thả reaction/câu mẫu
//   và bỏ phiếu cho hàng chờ, không tự bịa mã video.
// - Chủ rạp có thể đóng rạp (close) để chốt sổ: ai thả reaction
//   nhiều nhất, đã chiếu bao nhiêu video. Không có người thắng.
//
// GIẤU THÔNG TIN: không có thông tin ẩn — viewFor là công khai
// toàn bộ trạng thái rạp (trừ seed nội bộ).
//
// ACHIEVEMENTS (đăng ký ở stats.js — parent; view cuối + summary):
// - rp-watch: xem chung 1 buổi (phase ended).
// - rp-popcorn: thả ít nhất 10 reaction trong một buổi
//   (sum.reactions >= 10).
// - rp-dj: video mình đề xuất được chiếu (sum.playedMine >= 1).
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 30;
export const QUEUE_MAX = 20;
export const FEED_MAX = 40;
export const REACT_COOLDOWN_MS = 700;
export const REACTIONS = ['🍿', '😂', '😮', '😍', '😭', '🔥', '👏', '❤️', '🤯', '👀'];
export const PHRASES = [
  'Hay quá! 🍿', 'Đoạn này đỉnh nè!', 'Ủa sao vậy??', 'Cười xỉu 😂',
  'Hồi hộp quá…', 'Quay lại đoạn vừa rồi đi!', 'Nhạc hay ghê 🎵',
  'Ai cũng thấy vậy không?', 'Kết này không đoán được!', 'Chiếu tiếp đi chủ rạp ơi!',
];
export const DEFAULT_OPTS = { control: 'host' };
export const CHOICES = { control: ['host', 'all'] };
export const optOk = (k, v) => k in CHOICES && CHOICES[k].includes(String(v));

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;
/* nhận mã 11 ký tự hoặc link YouTube các dạng phổ biến */
export function parseYouTubeId(input) {
  if (typeof input !== 'string') return null;
  const t = input.trim();
  if (VIDEO_ID_RE.test(t)) return t;
  let url;
  try { url = new URL(t); } catch (e) { return null; }
  const host = url.hostname.replace(/^www\.|^m\./, '');
  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return id && VIDEO_ID_RE.test(id) ? id : null;
  }
  if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    const v = url.searchParams.get('v');
    if (v && VIDEO_ID_RE.test(v)) return v;
    const parts = url.pathname.split('/').filter(Boolean);
    if (['shorts', 'embed', 'live', 'v'].includes(parts[0]) && parts[1] && VIDEO_ID_RE.test(parts[1])) {
      return parts[1];
    }
  }
  return null;
}
export const cleanTitle = t => (typeof t === 'string' ? t.trim().slice(0, 80) : '');

let gidSeq = 0;
const pOf = (s, id) => s.players.find(p => p.id === id);
const pushLog = (s, text, kind = '') => { s.log.push({ text, kind }); if (s.log.length > 40) s.log.shift(); };
/* vị trí phát hiện tại (giây) theo đồng hồ now (ms) */
export function positionAt(s, now) {
  if (!s.videoId) return 0;
  const base = s.position || 0;
  if (!s.playing) return base;
  return base + Math.max(0, (now - s.updatedAt) / 1000);
}
const canControl = (s, pid) => s.opts.control === 'all' || pid === s.hostId;

export function createGame(players, opts = {}) {
  if (!players || players.length < MIN_PLAYERS || players.length > MAX_PLAYERS) {
    throw new Error('Rạp Phim chứa 1–30 người.');
  }
  const o = { ...DEFAULT_OPTS };
  for (const k of Object.keys(CHOICES)) if (optOk(k, opts[k])) o[k] = String(opts[k]);
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const s = {
    gid: 'g' + (++gidSeq) + '-' + Math.random().toString(36).slice(2, 7),
    seq: 0, phase: 'watching', opts: o,
    players: players.map(p => ({ id: p.id, name: p.name, isBot: !!p.isBot, local: !!p.local, level: p.level || null })),
    prog: {},
    hostId: players[0].id,
    videoId: null, videoTitle: '', playing: false, position: 0, updatedAt: now,
    queue: [], queueSeq: 0, feed: [], playedCount: 0,
    winner: null, winnerIds: [], losers: [], endReason: null, final: null,
    startedAt: now, endedAt: null, log: [],
  };
  for (const p of s.players) {
    s.prog[p.id] = { reactions: 0, phrases: 0, queued: 0, votes: 0, playedMine: 0, lastReactAt: 0 };
  }
  pushLog(s, `🎬 Rạp mở cửa! ${players[0].name} là chủ rạp — dán link YouTube để bắt đầu chiếu.`);
  return s;
}
export const actors = s => {
  if (!s || s.phase === 'ended') return [];
  return s.players.map(p => p.id);
};
function setVideo(s, pid, videoId, title, now) {
  s.videoId = videoId;
  s.videoTitle = cleanTitle(title);
  s.playing = true;
  s.position = 0;
  s.updatedAt = now;
  s.playedCount++;
  const q = s.queue.find(x => x.videoId === videoId);
  if (q) {
    if (s.prog[q.by]) s.prog[q.by].playedMine++;
    s.queue = s.queue.filter(x => x.id !== q.id);
  }
  pushLog(s, `🎬 ${pOf(s, pid).name} chiếu video mới${s.videoTitle ? `: ${s.videoTitle}` : ''}.`, 'win');
}
function endGame(s, now) {
  s.phase = 'ended';
  s.endedAt = now;
  s.position = positionAt(s, now); /* chốt mốc trước khi tắt playing */
  s.playing = false;
  s.updatedAt = now;
  s.endReason = 'closed';
  s.winnerIds = [];
  s.winner = null;
  s.losers = [];
  s.final = { summary: {}, playedCount: s.playedCount };
  for (const p of s.players) {
    const pr = s.prog[p.id];
    s.final.summary[p.id] = {
      reactions: pr.reactions, phrases: pr.phrases,
      queued: pr.queued, votes: pr.votes, playedMine: pr.playedMine,
    };
  }
  pushLog(s, `🎬 Rạp đóng cửa — đã chiếu ${s.playedCount} video. Hẹn gặp buổi sau!`, 'win');
}

export function applyAction(s, pid, a) {
  if (!s || s.phase === 'ended') return { ok: false, reason: 'Rạp đã đóng cửa.' };
  if (!a || typeof a.type !== 'string') return { ok: false, reason: 'Hành động không hợp lệ.' };
  const now = Number.isFinite(a.now) ? a.now : Date.now();
  const p = pOf(s, pid);
  if (!p) return { ok: false, reason: 'Bạn đang xem.' };
  const pr = s.prog[pid];

  if (a.type === 'react' || a.type === 'say') {
    let text;
    if (a.type === 'react') {
      if (!REACTIONS.includes(a.emoji)) return { ok: false, reason: 'Reaction không hợp lệ.' };
      text = a.emoji;
    } else {
      if (!Number.isInteger(a.phrase) || a.phrase < 0 || a.phrase >= PHRASES.length) {
        return { ok: false, reason: 'Câu mẫu không hợp lệ.' };
      }
      text = PHRASES[a.phrase];
    }
    if (now - pr.lastReactAt < REACT_COOLDOWN_MS) return { ok: false, reason: 'Thả chậm lại một chút nhé.' };
    pr.lastReactAt = now;
    if (a.type === 'react') pr.reactions++; else pr.phrases++;
    s.feed.push({ pid, name: p.name, text, at: now, seq: s.seq });
    if (s.feed.length > FEED_MAX) s.feed.shift();
    s.seq++;
    return { ok: true };
  }
  if (a.type === 'queue') {
    const videoId = parseYouTubeId(a.url != null ? a.url : a.videoId);
    if (!videoId) return { ok: false, reason: 'Link/mã YouTube không hợp lệ.' };
    if (videoId === s.videoId) return { ok: false, reason: 'Video này đang chiếu rồi.' };
    if (s.queue.some(x => x.videoId === videoId)) return { ok: false, reason: 'Video này đã có trong hàng chờ.' };
    if (s.queue.length >= QUEUE_MAX) return { ok: false, reason: `Hàng chờ tối đa ${QUEUE_MAX} video.` };
    const item = {
      id: 'q' + (++s.queueSeq), videoId,
      title: cleanTitle(a.title), by: pid, votes: [pid],
    };
    s.queue.push(item);
    pr.queued++;
    s.seq++;
    pushLog(s, `📋 ${p.name} đề xuất một video vào hàng chờ${item.title ? `: ${item.title}` : ''}.`);
    return { ok: true, queueId: item.id };
  }
  if (a.type === 'vote') {
    const item = s.queue.find(x => x.id === a.queueId);
    if (!item) return { ok: false, reason: 'Video không còn trong hàng chờ.' };
    const i = item.votes.indexOf(pid);
    if (i >= 0) item.votes.splice(i, 1);
    else { item.votes.push(pid); pr.votes++; }
    s.seq++;
    return { ok: true, voted: i < 0 };
  }
  if (a.type === 'removeQueue') {
    const item = s.queue.find(x => x.id === a.queueId);
    if (!item) return { ok: false, reason: 'Video không còn trong hàng chờ.' };
    if (item.by !== pid && pid !== s.hostId) return { ok: false, reason: 'Chỉ người đề xuất hoặc chủ rạp mới gỡ được.' };
    s.queue = s.queue.filter(x => x.id !== item.id);
    s.seq++;
    pushLog(s, `🗑️ ${p.name} gỡ một video khỏi hàng chờ.`);
    return { ok: true };
  }

  /* điều khiển trình chiếu */
  if (['setVideo', 'play', 'pause', 'seek', 'next', 'close'].includes(a.type)) {
    if (a.type === 'close' && pid !== s.hostId) return { ok: false, reason: 'Chỉ chủ rạp mới đóng rạp được.' };
    if (a.type !== 'close' && !canControl(s, pid)) {
      return { ok: false, reason: 'Phòng này chỉ chủ rạp điều khiển trình chiếu.' };
    }
    if (a.type === 'close') { s.seq++; endGame(s, now); return { ok: true }; }
    if (a.type === 'setVideo') {
      const videoId = parseYouTubeId(a.url != null ? a.url : a.videoId);
      if (!videoId) return { ok: false, reason: 'Link/mã YouTube không hợp lệ.' };
      s.seq++;
      setVideo(s, pid, videoId, a.title, now);
      return { ok: true };
    }
    if (a.type === 'next') {
      const item = a.queueId
        ? s.queue.find(x => x.id === a.queueId)
        : s.queue.slice().sort((x, y) => y.votes.length - x.votes.length)[0];
      if (!item) return { ok: false, reason: 'Hàng chờ đang trống.' };
      s.seq++;
      setVideo(s, pid, item.videoId, item.title, now);
      return { ok: true };
    }
    if (!s.videoId) return { ok: false, reason: 'Chưa có video nào đang chiếu.' };
    if (a.type === 'play') {
      s.position = Number.isFinite(a.position) ? Math.max(0, a.position) : positionAt(s, now);
      s.playing = true;
      s.updatedAt = now;
      s.seq++;
      pushLog(s, `▶️ ${p.name} bấm phát.`);
      return { ok: true };
    }
    if (a.type === 'pause') {
      s.position = Number.isFinite(a.position) ? Math.max(0, a.position) : positionAt(s, now);
      s.playing = false;
      s.updatedAt = now;
      s.seq++;
      pushLog(s, `⏸️ ${p.name} tạm dừng.`);
      return { ok: true };
    }
    if (a.type === 'seek') {
      if (!Number.isFinite(a.position) || a.position < 0) return { ok: false, reason: 'Mốc tua không hợp lệ.' };
      s.position = a.position;
      s.updatedAt = now;
      s.seq++;
      pushLog(s, `⏩ ${p.name} tua tới ${Math.floor(a.position / 60)}:${String(Math.floor(a.position % 60)).padStart(2, '0')}.`);
      return { ok: true };
    }
  }
  return { ok: false, reason: 'Hành động không hợp lệ.' };
}

export function viewFor(s, pid) {
  const me = pOf(s, pid);
  return {
    gid: s.gid, seq: s.seq, phase: s.phase, opts: { ...s.opts },
    hostId: s.hostId,
    canControl: me ? canControl(s, pid) : false,
    videoId: s.videoId, videoTitle: s.videoTitle,
    playing: s.playing, position: s.position, updatedAt: s.updatedAt,
    playedCount: s.playedCount,
    queue: s.queue.map(x => ({ ...x, votes: x.votes.slice() })),
    feed: s.feed.slice(-FEED_MAX).map(f => ({ ...f })),
    startedAt: s.startedAt, endedAt: s.endedAt,
    me: pid, spec: !me,
    winner: s.winner, winnerIds: (s.winnerIds || []).slice(),
    losers: (s.losers || []).slice(), endReason: s.endReason,
    final: s.final ? JSON.parse(JSON.stringify(s.final)) : null,
    players: s.players.map(p => {
      const q = s.prog[p.id];
      return {
        id: p.id, name: p.name, isBot: p.isBot, local: p.local, level: p.level,
        isHost: p.id === s.hostId,
        reactions: q.reactions, phrases: q.phrases,
        queued: q.queued, playedMine: q.playedMine,
      };
    }),
    you: me ? {
      reactions: s.prog[pid].reactions, phrases: s.prog[pid].phrases,
      queued: s.prog[pid].queued, playedMine: s.prog[pid].playedMine,
      isHost: pid === s.hostId,
    } : null,
    log: s.log.slice(-20),
  };
}
export const serialize = s => JSON.stringify(s);
export function deserialize(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || !Array.isArray(s.players) || s.players.length < MIN_PLAYERS || s.players.length > MAX_PLAYERS
    || typeof s.phase !== 'string' || typeof s.seq !== 'number' || !s.prog
    || !optOk('control', s.opts && s.opts.control)) {
    throw new Error('Trạng thái Rạp Phim không hợp lệ.');
  }
  return s;
}
