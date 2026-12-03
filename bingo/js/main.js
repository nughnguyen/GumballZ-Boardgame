// 🎱 Bingo Siêu Tốc – giao diện. Luật ở engine.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet({
  srv: true, /* phòng online do máy chủ giữ ván (server/src/srvhost.js) */
  game: 'bingo', min: 1, max: 16, maxSeats: 24, minMsg: 'Cần ít nhất 1 người.',
  defaults: E.DEFAULT_OPTS, optOk: E.optOk, create: E.createGame, apply: E.applyAction, view: E.viewFor, actors: E.actors,
  bot: E.botAction, botDelay: E.botDelay, autoAway: false,
  botNames: ['Mochi', 'Bơ', 'Pudding', 'Kẹo', 'Xôi', 'Đậu', 'Nấm', 'Gấu Bông', 'Sữa', 'Táo', 'Vừng', 'Chanh', 'Ổi', 'Quýt', 'Hạt Dẻ'],
});
$('#hero').innerHTML = '<span class="hb b">B</span><span class="hb i">I</span><span class="hb n">N</span><span class="hb g">G</span><span class="hb o">O</span>';
let sound = ls.get('bingo-sound') !== '0', autoDaub = ls.get('bingo-auto') !== '0';
const LETTER_VN = { B: 'Bê', I: 'I', N: 'En', G: 'Gê', O: 'Ô' };

// ---------- âm thanh ----------
let ac = null; const ctx = () => (ac = ac || new (window.AudioContext || window.webkitAudioContext)());
function tone(f, at, len, vol = .12, type = 'triangle') { const a = ctx(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .03); }
function beep(kind) { if (!sound) return; try { ({ draw: () => { tone(880, 0, .08); tone(1320, .08, .12); }, dab: () => tone(520, 0, .06), no: () => tone(300, 0, .12), miss: () => { tone(300, 0, .16); tone(220, .14, .24); }, power: () => [880, 1175, 1568, 2093].forEach((f, i) => tone(f, i * .05, .14, .1, 'sine')), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .22)) })[kind](); } catch (e) {} }
function sayN(n) {
  if (!sound || !('speechSynthesis' in window)) return;
  try { const vi = speechSynthesis.getVoices().find(v => /^vi/i.test(v.lang)); if (!vi) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(LETTER_VN[E.letterOf(n)] + ' ' + n); u.voice = vi; u.lang = vi.lang; u.rate = 1.05; speechSynthesis.speak(u); } catch (e) {}
}
try { speechSynthesis.getVoices(); } catch (e) {}

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, items) => `<div class="seg">${items.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${info.max} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < info.max ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `
    <div class="opt"><b>🎟️ Số thẻ mỗi người</b>${seg('cards', [[1, '1 thẻ'], [2, '2 thẻ'], [3, '3 thẻ'], [4, '4 thẻ']])}<small>Trước mỗi ván mỗi người tự chọn lại 1–4 thẻ.</small></div>
    <div class="opt"><b>⏱️ Nhịp rao số</b>${seg('speed', [[3, '⚡ Siêu tốc · 3s'], [4, 'Nhanh · 4s'], [6, 'Thong thả · 6s']])}</div>
    <div class="opt"><b>🎯 Mẫu thắng</b>${seg('pattern', [['line', '1 đường'], ['corners', '4 góc'], ['blackout', 'Phủ kín thẻ']])}<small>${esc(E.PATTERNS[o.pattern].desc)}</small></div>
    <div class="opt"><b>🏁 Số ván</b>${seg('rounds', [[1, '1'], [3, '3'], [5, '5']])}<small>Cộng điểm qua các ván, ai nhiều điểm nhất thắng chung cuộc.</small></div>
    <div class="opt"><b>👆 Chạm ô chưa gọi</b>${seg('free', [[1, 'Được'], [0, 'Không']])}<small>Được: chạm trước cũng được, bấm BINGO mới kiểm – hàng có số chưa ra là BINGO hụt.</small></div>
    <div class="opt"><b>🤖 Tay máy</b>${seg('bot', [[1, 'Dễ · chậm, hay sót'], [2, 'Vừa'], [3, 'Khó · lẹ, không sót']])}</div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 1;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.opt === 'pattern' ? b.dataset.v : +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
let endShown = '', tickKey = '', feedN = 0, skew = 0;
const nameOf = (v, id) => { const p = v.players.find(p => p.id === id); return p ? esc(cleanName(p.name)) : '?'; };
const isDaub = (m, i) => !!(m & (1 << i));
/* mặt nạ "thật": bỏ các ô chạm trước mà số chưa ra */
function realMask(v, c) { const me = v.me; let m = me.marks[c]; const bad = (me.bad || [])[c] || 0; for (let i = 0; i < 25; i++) if (isDaub(bad, i) && !v.called.includes(me.cards[c][i])) m &= ~(1 << i); return m; }
function cardHTML(v, c) {
  const me = v.me, card = me.cards[c], mask = me.marks[c], bad = (me.bad || [])[c] || 0, won = me.won[c], called = new Set(v.called);
  const real = realMask(v, c), doneReal = E.lineDone(real, v.opts.pattern), doneMarked = E.lineDone(mask, v.opts.pattern);
  const head = ['B', 'I', 'N', 'G', 'O'].map(l => `<i class="h${l.toLowerCase()}">${l}</i>`).join('');
  const cells = card.map((n, i) => {
    if (i === E.FREE) return '<div class="cell free" title="Ô miễn phí">★</div>';
    const m = isDaub(mask, i), pre = isDaub(bad, i), hot = !m && called.has(n), b = (me.bonus[c] || {})[i];
    const tag = b === 'coin' ? '💰' : b === 'chest' ? '🎁' : b === 'iwin' ? '⭐' : '';
    return `<button type="button" class="cell n${m ? ' m' : ''}${pre ? ' pre' : ''}${hot ? ' hot' : ''}${doneReal && isDaub(real, i) ? ' w' : ''}" data-c="${c}" data-i="${i}" aria-label="Số ${n}${m ? ' (đã đánh dấu)' : ''}"><span>${n}</span>${tag ? `<em>${tag}</em>` : ''}</button>`;
  }).join('');
  return `<div class="card${won ? ' won' : ''}${doneReal ? ' ready' : ''}"><div class="card-head">${head}<b>${won ? `🏆 BINGO #${won}` : 'Thẻ ' + (c + 1)}</b></div><div class="grid">${cells}</div><button type="button" class="btn bingo-mini${doneReal || doneMarked ? ' go' : ''}" data-bingo="${c}" ${won ? 'disabled' : ''}>BINGO!</button></div>`;
}
function render(v, prev) {
  const me = ui.myId, mine = v.players.find(p => p.id === me), playing = v.phase === 'play';
  if (!v.called) v.called = []; /* lúc nghỉ trước ván 1, ván chưa có số nào */
  if (!v.log) v.log = [];
  skew = (v.now || Date.now()) - Date.now();
  const lastN = v.called[v.called.length - 1], newDraw = !prev || prev.gid !== v.gid || prev.called.length !== v.called.length;
  $('#round').textContent = v.phase === 'ended' ? '🏁 Xong' : v.phase === 'break' ? (v.round ? `✅ Xong ván ${v.round}` : '🎱 Sắp bắt đầu') : `🎱 Ván ${v.round}/${v.opts.rounds} · ${E.PATTERNS[v.opts.pattern].name}`;
  const ball = $('#ball'); ball.innerHTML = lastN ? `<i>${E.letterOf(lastN)}</i><b>${lastN}</b>` : '<b>?</b>';
  if (newDraw && lastN) { ball.classList.remove('pop'); void ball.offsetWidth; ball.classList.add('pop'); }
  $('#recent').innerHTML = v.called.slice(-8).reverse().map(n => `<i class="r${E.letterOf(n).toLowerCase()}">${E.letterOf(n)}${n}</i>`).join('');
  $('#cmeta').innerHTML = playing ? `<span>🏆 Còn <b>${v.left}</b> BINGO</span><span>🎱 Đã ra ${v.called.length}/75 · còn ${v.callsLeft}</span>${v.paused ? '<span>⏸ tạm dừng</span>' : ''}` : v.phase === 'break' ? `<span>Ván ${v.round + 1} sắp bắt đầu…</span>` : '<span>Hết ván</span>';
  const order = [...v.players].sort((a, b) => b.score - a.score);
  $('#seats').innerHTML = order.map(p => `<div class="seat${p.id === me ? ' me' : ''}${playing && p.need === 1 ? ' hot' : ''}${v.winners.includes(p.id) ? ' win' : ''}${(v.away || []).includes(p.id) ? ' away' : ''}" data-pid="${p.id}">${avatar(p.name, 26)}${esc(cleanName(p.name))} <small>⭐${p.score}${p.done ? ' · 🏆' + p.done : ''}${playing && p.need === 1 ? ' · 🔥 còn 1 ô' : ''}</small></div>`).join('');
  // thẻ của mình / màn nghỉ / màn kết thúc
  const cardsEl = $('#cards');
  if (v.me && playing) {
    cardsEl.className = 'cards n' + v.me.cards.length;
    cardsEl.innerHTML = v.me.cards.map((_, c) => cardHTML(v, c)).join('');
    if (autoDaub) { /* máy dò giúp: chạm hộ mọi số đã ra mà chưa đánh dấu */
      const called = new Set(v.called);
      v.me.cards.forEach((card, c) => { if (v.me.won[c]) return; card.forEach((n, i) => { if (i !== E.FREE && n && called.has(n) && !isDaub(v.me.marks[c], i)) ui.act({ type: 'daub', c, i }); }); });
    }
  } else if (!v.me) {
    cardsEl.className = 'cards n1';
    cardsEl.innerHTML = '<div class="brk"><h2>👀 Bạn đang xem</h2><p>Ván sau sẽ có thẻ cho bạn.</p></div>';
  } else {
    const inGame = v.players.some(p => p.id === me);
    cardsEl.className = 'cards n1';
    cardsEl.innerHTML = `<div class="brk"><h2>${v.phase === 'ended' ? '🏁 Kết quả chung cuộc' : v.round ? `✅ Xong ván ${v.round}` : '🎱 Phòng Bingo'}</h2>
      ${v.phase === 'break' && inGame ? `<div class="buy"><b>🎟️ Chọn thẻ cho ván ${v.round + 1}</b><div class="seg">${[1, 2, 3, 4].map(n => `<button type="button" data-nc="${n}" aria-pressed="${(v.nc || 2) === n}">${n} thẻ</button>`).join('')}</div></div>` : ''}
      <p id="brk-t">${v.phase === 'ended' ? '' : `Ván ${v.round + 1} bắt đầu sau vài giây…`}</p>
      <ol class="rank">${order.map((p, i) => `<li class="${p.id === me ? 'me' : ''}"><span class="md">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${avatar(p.name, 26)}${esc(cleanName(p.name))}<small>· ${p.bingos} BINGO · 💰${p.coins}</small><span class="sc">${p.score}</span></li>`).join('')}</ol></div>`;
  }
  // thanh phép ⚡
  const pb = $('#pbar');
  if (v.me && playing) {
    const pct = Math.round(v.me.charge / E.CHARGE_NEED * 100), pw = v.me.power[0];
    pb.innerHTML = `<div class="charge"><span>⚡</span><div class="bar"><i style="width:${pct}%"></i></div><small>${v.me.charge}/${E.CHARGE_NEED}</small></div>
      <button type="button" class="btn pw${pw ? ' go' : ''}" id="btn-pw" ${pw ? '' : 'disabled'}>${pw ? `${E.POWERS[pw].e} ${E.POWERS[pw].name}` : '⚡ Chưa có phép'}${v.me.power.length > 1 ? ` (+${v.me.power.length - 1})` : ''}</button>
      ${v.me.x2 ? '<span class="x2">✖️2 cả ván</span>' : ''}`;
    pb.style.display = '';
  } else pb.style.display = 'none';
  // nhật ký ván
  if (v.gid + ':' + v.round !== (render._fg || '')) { render._fg = v.gid + ':' + v.round; feedN = v.log ? Math.max(0, ...v.log.map(e => e.n)) : 0; $('#feed').innerHTML = ''; }
  if (v.log) for (const e of v.log) { if (e.n <= feedN) continue; feedN = e.n;
    if (e.t === 'bingo') { feed(`🏆 <b>${nameOf(v, e.id)}</b> BINGO #${e.k} (+${e.pts}) – ${E.LINE_NAME[e.line] || ''}!`); beep(e.id === me ? 'win' : 'draw'); }
    else if (e.t === 'miss') { feed(`😅 <b>${nameOf(v, e.id)}</b> BINGO hụt −30!`); if (e.id === me) beep('miss'); }
    else if (e.t === 'power') { feed(`${E.POWERS[e.k].e} <b>${nameOf(v, e.id)}</b> dùng phép <b>${E.POWERS[e.k].name}</b>!`); beep('power'); } }
  // nút hành động
  let acts = '';
  if (playing && v.me) {
    const anyReal = v.me.cards.some((_, c) => !v.me.won[c] && E.lineDone(realMask(v, c), v.opts.pattern));
    const anyMarked = v.me.cards.some((_, c) => !v.me.won[c] && E.lineDone(v.me.marks[c], v.opts.pattern));
    acts += `<button class="btn pri bingo${anyReal || anyMarked ? ' go' : ''}" data-a="bingo">BINGO!</button><button class="btn" data-a="auto" title="Máy chạm số giúp / tự chạm">${autoDaub ? '🤖 Chạm giúp' : '👆 Tự chạm'}</button>`;
    if (ui.isHost) acts += `<button class="btn" data-a="pause">${v.paused ? '▶' : '⏸'}</button>`;
  } else if (!playing) acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '<button class="btn" data-a="sum">🏅 Kết quả</button>';
  $('#acts').innerHTML = acts;
  // âm thanh khi có số mới
  if (prev && prev.gid === v.gid && newDraw && lastN) { beep('draw'); sayN(lastN); }
  // chủ phòng: nhắc máy theo nhịp (tick mở ván / rao số kế)
  if (ui.isHost && v.deadline) {
    const k = `${v.gid}|${v.phase}|${v.round}|${v.called.length}|${v.paused}`;
    if (k !== tickKey) { tickKey = k; clearTimeout(render._t); const left = Math.max(60, v.deadline - (Date.now() + skew)); render._t = setTimeout(() => { if (ui.view && ui.view.gid === v.gid && ui.isHost) ui.act({ type: 'tick' }); }, left); }
  }
  if (v.phase === 'ended' && endShown !== v.gid) { endShown = v.gid; beep('win'); setTimeout(() => ui.view === v && showSummary(v), 900); }
  if (v.phase !== 'ended') endShown = '';
}
function feed(html) { const f = $('#feed'); if (!f) return; const d = document.createElement('div'); d.innerHTML = html; f.prepend(d); while (f.children.length > 4) f.lastChild.remove(); }
$('#cards').addEventListener('click', e => {
  const v = ui.view; if (!v || !v.me || v.phase !== 'play') return;
  const bg = e.target.closest('[data-bingo]');
  if (bg) { const c = +bg.dataset.bingo; if (v.me.won[c]) return;
    const real = E.lineDone(realMask(v, c), v.opts.pattern), marked = E.lineDone(v.me.marks[c], v.opts.pattern);
    if (!real && !marked) { ui.toast('Chưa đủ đường nào đâu – coi chừng BINGO hụt −30 😄'); return; }
    ui.act({ type: 'bingo', c }); return; }
  const nc = e.target.closest('[data-nc]');
  if (nc) { ui.act({ type: 'cards', n: +nc.dataset.nc }); ls.set('bingo-nc', nc.dataset.nc); return; }
  const cell = e.target.closest('.cell.n'); if (!cell) return;
  const c = +cell.dataset.c, i = +cell.dataset.i, n = v.me.cards[c][i];
  if (isDaub(v.me.marks[c], i)) { ui.toast(`Số ${n} đã đánh dấu rồi`); return; }
  if (!v.called.includes(n)) {
    if (!v.opts.free) { cell.classList.remove('no'); void cell.offsetWidth; cell.classList.add('no'); beep('no'); ui.toast(`Số ${E.letterOf(n)}${n} chưa ra mà 😄`); return; }
    ui.act({ type: 'daub', c, i }); beep('dab'); return; /* chạm trước */
  }
  ui.act({ type: 'daub', c, i }); beep('dab');
});
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.view) return; const v = ui.view, a = b.dataset.a;
  if (a === 'bingo') { /* bấm BINGO ở thẻ gần thắng nhất (ưu tiên đường thật, rồi đường đã chạm) */
    let pick = -1, real = false;
    v.me.cards.forEach((_, c) => { if (v.me.won[c]) return; if (E.lineDone(realMask(v, c), v.opts.pattern)) { pick = c; real = true; } else if (pick < 0 && E.lineDone(v.me.marks[c], v.opts.pattern)) pick = c; });
    if (pick < 0) { ui.toast('Chưa đủ đường nào đâu – coi chừng BINGO hụt −30 😄'); return; }
    if (!real) ui.toast('⚠️ Hàng này có số chưa ra – bấm là BINGO hụt đó!');
    ui.act({ type: 'bingo', c: pick });
  }
  else if (a === 'auto') { autoDaub = !autoDaub; ls.set('bingo-auto', autoDaub ? '1' : '0'); ui.toast(autoDaub ? '🤖 Máy chạm số giúp bạn' : '👆 Tự chạm: số nào ra thì chạm vào ô đó'); render(v, v); }
  else if (a === 'pause') ui.act({ type: 'pause', on: !v.paused });
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
  else if (a === 'sum') showSummary(v);
});
$('#pbar').addEventListener('click', e => { if (e.target.closest('#btn-pw')) ui.act({ type: 'power' }); });
function showSummary(v) {
  const me = ui.myId, w = v.winners || [], order = [...v.players].sort((a, b) => b.score - a.score);
  const head = !w.length ? '🏁 Hết ván!' : w.includes(me) ? '🏆 Bạn thắng chung cuộc!' : `🏆 ${w.map(id => nameOf(v, id)).join(' & ')} thắng!`;
  ui.openModal(`<h2>${head}</h2><p style="text-align:center;color:var(--muted);font-weight:800;margin:0">Sau ${v.round} ván · ${(v.called || []).length} số ván cuối</p>
    <ol class="rank">${order.map((p, i) => `<li class="${p.id === me ? 'me' : ''}"><span class="md">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${avatar(p.name, 26)}${esc(cleanName(p.name))}<small>· ${p.bingos} BINGO · 💰${p.coins}</small><span class="sc">${p.score}</span></li>`).join('')}</ol>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
$('#btn-board').onclick = () => {
  const v = ui.view; if (!v) return; const called = v.called || [], cs = new Set(called), last = called[called.length - 1];
  ui.openModal(`<h2>🔢 Các số đã ra (${v.called.length}/75)</h2><div class="board">${Array.from({ length: 75 }, (_, i) => `<i class="b${E.letterOf(i + 1).toLowerCase()}${i + 1 === last ? ' last' : cs.has(i + 1) ? ' on' : ''}">${E.letterOf(i + 1)}${i + 1}</i>`).join('')}</div><div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Bingo Siêu Tốc</h2>
    <p>Mỗi người có <b>1–4 thẻ Bingo</b> 5×5 (75 số, cột B 1–15, I 16–30, N 31–45, G 46–60, O 61–75; ô giữa ★ miễn phí).</p>
    <h3>Chạm số</h3><ul><li>Máy <b>rao số liên tục</b> theo nhịp đã chọn (3 / 4 / 6 giây một số).</li><li>Thẻ bạn có số đó thì <b>chạm vào ô</b> để đánh dấu – chạm ngay lúc số vừa ra được <b>thưởng tốc độ +2</b>.</li><li>Để <b>🤖 Chạm giúp</b> thì máy chạm hộ; chuyển sang <b>👆 Tự chạm</b> nếu thích tự tay.</li><li>Ô 💰 cho xu (+15 điểm), ô 🎁 mở rương (điểm hoặc phép).</li></ul>
    <h3>BINGO!</h3><ul><li>Đủ <b>1 đường</b> (hàng ngang / hàng dọc / đường chéo – hoặc mẫu đã chọn: 4 góc, phủ kín thẻ) thì bấm <b>BINGO!</b> thật nhanh – người đúng đầu tiên được nhiều điểm nhất.</li><li>Mỗi ván chỉ có <b>một số lượt BINGO có hạn</b> – hết lượt là hết ván.</li><li>Bấm BINGO mà chưa đủ đường là <b>BINGO hụt: −30 điểm</b> và khóa 3 giây. Coi chừng ô chạm trước mà số chưa ra – ô đó không tính!</li></ul>
    <h3>Phép ⚡</h3><ul><li>Đánh dấu đủ <b>6 ô</b> thì nạp đầy 1 phép (giữ tối đa 3): đánh dấu sẵn 1–3 ô, ⭐ thắng ngay, 🎁 rương báu, ✖️ nhân đôi điểm, 🃏 đánh dấu thần.</li></ul>
    <h3>Tính điểm</h3><ul><li>Chạm đúng +2 (chạm nhanh +2 nữa), BINGO đầu tiên +150 rồi giảm dần theo thứ tự. Cộng điểm qua các ván, ai nhiều điểm nhất thắng chung cuộc.</li></ul>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
/* vòng đếm ngược quanh bóng + đếm ngược giờ nghỉ */
setInterval(() => {
  const v = ui.view; if (!v || !v.deadline) { const r = $('#ring'); if (r) r.style.strokeDashoffset = 0; return; }
  const total = v.phase === 'play' ? (v.called.length ? v.opts.speed * 1000 : E.FIRST_MS) : v.round ? E.BREAK_MS : E.START_MS;
  const left = Math.max(0, v.deadline - (Date.now() + skew)), frac = left / total;
  const r = $('#ring'); if (r) r.style.strokeDashoffset = String(289 * (1 - frac));
  const bt = $('#brk-t'); if (bt && v.phase === 'break') bt.textContent = `⏳ Ván ${v.round + 1} bắt đầu sau ${Math.max(0, Math.ceil(left / 1000))} giây`;
}, 120);
const drawBtns = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawBtns();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('bingo-sound', sound ? '1' : '0'); drawBtns(); if (sound) beep('draw'); else try { speechSynthesis.cancel(); } catch (e) {} };

const ui = gameKit({
  game: 'bingo', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { clearTimeout(render._t); tickKey = ''; endShown = null; feedN = 0; } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
