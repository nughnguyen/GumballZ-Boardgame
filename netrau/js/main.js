// 🐃 Né Trâu – giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
let sound = ls.get('netrau-sound') !== '0', ac = null, sel = null, endShown = '';
let animKey = '', animN = 0, animT = null, lastV = null, cdT = null, tmoKey = '';
const HEAD = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M3 3q1 6 6 6M21 3q-1 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M6 8q6-3 12 0l-1 7q-5 5-10 0z" fill="currentColor"/><circle cx="9.6" cy="11.4" r="1.3" fill="var(--k,#2a2340)"/><circle cx="14.4" cy="11.4" r="1.3" fill="var(--k,#2a2340)"/><ellipse cx="12" cy="15.6" rx="2.6" ry="1.6" fill="var(--k,#2a2340)" opacity=".55"/></svg>';
const HI = `<i class="hi">${HEAD}</i>`;
const heads = n => `<span class="hd">${HEAD.repeat(n)}</span>`;
const card = (c, cls = '', attr = '') => `<span class="nc b${E.bulls(c)} ${cls}" ${attr}>${heads(E.bulls(c))}<b>${c}</b></span>`;
$('#hero').innerHTML = [55, 6, 22, 104].map((c, i) => card(c, 'h' + i)).join('');

function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { pick: [[660, 0, .05]], place: [[440, 0, .06], [554, .04, .06]], flip: [[300, 0, .05], [500, .03, .05]],
      moo: [[150, 0, .4], [120, .2, .35]], turn: [[659, 0, .1], [880, .08, .14]],
      win: [[392, 0, .15], [494, .15, .15], [587, .3, .15], [784, .45, .5]], lose: [[330, 0, .2], [262, .2, .2], [196, .4, .5]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = kind === 'moo' ? 'sawtooth' : 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(kind === 'moo' ? .05 : .08, t + at + .02); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${info.max} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· bot</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < info.max ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm bot</button></div>` : '';
  $('#opts').innerHTML = `<div class="otop"><b>🏁 Hết ván khi có người đủ</b>${seg('goal', [[66, '66 🐃'], [33, '33 🐃'], [0, '1 lượt chia']])}<small>Ai ít trâu nhất thắng. 1 lượt chia = hết 10 lá là xong.</small></div>
    <div class="otop"><b>⏱️ Giờ chọn lá mỗi lượt</b>${seg('time', [[30, '30s'], [45, '45s'], [90, '90s'], [0, 'Không giới hạn']])}</div>
    <div class="otop"><b>🤖 Sức bot</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}</div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none'; $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || '?'));
function rowsAt(v, n) {
  const rows = v.before.map(r => [...r]);
  for (const st of v.steps.slice(0, n)) rows[st.r] = st.took ? [st.c] : [...rows[st.r], st.c];
  return rows;
}
function stepAnim() {
  animT = null; const v = lastV; if (!v) return;
  const st = v.steps[animN]; animN++;
  if (st) beep(st.took ? 'moo' : 'place');
  render(v, null);
}
function render(v, prev) {
  lastV = v;
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended';
  const key = v.gid + '.' + v.deal + '.' + v.trick;
  if (key !== animKey) { animKey = key; animN = 0; clearTimeout(animT); animT = null; sel = null; }
  if (v.phase === 'pick') animN = 0;
  const anim = animN < v.steps.length;
  if (anim && !animT) animT = setTimeout(stepAnim, animN === 0 ? 650 : E.STEP_MS);
  const rows = v.phase === 'pick' ? v.rows : rowsAt(v, animN), cur = anim ? v.steps[animN] : null;
  const choose = v.phase === 'row' && v.wait === ui.myId && !anim;
  const waitCard = v.phase === 'row' ? v.rev[v.steps.length] : null;
  $('#round').innerHTML = ended ? '🏁 Hết ván' : `Lượt ${v.trick}/10${v.deal > 1 ? ` · chia ${v.deal}` : ''}<span id="cd"></span>`;
  $('#opps').innerHTML = v.players.map(p => {
    const r = v.rev && v.rev.find(x => x.pid === p.id), si = r ? v.steps.findIndex(st => st.c === r.c) : -1, done = si >= 0 && si < animN;
    return `<div class="pp${p.id === ui.myId ? ' mine' : ''}${ended && v.winner.includes(p.id) ? ' won' : ''}${cur && cur.pid === p.id ? ' now' : ''}">${avatar(p.name, 22)}<span class="nm">${p.id === ui.myId ? 'Bạn' : esc(cleanName(p.name))}</span><span class="pt">${p.pts}${HI}</span>${v.phase === 'pick' ? `<span class="st">${p.picked ? '✅' : '🤔'}</span>` : r ? card(r.c, 'xs' + (done ? ' used' : '')) : ''}</div>`;
  }).join('');
  $('#rows').innerHTML = rows.map((r, i) => {
    const b = E.rowBulls(r), hot = cur && cur.r === i;
    return `<button type="button" class="row${choose ? ' can' : ''}${hot ? ' hot' : ''}" data-row="${i}" ${choose ? '' : 'tabindex="-1"'}>${[0, 1, 2, 3, 4, 5].map(k => r[k] != null ? card(r[k], k === r.length - 1 ? 'last' : '') : `<span class="slot${k === 5 ? ' six' : ''}">${k === 5 ? '6' : ''}</span>`).join('')}${choose ? `<span class="eat">Ăn ${b}${HI}</span>` : `<span class="rb">${b}${HI}</span>`}</button>`;
  }).join('');
  const hand = v.hand || [], picked = v.pick;
  $('#hand').innerHTML = me ? hand.map(c => card(c, (c === picked ? 'pk' : '') + (c === sel ? ' sel' : ''), v.phase === 'pick' ? `data-c="${c}" role="button" tabindex="0"` : '')).join('') : '';
  let msg = '', acts = '';
  if (ended) {
    const sc = [...v.players].sort((a, b) => a.pts - b.pts), won = v.winner.includes(ui.myId);
    msg = `${!me ? '🏆' : won ? '🎉 Bạn né trâu giỏi nhất!' : '🐃 Hết ván!'} <b>${v.winner.map(id => nmOf(v, id)).join(', ')}</b> thắng.<br><small>${sc.map(p => `${nmOf(v, p.id)} ${p.pts}🐃`).join(' · ')}</small>`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button><button class="btn" data-a="sum">🏅 Kết quả</button>' : '<button class="btn" data-a="sum">🏅 Kết quả</button>';
  } else if (v.phase === 'pick') {
    if (!me) msg = '<small>Cả bàn đang chọn lá…</small>';
    else if (picked != null) { msg = `Đã úp lá <b>${picked}</b> – chờ ${v.players.filter(p => !p.picked).length} người nữa…`; acts = '<button class="btn" data-a="unplay">Đổi lá</button>'; }
    else if (sel != null) {
      const r = E.rowFor(v.rows, sel);
      msg = `Lá <b>${sel}</b> sẽ vào ${r < 0 ? '<b class="red">không hàng nào – bạn phải ăn 1 hàng</b>' : v.rows[r].length >= 5 ? `hàng ${r + 1} <b class="red">làm lá thứ 6 – ăn ${E.rowBulls(v.rows[r])}🐃</b>` : `hàng ${r + 1} (nếu không ai chen trước)`}`;
      acts = `<button class="btn pri" data-a="play">Úp lá ${sel}</button>`;
    }
    else msg = 'Chọn 1 lá để úp – cả bàn lật cùng lúc, đặt từ nhỏ tới lớn.';
  } else if (choose) msg = `Lá <b>${waitCard.c}</b> nhỏ hơn mọi hàng – chạm <b>1 hàng</b> để ăn (lá của bạn mở hàng mới).`;
  else if (v.phase === 'row' && !anim) msg = `<small>${nmOf(v, v.wait)} đánh lá ${waitCard.c} nhỏ nhất – đang chọn hàng để ăn…</small>`;
  else if (cur) msg = cur.took ? `<b>${nmOf(v, cur.pid)}</b> đặt ${cur.c} → <b class="red">ăn ${cur.b}🐃</b>` : `<b>${nmOf(v, cur.pid)}</b> đặt ${cur.c} vào hàng ${cur.r + 1}`;
  else if (v.phase === 'show') {
    const mine = v.steps.filter(s => s.pid === ui.myId && s.took);
    msg = mine.length ? `Lượt này bạn ăn <b class="red">${mine.reduce((a, s) => a + s.b, 0)}🐃</b>` : 'Xong lượt – sang lượt sau.';
    acts = '<button class="btn" data-a="ok">Lượt sau ▶</button>';
  }
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  /* đồng hồ đếm ngược + tự động hết giờ */
  clearInterval(cdT); cdT = null;
  if (!ended && v.left >= 0 && (v.phase === 'pick' || v.phase === 'row' || v.phase === 'show')) {
    const end = Date.now() + v.left, k = key + v.phase + v.steps.length;
    const tick = () => {
      const el = $('#cd'); if (!el) { clearInterval(cdT); return; }
      const l = Math.max(0, end - Date.now());
      if (v.phase !== 'show') el.textContent = '· ' + Math.ceil(l / 1000) + 's';
      el.classList.toggle('low', l < 8000 && v.phase !== 'show');
      if (l <= 0 && tmoKey !== k && ui.view === v) { tmoKey = k; clearInterval(cdT); cdT = null; ui.act({ type: 'timeout' }); }
    };
    tick(); cdT = setInterval(tick, 400);
  }
  if (prev && prev.gid === v.gid && prev.phase === 'pick' && v.phase !== 'pick') beep('flip');
  if (v.phase === 'pick' && prev && prev.trick !== v.trick && me) beep('turn');
  if (choose && !(prev && prev.phase === 'row' && prev.wait === ui.myId)) beep('turn');
  if (ended) { if (endShown !== v.gid) { endShown = v.gid; beep(v.winner.includes(ui.myId) ? 'win' : 'lose'); setTimeout(() => ui.view === v && showSummary(v), 800); } } else endShown = '';
}
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return;
  const el = e.target.closest('[data-c],[data-row],[data-a]'); if (!el) return;
  const a = el.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (a === 'sum') return showSummary(v);
  if (a === 'ok') return ui.act({ type: 'ok' });
  if (a === 'unplay') return ui.act({ type: 'unplay' });
  if (a === 'play' && sel != null) { const c = sel; sel = null; beep('pick'); return ui.act({ type: 'play', c }); }
  if (el.dataset.c != null && v.phase === 'pick') {
    const c = +el.dataset.c;
    if (v.pick != null) { sel = null; beep('pick'); return ui.act({ type: 'play', c }); }
    sel = sel === c ? null : c; beep('pick'); return render(v, null);
  }
  if (el.dataset.row != null && el.classList.contains('can')) return ui.act({ type: 'row', r: +el.dataset.row });
});
function showSummary(v) {
  const me = ui.myId, r = v.result, won = v.winner.includes(me);
  const sc = [...v.players].sort((a, b) => a.pts - b.pts);
  ui.openModal(`<h2>${!v.players.some(p => p.id === me) ? '🏆 Hết ván!' : won ? '🎉 Bạn thắng!' : '🐃 Hết ván!'}</h2><ul class="sum">${sc.map(p => { const ch = r ? r.chips[p.id] : 0;
    return `<li class="${v.winner.includes(p.id) ? 'win' : ''}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}<small>${v.winner.includes(p.id) ? 'ít trâu nhất' : `ăn ${p.ate} lá · ${p.got}🐃 lượt chia này`}</small></span><span class="pt" style="white-space:nowrap">${p.pts}🐃</span><span class="chip-d ${ch < 0 ? 'neg' : 'pos'}">${ch > 0 ? '+' : ''}${ch} xu</span></li>`; }).join('')}</ul>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin:8px 0 0">Xu chỉ để tính vui trong ván, không phải tiền thật.</p>
    <div class="btns">${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}<button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal; if ($('#m-again')) $('#m-again').onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Né Trâu</h2>
    <p>104 lá số 1–104, mỗi lá có vài <b>đầu trâu</b> (điểm phạt): lá <b>55</b> có 7, bội của <b>11</b> có 5, bội của <b>10</b> có 3, bội của <b>5</b> có 2, còn lại 1. Ai <b>ít trâu nhất</b> thắng.</p>
    <h3>Một lượt chơi</h3><ul><li>Mỗi người 10 lá, giữa bàn 4 hàng. Mỗi lượt <b>cả bàn cùng úp 1 lá</b>, lật ra rồi đặt <b>từ lá nhỏ tới lá lớn</b>.</li>
    <li>Lá vào hàng có lá cuối <b>lớn nhất mà vẫn nhỏ hơn nó</b> (gần nhất phía dưới).</li>
    <li>Nếu lá của bạn là <b>lá thứ 6</b> của hàng: bạn ăn 5 lá trong hàng (cộng trâu), lá của bạn mở hàng mới.</li>
    <li>Lá <b>nhỏ hơn mọi hàng</b>: bạn chọn 1 hàng để ăn, lá của bạn mở hàng đó.</li></ul>
    <h3>Hết ván & tính xu</h3><ul><li>Hết 10 lá thì chia lại. Có người đủ 66 trâu (tuỳ chọn ở phòng chờ: 66 / 33 / chỉ 1 lượt chia) thì hết ván.</li>
    <li>Mỗi người thua trả đúng số trâu mình ăn, người thắng chia đều số đó; hoà thì chia đều.</li></ul>
    <p><small>Dựa trên luật 6 nimmt! (Wolfgang Kramer). Tên và hình do GumballZ tự làm.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('netrau-sound', sound ? '1' : '0'); drawSound(); beep('pick'); };

const ui = gameKit({
  game: 'netrau', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { sel = null; endShown = ''; animKey = ''; clearTimeout(animT); animT = null; clearInterval(cdT); } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
