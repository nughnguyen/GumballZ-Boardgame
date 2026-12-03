// 🎲 CÀ ĐÙNG! Xúc Xắc – giao diện. Luật + máy ở engine.js / bot.js, phòng/mạng dùng shared/net/simplenet.js.
// Xúc xắc vẽ SVG, chân dung lấy tranh miền Tây public domain trong bang/img/.
import { makeNet } from '../../shared/net/simplenet.js?v=302';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { IMG } from '../../bang/js/images.js?v=10';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=111';

const NET = makeNet(DEF);
let sound = ls.get('bangxx-sound') !== '0', ac = null, endShown = '', rr = [], selD = null, seenFx = 0, cdT = null, tmoKey = '';
const FACE_NAME = E.FACE_NAME;
// Hình từng mặt xúc xắc (SVG tự vẽ).
const FACE = {
  arrow: '<path d="M10 42 L42 10 M42 10 h-12 M42 10 v12" stroke="#7a3b16" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 42 l2-9 M10 42 l9 2" stroke="#7a3b16" stroke-width="3" fill="none" stroke-linecap="round"/>',
  dyn: '<rect x="15" y="20" width="9" height="20" rx="2" fill="#c4302b"/><rect x="28" y="20" width="9" height="20" rx="2" fill="#c4302b"/><path d="M26 20c0-6 5-6 7-11" stroke="#2a1a10" stroke-width="2.5" fill="none"/><path d="M34 6l2 3 3-1-1 3 3 2-4 1" fill="#ffb02e"/>',
  one: '<circle cx="26" cy="26" r="19" fill="none" stroke="#c4302b" stroke-width="2.5"/><text x="26" y="37" text-anchor="middle" font-family="Georgia,serif" font-size="28" font-weight="bold" fill="#2a1a10">1</text>',
  two: '<circle cx="26" cy="26" r="19" fill="none" stroke="#c4302b" stroke-width="2.5" stroke-dasharray="5 4"/><text x="26" y="37" text-anchor="middle" font-family="Georgia,serif" font-size="28" font-weight="bold" fill="#2a1a10">2</text>',
  beer: '<path d="M15 17h18v22a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3z" fill="#f3b23a" stroke="#7a4a10" stroke-width="2.5"/><path d="M33 22h3a4 4 0 0 1 0 11h-3" fill="none" stroke="#7a4a10" stroke-width="2.5"/><path d="M14 17c0-6 20-6 20 0" fill="#fff8e6" stroke="#7a4a10" stroke-width="2"/>',
  gat: '<rect x="9" y="21" width="28" height="9" rx="2" fill="#3b3a3f"/><rect x="37" y="23" width="7" height="5" fill="#3b3a3f"/><circle cx="21" cy="37" r="6" fill="none" stroke="#3b3a3f" stroke-width="3"/><path d="M14 15v5M22 15v5M30 15v5" stroke="#3b3a3f" stroke-width="3"/>',
};
const die = (f, cls = '', attr = '') => `<span class="die ${f ? 'f-' + f : 'blank'} ${cls}" ${attr}>${f ? `<svg viewBox="0 0 52 52" aria-label="${FACE_NAME[f]}">${FACE[f]}</svg>` : '<b>?</b>'}</span>`;
const ROLE_I = E.ROLE_ICON;
const GOAL = { sheriff: 'hạ hết tội phạm và kẻ hai mặt', deputy: 'bảo vệ Cảnh sát trưởng', outlaw: 'hạ Cảnh sát trưởng', renegade: 'là người cuối cùng còn sống' };
function face(ch, size) {
  const im = IMG[ch] || {};
  return `<span class="pt" style="--s:${size}px;background-image:url('../bang/img/${ch}.jpg');background-position:${im.pos || '50% 30%'};background-size:${Math.round((im.zoom || 1.6) * 100)}%"></span>`;
}
function beep(k) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    if (k === 'bang' || k === 'roll' || k === 'boom') {
      const len = k === 'boom' ? .7 : k === 'bang' ? .35 : .3, b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (k === 'roll' ? (Math.sin(i / 300) > .6 ? 1 : .1) * (1 - i / d.length) : Math.pow(1 - i / d.length, 3));
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = b; f.type = k === 'roll' ? 'bandpass' : 'lowpass'; f.frequency.value = k === 'roll' ? 2200 : k === 'boom' ? 400 : 1100; g.gain.value = k === 'roll' ? .25 : .45;
      src.connect(f).connect(g).connect(ac.destination); src.start(t); return;
    }
    const N = { tap: [[700, 0, .04, 'triangle']], heal: [[523, 0, .08, 'sine'], [784, .08, .12, 'sine']], arrow: [[1100, 0, .05, 'sawtooth'], [700, .04, .06, 'sawtooth']], turn: [[587, 0, .1, 'sine'], [880, .08, .14, 'sine']], war: [[392, 0, .15, 'square'], [392, .2, .15, 'square'], [523, .4, .3, 'square']], win: [[523, 0, .15, 'triangle'], [659, .15, .15, 'triangle'], [784, .3, .15, 'triangle'], [1047, .45, .5, 'triangle']], lose: [[330, 0, .2, 'sine'], [262, .2, .2, 'sine'], [196, .4, .5, 'sine']] }[k] || [];
    for (const [f, at, len, ty] of N) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.06, t + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
$('#hero').innerHTML = ['one', 'dyn', 'gat', 'beer', 'arrow'].map((f, i) => die(f, 'h' + i)).join('');

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${E.MAXP} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < E.MAXP ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>` : '';
  $('#opts').innerHTML = `
    <div class="otop"><b>🤖 Độ khó của máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Máy Khó nhắm đúng phe hơn và biết né thuốc nổ.</small></div>
    <div class="otop"><b>⏱️ Giờ mỗi lượt</b>${seg('time', [[0, 'Không'], [30, '30s'], [45, '45s'], [60, '60s']])}<small>Hết giờ máy tự đi hộ một nước an toàn.</small></div>
    <p class="note2">Vai bí mật như CÀ ĐÙNG! (Cảnh sát trưởng lật ngửa). Mỗi lượt đổ 5 xúc xắc tối đa 3 lần rồi bắn, uống bia, xả súng máy. Cần 4–8 người – thiếu thì thêm máy.</p>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#btn-start').disabled = n < 4;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot();
  else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
function line(v, L) {
  if (!L) return '';
  return {
    shot: () => `${nmOf(v, L.by)} bắn ${nmOf(v, L.to)} (−${L.n})`,
    beer: () => `${nmOf(v, L.by)} mời ${L.to === L.by ? 'chính mình' : nmOf(v, L.to)} bia 🍺`,
    gat: () => `${nmOf(v, L.by)} xả <b>súng máy</b> – cả bàn −1`,
    dyn: () => `🧨 ${nmOf(v, L.by)} nổ thuốc nổ, −1 máu`,
    indians: () => '🏹 <b>Thổ dân tấn công!</b> Ai giữ mũi tên đều mất máu',
    dead: () => `☠️ ${nmOf(v, L.who)} bị loại – là <b>${E.ROLE_NAME[L.role]}</b>`,
    sid: () => `${nmOf(v, L.by)} cho ${nmOf(v, L.to)} hồi 1 máu`,
    bart: () => `${nmOf(v, L.by)} nhận mũi tên thay vì mất máu`,
  }[L.t]?.() || '';
}
function render(v, prev) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended', myTurn = !!me && v.cur === ui.myId;
  const cur = v.players.find(p => p.id === v.cur);
  if (!myTurn || (prev && prev.seq !== v.seq)) { rr = []; if (!(prev && prev.seq === v.seq)) selD = null; }
  if (selD != null && !(v.phase === 'resolve' && !v.used.includes(selD))) selD = null;
  const selF = selD != null ? v.dice[selD] : null;
  const tg = selF && v.targets ? (selF === 'beer' ? v.players.filter(p => p.alive).map(p => p.id) : v.targets[selF] || []) : v.phase === 'sid' && myTurn ? v.players.filter(p => p.alive).map(p => p.id) : [];
  $('#round').innerHTML = ended ? '🏁 Hết ván' : (cur ? (cur.id === ui.myId ? '🎲 Lượt bạn' : 'Lượt ' + esc(cleanName(cur.name))) : '');
  // Ghế quanh bàn, bắt đầu từ mình.
  const i0 = Math.max(0, v.players.findIndex(p => p.id === ui.myId));
  const order = v.players.map((_, k) => v.players[(i0 + k) % v.players.length]);
  $('#seats').innerHTML = order.map(p => {
    const role = p.role ? `<span class="rl r-${p.role}" title="${E.ROLE_NAME[p.role]}">${ROLE_I[p.role]}<em>${E.ROLE_NAME[p.role]}</em></span>` : '';
    const can = tg.includes(p.id);
    return `<div class="seat${p.id === v.cur ? ' on' : ''}${p.alive ? '' : ' dead'}${p.id === ui.myId ? ' mine' : ''}${can ? ' can' : tg.length ? ' dim' : ''}" data-pid="${p.id}" ${can ? `data-to="${p.id}" role="button" tabindex="0"` : ''}>
      ${face(p.ch, 44)}<div class="si"><div class="sn">${esc(cleanName(p.name))}${p.id === ui.myId ? ' <small>(bạn)</small>' : ''}</div><div class="sc">${esc(E.CHARS[p.ch].name)}</div>${role}</div>
      <div class="ss"><span class="hp" title="máu">❤️ ${p.hp}<small>/${p.max}</small></span><span class="ar" title="mũi tên đang giữ">🏹 ${p.arrows}</span></div>
      <div class="hb"><i style="width:${Math.round(100 * p.hp / p.max)}%"></i></div></div>`;
  }).join('');
  // Khay xúc xắc.
  const canRoll = myTurn && v.phase === 'roll', canRes = myTurn && v.phase === 'resolve';
  $('#tray').innerHTML = `<div class="quiver" title="mũi tên còn trong giỏ">🏹 <b>${v.pile}</b>/9<small>còn trong giỏ</small></div>
    <div class="dice">${v.dice.map((f, i) => {
      const used = v.used.includes(i), pend = v.phase === 'resolve' && (f === 'one' || f === 'two' || f === 'beer') && !used;
      const lock = canRoll && v.rolls && !E.canReroll({ dice: v.dice }, { ch: cur.ch }, i);
      const cls = [rr.includes(i) ? 'rr' : '', used ? 'used' : '', pend ? 'pend' : '', selD === i ? 'sel' : '', lock ? 'lock' : ''].join(' ');
      const attr = (canRoll && v.rolls && !lock) || (canRes && pend) ? `data-d="${i}" role="button" tabindex="0"` : '';
      return die(f, cls, attr + ` style="--i:${i}"`);
    }).join('')}</div>
    <div class="rolls">${v.phase === 'roll' || v.phase === 'sid' ? `Lần đổ <b>${v.rolls}</b>/${v.maxRolls}` : v.phase === 'resolve' ? 'Đang dùng xúc xắc' : ''}</div>`;
  // Lời nhắn + nút.
  const last = v.log.length ? `<small class="lastm">${line(v, v.log[v.log.length - 1])}</small>` : '';
  let msg = '', acts = '';
  if (ended) {
    const won = v.winner.includes(ui.myId);
    const sideN = { law: '⭐ Phe luật pháp', outlaw: '💀 Bọn tội phạm', renegade: '🐍 Kẻ hai mặt' }[v.side];
    msg = `${won ? '🎉 Bạn thắng!' : '🏁 Hết ván!'} <b>${sideN}</b> thắng.<br><small>${v.players.map(p => `${nmOf(v, p.id)} ${ROLE_I[p.role]}`).join(' · ')}</small>`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button>' : '<small>Chờ chủ phòng mở ván mới…</small>';
  } else if (myTurn && v.phase === 'sid') msg = `${last}Sid Ketchum: chạm <b>1 người</b> (kể cả bạn) để hồi 1 máu.`;
  else if (canRoll) {
    if (!v.rolls) { msg = `${last}Tới lượt bạn – đổ 5 xúc xắc.`; acts = '<button class="btn pri big" data-a="roll">🎲 Đổ</button>'; }
    else {
      msg = `Chạm xúc xắc muốn <b>đổ lại</b>${v.dice.includes('dyn') ? ' (🧨 không đổ lại được)' : ''}.`;
      acts = `<button class="btn pri" data-a="roll" ${rr.length ? '' : 'disabled'}>🎲 Đổ lại ${rr.length || ''}</button><button class="btn" data-a="stop">✋ Dừng, dùng xúc xắc</button>`;
    }
  } else if (canRes) {
    if (selF) {
      msg = selF === 'beer' ? 'Chạm người được uống bia 🍺' : `Chạm người ở khoảng cách ${selF === 'one' ? 1 : 2} để bắn`;
      acts = (selF !== 'beer' && me.ch === 'slabthekiller' && !v.slabUsed && v.dice.some((d, j) => d === 'beer' && !v.used.includes(j)) ? '<label class="dbl"><input type="checkbox" id="dbl"> Bỏ 1 bia: bắn 2 máu</label>' : '') + '<button class="btn ghost" data-a="x">✕</button>';
    } else msg = `${last}Chạm 1 xúc xắc sáng (1, 2, bia) rồi chạm người.${v.dice.filter(d => d === 'gat').length >= v.gatNeed ? ' 🔫 Súng máy sẽ nổ cuối lượt.' : ''}`;
  } else msg = `${last}<small>${cur ? esc(cleanName(cur.name)) : ''} đang ${v.phase === 'resolve' ? 'chọn mục tiêu' : 'đổ xúc xắc'}…</small>`;
  $('#msg').innerHTML = msg;
  $('#acts').innerHTML = acts;
  $('#me').innerHTML = me ? `<b>${esc(E.CHARS[me.ch].name)}</b> · ${E.CHARS[me.ch].d}${me.role ? ` <span class="goal">${ROLE_I[me.role]} ${E.ROLE_NAME[me.role]}: ${GOAL[me.role]}</span>` : ''}` : '';
  // Đồng hồ đếm ngược.
  clearInterval(cdT); cdT = null;
  $('#cd').textContent = '';
  if (!ended && v.left >= 0) {
    const end = Date.now() + v.left, k = v.gid + v.seq;
    const tick = () => {
      const l = Math.max(0, end - Date.now());
      $('#cd').textContent = Math.ceil(l / 1000) + 's';
      $('#cd').classList.toggle('low', l < 8000);
      if (l <= 0 && tmoKey !== k && ui.view === v) { tmoKey = k; clearInterval(cdT); cdT = null; ui.act({ type: 'timeout' }); }
    };
    tick();
    cdT = setInterval(tick, 400);
  }
  if (prev && prev.gid === v.gid) {
    let d = 0;
    for (const f of v.fx) if (f.id > seenFx) {
      const at = d; d += 120;
      const sfx = { roll: 'roll', shot: 'bang', gat: 'bang', dead: 'boom', indians: 'war', arrow: 'arrow', beer: 'heal' }[f.t];
      if (sfx) setTimeout(() => beep(sfx), at);
      if (f.t === 'hurt' || f.t === 'beer') {
        const el = document.querySelector(`.seat[data-pid="${f.to}"]`);
        if (el) { el.classList.remove('hit', 'heal'); void el.offsetWidth; el.classList.add(f.t === 'beer' ? 'heal' : 'hit'); }
      }
    }
  }
  seenFx = Math.max(seenFx, 0, ...v.fx.map(f => f.id));
  if (myTurn && prev && prev.cur !== ui.myId) beep('turn');
  if (ended && endShown !== v.gid) { endShown = v.gid; setTimeout(() => beep(v.winner.includes(ui.myId) ? 'win' : 'lose'), 900); }
}
$('#arena').addEventListener('click', e => {
  const v = ui.view; if (!v) return;
  const el = e.target.closest('[data-d],[data-a],[data-to]'); if (!el) return;
  const a = el.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start();
  if (v.cur !== ui.myId) return;
  if (a === 'x') { selD = null; return render(v, null); }
  if (a === 'roll') { const idx = rr; rr = []; beep('tap'); return ui.act(v.rolls ? { type: 'roll', idx } : { type: 'roll' }); }
  if (a === 'stop') { rr = []; return ui.act({ type: 'stop' }); }
  if (el.dataset.d != null) {
    const i = +el.dataset.d; beep('tap');
    if (v.phase === 'roll') { rr = rr.includes(i) ? rr.filter(x => x !== i) : [...rr, i]; return render(v, null); }
    selD = selD === i ? null : i; return render(v, null);
  }
  if (el.dataset.to) {
    if (v.phase === 'sid') return ui.act({ type: 'sid', to: el.dataset.to });
    if (selD != null) {
      const dbl = !!document.querySelector('#dbl:checked'), i = selD;
      selD = null;
      return ui.act({ type: 'use', i, to: el.dataset.to, ...(dbl ? { dbl: true } : {}) });
    }
  }
});
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi CÀ ĐÙNG! Xúc Xắc</h2>
    <p><b>Vai bí mật</b> như CÀ ĐÙNG!: ⭐ Cảnh sát trưởng (lật ngửa, +2 máu) + 🔰 Phó phải hạ hết 💀 Tội phạm và 🐍 Kẻ hai mặt; Tội phạm muốn hạ Cảnh sát trưởng; Kẻ hai mặt muốn là người cuối cùng.</p>
    <h3>Lượt của bạn</h3>
    <ul><li>Đổ 5 xúc xắc, rồi được <b>đổ lại</b> những con tuỳ chọn thêm 2 lần (tổng 3 lần). <b>🧨 Thuốc nổ</b> không đổ lại được; ra đủ 3 cái là mất 1 máu và dừng đổ.</li>
    <li><b>🏹 Mũi tên</b>: mỗi lần ra là lấy ngay 1 mũi tên từ giỏ (9 cái). Giỏ hết là <b>Thổ dân tấn công</b>: ai cũng mất máu bằng số mũi tên đang giữ, rồi trả mũi tên về giỏ.</li>
    <li>Dừng đổ thì dùng xúc xắc: <b>1</b> bắn người ngồi cạnh (khoảng cách 1), <b>2</b> bắn người cách 2 chỗ, <b>🍺 Bia</b> hồi 1 máu cho ai đó (kể cả mình), <b>🔫 Súng máy</b> đủ 3 cái: mọi người khác mất 1 máu và bạn trả hết mũi tên.</li>
    <li>Còn 3 người trở xuống thì mặt 1 và 2 đều bắn người ngồi cạnh. Hết máu là bị loại và lật vai.</li></ul>
    <h3>Nhân vật</h3><ul class="chs">${Object.values(E.CHARS).map(c => `<li><b>${c.name}</b> (${c.hp}❤️): ${c.d}</li>`).join('')}</ul>
    <p><small>Dựa trên luật Bang! The Dice Game (Michael Palm, Lukas Zach – dV Giochi). Xúc xắc tự vẽ, chân dung là tranh miền Tây public domain.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('bangxx-sound', sound ? '1' : '0'); drawSound(); beep('tap'); };
const ui = gameKit({
  game: 'bangxx', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { rr = []; selD = null; endShown = ''; clearInterval(cdT); } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); h.addBot(); },
});
