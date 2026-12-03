// 🎲 Nảy Số – giao diện. Luật ở engine.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
const LV = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
let sound = ls.get('nayso-sound') !== '0', endShown = null, dl = 0, total = 1, lastTO = 0, ac = null, clearedKey = '';
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { ok: [[660, 0, .07], [880, .07, .1]], miss: [[220, 0, .18], [165, .14, .22]], tick: [[1100, 0, .03]], end: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.1, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
const cueHTML = c => esc(c).replace('___', '<i>___</i>');
$('#hero').innerHTML = '<div class="demo"><b>bánh <i>___</i></b><span>→</span><b>mì = bao · trùng đúng 1 người +3</b></div>';
// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length, seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/8 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 8 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🏆 Điểm về đích</b>${seg('goal', [[15, '15 điểm'], [25, '25 điểm'], [35, '35 điểm']])}<small>Ai đủ điểm trước thì thắng.</small></div>
    <div class="opt"><b>⏱️ Thời gian mỗi vòng</b>${seg('time', [[30, '30 giây'], [45, '45 giây'], [60, '60 giây']])}<small>Hết giờ thì lật bài với những từ đã viết.</small></div>
    <div class="opt"><b>🤖 Sức máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Chỉ dùng khi có máy trong bàn.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 3; $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();
// ---------- ván chơi ----------
const nameOf = (v, id) => { const p = v.players.find(x => x.id === id); return p ? esc(cleanName(p.name)) : '?'; };
const ptsBadge = pts => pts === 3 ? '<b class="pts p3">+3</b>' : pts === 1 ? '<b class="pts p1">+1</b>' : '<b class="pts p0">+0</b>';
function draw(v, fresh) {
  const me = ui.myId, ended = v.phase === 'ended';
  $('#round').textContent = ended ? '🏁 Hết ván' : `🎲 Vòng ${v.round} · đủ ${v.opts.goal} điểm thắng`;
  $('#seats').innerHTML = v.players.map(p => `<div class="seat${p.done ? ' done' : ''}"><span class="sc">${p.score}</span>${avatar(p.name, 28)}<span class="nm">${esc(cleanName(p.name))}${p.id === me ? ' (bạn)' : ''}<small>${ended ? '' : p.done ? '✓ đã viết' : v.phase === 'write' ? 'đang nghĩ…' : p.ready ? '✓ sẵn sàng' : '…'}</small></span></div>`).join('');
  $('#card').innerHTML = `<span class="clk" id="clk"></span><div class="lbl">${ended ? 'Thẻ cuối cùng' : v.phase === 'reveal' ? 'Lật bài!' : 'Điền vào chỗ trống'}</div><div class="w">${cueHTML(v.cue)}</div><div class="who">${v.phase === 'write' ? 'Viết bí mật 1 từ – đừng để ai thấy!' : v.phase === 'reveal' ? 'Cùng xem ai trùng ý với ai 👇' : ''}</div><div class="bar"><i id="bar"></i></div>`;
  if (fresh) { $('#card').classList.remove('pop'); void $('#card').offsetWidth; $('#card').classList.add('pop'); }
  let msg = '', res = '', acts = '';
  if (ended) {
    const wins = v.winner || [];
    msg = wins.includes(me) ? '🎉 Bạn thắng – vua nảy số là đây!' : `🏆 ${wins.map(id => nameOf(v, id)).join(', ')} thắng!`;
    if (v.res) res = resHTML(v);
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '';
  } else if (v.phase === 'reveal') {
    msg = 'Kết quả vòng này:';
    res = resHTML(v);
    if (v.hints) res += `<div class="hints"><small>💡 Cả bàn hay viết: ${v.hints.map(h => esc(h)).join(' · ')}</small></div>`;
    acts = (v.players.find(p => p.id === me) || {}).ready ? '' : '<button class="btn pri" data-a="next">▶ Vòng sau</button>';
  } else {
    msg = v.spec ? '<small>👀 Bạn đang xem.</small>' : v.mine ? `Bạn đã viết “<b>${esc(v.mine)}</b>” – chờ mọi người nha.` : 'Nghĩ nhanh – viết từ đầu tiên nảy ra trong đầu!';
    if (v.mine) msg += `<br><small>${v.players.filter(p => p.done).length}/${v.players.length} người đã viết.</small>`;
  }
  $('#msg').innerHTML = msg; $('#res').innerHTML = res; $('#acts').innerHTML = acts;
  $('#say').classList.toggle('off', v.phase !== 'write' || !!v.mine || v.spec);
  $('#say').style.display = ended || v.spec || v.phase === 'reveal' ? 'none' : '';
  /* chỉ xóa ô nhập khi sang vòng mới – máy trả lời làm view mới liên tục, xóa theo seq sẽ nuốt chữ người chơi đang gõ */
  if (v.phase === 'write' && !v.mine && !v.spec) { const key = v.gid + ':' + v.round; if (clearedKey !== key) { clearedKey = key; $('#inp').value = ''; if (matchMedia('(pointer:fine)').matches) $('#inp').focus(); } }
  tickClock();
}
function resHTML(v) {
  const g = (v.res.groups || []).map(gr => `<li class="${gr.pts === 3 ? 'pair' : gr.pts === 1 ? 'multi' : 'solo'}"><span class="w">“${esc(gr.w)}”</span><span class="who">${gr.ids.map(id => nameOf(v, id)).join(', ')}</span>${ptsBadge(gr.pts)}</li>`).join('');
  const none = (v.res.none || []).map(id => nameOf(v, id)).join(', ');
  return `<ul class="groups">${g}</ul>${none ? `<div class="none"><small>😶 Chưa kịp viết: ${none}</small></div>` : ''}`;
}
/* đồng hồ vòng: chủ phòng báo còn bao nhiêu ms; về 0 thì bất kỳ ai trong bàn cũng báo "hết giờ" (engine tự kiểm lại) */
function tickClock() {
  const v = ui.view; if (!v) return; const on = (v.phase === 'write' || v.phase === 'reveal') && v.left >= 0, left = on ? Math.max(0, dl - performance.now()) : 0, sec = Math.ceil(left / 1000), c = $('#clk'), b = $('#bar');
  if (c) { c.textContent = on ? sec : ''; c.style.display = on ? '' : 'none'; c.classList.toggle('low', on && sec <= 5); } if (b) b.style.width = on ? Math.min(100, left / total * 100) + '%' : '0';
  if (on && left <= 0 && !v.spec && performance.now() - lastTO > 1500) { lastTO = performance.now(); ui.act({ type: 'timeout' }); }
  if (on && sec <= 5 && sec > 0 && v.phase === 'write' && tickClock.s !== v.seq + ':' + sec) { tickClock.s = v.seq + ':' + sec; beep('tick'); }
}
setInterval(tickClock, 200);
function render(v, prev) {
  const fresh = !prev || prev.gid !== v.gid || prev.seq !== v.seq;
  if (v.left >= 0 && fresh) { dl = performance.now() + v.left; total = v.phase === 'reveal' ? E.REVEAL_MS : Math.max(v.opts.time * 1000, v.left); }
  if (fresh && prev && prev.gid === v.gid && v.phase === 'reveal' && prev.phase === 'write') beep('ok');
  draw(v, fresh);
  if (v.phase === 'ended') { if (endShown !== v.gid) { endShown = v.gid; beep('end'); } } else endShown = null;
}
$('#say').addEventListener('submit', e => {
  e.preventDefault(); const v = ui.view; if (!v || v.spec || v.phase !== 'write' || v.mine) return;
  if (!$('#inp').value.trim()) return;
  ui.act({ type: 'say', text: $('#inp').value }); $('#inp').select();
});
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('button'), v = ui.view; if (!b || !v) return; const a = b.dataset.a;
  if (a === 'next') ui.act({ type: 'next' }); else if (a === 'again' && ui.isHost) ui.net.raw.start(); else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
});
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Nảy Số</h2>
    <p><b>Mục tiêu:</b> ai đủ điểm mục tiêu (mặc định 25) trước thì thắng.</p>
    <ul><li>Mỗi vòng lật 1 thẻ có chỗ trống, ví dụ <i>“bánh ___”</i>. Mọi người <b>cùng lúc viết bí mật 1 từ</b> điền vào – viết từ đầu tiên nảy ra trong đầu, đừng nghĩ quá lâu!</li>
    <li>Hết giờ hoặc khi cả bàn đã viết xong thì <b>lật bài</b>: từ của bạn <b>trùng đúng 1 người</b> khác được <b>+3 điểm</b>, trùng từ <b>3 người trở lên</b> chỉ được <b>+1</b>, không trùng ai được <b>0</b>.</li>
    <li>Viết từ <b>quá quen</b> thì dễ bị trùng nhiều người (chỉ +1), viết từ <b>quá lạ</b> thì chẳng trùng ai (0 điểm). Đoán xem cả bàn đang nghĩ gì mới là hay!</li>
    <li>Từ được tính <b>không phân biệt dấu và chữ hoa</b>: “trà” = “tra” = “Trà”.</li>
    <li>Chơi với máy có 3 mức: Dễ – Vừa – Khó.</li></ul>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('nayso-sound', sound ? '1' : '0'); drawSound(); beep('ok'); };
const ui = gameKit({ game: 'nayso', net: NET, onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); }, onState: (v, prev) => { if (v) render(v, prev); else endShown = null; }, offline: h => { h.addBot(); h.addBot(); h.addBot(); } });
