// 🔍 Bộ Ba (Nana) – giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=2';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
let sound = ls.get('boba-sound') !== '0';
let ac = null, endShown = '', tmo = null, seenFx = 0;
/* lá "Nana": nền kem, số to mỗi số một màu + một bé mặt tròn tự vẽ */
const COL = ['', '#ff7b8f', '#ff9a4d', '#ffc531', '#a8d64a', '#4cc98a', '#3fc6c9', '#e8584a', '#5aa8f0', '#7c84f2', '#b07ef0', '#f27ac8', '#8a6a5a'];
const EYE = ['', 'dot', 'happy', 'dot', 'wink', 'big', 'dot', 'star', 'happy', 'big', 'sleep', 'dot', 'wink'];
const MOUTH = ['', 'smile', 'o', 'cat', 'smile', 'tongue', 'grin', 'grin', 'o', 'smile', 'tiny', 'cat', 'grin'];
const TOP = ['', 'ears', 'leaf', 'horn', 'ears', 'tuft', 'ant', 'crown', 'leaf', 'ears', 'tuft', 'bow', 'horn'];
function face(v) {
  const c = COL[v], ink = '#3a2a2a';
  const top = { ears: `<path d="M12 16 9 5l9 7zM36 16l3-11-9 7z" fill="${c}"/>`, leaf: `<path d="M24 10c0-5 5-7 9-6-1 4-5 6-9 6z" fill="#5cbf5a"/>`, horn: `<path d="M21 11l3-8 3 8z" fill="#ffe08a" stroke="${ink}"/>`, tuft: `<path d="M19 11c1-5 3-6 5-7 0 2 2 3 4 2-1 3-3 5-9 5z" fill="${c}"/>`, ant: `<path d="M18 11l-3-7M30 11l3-7" stroke="${ink}" stroke-width="1.5"/><circle cx="15" cy="4" r="2" fill="#ffd84a"/><circle cx="33" cy="4" r="2" fill="#ffd84a"/>`, crown: `<path d="M16 11l1-7 4 4 3-5 3 5 4-4 1 7z" fill="#ffd84a" stroke="${ink}"/>`, bow: `<path d="M24 9l-7-4v8zM24 9l7-4v8z" fill="#ff4f86"/><circle cx="24" cy="9" r="2" fill="#ff4f86"/>` }[TOP[v]];
  const e = { dot: '<circle cx="18" cy="24" r="2.4"/><circle cx="30" cy="24" r="2.4"/>', big: '<circle cx="18" cy="24" r="3.6"/><circle cx="30" cy="24" r="3.6"/><circle cx="19.2" cy="22.8" r="1.2" fill="#fff"/><circle cx="31.2" cy="22.8" r="1.2" fill="#fff"/>', happy: `<path d="M15 25q3-4 6 0M27 25q3-4 6 0" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`, wink: `<circle cx="18" cy="24" r="2.4"/><path d="M27 24h6" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`, sleep: `<path d="M15 24q3 3 6 0M27 24q3 3 6 0" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`, star: '<path d="M18 20l1.2 2.8 3 .3-2.3 2 .7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.3zM30 20l1.2 2.8 3 .3-2.3 2 .7 3-2.6-1.6-2.6 1.6.7-3-2.3-2 3-.3z" fill="#fff8c8" stroke="#3a2a2a" stroke-width=".8"/>' }[EYE[v]];
  const m = { smile: `<path d="M20 30q4 4 8 0" stroke="${ink}" stroke-width="2" fill="none" stroke-linecap="round"/>`, o: `<ellipse cx="24" cy="31" rx="2.2" ry="2.6" fill="${ink}"/>`, cat: `<path d="M20 30q2 2 4 0q2 2 4 0" stroke="${ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`, tongue: `<path d="M20 29q4 5 8 0z" fill="${ink}"/><path d="M22.5 31.5q1.5 2.5 3 0z" fill="#ff7b8f"/>`, grin: `<path d="M19 29h10q-1 5-5 5t-5-5z" fill="${ink}"/><path d="M20.5 29.6h7v1.6h-7z" fill="#fff"/>`, tiny: `<path d="M22.5 31h3" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>` }[MOUTH[v]];
  return `<svg class="cr" viewBox="0 0 48 44" aria-hidden="true">${top}<ellipse cx="24" cy="27" rx="17" ry="15" fill="${c}"/><ellipse cx="19" cy="20" rx="6" ry="3" fill="#fff" opacity=".35"/><g fill="${ink}">${e}</g><circle cx="13" cy="30" r="2.6" fill="#ff6b8a" opacity=".45"/><circle cx="35" cy="30" r="2.6" fill="#ff6b8a" opacity=".45"/>${m}</svg>`;
}
const card = (v, cls = '') => `<div class="tc ${cls}" style="--c:${COL[v]}"><b>${v}</b>${face(v)}<em>${v}</em></div>`;
const back = (cls = '') => `<div class="tc bk ${cls}"><i>?</i></div>`;
$('#hero').innerHTML = [7, 7, 7].map((v, i) => card(v, 'h' + i)).join('');

function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { flip: [[600, 0, .05], [800, .03, .06]], match: [[523, 0, .08], [784, .07, .12]], miss: [[300, 0, .14], [220, .1, .2]], trio: [[523, 0, .1], [659, .09, .1], [784, .18, .1], [1047, .27, .3]], turn: [[659, 0, .1], [880, .08, .14]], lose: [[330, 0, .2], [262, .2, .2], [196, .4, .5]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.1, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/6 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 6 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `<div class="otop"><b>🏆 Cách thắng</b>${seg('mode', [[0, 'Thường: 3 Bộ Ba'], [1, 'Cay: 2 Bộ Ba liên kết']])}<small>Liên kết = tổng hoặc hiệu bằng 7 (1–6, 1–8, 2–5, 2–9…). Bộ Ba số 7 luôn thắng ngay.</small></div>
    <div class="otop"><b>🤝 Chơi đồng đội</b>${seg('team', [[0, 'Không'], [1, 'Có (4 hoặc 6 người)']])}<small>Đồng đội ngồi đối diện, chia hết bài, dùng chung Bộ Ba; đầu ván và mỗi khi đội khác ăn Bộ Ba thì lén đổi cho nhau 1 lá.</small></div>
    <div class="otop"><b>🤖 Trí nhớ bot</b>${seg('level', [[1, 'Dễ: hay quên'], [2, 'Vừa'], [3, 'Khó: nhớ hết']])}</div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 3;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
const TEAMC = ['#e8384f', '#2f7fe0', '#2fb35a'];
const whyTxt = v => v.why === 'seven' ? 'ăn Bộ Ba số 7 – thắng ngay!' : v.why === 'spicy' ? 'có 2 Bộ Ba liên kết.' : v.why === 'most' ? 'nhiều Bộ Ba nhất.' : 'đủ 3 Bộ Ba.';
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended';
  const myTurn = !!me && v.cur === ui.myId && v.step === 'go', go = myTurn && v.rev.length < 3;
  const fails = v.step === 'shown' && !v.trio;
  $('#round').textContent = ended ? '🏁 Hết ván' : v.opts.mode ? '🌶️ Cay: 2 Bộ Ba liên kết' : '🔍 Thường: 3 Bộ Ba';
  /* bàn giữa: lá úp */
  $('#table').innerHTML = v.table.length ? v.table.map((t, i) => t.gone ? '<div class="slot gone"></div>' : `<button type="button" class="slot${t.v != null ? ' up' : ''}${go && t.v == null ? ' can' : ''}${fails && t.v != null ? ' bad' : ''}" data-flip="${i}" ${go && t.v == null ? '' : 'tabindex="-1"'}>${t.v != null ? card(t.v) : back()}</button>`).join('') : '<div class="empty">Chơi đồng đội: không có lá giữa bàn</div>';
  /* người chơi */
  $('#opps').innerHTML = v.players.map(p => {
    const mine = p.id === ui.myId;
    const lo = p.shown.filter(x => x.end === 'lo').sort((a, b) => a.idx - b.idx), hi = p.shown.filter(x => x.end === 'hi').sort((a, b) => a.idx - b.idx);
    const hid = Math.max(0, p.n - p.shown.length), canAsk = go && p.n > p.shown.length;
    const teamTag = v.team ? `<span class="tm" style="--c:${TEAMC[p.team]}">Đội ${p.team + 1}</span>` : '';
    const fan = mine && !ended ? '' : `<div class="hrow">${canAsk ? `<button type="button" class="ask" data-ask="${p.id}" data-end="lo">⬇<small>nhỏ nhất</small></button>` : ''}
      <div class="fan">${lo.map(x => card(x.v, 'sm' + (fails ? ' bad' : ''))).join('')}${ended && p.hand ? p.hand.map(x => card(x, 'sm dim')).join('') : Array.from({ length: Math.min(hid, 12) }, () => back('sm')).join('')}${hi.map(x => card(x.v, 'sm' + (fails ? ' bad' : ''))).join('')}</div>
      ${canAsk ? `<button type="button" class="ask" data-ask="${p.id}" data-end="hi">⬆<small>lớn nhất</small></button>` : ''}</div>`;
    return `<div class="pp${v.cur === p.id ? ' on' : ''}${mine ? ' mine' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}${v.mate === p.id ? ' mate' : ''}" data-pid="${p.id}">
      <div class="ph">${avatar(p.name, 22)}<b class="nm">${mine ? 'Bạn' : esc(cleanName(p.name))}</b>${teamTag}${v.swap && p.id in v.swap ? `<span class="sw">${v.swap[p.id] ? '✔ đã đổi' : '🔄 đang chọn'}</span>` : ''}<span class="tri">${p.trios.map(x => card(x, 'xs')).join('') || '<small>chưa có Bộ Ba</small>'}</span></div>
      ${fan}</div>`;
  }).join('');
  /* tay mình */
  const swapMe = v.phase === 'swap' && me && v.swap && ui.myId in v.swap && !v.swap[ui.myId];
  if (me && me.hand) {
    const up = new Set(me.shown.map(x => x.idx)), canMe = go && me.n > me.shown.length;
    $('#hand').innerHTML = `${canMe ? `<button type="button" class="ask big" data-ask="${ui.myId}" data-end="lo">⬇<small>lật lá nhỏ nhất</small></button>` : ''}<div class="mh">${me.hand.map((x, i) => `<button type="button" class="hc${up.has(i) ? ' up' : ''}${swapMe ? ' can' : ''}" data-give="${x}" ${swapMe ? '' : 'tabindex="-1"'}>${card(x)}</button>`).join('') || '<div class="empty">Hết bài trên tay</div>'}</div>${canMe ? `<button type="button" class="ask big" data-ask="${ui.myId}" data-end="hi">⬆<small>lật lá lớn nhất</small></button>` : ''}`;
  } else $('#hand').innerHTML = '';
  $('#hand').hidden = ended || !me;
  /* thông báo + nút */
  let msg = '', acts = '';
  const revTxt = v.rev.length ? `<div class="revs">${v.rev.map(r => card(r.v, 'mid')).join('')}${Array.from({ length: 3 - v.rev.length }, () => '<div class="tc ghost"></div>').join('')}</div>` : '';
  if (ended) {
    const won = v.winner.includes(ui.myId);
    msg = `${!me ? '🏆' : won ? '🎉 Bạn thắng!' : '😵 Thua rồi!'} <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> ${whyTxt(v)}`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '<span class="wait">Chờ chủ phòng mở ván mới…</span>';
  } else if (v.phase === 'swap') {
    msg = swapMe ? `🤝 Chạm 1 lá trên tay để <b>lén đưa ${nmOf(v, v.mate)}</b> (đồng đội). Không được ra dấu!` : '🤝 Các đội đang lén đổi bài cho đồng đội…';
  } else if (v.step === 'shown') {
    msg = revTxt + (v.trio ? `🎉 <b>${nmOf(v, v.cur)}</b> ăn Bộ Ba số <b>${v.rev[0].v}</b>!` : '❌ Lệch số – mọi lá về chỗ cũ. Nhớ kỹ nhé!');
    if (v.cur === ui.myId) acts = '<button class="btn pri" data-a="ok">Tiếp <small id="cd"></small></button>';
  } else if (myTurn) {
    msg = revTxt + (v.rev.length ? `Đã lật ${v.rev.length}/3 lá số <b>${v.rev[0].v}</b> – lật tiếp 1 lá cùng số!` : 'Tới lượt bạn: lật 1 lá úp giữa bàn, hoặc hỏi lá <b>nhỏ nhất / lớn nhất</b> của ai đó (kể cả bạn).');
  } else msg = revTxt + `<small>${nmOf(v, v.cur)} đang lật…</small>`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  clearInterval(tmo); tmo = null;
  if (v.step === 'shown' && !ended && v.cur === ui.myId) {
    const end = Date.now() + v.left;
    const tick = () => { const l = Math.max(0, end - Date.now()), el = $('#cd'); if (el) el.textContent = Math.ceil(l / 1000) + 's'; if (l <= 0) { clearInterval(tmo); tmo = null; ui.act({ type: 'timeout' }); } };
    tick(); tmo = setInterval(tick, 300);
  }
  if (prev && prev.gid === v.gid) {
    if (v.rev.length > (prev.rev || []).length) beep(v.rev.length > 1 && v.rev[v.rev.length - 1].v !== v.rev[0].v ? 'miss' : v.rev.length > 1 ? 'match' : 'flip');
    for (const f of v.fx) if (f.id > seenFx && f.t === 'trio') beep('trio');
  }
  seenFx = Math.max(seenFx, ...v.fx.map(f => f.id), 0);
  if (myTurn && prev && prev.cur !== ui.myId) beep('turn');
  if (ended && endShown !== v.gid) { endShown = v.gid; if (!v.winner.includes(ui.myId)) setTimeout(() => beep('lose'), 300); }
}
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return; const b = e.target.closest('button'); if (!b) return;
  const a = b.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'ok') return ui.act({ type: 'ok' });
  if (b.dataset.give != null && v.phase === 'swap') return ui.act({ type: 'give', v: +b.dataset.give });
  if (v.cur !== ui.myId || v.step !== 'go') return;
  if (b.dataset.flip != null) return ui.act({ type: 'flip', i: +b.dataset.flip });
  if (b.dataset.ask) return ui.act({ type: 'ask', pid: b.dataset.ask, end: b.dataset.end });
});
function showSummary(v) {
  const me = ui.myId, won = v.winner.includes(me);
  const order = [...v.players].sort((a, b) => b.trios.length - a.trios.length || a.n - b.n);
  ui.openModal(`<h2>${v.winner.includes(me) ? '🎉 Bạn thắng!' : `🏆 ${nmOf(v, v.winner[0])} thắng`}</h2>
    <p style="text-align:center;color:var(--muted);margin:4px 0 0">${whyTxt(v)}</p>
    <ul class="sum">${order.map(p => `<li class="${v.winner.includes(p.id) ? 'win' : ''}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.id === me ? ' (bạn)' : ''}<small>${p.trios.length ? 'Bộ Ba: ' + p.trios.join(', ') : 'chưa có Bộ Ba'} · còn ${p.n} lá</small></span><span class="chip-d">${p.trios.length} 🏆</span></li>`).join('')}</ul>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Bộ Ba</h2>
    <p>36 lá: 3 bộ số 1–12. Mỗi người cầm bài <b>xếp từ nhỏ tới lớn</b>, phần còn lại úp giữa bàn (3 người: 9 lá/người · 4: 7 · 5: 6 · 6: 5).</p>
    <p><b>Lượt của bạn</b>: lật từng lá, tối đa 3 lá. Mỗi lần chọn: lật <b>1 lá úp giữa bàn</b>, hoặc hỏi một người (kể cả bạn) lá <b>nhỏ nhất</b> hay <b>lớn nhất</b> trên tay họ – họ phải lật đúng lá đó.</p>
    <ul><li>Lá lật ra <b>cùng số</b> → lật tiếp. Đủ 3 lá cùng số → ăn <b>Bộ Ba</b>, hết lượt.</li><li><b>Lệch số</b> → hết lượt, mọi lá về chỗ cũ. Ai cũng thấy – nhớ kỹ!</li></ul>
    <p><b>Thắng:</b> Thường – 3 Bộ Ba bất kỳ · Cay – 2 Bộ Ba <b>liên kết</b> (tổng hoặc hiệu bằng 7: 1–6 · 3–10 …) · Cả hai: <b>Bộ Ba số 7</b> thắng ngay.</p>
    <p><b>Đồng đội</b> (4 hoặc 6 người): ngồi đối diện, chia hết bài (không có lá giữa bàn), dùng chung Bộ Ba. Đầu ván và mỗi khi đội khác ăn Bộ Ba, hai đồng đội lén đưa nhau 1 lá.</p>
    <p><small>Dựa trên luật Nana / Trio. Tên và hình các bé trên lá do GumballZ tự vẽ.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('boba-sound', sound ? '1' : '0'); drawSound(); beep('flip'); };
addEventListener('resize', () => { clearTimeout(render.t); render.t = setTimeout(() => ui.view && render(ui.view, null), 150); });

const ui = gameKit({
  game: 'boba', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) { const shown = endShown === v.gid; render(v, prev); if (v.phase === 'ended' && !shown) setTimeout(() => ui.view === v && showSummary(v), 800); } else { endShown = ''; clearInterval(tmo); } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
