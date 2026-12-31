// Test luật Rạp Phim — chạy: node test/rules.mjs
import {
  REACTIONS, PHRASES, parseYouTubeId, positionAt,
  createGame, applyAction, viewFor, actors, optOk,
} from '../js/engine.js';

let n = 0, fail = 0;
const ok = (cond, msg) => { n++; if (!cond) { fail++; console.error('❌', msg); } };
const P = k => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: 'P' + i, isBot: i > 0 }));
const ID = 'dQw4w9WgXcQ';
const ID2 = 'aqz-KE-bpKQ';
const ID3 = 'e-ORhEE9VVg';

/* nhận diện link/mã YouTube */
ok(parseYouTubeId(ID) === ID, 'mã 11 ký tự');
ok(parseYouTubeId(`https://www.youtube.com/watch?v=${ID}&t=42s`) === ID, 'link watch');
ok(parseYouTubeId(`https://youtu.be/${ID}?si=abc`) === ID, 'link youtu.be');
ok(parseYouTubeId(`https://www.youtube.com/shorts/${ID}`) === ID, 'link Shorts');
ok(parseYouTubeId(`https://www.youtube.com/live/${ID}`) === ID, 'link Live');
ok(parseYouTubeId(`https://www.youtube-nocookie.com/embed/${ID}`) === ID, 'link embed nocookie');
ok(parseYouTubeId(`https://m.youtube.com/watch?v=${ID}`) === ID, 'link mobile');
ok(parseYouTubeId('https://example.com/watch?v=' + ID) === null, 'trang lạ bị chặn');
ok(parseYouTubeId('không phải link') === null, 'chuỗi rác bị chặn');
ok(parseYouTubeId('https://www.youtube.com/watch?v=ngan') === null, 'mã sai độ dài bị chặn');
ok(parseYouTubeId('') === null && parseYouTubeId(null) === null && parseYouTubeId(42) === null, 'rỗng/null/số bị chặn');
ok(optOk('control', 'host') && optOk('control', 'all') && !optOk('control', 'x'), 'optOk');

/* tạo rạp */
try { createGame([], {}); ok(false, '0 người phải bị chặn'); } catch (e) { ok(true, '0 người bị chặn'); }
try { createGame(P(31), {}); ok(false, '31 người phải bị chặn'); } catch (e) { ok(true, '31 người bị chặn'); }
{
  const s = createGame(P(30), { now: 1000 });
  ok(s.phase === 'watching' && s.hostId === 'p0' && s.videoId === null, 'rạp 30 ghế, chủ rạp p0');
  ok(actors(s).length === 30, 'actors = cả rạp');
}

/* điều khiển: chỉ chủ rạp */
{
  const s = createGame(P(3), { control: 'host', now: 0 });
  ok(!applyAction(s, 'p1', { type: 'setVideo', url: ID, now: 1000 }).ok, 'khách không chiếu được khi control=host');
  ok(!applyAction(s, 'p0', { type: 'play', now: 1000 }).ok, 'chưa có video không phát được');
  ok(!applyAction(s, 'p0', { type: 'setVideo', url: 'rác', now: 1000 }).ok, 'link rác bị chặn');
  ok(applyAction(s, 'p0', { type: 'setVideo', url: `https://youtu.be/${ID}`, title: '  Phim hay  ', now: 1000 }).ok, 'chủ rạp chiếu');
  ok(s.videoId === ID && s.playing && s.position === 0 && s.updatedAt === 1000, 'trạng thái chiếu ban đầu');
  ok(s.videoTitle === 'Phim hay' && s.playedCount === 1, 'tên gợi nhớ được cắt khoảng trắng');
  ok(positionAt(s, 11000) === 10, 'đang phát: vị trí trôi theo thời gian');
  ok(applyAction(s, 'p0', { type: 'pause', now: 11000 }).ok, 'tạm dừng');
  ok(!s.playing && s.position === 10 && positionAt(s, 60000) === 10, 'tạm dừng: vị trí đứng yên');
  ok(applyAction(s, 'p0', { type: 'seek', position: 90, now: 20000 }).ok, 'tua tới 90s');
  ok(positionAt(s, 30000) === 90, 'tua lúc dừng: giữ mốc 90');
  ok(applyAction(s, 'p0', { type: 'play', now: 30000 }).ok, 'phát tiếp');
  ok(positionAt(s, 35000) === 95, 'phát tiếp từ mốc tua');
  ok(!applyAction(s, 'p0', { type: 'seek', position: -5, now: 36000 }).ok, 'tua âm bị chặn');
  ok(!applyAction(s, 'p1', { type: 'pause', now: 36000 }).ok, 'khách không tạm dừng được khi control=host');
  const v = viewFor(s, 'p1');
  ok(v.canControl === false && viewFor(s, 'p0').canControl === true, 'view canControl theo vai');
  ok(v.videoId === ID && v.playing && v.position === 90 && v.updatedAt === 30000, 'view đồng bộ công khai');
}

/* điều khiển: ai cũng được */
{
  const s = createGame(P(3), { control: 'all', now: 0 });
  ok(applyAction(s, 'p2', { type: 'setVideo', url: ID, now: 0 }).ok, 'control=all: khách chiếu được');
  ok(applyAction(s, 'p1', { type: 'pause', position: 5, now: 5000 }).ok, 'control=all: khách tạm dừng được');
  ok(!applyAction(s, 'p1', { type: 'close', now: 6000 }).ok, 'đóng rạp vẫn chỉ chủ rạp');
}

/* reaction + câu mẫu + chống spam */
{
  const s = createGame(P(2), { now: 0 });
  ok(REACTIONS.length === 10 && PHRASES.length === 10, '10 reaction, 10 câu mẫu');
  ok(applyAction(s, 'p1', { type: 'react', emoji: '🍿', now: 1000 }).ok, 'thả bắp rang');
  ok(!applyAction(s, 'p1', { type: 'react', emoji: '🍿', now: 1200 }).ok, 'thả quá nhanh bị chặn');
  ok(applyAction(s, 'p1', { type: 'say', phrase: 0, now: 2000 }).ok, 'nói câu mẫu');
  ok(!applyAction(s, 'p1', { type: 'react', emoji: '💣', now: 3000 }).ok, 'emoji ngoài danh sách bị chặn');
  ok(!applyAction(s, 'p1', { type: 'say', phrase: 99, now: 3000 }).ok, 'câu mẫu ngoài danh sách bị chặn');
  ok(!applyAction(s, 'khach', { type: 'react', emoji: '🍿', now: 3000 }).ok, 'người xem không thả được');
  ok(s.feed.length === 2 && s.prog.p1.reactions === 1 && s.prog.p1.phrases === 1, 'feed + đếm reaction');
  for (let i = 0; i < 50; i++) applyAction(s, 'p0', { type: 'react', emoji: '🔥', now: 10000 + i * 1000 });
  ok(s.feed.length <= 40, 'feed giới hạn 40 dòng');
}

/* hàng chờ + bỏ phiếu + chiếu tiếp */
{
  const s = createGame(P(4), { control: 'host', now: 0 });
  applyAction(s, 'p0', { type: 'setVideo', url: ID, now: 0 });
  ok(!applyAction(s, 'p1', { type: 'queue', url: ID, now: 1000 }).ok, 'không đề xuất video đang chiếu');
  const q1 = applyAction(s, 'p1', { type: 'queue', url: `https://www.youtube.com/watch?v=${ID2}`, title: 'Phim hai', now: 1000 });
  ok(q1.ok && q1.queueId, 'đề xuất video vào hàng chờ');
  ok(!applyAction(s, 'p2', { type: 'queue', url: ID2, now: 1000 }).ok, 'không đề xuất trùng hàng chờ');
  const q2 = applyAction(s, 'p2', { type: 'queue', url: ID3, now: 1000 });
  ok(s.queue.length === 2 && s.queue[0].votes.length === 1, 'người đề xuất tự ủng hộ 1 phiếu');
  ok(applyAction(s, 'p3', { type: 'vote', queueId: q2.queueId, now: 2000 }).ok, 'bỏ phiếu');
  applyAction(s, 'p0', { type: 'vote', queueId: q2.queueId, now: 2000 });
  ok(s.queue.find(x => x.id === q2.queueId).votes.length === 3, 'cộng phiếu');
  const un = applyAction(s, 'p0', { type: 'vote', queueId: q2.queueId, now: 3000 });
  ok(un.ok && un.voted === false, 'bấm lại rút phiếu');
  applyAction(s, 'p0', { type: 'vote', queueId: q2.queueId, now: 4000 });
  ok(!applyAction(s, 'p3', { type: 'removeQueue', queueId: q1.queueId, now: 5000 }).ok, 'người lạ không gỡ được hàng chờ');
  ok(applyAction(s, 'p0', { type: 'next', now: 6000 }).ok, 'chiếu tiếp');
  ok(s.videoId === ID3, 'chiếu video nhiều phiếu nhất');
  ok(s.queue.length === 1 && s.prog.p2.playedMine === 1, 'video đã chiếu rời hàng chờ, ghi công người đề xuất');
  ok(applyAction(s, 'p1', { type: 'removeQueue', queueId: q1.queueId, now: 7000 }).ok, 'người đề xuất tự gỡ được');
  ok(!applyAction(s, 'p0', { type: 'next', now: 8000 }).ok, 'hàng chờ trống không chiếu tiếp được');
  /* hàng chờ đầy */
  for (let i = 0; i < 20; i++) {
    const id = ('AAAAAAAAAA' + i).slice(-11).padStart(11, 'A');
    applyAction(s, 'p1', { type: 'queue', url: id, now: 9000 });
  }
  ok(s.queue.length === 20, 'hàng chờ tối đa 20');
  ok(!applyAction(s, 'p1', { type: 'queue', url: 'BBBBBBBBBBB', now: 9000 }).ok, 'video thứ 21 bị chặn');
}

/* đóng rạp + summary */
{
  const s = createGame(P(3), { now: 0 });
  applyAction(s, 'p0', { type: 'setVideo', url: ID, now: 0 });
  applyAction(s, 'p1', { type: 'react', emoji: '😂', now: 1000 });
  applyAction(s, 'p1', { type: 'queue', url: ID2, now: 1000 });
  ok(applyAction(s, 'p0', { type: 'close', now: 11000 }).ok, 'chủ rạp đóng rạp');
  ok(s.phase === 'ended' && !s.playing && s.position === 11, 'đóng rạp chốt vị trí');
  ok(s.winnerIds.length === 0 && s.losers.length === 0, 'rạp phim không thắng thua');
  ok(s.final.playedCount === 1 && s.final.summary.p1.reactions === 1 && s.final.summary.p1.queued === 1, 'summary buổi xem');
  ok(!applyAction(s, 'p1', { type: 'react', emoji: '🍿', now: 20000 }).ok, 'rạp đóng không thả reaction được');
  const v = viewFor(s, 'p1');
  ok(v.phase === 'ended' && v.final.summary.p1.reactions === 1, 'view cuối có summary');
  ok(viewFor(s, 'khach').spec === true, 'người xem spec');
}

console.log(fail ? `rules.mjs: ${fail}/${n} kiểm tra HỎNG ❌` : `rules.mjs: ${n} kiểm tra đều qua ✅`);
process.exit(fail ? 1 : 0);
