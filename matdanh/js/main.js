// 🔍 Mật Danh – giao diện. Luật ở engine.js, bot ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=300';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { PACK_KEYS, PACK_NAMES } from './words.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=109';
import { confirmBox, promptBox, toast as tip } from '../../shared/ui/dialog.js?v=3';

const NET = makeNet(DEF);
let sound = ls.get('matdanh-sound') !== '0', ac = null, endShown = '', tmo = null, seenFx = 0, num = 1, peek = null, clueDraft = '', lastGid = '';
let botLevel = 'medium';
let seenAll = [];
try { const rawSeen = JSON.parse(ls.get('matdanh-seen') || '[]'); if (Array.isArray(rawSeen)) seenAll = rawSeen.slice(-400); } catch (x) {}

const LV = { easy: 'Dễ', medium: 'Vừa', hard: 'Khó' };
const TN = { r: '🔴 Đỏ', b: '🔵 Xanh', a: '🅰️ Phía A', b2: '🅱️ Phía B' };
const teamName = (v, t) => v.duet ? (t === 'a' ? '🅰️ Phía A' : '🅱️ Phía B') : TN[t];
const KN = { r: 'Đỏ', b: 'Xanh', n: 'dân thường', x: 'SÁT THỦ', g: 'xanh' };

function beep(k) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t = ac.currentTime;
    const N = {
      clue: [[523, 0, .08, 'sine'], [659, .07, .1, 'sine']],
      good: [[523, 0, .08, 'triangle'], [784, .07, .14, 'triangle']],
      bad: [[330, 0, .14, 'sine'], [247, .12, .2, 'sine']],
      boom: [[110, 0, .5, 'sawtooth'], [70, .2, .6, 'sawtooth']],
      win: [[392, 0, .15, 'triangle'], [494, .15, .15, 'triangle'], [587, .3, .15, 'triangle'], [784, .45, .5, 'triangle']],
      turn: [[659, 0, .1, 'sine'], [880, .08, .14, 'sine']],
    }[k] || [];
    for (const [f, at, len, ty] of N) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = ty; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.08, t + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t + at + len);
      o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03);
    }
  } catch (e) {}
}

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/16 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected || p.local ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${LV[p.level] || 'Vừa'}</small>` : p.local ? ' <small>· cùng máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost
    ? `<div class="row-btns"><button class="btn" data-bot="easy">🤖 Máy Dễ</button><button class="btn" data-bot="medium">🤖 Máy Vừa</button><button class="btn" data-bot="hard">🤖 Máy Khó</button><button class="btn" id="btn-addlocal">👥 Thêm người cùng máy</button></div>`
    : '';
  const duet = o.mode || n < 4;
  $('#opts').innerHTML = `<div class="otop"><b>🎮 Kiểu chơi</b>${seg('mode', [[0, '⚔️ Đối đầu 2 đội'], [1, '🤝 Hợp tác (Duet)']])}<small>${n < 4 && !o.mode ? '⚠️ Dưới 4 người sẽ tự chơi kiểu Hợp tác.' : o.mode ? '2 phía cùng tìm đủ 15 từ xanh trong số lượt giới hạn.' : '2 đội, mỗi đội 1 Chỉ huy – chủ phòng xếp ở dưới.'}</small></div>
    ${duet ? `<div class="otop"><b>⏳ Số lượt (Duet)</b>${seg('turns', [[11, '11 – dễ'], [9, '9 – luật gốc'], [7, '7 – khó']])}</div>` : ''}
    ${!duet ? teamPanel(info, ui) : ''}
    <div class="otop"><b>📚 Bộ từ</b>${seg('pack', PACK_KEYS.map(k => [k, PACK_NAMES[k]]))}</div>
    <div class="otop"><b>⏱️ Giờ mỗi lượt</b>${seg('time', [[0, 'Không'], [60, '1 phút'], [120, '2 phút'], [180, '3 phút']])}</div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}

function teamPanel(info, ui) {
  // chủ phòng xếp đội + chọn Chỉ huy; ai chưa xếp thì chia ngẫu nhiên cho cân
  const o = info.opts, seat = o.seat || {}, spy = o.spy || {}, dis = ui.isHost ? '' : 'disabled';
  const chip = p => {
    const t = seat[p.id], isSpy = t && spy[t] === p.id;
    return `<span class="tchip t-${t || 'x'}"><button type="button" data-seat="${p.id}" ${dis}>${t === 'r' ? '🔴' : t === 'b' ? '🔵' : '🎲'} ${esc(cleanName(p.name))}</button>${t ? `<button type="button" class="hat${isSpy ? ' on' : ''}" data-spy="${p.id}" title="Làm Chỉ huy" aria-label="Chọn ${esc(cleanName(p.name))} làm Chỉ huy" ${dis}>🎩</button>` : '<button type="button" class="hat" disabled title="Xếp đội trước rồi mới chọn Chỉ huy" aria-label="Xếp đội trước rồi mới chọn Chỉ huy">🎩</button>'}</span>`;
  };
  return `<div class="otop"><b>👥 Xếp đội</b><div class="tchips">${info.players.map(chip).join('')}</div><small class="thelp"><b>Chạm tên</b> đổi đội 🎲 → 🔴 → 🔵 · <b>chạm 🎩</b> chọn Chỉ huy (bỏ trống = ngẫu nhiên).</small></div>`;
}

$('#screen-lobby').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b || !ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.seat) {
    const id = b.dataset.seat, seat = { ...(h.opts.seat || {}) }, spy = { ...(h.opts.spy || {}) };
    const nx = { undefined: 'r', r: 'b', b: undefined }[seat[id]];
    for (const t of ['r', 'b']) if (spy[t] === id) delete spy[t];
    if (nx) seat[id] = nx; else delete seat[id];
    h.setOpt('seat', seat); h.setOpt('spy', spy);
    return;
  }
  if (b.dataset.spy) {
    const id = b.dataset.spy, t = (h.opts.seat || {})[id];
    if (!t) return;
    const spy = { ...(h.opts.spy || {}) };
    if (spy[t] === id) delete spy[t]; else spy[t] = id;
    h.setOpt('spy', spy);
    return;
  }
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.dataset.bot) { botLevel = b.dataset.bot; h.addBot({ level: botLevel }); }
  else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.opt === 'pack' ? b.dataset.v : +b.dataset.v);
  else if (b.id === 'btn-addlocal') {
    const n = await promptBox('Mọi người chuyền máy cho nhau. Bản đồ bí mật của Chỉ huy chỉ hiện khi bấm giữ nút "Xem bản đồ".', { title: '👥 Tên người chơi', placeholder: 'VD: Bơ', maxlength: 16, ok: 'Thêm', required: true });
    if (n) h.addLocal(n);
  }
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start({ seen: seenAll });

// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
const ctl = v => v.players.filter(p => ui.controls(p.id));

function render(v, prev) {
  if (v.gid && v.gid !== lastGid && Array.isArray(v.cards)) {
    lastGid = v.gid;
    seenAll = [...new Set([...seenAll, ...v.cards.map(c => c.w)])].slice(-400);
    try { ls.set('matdanh-seen', JSON.stringify(seenAll)); } catch (x) {}
  }
  const mine = ctl(v), shared = mine.length > 1, ended = v.phase === 'ended';
  const giverIds = E.giver(v).map(p => p.id);
  const gIds = new Set((v.phase === 'clue' ? giverIds : []).filter(id => mine.some(p => p.id === id)));
  const guessIds = (v.phase === 'guess' ? (v.duet ? v.players.filter(p => v.sudden || p.team !== v.side) : v.players.filter(p => p.team === v.side && !p.spy)) : []).filter(p => mine.some(m => m.id === p.id));
  const actG = guessIds[0] && guessIds[0].id, actC = [...gIds][0];
  // bản đồ được xem: máy riêng → của mình nếu là Chỉ huy; máy chung → chỉ khi đang giữ nút xem
  let key = null, keyFor = null;
  if (ended) key = v.duet ? null : v.key;
  else if (!shared && v.key) { key = v.key; keyFor = ui.myId; }
  else if (shared && peek) { key = peek === ui.myId ? v.key : v.loc && v.loc[peek]; keyFor = peek; }
  const myTeam = keyFor ? (v.players.find(p => p.id === keyFor) || {}).team : null;
  // đầu bàn
  $('#round').textContent = ended ? '🏁 Hết ván' : v.duet ? `🤝 Hợp tác · ⏳ ${v.tokens} lượt · 🟩 còn ${v.remain.all}` : `🔴 còn ${v.remain.r} · 🔵 còn ${v.remain.b}`;
  // đội
  const teams = v.duet ? ['a', 'b'] : ['r', 'b'];
  $('#teams').innerHTML = teams.map(t => `<div class="team t-${t}${v.side === t && !ended ? ' on' : ''}"><b>${teamName(v, t)}${!v.duet ? ` <small>${v.remain[t]} từ</small>` : ''}</b><div>${v.players.filter(p => p.team === t).map(p => `<span class="mb${p.spy && !v.duet ? ' spy' : ''}" data-bgvn-pid="${p.id}">${!v.duet && p.spy ? '🎩' : ''}${p.id === ui.myId ? 'Bạn' : esc(cleanName(p.name))}</span>`).join('')}</div></div>`).join('');
  // gợi ý đang chạy
  const C = v.clue;
  $('#clue').innerHTML = C
    ? `<span class="cl t-${C.side}">${teamName(v, C.side)} gợi ý</span><b>${esc(C.word)}</b><em>${C.n === 'inf' ? '∞' : C.n}</em>${!v.duet && C.n !== 'inf' && C.n > 0 ? `<small>còn ${v.left} lần đoán</small>` : `<small>đã đúng ${v.guessed}</small>`}`
    : v.sudden ? '<b class="sd">⚡ Đột tử: đoán không gợi ý – sai 1 lá là thua!</b>'
    : ended ? '' : `<small>${teamName(v, v.side)} đang nghĩ gợi ý…</small>`;
  // lưới từ
  $('#grid').innerHTML = v.cards.map((c, i) => {
    const k = key ? key[i] : null;
    const done = v.duet ? c.found : !!c.rev;
    const rk = v.duet ? (c.found ? 'g' : null) : c.rev;
    const mk = (v.marks[i] || []).map(id => `<i title="${nmOf(v, id)}">${esc([...cleanName((v.players.find(p => p.id === id) || {}).name || '?')][0])}</i>`).join('');
    const seen = v.duet ? ['a', 'b'].filter(t => c.seen[t]).map(t => `<u class="sn">👤${t.toUpperCase()}</u>`).join('') : '';
    const can = actG && !done && !(v.duet && !v.sudden && c.seen[(v.players.find(p => p.id === actG) || {}).team]);
    const both = ended && v.duet && v.both ? `<s class="bk">${v.both[i].map(x => ({ g: '🟩', n: '⬜', x: '💀' }[x])).join('')}</s>` : '';
    return `<button type="button" class="wc${done ? ' rev k-' + rk : k ? ' key k-' + k : ''}${v.marks[i] && v.marks[i].length ? ' mk' : ''}${can ? ' can' : ''}" data-i="${i}" ${can ? '' : 'tabindex="-1"'}><span>${esc(c.w)}</span>${mk ? `<em class="mks">${mk}</em>` : ''}${seen}${both}</button>`;
  }).join('');
  // điều khiển
  let msg = '', acts = '';
  if (ended) {
    const w = v.winner;
    const endHtml = v.duet
      ? (w === 'all' ? '🎉 Cả nhóm tìm đủ 15 mật danh – <b>THẮNG!</b>' : v.why === 'assassin' ? '💀 Đụng trúng sát thủ – cả nhóm thua!' : '⌛ Đột tử thất bại – cả nhóm thua!')
      : `${v.why === 'assassin' ? `💀 ${teamName(v, w === 'r' ? 'b' : 'r')} đụng trúng sát thủ – ` : ''}🏆 <b class="t-${w}">${teamName(v, w)}</b> thắng!`;
    msg = `<div class="endcard">${endHtml}</div>`;
    acts = ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván mới</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '<small>Chờ chủ phòng mở ván mới…</small>';
  } else if (v.phase === 'clue' && actC) {
    msg = `🎩 ${shared ? `<b>${nmOf(v, actC)}</b> – ` : ''}Bạn là Chỉ huy: gõ <b>1 từ gợi ý</b> + chọn <b>số</b> mật danh liên quan.${shared && peek !== actC ? ' <small>(Giữ nút 👁 để xem bản đồ – đừng cho người khác nhìn!)</small>' : ''}`;
    acts = `<form class="cf" id="cf"><input id="cw" maxlength="24" placeholder="Gợi ý (VD: đại dương)" autocomplete="off" value="${esc(clueDraft)}"><div class="nums">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 'inf'].map(x => `<button type="button" class="nb${String(num) === String(x) ? ' on' : ''}" data-n="${x}">${x === 'inf' ? '∞' : x}</button>`).join('')}</div><button class="btn pri" type="submit">📢 Gửi gợi ý</button></form>`;
  } else if (v.phase === 'guess' && actG) {
    const mineMarks = Object.entries(v.marks).filter(([, ids]) => ids.includes(actG)).map(([i]) => +i);
    msg = v.sudden ? '⚡ Đột tử: chọn từ bạn tin là xanh của <b>phía kia</b>.' : `🔎 ${shared ? `<b>${nmOf(v, actG)}</b> – ` : ''}Chạm 1 từ để đánh dấu cho cả đội thấy, rồi bấm <b>Lật</b>.`;
    acts = mineMarks.map(i => `<button class="btn pri" data-pick="${i}">✋ Lật «${esc(v.cards[i].w)}»</button>`).join('') + (v.guessed && !v.sudden ? '<button class="btn" data-a="pass">⏹ Dừng lượt</button>' : '');
  } else if (v.phase === 'guess') {
    msg = `<small>${teamName(v, v.duet ? (v.side === 'a' ? 'b' : 'a') : v.side)} đang đoán…</small>`;
  } else {
    msg = `<small>Chờ Chỉ huy ${teamName(v, v.side)}…</small>`;
  }
  // báo phạm quy: Chỉ huy đội kia, ngay sau gợi ý
  if (!v.duet && v.phase === 'guess' && !v.guessed) {
    const sp = mine.find(p => p.spy && p.team !== v.side);
    if (sp) acts += `<button class="btn ghost" data-a="flag" data-as="${sp.id}">🚩 Gợi ý phạm quy</button>`;
  }
  // nút xem bản đồ trên máy chung
  if (shared && !ended && v.phase === 'clue') {
    const spies = mine.filter(p => gIds.has(p.id));
    if (spies.length) acts += spies.map(p => `<button class="btn peek" data-peek="${p.id}">👁 Giữ để xem bản đồ${spies.length > 1 || !v.duet ? ' – ' + nmOf(v, p.id) : ''}</button>`).join('');
  }
  $('#msg').innerHTML = msg;
  $('#acts').innerHTML = acts;
  $('#keyinfo').innerHTML = key && !ended ? `<small>🗺️ Đang xem bản đồ${keyFor !== ui.myId ? ' của ' + nmOf(v, keyFor) : ''}${myTeam && !v.duet ? ` · đội bạn: ${teamName(v, myTeam)}` : v.duet ? ' – 🟩 xanh cần tìm · 💀 sát thủ' : ''}</small>` : '';
  $('#log').innerHTML = v.log.filter(e => e.t === 'clue').slice(-6).reverse().map(e => `<span class="t-${e.side}">${esc(e.word)} ${e.n === 'inf' ? '∞' : e.n}</span>`).join('');
  // đồng hồ
  clearInterval(tmo); tmo = null;
  if (v.timeLeft >= 0 && !ended) {
    const end = Date.now() + v.timeLeft;
    const tick = () => {
      const l = Math.max(0, end - Date.now());
      const el = $('#timer');
      if (el) el.textContent = '⏱️ ' + Math.ceil(l / 1000) + 's';
      if (l <= 0) { clearInterval(tmo); tmo = null; ui.act({ type: 'timeout' }); }
    };
    tick(); tmo = setInterval(tick, 500);
  } else $('#timer').textContent = '';
  // âm thanh
  if (prev && prev.gid === v.gid) {
    for (const f of v.fx) {
      if (f.id > seenFx) beep(f.t === 'clue' ? 'clue' : f.t === 'pick' ? (f.k === 'x' ? 'boom' : (v.duet ? f.k === 'g' : f.k === f.side) ? 'good' : 'bad') : 'bad');
    }
  }
  seenFx = Math.max(seenFx, ...v.fx.map(f => f.id), 0);
  if (ended && endShown !== v.gid) {
    endShown = v.gid;
    const me = v.players.find(p => p.id === ui.myId);
    if (v.duet ? v.winner === 'all' : me && me.team === v.winner) setTimeout(() => beep('win'), 300);
  }
}

const actOf = (v, kind) => {
  const mine = ctl(v);
  if (kind === 'g') {
    const g = v.duet ? v.players.filter(p => v.sudden || p.team !== v.side) : v.players.filter(p => p.team === v.side && !p.spy);
    return g.find(p => mine.some(m => m.id === p.id));
  }
  return E.giver(v).find(p => mine.some(m => m.id === p.id));
};

$('#arena').addEventListener('click', e => {
  const v = ui.view;
  if (!v) return;
  const b = e.target.closest('button');
  if (!b) return;
  const a = b.dataset.a;
  if (a === 'again' && ui.isHost) return ui.net.raw.start({ seen: seenAll });
  if (a === 'lobby' && ui.isHost) return ui.net.raw.restart();
  if (b.dataset.n != null) { num = b.dataset.n === 'inf' ? 'inf' : +b.dataset.n; clueDraft = ($('#cw') || {}).value || ''; return render(v, null); }
  if (b.dataset.i != null && b.classList.contains('can')) {
    const g = actOf(v, 'g');
    if (g) ui.actAs(g.id, { type: 'mark', i: +b.dataset.i });
    return;
  }
  if (b.dataset.pick != null) {
    const g = actOf(v, 'g');
    if (g) ui.actAs(g.id, { type: 'pick', i: +b.dataset.pick });
    return;
  }
  if (a === 'pass') {
    const g = actOf(v, 'g');
    if (g) ui.actAs(g.id, { type: 'pass' });
    return;
  }
  if (a === 'flag') return confirmBox('Gợi ý vừa rồi phạm luật (trùng từ trên bàn, nói vị trí, số chữ cái…)? Đội kia mất lượt và đội bạn được lật miễn phí 1 từ.', { title: '🚩 Báo phạm quy', ok: 'Báo' }).then(y => y && ui.actAs(b.dataset.as, { type: 'flag' }));
});

// giữ để xem bản đồ (máy chung)
const keepDraft = () => { const c = $('#cw'); if (c) clueDraft = c.value; };
$('#arena').addEventListener('input', e => { if (e.target.id === 'cw') clueDraft = e.target.value; });
const peekOn = e => {
  const b = e.target.closest('[data-peek]');
  if (!b) return;
  e.preventDefault(); keepDraft(); peek = b.dataset.peek;
  if (ui.view) render(ui.view, null);
};
const peekOff = () => { if (!peek) return; keepDraft(); peek = null; if (ui.view) render(ui.view, null); };
$('#arena').addEventListener('pointerdown', peekOn);
addEventListener('pointerup', peekOff);
addEventListener('pointercancel', peekOff);

$('#arena').addEventListener('submit', e => {
  if (e.target.id !== 'cf') return;
  e.preventDefault();
  const v = ui.view;
  if (!v) return;
  const w = $('#cw').value.trim(), g = actOf(v, 'c');
  if (!g) return;
  const pseudo = { ...v, words: v.cards.map(c => c.w), found: v.cards.map(c => c.found), rev: v.cards.map(c => !!c.rev) };
  const err = E.clueOk(pseudo, w);
  if (err) { tip(err); return; }
  clueDraft = '';
  ui.actAs(g.id, { type: 'clue', word: w, n: num });
});

function openGuide() {
  ui.openModal(GUIDE_HTML);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;

const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; };
drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('matdanh-sound', sound ? '1' : '0'); drawSound(); beep('clue'); };

const ui = gameKit({
  game: 'matdanh', net: NET,
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => {
    if (v) render(v, prev);
    else { endShown = ''; peek = null; clearInterval(tmo); }
  },
  offline: async h => {
    for (let i = 0; i < 3; i++) h.addBot({ level: botLevel });
  },
});
