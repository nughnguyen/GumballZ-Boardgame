// 🧛 Đêm Ma Cà Rồng – giao diện. Luật ở engine.js, máy ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js. Không dùng sprite px – lá vẽ bằng CSS + emoji.
import { makeNet } from '../../shared/net/simplenet.js?v=302';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=111';

const NET = makeNet(DEF);
const ICON = { 1: '👁️', 2: '🔮', 3: '🔍', 4: '🔀', 5: '⏩', 6: '🔄', 7: '👑', 8: '🌅' };
const ROLE = { d: '🧛 Dracula', v: '🗡️ Van Helsing' };
const LV = { 1: 'Dễ', 2: 'Vừa', 3: 'Khó' };
let sound = ls.get('macarong-sound') !== '0', pick4 = null, endShown = null, resShown = null;

$('#hero').innerHTML = `<span class="hero-moon">🌕</span><span class="hero-bat b1">🦇</span><span class="hero-bat b2">🦇</span><span class="hero-role">🧛</span><span class="hero-vs">VS</span><span class="hero-role">🗡️</span>`;

let bannerT = 0;
function banner(html, cls = '') {
  const b = $('#mban'); if (!b) return;
  b.className = 'mban show ' + cls; b.innerHTML = html;
  clearTimeout(bannerT);
  bannerT = setTimeout(() => b.classList.remove('show'), cls === 'end' ? 3800 : 1700);
}

function card(c, extra = '') {
  if (c == null || c === -1) return `<div class="cd back ${extra}"><span>🦇</span></div>`;
  const col = E.colOf(c), v = E.valOf(c);
  return `<div class="cd k${col} ${extra}" title="${v} ${E.COLORS[col]} – ${E.EFFECT[v]}"><b>${v}</b><i class="gl">${E.GLYPH[col]}</i><small>${E.COLORS[col]}</small><u>${ICON[v]}</u></div>`;
}

/* ---- âm thanh tự tổng hợp bằng WebAudio (không dùng file thu âm) ---- */
let ac = null, noiseBuf = null;
function A() {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ac;
}
function tone(f, at, len, vol = .1, ty = 'triangle', f2 = null) {
  const a = A(), t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = ty; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.02, len / 3));
  g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .05);
}
function noise(at, len, vol = .1, type = 'bandpass', f = 1200, f2 = null, q = 1) {
  const a = A(), t = a.currentTime + at, n = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  n.buffer = noiseBuf; fl.type = type; fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + len);
  fl.Q.value = q;
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01);
  g.gain.exponentialRampToValueAtTime(.0001, t + len);
  n.connect(fl).connect(g).connect(a.destination); n.start(t, Math.random() * .5); n.stop(t + len + .05);
}
const SFX = {
  draw: () => { noise(0, .16, .12, 'bandpass', 800, 3200, 1.2); tone(520, .02, .06, .03, 'sine'); },
  card: () => { noise(0, .05, .14, 'lowpass', 2400); tone(150, 0, .12, .1, 'triangle', 80); },
  flip: () => { noise(0, .03, .12, 'highpass', 3000); noise(.07, .03, .1, 'highpass', 3800); tone(880, .06, .08, .04, 'square'); },
  swap: () => { noise(0, .22, .1, 'bandpass', 600, 2400, 2); noise(.22, .18, .08, 'bandpass', 2400, 700, 2); },
  trump: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, i * .07, .35, .06, 'sine')),
  call: () => { tone(660, 0, 1.2, .08, 'sine'); tone(990, 0, .9, .04, 'sine'); tone(1320, .02, .5, .02, 'sine'); },
  bat: () => { for (let i = 0; i < 6; i++) noise(i * .06, .04, .07, 'bandpass', 1400 + Math.random() * 600, null, 3); },
  bite: () => { noise(0, .12, .16, 'highpass', 2200, 5000, .7); tone(95, .1, .45, .09, 'sawtooth', 60); },
  stake: () => { tone(1320, 0, .5, .05, 'square'); tone(1870, 0, .35, .03, 'square'); tone(180, .04, .2, .12, 'triangle', 70); noise(0, .08, .15, 'highpass', 2500); },
  night: () => [146.8, 174.6, 220, 293.7].forEach((f, i) => { tone(f, i * .05, 1.6, .045, 'sawtooth'); tone(f * 2, i * .05, 1.4, .02, 'triangle'); }),
  turn: () => { tone(988, 0, .12, .04, 'sine'); tone(1319, .08, .2, .035, 'sine'); },
  win: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, i * .13, i === 4 ? .7 : .2, .08, 'triangle')),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, i * .22, i === 3 ? .9 : .25, .07, 'sine')),
};
const beep = k => { if (sound) try { SFX[k](); } catch (e) {} };
const later = (ms, fn) => setTimeout(fn, ms);

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/2 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 2 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Đấu với máy</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🎭 Chủ phòng làm</b>${seg('side', [['rand', 'Ngẫu nhiên'], ['d', '🧛 Dracula'], ['v', '🗡️ Van Helsing']])}<small>Người còn lại làm vai kia.</small></div>
    <div class="opt"><b>🤖 Sức máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Chỉ dùng khi đấu với máy.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot();
  else if (b.dataset.opt) { const v = b.dataset.v; h.setOpt(b.dataset.opt, /^\d+$/.test(v) ? +v : v); }
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
const nm = (v, id) => esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
const roleName = (v, r) => esc(cleanName((v.players.find(p => p.role === r) || {}).name || ''));

function lastText(v) {
  const l = v.last; if (!l || v.phase !== 'play') return '';
  const who = l.by === v.me ? 'Bạn' : roleName(v, l.by);
  if (l.t === 'call') return `🔔 ${who} gọi kết thúc đêm – ${l.by === v.me ? 'đối thủ' : 'bạn'} được đi lượt cuối.`;
  if (l.t !== 'disc') return '';
  const c = l.c;
  const eff = {
    1: 'lật 1 lá của mình',
    2: 'lật lá trên cùng chồng bài',
    3: (l.by === v.me ? 'xem lén lá đối thủ ở khu ' : 'xem lén lá của bạn ở khu ') + (l.pick + 1),
    4: 'đổi chỗ 2 lá của mình',
    5: 'được đi thêm lượt',
    6: 'đổi lá với đối thủ ở khu phố ' + (l.pick + 1),
    7: 'đổi màu chủ',
    8: 'kết thúc đêm',
  }[l.eff];
  return `${who} bỏ lá <b class="t${E.colOf(c)}">${E.valOf(c)} ${E.GLYPH[E.colOf(c)]}</b> → ${eff}${l.eff === 4 && l.pick ? ` (khu ${l.pick[0] + 1} ↔ khu ${l.pick[1] + 1})` : ''}${l.eff === 7 && l.pick != null ? `: màu chủ giờ là <b class="t${v.rank[3]}">${E.COLORS[v.rank[3]]}</b>` : ''}`;
}

function render(v, prev) {
  const me = v.players.find(p => p.role === v.me) || v.players[0];
  const op = v.players.find(p => p !== me);
  const myTurn = !v.spec && v.cur === ui.myId, ended = v.phase === 'ended', reveal = v.phase === 'reveal';
  const showRes = (reveal || ended) && v.res;
  const rkey = showRes ? v.gid + ':' + v.res.round : '';
  const fresh = showRes && resShown !== rkey;
  const STEP = 1.1;
  if (!myTurn || v.step !== 'eff' || v.pend !== 4) pick4 = null;

  $('#round').textContent = ended ? '🏁 Hết ván' : `🌙 Đêm ${v.round}/${E.ROUNDS}`;

  /* máu Dracula: 12 giọt, giọt nào mất thì tối đi; giọt vừa mất có hiệu ứng rơi */
  const dropAt = {};
  if (fresh) v.res.list.forEach((r, k) => { if (r.w === 'v') dropAt[r.hp] = k; });
  $('#hp').innerHTML = `<span class="lbl">🧛 Máu Dracula</span><span class="drops">${Array.from({ length: E.HP }, (_, i) => `<span class="drop${i < v.hp ? ' on' : ''}${dropAt[i] != null ? ' drip' : ''}" style="--t:${(dropAt[i] || 0) * STEP + .5}s">🩸</span>`).join('')}</span><b>${v.hp}</b>`;

  /* bảng thứ hạng màu: yếu → mạnh, màu cuối là màu chủ 👑 */
  $('#rank').innerHTML = `<span class="lbl">Màu yếu → mạnh</span>${v.rank.map((c, i) => `<span class="rk k${c}${i === 3 ? ' trump' : ''}">${i === 3 ? '👑 ' : ''}${E.GLYPH[c]} ${E.COLORS[c]}</span>`).join('<em>‹</em>')}`;

  /* 5 cột: lá đối thủ · khu phố · lá mình */
  const res = showRes ? v.res.list : [];
  const eff = myTurn && v.step === 'eff' ? v.pend : 0;
  const place = myTurn && v.step === 'place';
  const opCan = i => eff === 3 && op.rack[i] == null;
  const meCan = i => (place && !(E.valOf(me.rack[i]) === 8 && v.disc.length < E.CALL_MIN)) || (eff === 1 && !v.shown.includes(me.rack[i])) || eff === 4 || eff === 6;
  $('#cols').innerHTML = [0, 1, 2, 3, 4].map(i => {
    const r = res.find(x => x.i === i);
    const opc = showRes ? v.res[op.role][i] : op.rack[i];
    const mec = showRes ? v.res[me.role][i] : me.rack[i];
    const turnI = fresh && r && r.w === 'd' ? r.vamp - 1 : -1;
    const toks = Array.from({ length: 4 }, (_, k) => `<span class="home${k < v.vamp[i] ? ' vh' : ''}${k === turnI ? ' turn' : ''}">${k < v.vamp[i] ? '🧛' : '🧑'}</span>`).join('');
    const hit = fresh && r ? `<span class="hitfx ${r.w}">${r.w === 'd' ? '🦇💥' : '🗡️💥'}</span>` : '';
    const wcls = r ? (r.w === me.role ? ' iwin' : ' owin') : '';
    return `<div class="col${wcls}" style="--d:${i}">${hit}
      <button type="button" class="slot op${opCan(i) ? ' can' : ''}" data-op="${i}" ${opCan(i) ? '' : 'tabindex="-1"'}>${card(opc, showRes ? '' : v.shown.includes(opc) ? 'seen' : v.peek.includes(opc) ? 'peek' : '')}</button>
      <div class="dist${v.vamp[i] >= 3 ? ' hot' : ''}"><span class="dn">Khu ${i + 1}</span><span class="toks">${toks}</span>${r ? `<span class="rw">${r.w === 'd' ? '🧛 cắn' : '🗡️ đâm'}</span>` : ''}</div>
      <button type="button" class="slot me${meCan(i) ? ' can' : ''}${pick4 === i ? ' sel' : ''}" data-me="${i}" ${meCan(i) ? '' : 'tabindex="-1"'}>${card(mec, showRes ? '' : v.shown.includes(mec) ? 'seen' : v.peeked.includes(mec) ? 'peeked' : '')}</button></div>`;
  }).join('');

  $('#oplbl').innerHTML = `${avatar(op.name, 22)}<b>${esc(cleanName(op.name))}</b> <span class="role r${op.role}">${ROLE[op.role]}</span>${op.isBot ? ` <small>· máy ${LV[v.opts.level]}</small>` : ''}${v.cur === op.id ? ' <span class="tn">đang đi…</span>' : ''}`;
  $('#melbl').innerHTML = `${avatar(me.name, 22)}<b>${esc(cleanName(me.name))}${v.spec ? '' : ' (bạn)'}</b> <span class="role r${me.role}">${ROLE[me.role]}</span>${v.cur === me.id && !v.spec ? ' <span class="tn">tới lượt</span>' : ''}`;

  /* chồng bài, chồng bỏ, lá đang cầm */
  const top = v.disc.length ? v.disc[v.disc.length - 1] : null;
  const canDraw = myTurn && v.step === 'start' && v.deckN > 0;
  $('#piles').innerHTML = `<button type="button" class="pile deck${canDraw ? ' can' : ''}" data-a="draw" ${canDraw ? '' : 'disabled'}>${v.top != null ? card(v.top, 'seen') : card(null)}<span>Chồng bài · ${v.deckN}</span></button>
    <div class="pile disc">${top != null ? card(top) : '<div class="cd empty"></div>'}<span>Đã bỏ · ${v.disc.length}${v.disc.length >= E.CALL_MIN ? ' ✔' : `/${E.CALL_MIN}`}</span></div>
    <div class="pile hand${v.drawn != null ? ' on' : ''}">${v.drawn != null ? card(v.drawn, v.drawn >= 0 && v.shown.includes(v.drawn) ? 'seen' : '') : '<div class="cd empty"></div>'}<span>${v.drawn != null ? (myTurn ? 'Lá vừa bốc' : 'Đối thủ đang cầm') : 'Lá vừa bốc'}</span></div>`;

  /* lời nhắc + nút */
  let msg = '', acts = '';
  const winR = v.winner, iWon = winR && winR === v.me;
  if (ended) {
    const why = E.WIN_WHY[v.why] || '';
    msg = `${v.spec ? '🏆' : iWon ? '🎉 Bạn thắng!' : '😵 Bạn thua!'} <b>${ROLE[winR]}</b> thắng – ${why}.`;
    acts = ui.isHost
      ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>'
      : '<small>Chờ chủ phòng mở ván nữa…</small>';
  } else if (reveal) {
    const dw = v.res.list.filter(x => x.w === 'd').length, vw = v.res.list.length - dw;
    msg = `🌘 Hết đêm ${v.res.round}: Dracula cắn ${dw} khu phố, Van Helsing đâm trúng ${vw} lần. ${v.res.why === 'eight' ? '(lá 8 kết thúc đêm)' : v.res.why === 'deck' ? '(hết chồng bài)' : v.res.why === 'call' ? '(có người gọi kết thúc)' : ''}`;
    acts = v.spec ? '' : '<button class="btn pri" data-a="next">▶ Sang đêm tiếp theo</button>';
  } else if (v.spec) msg = `<small>👀 Bạn đang xem.</small> ${lastText(v)}`;
  else if (!myTurn) msg = `<small>Chờ ${nm(v, v.cur)} đi…</small>${lastText(v) ? '<br>' + lastText(v) : ''}`;
  else if (v.step === 'start') {
    msg = `${lastText(v) ? lastText(v) + '<br>' : ''}Tới lượt bạn: <b>bốc 1 lá</b>${v.finalBy && v.finalBy !== v.me ? ' – <b>lượt cuối</b> của đêm này!' : ''}`;
    const canCall = !v.finalBy && v.disc.length >= E.CALL_MIN;
    acts = `<button class="btn pri" data-a="draw" ${v.deckN ? '' : 'disabled'}>🂠 Bốc bài</button><button class="btn" data-a="call" ${canCall ? '' : 'disabled'} title="Cần chồng bỏ ≥ ${E.CALL_MIN} lá">🔔 Gọi kết thúc đêm</button>`;
  } else if (v.step === 'place') {
    const d = E.valOf(v.drawn), bad8 = d === 8 && v.disc.length < E.CALL_MIN;
    msg = `Bấm <b>1 lá trong hàng của bạn</b> để đổi lá vừa bốc vào (lá bị thay sẽ bị bỏ), hoặc bỏ luôn lá vừa bốc. Lá bị bỏ sẽ kích hoạt hiệu ứng.`;
    acts = `<button class="btn pri" data-a="toss" ${bad8 ? 'disabled' : ''}>🗑️ Bỏ lá ${d} – ${E.EFFECT[d]}</button>`;
  } else if (v.step === 'eff') {
    msg = {
      1: '👁️ Chọn 1 lá úp của bạn để lật ngửa (đối thủ sẽ thấy).',
      3: '🔍 Chọn 1 lá úp của đối thủ để xem lén (chỉ bạn thấy).',
      4: pick4 == null ? '🔀 Chọn 2 lá của bạn để đổi chỗ – lá thứ nhất…' : '🔀 …giờ chọn lá thứ hai.',
      6: '🔄 Chọn 1 khu phố: đổi lá của bạn với lá đối thủ ở đó.',
      7: '👑 Chọn màu chủ mới:',
    }[v.pend];
    if (v.pend === 7) acts = [0, 1, 2, 3].filter(c => c !== v.rank[3]).map(c => `<button class="btn k${c}" data-col="${c}">${E.GLYPH[c]} ${E.COLORS[c]}</button>`).join('');
  }
  if (!ended) acts += `<button class="btn" data-a="rules">📜 Hiệu ứng lá</button>${v.spec ? '' : '<button class="btn" data-a="resign">🏳️ Xin thua</button>'}`;
  $('#msg').innerHTML = msg; $('#acts').innerHTML = acts;
  document.body.classList.toggle('is-d', v.me === 'd');

  /* âm thanh + hiệu ứng theo thay đổi so với lần vẽ trước */
  $('#cols').classList.toggle('anim', !!fresh);
  const same = prev && prev.gid === v.gid;
  if (same && prev.seq !== v.seq && !showRes) {
    const L = v.last, PL = prev.last, newL = L && JSON.stringify(L) !== JSON.stringify(PL);
    if (v.drawn != null && prev.drawn == null) { beep('draw'); const h = $('.pile.hand .cd'); h && h.classList.add('a-draw'); }
    if (v.disc.length > prev.disc.length) { later(60, () => beep('card')); const d = $('.pile.disc .cd'); d && d.classList.add('a-drop'); }
    const was = new Set([...(prev.shown || []), ...(prev.peek || []), ...(prev.peeked || [])]);
    const flips = [...v.shown, ...v.peek, ...v.peeked].filter(c => !was.has(c));
    if (flips.length) later(150, () => beep('flip'));
    if (newL && L.t === 'disc' && L.pick != null) {
      if (L.eff === 4 || L.eff === 6) later(120, () => beep('swap'));
      if (L.eff === 7) { later(120, () => beep('trump')); $('#rank').classList.add('a-rank'); }
    }
    if (newL && L.t === 'disc' && L.eff === 5) later(150, () => beep('turn'));
    if (newL && L.t === 'call') { beep('call'); banner(`<b>🔔 ${L.by === v.me ? 'Bạn' : roleName(v, L.by)} gọi kết thúc đêm!</b><small>${L.by === v.me ? 'Đối thủ' : 'Bạn'} được đi lượt cuối</small>`); }
    if (v.cur === ui.myId && prev.cur !== ui.myId && !v.spec) later(200, () => beep('turn'));
  }
  if (same && v.round !== prev.round && v.phase === 'play') {
    beep('night');
    banner(`<b>🌙 ĐÊM ${v.round}</b><small>${v.round === E.ROUNDS ? 'đêm cuối cùng – trời sắp sáng!' : 'mặt trăng lại lên…'}</small>`, 'night');
  }
  if (!prev && v.phase === 'play' && v.round === 1 && !v.disc.length) later(300, () => {
    beep('night');
    banner(`<b>${v.spec ? 'ĐÊM 1' : 'Bạn là ' + (v.me === 'd' ? 'DRACULA 🧛' : 'VAN HELSING 🗡️')}</b><small>${v.me === 'd' ? 'biến đủ 4 dân một khu, hoặc sống qua đêm thứ 5' : v.me === 'v' ? 'đâm Dracula hết 12 giọt máu' : ''}</small>`, 'night');
  });
  if (fresh) {
    resShown = rkey; beep('bat');
    v.res.list.forEach((r, k) => {
      later(k * STEP * 1000 + 250, () => beep('flip'));
      later(k * STEP * 1000 + 520, () => {
        beep(r.w === 'd' ? 'bite' : 'stake');
        const g = $('#screen-game'); g.classList.remove('shake', 'blood'); void g.offsetWidth; g.classList.add('shake');
        if (r.w === 'd') g.classList.add('blood');
      });
    });
    if (ended) {
      const n = v.res.list.length;
      later(n * STEP * 1000 + 700, () => {
        beep(iWon || v.spec ? 'win' : 'lose');
        banner(`<b>${winR === 'd' ? '🧛 DRACULA THẮNG' : '🗡️ VAN HELSING THẮNG'}</b><small>${v.spec ? '' : iWon ? 'Bạn thắng rồi! 🎉' : 'Lần sau phục thù nha!'}</small>`, 'end ' + winR);
      });
      endShown = v.gid;
    }
  }
  if (ended && endShown !== v.gid) { endShown = v.gid; beep(iWon ? 'win' : 'lose'); }
  if (!ended) endShown = null;
}

$('#cols').addEventListener('click', e => {
  const v = ui.view; if (!v || v.spec || v.cur !== ui.myId) return;
  const m = e.target.closest('[data-me]'), o = e.target.closest('[data-op]');
  if (m && m.classList.contains('can')) {
    const i = +m.dataset.me;
    if (v.step === 'place') ui.act({ type: 'swap', i });
    else if (v.step === 'eff' && v.pend === 4) {
      if (pick4 == null) { pick4 = i; render(v, null); }
      else if (pick4 === i) { pick4 = null; render(v, null); }
      else { const a = pick4; pick4 = null; ui.act({ type: 'pick', i: a, j: i }); }
    }
    else if (v.step === 'eff') ui.act({ type: 'pick', i });
  } else if (o && o.classList.contains('can')) ui.act({ type: 'pick', i: +o.dataset.op });
});

function openEffects() {
  ui.openModal(`<div class="guide"><h2>📜 Hiệu ứng khi bỏ lá</h2><ul class="efx">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<li><b>${n}</b> ${ICON[n]} ${E.EFFECT[n]}</li>`).join('')}</ul>
    <p><small>Lá bị bỏ (lá vừa bốc hoặc lá bị thay ra) bắt buộc kích hoạt hiệu ứng nếu làm được. Lá 8 chỉ bỏ được khi chồng bỏ có từ ${E.CALL_MIN} lá.</small></p><div class="btns"><button class="btn" id="m-close">Đóng</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}

$('#arena').addEventListener('click', e => {
  const b = e.target.closest('button'), v = ui.view; if (!b || !v) return;
  const a = b.dataset.a;
  if (b.dataset.col != null) ui.act({ type: 'pick', c: +b.dataset.col });
  else if (a === 'draw') ui.act({ type: 'draw' });
  else if (a === 'call') ui.act({ type: 'call' });
  else if (a === 'toss') ui.act({ type: 'toss' });
  else if (a === 'next') ui.act({ type: 'next' });
  else if (a === 'rules') openEffects();
  else if (a === 'resign') {
    ui.openModal(`<h2>🏳️ Xin thua ván này?</h2><div class="btns"><button class="btn pri" id="m-yes">Xin thua</button><button class="btn" id="m-close">Chơi tiếp</button></div>`);
    $('#m-close').onclick = ui.closeModal;
    $('#m-yes').onclick = () => { ui.closeModal(); ui.act({ type: 'resign' }); };
  }
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
});

function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Đêm Ma Cà Rồng</h2>
    <p>2 người: một người làm <b>🧛 Bá tước Dracula</b>, người kia làm <b>🗡️ thợ săn Van Helsing</b>. Thị trấn có <b>5 khu phố</b>, mỗi khu 4 người dân.</p>
    <h3>Thắng thế nào?</h3><ul><li><b>Dracula</b>: biến đủ <b>4 người dân của một khu phố</b> thành ma cà rồng, hoặc sống sót qua <b>đêm thứ 5</b>.</li><li><b>Van Helsing</b>: làm Dracula mất hết <b>12 giọt máu</b>.</li></ul>
    <h3>Mỗi đêm</h3><ul><li>Mỗi người cầm 5 lá úp, lá thứ 1 đối mặt khu phố 1, lá thứ 2 với khu phố 2…</li><li>Tới lượt: <b>bốc 1 lá</b>, rồi bỏ luôn lá đó hoặc <b>đổi vào hàng</b> (bỏ lá bị thay ra). Lá bị bỏ kích hoạt hiệu ứng theo số – bấm 📜 để xem.</li>
    <li>Khi chồng bỏ có từ ${E.CALL_MIN} lá, bạn có thể <b>gọi kết thúc đêm</b> thay cho bốc bài: đối thủ được đi thêm 1 lượt rồi so bài. Bỏ lá 8 hoặc hết chồng bài cũng kết thúc đêm.</li></ul>
    <h3>So bài từng khu phố (1 → 5)</h3><ul><li>Lá <b>màu chủ 👑</b> (màu đứng bên phải nhất trên bảng thứ hạng màu) thắng mọi màu khác.</li><li>Cùng là màu chủ hoặc cùng không phải: <b>số lớn hơn thắng</b>. Bằng số: màu đứng bên phải hơn trên bảng thắng.</li>
    <li>Dracula thắng khu phố → 1 người dân ở đó hoá 🧛. Van Helsing thắng → Dracula mất 1 🩸. Đủ điều kiện thắng là ván dừng ngay.</li></ul>
    <h3>Mẹo</h3><ul><li>Dracula: dồn lá mạnh vào khu phố đã có nhiều ma cà rồng. Van Helsing: phải chặn khu đó, khu nào thắng cũng trừ 1 máu.</li><li>Lá đã lật ngửa (viền vàng) thì cả hai cùng thấy; lá 3 chỉ cho mình xem lén (viền xanh – đối thủ thấy viền hồng trên lá bị xem). Dùng lá 6 để cướp lá mạnh của đối thủ.</li></ul>
    <p><small>Dựa trên luật game Dracula vs Van Helsing (Mandoo Games, 2023); hình và giao diện do GumballZ tự làm.</small></p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;

const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; };
drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('macarong-sound', sound ? '1' : '0'); drawSound(); beep('card'); };

const ui = gameKit({
  game: 'macarong', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) render(v, prev); else { pick4 = null; endShown = null; resShown = null; } },
  offline: h => { h.addBot(); },
});
