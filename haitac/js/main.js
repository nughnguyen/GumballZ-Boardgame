// 🏴‍☠️ Đua Thuyền Hải Tặc – giao diện. Luật ở engine.js, bàn ở board.js, bot ở bot.js.
// Phòng/mạng dùng shared/net/simplenet.js (phòng online do máy chủ giữ – srv:true).
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { NODES, XY, PCOL, GHOST_COL } from './board.js?v=1';
import { guideHTML } from './guide.js?v=1';
import { gameKit, $, $$, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { promptBox } from '../../shared/ui/dialog.js?v=10';
import { ic } from './icons.js?v=1';

const NET = makeNet(DEF);
const PC = PCOL;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nm = p => esc(cleanName(p.name));
const holdsTxt = sh => sh.holds.filter(h => h.t).map(h => `${ic(h.t)}×${h.n}`).join(' ') || '<span class="mut">trống</span>';
const trTxt = (sh, me) => sh.tr.length
  ? sh.tr.map(t => (t >= 0 ? `<span class="tr" title="${esc(E.TREAS[t].n)}">${E.TREAS[t].e}</span>` : '<span class="tr">❓</span>')).join(' ')
  : '<span class="mut">—</span>';
const DIE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const ACT_TXT = { F: '⛵ Tiến', B: '↩️ Lùi', G: '🪙 Vàng', O: '🍗 Thực phẩm', P: '💣 Thuốc súng' };

// ---------- âm thanh nhỏ (WebAudio, không cần file) ----------
let ac = null, sound = ls.get('ht-sound') !== '0';
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const notes = {
      turn: [[660, 0, 0.09], [880, 0.09, 0.13]], roll: [[420, 0, 0.06], [300, 0.05, 0.08]],
      hop: [[520, 0, 0.06]], fight: [[220, 0, 0.12], [180, 0.1, 0.18]], win: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12], [1047, 0.36, 0.3]],
      coin: [[988, 0, 0.08], [1319, 0.06, 0.12]],
    }[kind] || [];
    for (const [f, at, len] of notes) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(0.1, t + at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + at + len);
      o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + 0.03);
    }
  } catch (e) {}
}
function confetti(host, n = 40) {
  if (!host) return;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'cf';
    c.style.cssText = `left:${Math.random() * 100}%;background:${['#ff4d5e', '#ffd447', '#4dabf7', '#69db7c', '#b197fc'][i % 5]};animation-delay:${Math.random() * 0.4}s`;
    host.appendChild(c);
    setTimeout(() => c.remove(), 2200);
  }
}

// ---------- màn hình đầu ----------
$('#cover').innerHTML = '<span class="cv">⛵</span><span class="cv">🏴‍☠️</span><span class="cv">💰</span><span class="cv">⚓</span>';

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const dis = ui.isHost ? '' : 'disabled', o = info.opts;
  $('#pcount').textContent = `${info.players.length}/6 người`;
  $('#plist').innerHTML = info.players.map((p, i) => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name, 34)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 1 ? 'Dễ' : p.level === 3 ? 'Khó' : 'Vừa'}</small>` : p.local ? ' <small>· cùng máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && info.players.length < 6
    ? `<div class="row-btns"><button class="btn sm" id="btn-addbot">🤖 Thêm máy</button><button class="btn sm" id="btn-addlocal">👥 Người chơi cùng máy</button></div>` : '';
  const seg = (key, items) => `<div class="seg">${items.map(([v, t]) => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === String(v)}" ${dis}>${t}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>😱 Luật thiếu hàng</b>${seg('short', [[21, '2021: đổ xúc xắc'], [7, '2007: lùi về ô trả nổi']])}<small>Không đủ hàng trả phí ô thì ghi nợ rồi lùi về.</small></div>
    <div class="opt"><b>👻 Tàu Ma</b>${seg('ghost', [[1, 'Bật (ván 2 người)'], [0, 'Tắt']])}<small>Ván 2 người thì thêm Tàu Ma làm thuyền thứ ba.</small></div>
    <div class="opt"><b>⏱️ Hẹn giờ mỗi lượt</b>${seg('time', [[0, 'Không hẹn'], [30, '30 giây'], [60, '60 giây']])}<small>Hết giờ thì máy đi hộ.</small></div>
    <div class="opt"><b>🤖 Độ khó của máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Dễ: chọn bừa · Vừa: tính điểm, hơi ngẫu nhiên · Khó: luôn chọn nước tốt nhất.</small></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#btn-start').disabled = info.players.length < 2;
  $('#btn-start').textContent = info.players.length < 2 ? '⏳ Cần thêm 1 thuyền nữa' : '⛵ Ra khơi!';
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (!ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot({ level: (ui.lobby && ui.lobby.opts && ui.lobby.opts.level) || 2 });
  else if (b.id === 'btn-addlocal') {
    const n = await promptBox('Mọi người chuyền máy cho nhau, tới lượt ai người đó cầm.', { title: '👥 Tên người chơi', placeholder: 'VD: Bơ', maxlength: 16, ok: 'Thêm', required: true });
    if (n) h.addLocal(n);
  } else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();
const openGuide = () => { ui.openModal(guideHTML(), 'wide'); const c = $('#m-close'); if (c) c.onclick = ui.closeModal; };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').classList.contains('open')) ui.closeModal(); });
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { const b = $('#btn-sound'); if (b) b.textContent = sound ? '🔊' : '🔇'; };
drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('ht-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };

// ---------- bàn đua (SVG) ----------
const VW = 720, VH = 500;
const px = (x, z) => ({ x: ((x + 10.8) / 21.6) * VW, y: ((z + 7.2) / 14.4) * VH });
function boardSvg(v) {
  const cells = NODES.map((n, i) => {
    const { x, y } = px(...XY[i]);
    const fill = n.t === 'pr' ? '#e5484d' : n.t === 'sea' ? '#7ec8e3' : n.t === 'port' ? '#f4d35e' : '#c08552';
    const label = n.t === 'pr' ? '🏁' : n.t === 'lair' ? (v.lairs.includes(i) ? '💰' : '🕳️') : n.c;
    return `<g class="cell ${n.t}" data-i="${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="${fill}" stroke="#2b2140" stroke-width="2"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="${n.t === 'lair' || n.t === 'pr' ? 12 : 11}" font-weight="800">${label}</text></g>`;
  }).join('');
  return `<svg viewBox="0 0 ${VW} ${VH}" class="board-svg" role="img" aria-label="Bản đồ đường đua quanh đảo">
    <ellipse cx="${VW / 2}" cy="${VH / 2}" rx="205" ry="130" fill="#f6e3b8" stroke="#c9a86a" stroke-width="3"/>
    <text x="${VW / 2}" y="${VH / 2 - 8}" text-anchor="middle" font-size="34">🏝️</text>
    <text x="${VW / 2}" y="${VH / 2 + 22}" text-anchor="middle" font-size="15" font-weight="800" fill="#7a5b00">ĐẢO KHO BÁU</text>
    ${cells}</svg>`;
}
const A = { key: null, overShown: false, lastFx: 0 };
function shipEls(v) {
  const all = [...v.players, ...(v.ghost ? [v.ghost] : [])];
  const byPos = {};
  all.forEach(sh => { (byPos[sh.at] = byPos[sh.at] || []).push(sh); });
  return all.map((sh, k) => {
    const grp = byPos[sh.at], idx = grp.indexOf(sh);
    const { x, y } = px(...XY[sh.at]);
    const off = grp.length > 1 ? (idx - (grp.length - 1) / 2) * 22 : 0;
    const col = sh.ghost ? GHOST_COL : PC[v.players.findIndex(p => p.id === sh.id) % PC.length];
    return `<div class="ship ${sh.home ? 'home' : ''}" data-id="${sh.id}" style="--c:${col};left:${(((x + off) / VW) * 100).toFixed(2)}%;top:${((y / VH) * 100).toFixed(2)}%"><span class="boat">${sh.ghost ? '👻' : '⛵'}</span><span class="ship-nm">${nm(sh)}${sh.home ? ' 🏁' : ''}</span></div>`;
  }).join('');
}
function renderScore(v) {
  const act = new Set(v.acts || []);
  const rows = [...v.players, ...(v.ghost ? [v.ghost] : [])].map(sh => {
    const col = sh.ghost ? GHOST_COL : PC[v.players.findIndex(p => p.id === sh.id) % PC.length];
    const me = sh.id === v.me;
    return `<div class="sc ${act.has(sh.id) ? 'turn' : ''} ${me ? 'me' : ''}" style="--c:${col}">
      <b>${nm(sh)}${me ? ' (bạn)' : ''}${sh.ghost ? ' 👻' : ''}</b>
      <span class="holds">${holdsTxt(sh)}</span>
      <span class="trs">${trTxt(sh, me)}</span>
      <span class="pts">📍 ô ${sh.at}${sh.home ? ' 🏁' : ''}${sh.debt ? ` · 💸 nợ ${sh.debt}` : ''}</span></div>`;
  });
  $('#score').innerHTML = rows.join('');
}
function renderLog(v) {
  const el = $('#log-list');
  if (el) el.innerHTML = v.log.slice(-6).reverse().map(l => `<li>${esc(l)}</li>`).join('');
}
function diceHtml(v) {
  if (!v.dice) return '';
  const [d1, d2] = v.dice;
  const order = v.order ? `<span class="ord">☀️ ${v.order[0]} · 🌙 ${v.order[1]}</span>` : '';
  return `<span class="dice">${DIE[d1 - 1]}${DIE[d2 - 1]}</span>${order}`;
}
function myActor(v) {
  return (v.acts || []).find(id => !v.spec && ui.controls(id)) || null;
}
function renderAct(v) {
  const el = $('#act');
  if (!el) return;
  if (v.phase === 'ended') {
    el.innerHTML = ui.isHost
      ? `<button class="btn big pri" data-a="again">🔁 Đua ván mới</button><button class="btn" data-a="lobby">Về phòng chờ</button>`
      : `<div class="wait">Chờ chủ phòng mở ván mới…</div>`;
    return;
  }
  const mine = myActor(v);
  const me = v.players.find(p => p.id === (mine || v.me));
  const capName = nm(v.players.find(p => p.id === v.cap) || { name: '?' });
  if (v.phase === 'dice') {
    if (mine) {
      const [d1, d2] = v.dice;
      el.innerHTML = `<div class="who">Bạn là thuyền trưởng – xếp xúc xắc:</div>
        <div class="dice-pick">
          <button class="btn big pri" data-a="dice" data-swap="0">☀️ ${d1} sáng · 🌙 ${d2} tối</button>
          <button class="btn big" data-a="dice" data-swap="1">☀️ ${d2} sáng · 🌙 ${d1} tối</button>
        </div>`;
    } else el.innerHTML = `<div class="wait">Chờ <b>${capName}</b> xếp xúc xắc…</div>`;
    return;
  }
  if (v.phase === 'pick') {
    if (mine && me && !me.picked && !me.home) {
      el.innerHTML = `<div class="who">Úp 1 lá (cả bàn cùng úp, không ai thấy lá của nhau):</div>
        <div class="hand">${me.hand.map((c, i) => {
          const [a, b] = E.CARDS[c];
          return `<button type="button" class="card" data-a="pick" data-i="${i}"><span class="c-act">☀️ ${ACT_TXT[a]}</span><span class="c-act">🌙 ${ACT_TXT[b]}</span></button>`;
        }).join('')}</div>`;
    } else {
      const picked = v.players.filter(p => p.picked).length;
      el.innerHTML = `<div class="wait">Đã úp ${picked}/${v.players.filter(p => !p.home).length} lá – chờ mọi người…</div>`;
    }
    return;
  }
  // phase act
  const pd = v.pend;
  const cur = v.cur ? v.players.find(p => p.id === v.cur.pid) : null;
  if (!pd) {
    el.innerHTML = cur
      ? `<div class="wait"><b>${nm(cur)}</b> đang ${v.cur.sub === 0 ? 'làm việc buổi sáng ☀️' : 'làm việc buổi tối 🌙'}…</div>`
      : `<div class="wait">Đang diễn…</div>`;
    return;
  }
  if (!mine) {
    const who = v.players.find(p => p.id === pd.pid) || v.ghost;
    const what = { route: 'chọn đường ở ngã rẽ', target: 'chọn thuyền để đánh', pow: 'nạp thuốc súng', sabre: 'dùng Gươm Thần', loot: 'chọn đồ cướp', dump: 'chọn khoang đổ bỏ' }[pd.k] || 'chọn';
    el.innerHTML = `<div class="wait">Chờ <b>${nm(who || { name: '?' })}</b> ${what}…</div>`;
    return;
  }
  if (pd.k === 'route') {
    el.innerHTML = `<div class="who">Ngã rẽ – chọn đường đi (${pd.n} ô):</div><div class="opts">${pd.opts.map(o => {
      const n = NODES[o.to];
      const t = n.t === 'sea' ? `🌊 biển ${n.c}` : n.t === 'port' ? `⚓ cảng ${n.c}` : n.t === 'lair' ? '🏴‍☠️ hang' : o.to === 46 ? '🏁 Cảng Rồng' : 'ô ' + o.to;
      return `<button class="btn" data-a="route" data-to="${o.to}">Ô ${o.to} – ${t}</button>`;
    }).join('')}</div>`;
  } else if (pd.k === 'target') {
    el.innerHTML = `<div class="who">Có ${pd.opts.length} thuyền chung ô – đánh thuyền nào?</div><div class="opts">${pd.opts.map(id => {
      const sh = [...v.players, v.ghost].find(o => o && o.id === id);
      return `<button class="btn" data-a="target" data-id="${id}">⚔️ ${nm(sh || { name: '?' })}</button>`;
    }).join('')}</div>`;
  } else if (pd.k === 'pow') {
    const btns = [];
    for (let n = 0; n <= pd.max; n++) btns.push(`<button class="btn ${n ? '' : 'sm'}" data-a="pow" data-n="${n}">${n ? `💣×${n}` : 'Không nạp'}</button>`);
    el.innerHTML = `<div class="who">Nạp thuốc súng cho trận này (đang có ${pd.max}):</div><div class="opts">${btns.join('')}</div>`;
  } else if (pd.k === 'sabre') {
    el.innerHTML = `<div class="who">Bạn có Gươm Thần mà đang thua – đổ lại không?</div><div class="opts">
      ${pd.opts.includes('own') ? '<button class="btn" data-a="sabre" data-w="own">🎲 Đổ lại xúc xắc của mình</button>' : ''}
      <button class="btn" data-a="sabre" data-w="opp">🎲 Bắt đối thủ đổ lại</button>
      <button class="btn sm" data-a="sabre" data-w="no">Không dùng</button></div>`;
  } else if (pd.k === 'loot') {
    el.innerHTML = `<div class="who">Thắng trận – cướp gì?</div><div class="opts">${pd.opts.map((o, i) => {
      const t = o.k === 'hold' ? `🏴‍☠️ Cướp khoang ${o.n} ${E.RES[o.r] || ''}` : o.k === 'tr' ? `💰 Cướp 1 kho báu${o.tid != null && o.tid >= 0 ? ': ' + esc(E.TREAS[o.tid].n) : ''}` : `💀 Tống 1 đồ nguyền sang`;
      return `<button class="btn" data-a="loot" data-o="${i}">${t}</button>`;
    }).join('')}</div>`;
  } else if (pd.k === 'dump') {
    el.innerHTML = `<div class="who">Khoang đầy – đổ bỏ 1 khoang khác để chất ${pd.n} ${E.RES[pd.r]}:</div><div class="opts">${pd.opts.map(i => {
      const h = me.holds[i];
      return `<button class="btn" data-a="dump" data-i="${i}">🗑️ Đổ khoang ${i + 1} (${h.n} ${E.RES[h.t] || '?'})</button>`;
    }).join('')}</div>`;
  } else el.innerHTML = `<div class="wait">Chờ bạn chọn…</div>`;
}
function renderFight(v) {
  const f = v.fight;
  if (!f) return '';
  const a = [...v.players, v.ghost].find(o => o && o.id === f.a);
  const d = [...v.players, v.ghost].find(o => o && o.id === f.d);
  const face = x => (x == null ? '🎲' : E.FACES[x] === 0 ? '★' : E.FACES[x]);
  return `<div class="fight">⚔️ <b>${nm(a || { name: '?' })}</b> ${face(f.af)}${f.ap ? ` +💣${f.ap}` : ''} <span class="vs">VS</span> ${face(f.df)}${f.dp ? ` +💣${f.dp}` : ''} <b>${nm(d || { name: '?' })}</b></div>`;
}
function renderEnd(v) {
  const order = v.final ? [...v.final] : [];
  const win = v.winner && v.winner.includes(v.me);
  const nameOf = id => { const p = [...v.players, v.ghost].find(o => o && o.id === id); return p ? cleanName(p.name) : id; };
  $('#stage').className = 'ht-stage end';
  $('#stage').innerHTML = `<div class="over"><div class="trophy">${win ? '🏆' : '🎖️'}</div>
    <h2>${esc(order.slice(0, v.winner.length).map(r => nameOf(r.id)).join(' & '))} VÔ ĐỊCH!</h2>
    <p>${win ? 'Thuyền của bạn giàu nhất vùng biển này! 🎉' : 'Ván sau gỡ lại nha 😤'}</p></div>
    <table class="sum-tbl"><thead><tr><th>#</th><th>Thuyền</th><th>Vị trí</th><th>Vàng</th><th>Kho báu</th><th>Nợ</th><th>Tổng</th></tr></thead><tbody>
    ${order.map((r, i) => `<tr class="${r.id === v.me ? 'me' : ''}"><td>${['🥇', '🥈', '🥉', '4', '5', '6'][i]}</td><td><b>${esc(nameOf(r.id))}</b>${r.id === 'ghost' ? ' 👻' : ''}</td><td>${r.pos}</td><td>${r.gold}</td><td>${r.tr}</td><td>${r.debt ? '−' + r.debt : '0'}</td><td><b>${r.total}</b></td></tr>`).join('')}</tbody></table>
    <p class="note">Điểm = điểm vị trí + vàng + kho báu − nợ.</p>`;
  if (!A.overShown) { A.overShown = true; beep('win'); confetti($('#stage'), 70); }
}
function render(v, prev) {
  if (!v) { A.key = null; A.overShown = false; A.lastFx = 0; return; }
  renderScore(v);
  renderLog(v);
  $('#round').innerHTML = v.phase === 'ended' ? '🏆 Chung cuộc'
    : `🏁 Vòng ${v.round}<small> · thuyền trưởng: ${esc(cleanName((v.players.find(p => p.id === v.cap) || {}).name || '?'))}</small>${v.ending ? ' · <b>đang về đích!</b>' : ''}`;
  if (v.phase === 'ended') { renderEnd(v); renderAct(v); return; }
  const key = v.gid;
  if (A.key !== key) {
    A.key = key;
    $('#stage').innerHTML = `<div class="bw" id="bw">${boardSvg(v)}<div class="ships" id="ships"></div></div>
      <div class="dice-bar" id="dice-bar"></div><div class="fight-bar" id="fight-bar"></div>`;
  }
  $('#ships').innerHTML = shipEls(v);
  $('#dice-bar').innerHTML = diceHtml(v);
  $('#fight-bar').innerHTML = renderFight(v);
  // âm thanh theo sự kiện mới
  for (const e of v.fx || []) {
    if (e.id <= A.lastFx) continue;
    A.lastFx = e.id;
    if (e.k === 'fight') beep('fight');
    else if (e.k === 'treasure' || e.k === 'loot') beep('coin');
    else if (e.k === 'home') beep('win');
  }
  renderAct(v);
}
$('#act').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || !ui.view) return;
  const v = ui.view, a = b.dataset.a;
  const actor = myActor(v);
  if (a === 'dice' && v.phase === 'dice' && actor) ui.actAs(actor, { type: 'dice', swap: b.dataset.swap === '1' });
  else if (a === 'pick' && v.phase === 'pick' && actor) ui.actAs(actor, { type: 'pick', i: Number(b.dataset.i) });
  else if (a === 'route' && actor) ui.actAs(actor, { type: 'route', to: Number(b.dataset.to) });
  else if (a === 'target' && actor) ui.actAs(actor, { type: 'target', id: b.dataset.id });
  else if (a === 'pow' && actor) ui.actAs(actor, { type: 'pow', n: Number(b.dataset.n) });
  else if (a === 'sabre' && actor) ui.actAs(actor, { type: 'sabre', w: b.dataset.w });
  else if (a === 'loot' && actor) ui.actAs(actor, { type: 'loot', o: Number(b.dataset.o) });
  else if (a === 'dump' && actor) ui.actAs(actor, { type: 'dump', i: Number(b.dataset.i) });
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
});

const ui = gameKit({
  game: 'haitac', net: NET,
  onLobby: (info, ui2, started) => { if (!started) renderLobby(info, ui2); },
  onState: (v, prev) => { if (v) render(v, prev); else { A.key = null; A.overShown = false; A.lastFx = 0; } },
  offline: h => {
    const lv = (ui.lobby && ui.lobby.opts && ui.lobby.opts.level) || 2;
    h.addBot({ level: lv }); h.addBot({ level: lv }); h.addBot({ level: lv });
  },
});
if (location.hash === '#debug') window.__dbg = () => ({ ui, A });
