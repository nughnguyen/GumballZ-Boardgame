// 🏁 Đường Đua Kỳ Ảo – giao diện. Luật ở engine.js, tay đua ở racers.js, bàn ở board.js.
// Phòng/mạng dùng shared/net/simplenet.js (phòng do máy chủ phòng giữ, không dùng srv).
// Mỗi lượt máy chủ phòng ghi danh sách sự kiện (v.ev) → ở đây diễn lại từng bước nhảy.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { layout, boardSvg, slot } from './board.js?v=1';
import { guideHTML } from './guide.js?v=1';
import { gameKit, $, $$, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { promptBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const R = E.RACER, DUR = E.DUR;
const PC = ['#ff4d5e', '#3a86ff', '#22b35e', '#f2a20c', '#9b5de5']; /* màu người chơi theo ghế */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const nm = p => esc(cleanName(p.name));
const portrait = (id, cls = '') => { const r = R[id]; return `<span class="por ${cls}" style="--rb:${r.bg}" title="${esc(r.name)}">${r.emoji}</span>`; };

// ---------- âm thanh nhỏ (WebAudio, không cần file) ----------
let ac = null, sound = ls.get('dd-sound') !== '0';
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const notes = {
      turn: [[660, 0, .09], [880, .09, .13]], roll: [[420, 0, .06], [300, .05, .08]],
      hop: [[520, 0, .06]], abil: [[784, 0, .1], [988, .08, .14]], back: [[330, 0, .12], [247, .1, .18]],
      fin: [[523, 0, .12], [659, .12, .12], [784, .24, .2]], win: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]],
    }[kind] || [];
    for (const [f, at, len] of notes) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.1, t + at + .015);
      g.gain.exponentialRampToValueAtTime(.0001, t + at + len);
      o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03);
    }
  } catch (e) {}
}
function confetti(host, n = 40) {
  if (!host) return;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'cf';
    c.style.cssText = `left:${Math.random() * 100}%;background:${['#ff4d5e', '#ffd447', '#4dabf7', '#69db7c', '#b197fc'][i % 5]};animation-delay:${Math.random() * .4}s`;
    host.appendChild(c);
    setTimeout(() => c.remove(), 2200);
  }
}

// ---------- màn hình đầu ----------
$('#cover').innerHTML = ['tho', 'bao', 'hama', 'ech', 'heo'].map(id => portrait(id, 'cv')).join('');

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const dis = ui.isHost ? '' : 'disabled', o = info.opts;
  $('#pcount').textContent = `${info.players.length}/5 người`;
  $('#plist').innerHTML = info.players.map((p, i) => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name, 34)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'de' ? 'Dễ' : p.level === 'kho' ? 'Khó' : 'Vừa'}</small>` : p.local ? ' <small>· cùng máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && info.players.length < 5
    ? `<div class="row-btns"><button class="btn sm" id="btn-addbot">🤖 Thêm máy</button><button class="btn sm" id="btn-addlocal">👥 Người chơi cùng máy</button></div>` : '';
  const seg = (key, items) => `<div class="seg">${items.map(([v, t]) => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === String(v)}" ${dis}>${t}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🎴 Chọn đội</b>${seg('draft', [['snake', 'Bốc lần lượt'], ['random', 'Chia ngẫu nhiên']])}<small>Bốc lần lượt: mỗi người bốc ${E.HAND} tay đua theo thứ tự rắn lượn.</small></div>
    <div class="opt"><b>🤖 Độ khó của máy</b>${seg('botLevel', [['de', 'Dễ'], ['vua', 'Vừa'], ['kho', 'Khó']])}<small>Dễ: chọn bừa · Vừa: chọn theo sức mạnh · Khó: luôn tung con mạnh nhất.</small></div>
    <div class="opt"><b>🏁 Dàn tay đua <small>(chạm để xem khả năng)</small></b><div class="roster">${E.RACERS.map(r => `<button type="button" class="ro" data-info="${r.id}" title="${esc(r.name)}">${portrait(r.id)}<span>${esc(r.name)}</span></button>`).join('')}</div></div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#btn-start').disabled = info.players.length < 2;
  $('#btn-start').textContent = info.players.length < 2 ? '⏳ Cần thêm 1 người nữa' : '🏁 Vào đường đua';
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.info) { showRacer(b.dataset.info); return; }
  if (!ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot({ level: (ui.lobby && ui.lobby.opts && ui.lobby.opts.botLevel) || 'vua' });
  else if (b.id === 'btn-addlocal') {
    const n = await promptBox('Mọi người chuyền máy cho nhau, tới lượt ai người đó cầm.', { title: '👥 Tên người chơi', placeholder: 'VD: Bơ', maxlength: 16, ok: 'Thêm', required: true });
    if (n) h.addLocal(n);
  } else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();
function showRacer(id) {
  const r = R[id];
  ui.openModal(`<div class="rinfo">${portrait(id, 'big')}<h2>${esc(r.name)}</h2><p class="ab"><b>✨ ${esc(r.ab)}</b> – ${esc(r.txt)}</p><p class="say">“${esc(r.say)}”</p></div><div class="btns"><button class="btn" id="m-close">Đóng</button></div>`, 'dd-modal');
  $('#m-close').onclick = ui.closeModal;
}
const openGuide = () => { ui.openModal(guideHTML(), 'wide'); const c = $('#m-close'); if (c) c.onclick = ui.closeModal; };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#modal').classList.contains('open')) ui.closeModal(); });
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { const b = $('#btn-sound'); if (b) b.textContent = sound ? '🔊' : '🔇'; };
drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('dd-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };

// ---------- thanh điểm ----------
function renderScore(v) {
  const act = new Set(E.actors(v.phase === 'pick'
    ? { ...v, players: v.players.map(p => ({ ...p, pick: p.pick || p.picked })) } : v) || []);
  $('#score').innerHTML = v.players.map((p, i) => {
    let mini = '';
    if ((v.phase === 'race' || v.phase === 'raceEnd') && v.race) {
      const r = v.race.runners.find(x => x.pi === i);
      if (r) mini = `<span class="mini">${portrait(r.rid)}</span>`;
    } else if (v.phase === 'draft' || v.phase === 'pick') {
      mini = `<span class="hand">${p.hand.map(id => `<i class="${p.used.includes(id) ? 'used' : ''}">${portrait(id)}</i>`).join('')}</span>`;
    }
    return `<div class="sc ${act.has(p.id) ? 'turn' : ''} ${p.id === v.me ? 'me' : ''}" style="--c:${PC[p.col % 5]}">
      <b>${nm(p)}${p.id === v.me ? ' (bạn)' : ''}</b><span class="pts">⭐ ${p.score} · 🥇${p.golds} 🥈${p.silvers}</span>${mini}</div>`;
  }).join('');
}

// ---------- diễn lại sự kiện trên bàn đua ----------
const L = layout();
const A = { key: null, race: null, shown: [], fin: [], lastEv: 0, q: [], busy: false, overShown: false };
const fast = () => document.hidden || A.q.length > 3;
const tkEl = i => document.querySelector(`#tks .tk[data-i="${i}"]`);
const px = (x, y) => ({ x: x / L.vw * 100, y: y / L.vh * 100 });
function setXY(el, x, y) { const p = px(x, y); el._x = x; el._y = y; el.style.left = p.x + '%'; el.style.top = p.y + '%'; }
function placeAll(anim = true) {
  if (!A.race) return;
  const byPos = {};
  A.race.runners.forEach((r, i) => { (byPos[r.pos] = byPos[r.pos] || []).push(i); });
  A.race.runners.forEach((r, i) => {
    const el = tkEl(i); if (!el) return;
    const grp = byPos[r.pos], k = grp.indexOf(i);
    const s = slot(L, A.shown[i], k, grp.length);
    if (!anim) { el.style.transition = 'none'; setXY(el, s.x, s.y); void el.offsetWidth; el.style.transition = ''; }
    else setXY(el, s.x, s.y);
    el.classList.toggle('fin', !!r.fin);
  });
}
function bubble(i, txt, cls = '') {
  const el = tkEl(i); if (!el) return;
  const b = document.createElement('div');
  b.className = 'bub ' + cls; b.textContent = txt;
  b.style.left = el._x + 'px'; b.style.top = (el._y - 8) + 'px';
  $('#bubs').appendChild(b);
  setTimeout(() => b.remove(), fast() ? 1100 : 2000);
}
async function hopTo(i, cell, isLast) {
  const el = tkEl(i); if (!el) return;
  A.shown[i] = cell;
  let s;
  if (isLast) {
    const grp = A.race.runners.filter(r => r.pos === cell);
    const k = grp.findIndex(r => A.race.runners.indexOf(r) === i);
    s = slot(L, cell, Math.max(0, k), Math.max(1, grp.length));
  } else s = slot(L, cell, 0, 1);
  setXY(el, s.x, s.y - 10);
  el.animate([{ transform: 'translate(-50%,-100%) scale(1,1)' }, { transform: 'translate(-50%,-130%) scale(1.15,.85)' }], { duration: 110, easing: 'ease-out', fill: 'forwards' });
  await sleep(110);
  setXY(el, s.x, s.y);
  if (!fast()) await sleep(DUR.hop - 110);
}
async function slideTo(i, from, to) {
  const el = tkEl(i); if (!el) return;
  A.shown[i] = to;
  const s = slot(L, to, 0, 1);
  setXY(el, s.x, s.y);
  if (!fast()) await sleep(DUR.back);
}
function medal(i, place) {
  const el = tkEl(i); if (!el || el.querySelector('.md')) return;
  const m = document.createElement('span');
  m.className = 'md'; m.textContent = place === 1 ? '🥇' : '🥈';
  el.appendChild(m);
}
function slimeMark(v) {
  const old = document.querySelector('#bw .slime');
  if (old) old.remove();
  if (v && v.race && v.race.slime != null) {
    const p = L.pts[v.race.slime];
    const s = document.createElement('div');
    s.className = 'slime'; s.textContent = '🟢';
    s.style.left = (p.x / L.vw * 100) + '%'; s.style.top = (p.y / L.vh * 100) + '%';
    $('#bw').appendChild(s);
  }
}
function setCur(ri) {
  $$('#tks .tk').forEach((el, i) => el.classList.toggle('cur', i === ri));
}
function enqueue(v) {
  for (const e of v.ev) if (e.id > A.lastEv) { A.q.push(e); A.lastEv = e.id; }
  if (!A.busy) runQueue(v);
}
async function runQueue(v) {
  A.busy = true;
  try {
    while (A.q.length) {
      const e = A.q.shift(), f = fast();
      if (e.t === 'turn') {
        setCur(e.ri);
        const r = A.race.runners[e.ri];
        $('#tick').textContent = r ? `${R[r.rid].name} tung xúc xắc…` : '';
        const mine = ui.controls(v.players[r.pi].id) && !v.spec;
        if (mine) beep('turn');
        if (!f) await sleep(DUR.turn);
      } else if (e.t === 'roll') {
        await rollDice(e.d, e.fixed);
      } else if (e.t === 'abil') {
        bubble(e.ri, e.say); beep('abil');
        if (!f) await sleep(DUR.abil);
      } else if (e.t === 'hop') {
        beep('hop');
        for (let k = e.from + 1; k <= e.to; k++) await hopTo(e.ri, k, k === e.to);
        placeAll();
      } else if (e.t === 'back') {
        beep('back');
        await slideTo(e.ri, e.from, e.to);
        placeAll();
      } else if (e.t === 'swap') {
        const a = tkEl(e.a), b = tkEl(e.b);
        if (a && b) {
          A.shown[e.a] = e.pa; A.shown[e.b] = e.pb;
          for (const el of [a, b]) el.animate([{ opacity: 1, transform: 'translate(-50%,-100%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-100%) scale(.3)' }], { duration: 300, fill: 'forwards' });
          await sleep(300);
          placeAll(false);
          for (const el of [a, b]) el.animate([{ opacity: 0, transform: 'translate(-50%,-100%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-100%) scale(1)' }], { duration: 360, easing: 'cubic-bezier(.175,.885,.32,1.275)' });
        }
        if (!f) await sleep(400);
      } else if (e.t === 'sq') {
        const g = document.querySelector(`#bw .sq[data-i="${A.shown[e.ri]}"]`);
        if (g) { g.classList.remove('flash'); void g.getBBox; g.classList.add('flash'); }
        beep(e.k === 'bun' ? 'back' : 'hop');
        bubble(e.ri, E.SQ[e.k].name, 'sq');
        if (!f) await sleep(DUR.sq);
      } else if (e.t === 'fin') {
        beep('fin');
        medal(e.ri, e.place);
        bubble(e.ri, e.place === 1 ? '🥇 Về nhất!' : '🥈 Về nhì!');
        confetti($('#bw'), 30);
        if (!f) await sleep(DUR.fin);
      } else if (e.t === 'end') {
        if (!f) await sleep(DUR.end);
      }
    }
  } finally {
    A.busy = false;
    if (v && v.race && $('#bw')) {
      A.race = v.race;
      A.shown = v.race.runners.map(r => r.pos);
      v.race.runners.forEach((r, i) => { if (r.fin && !A.fin[i]) { A.fin[i] = r.fin; medal(i, r.fin); } });
      placeAll(); slimeMark(v);
      if (v.phase === 'race') setCur(v.race.order[v.race.turn]);
    }
    if (v) { renderAct(v); if (v.phase === 'raceEnd') showPodium(v); }
  }
}
async function rollDice(d, fixed) {
  const box = $('#dice');
  if (!box) return;
  box.classList.add('show');
  const faces = d.map(n => `<span class="die">${['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][n - 1] || n}</span>`).join('');
  box.innerHTML = faces + `<span class="dsum">${fixed ? 'Hà Mã: 4 ô đều đều' : 'Tổng ' + d.reduce((a, b) => a + b, 0)}</span>`;
  beep('roll');
  const t0 = performance.now();
  while (performance.now() - t0 < 500 && !fast()) {
    box.querySelectorAll('.die').forEach(el => { el.textContent = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][Math.floor(Math.random() * 6)]; });
    await sleep(80);
  }
  box.innerHTML = faces + `<span class="dsum">${fixed ? 'Hà Mã: 4 ô đều đều' : 'Tổng ' + d.reduce((a, b) => a + b, 0)}</span>`;
  if (!fast()) await sleep(fixed ? 400 : 200);
}

// ---------- các màn theo phase ----------
const myActor = v => {
  const a = E.actors(v.phase === 'pick'
    ? { ...v, players: v.players.map(p => ({ ...p, pick: p.pick || p.picked })) } : v);
  return (a || []).find(id => !v.spec && ui.controls(id)) || null;
};
function renderDraft(v) {
  const d = v.draft, cur = v.players[d.order[d.at]], mine = myActor(v);
  const me = v.players.find(p => p.id === (mine || v.me));
  const ownerOf = rid => v.players.find(p => p.hand.includes(rid));
  $('#stage').className = 'dd-stage draft';
  $('#stage').innerHTML = `<div class="ph-head"><h2>🎴 Bốc tay đua</h2><p>${mine ? `<b>${nm(me)}</b> đang bốc (${d.at + 1}/${d.order.length}) – mỗi người bốc ${E.HAND} con.` : `Chờ <b>${nm(cur)}</b> bốc…`}</p></div>
    <div class="draft-grid">${E.RACERS.map(r => {
      const owner = ownerOf(r.id), taken = !!owner;
      return `<button type="button" class="rc${taken ? ' taken' : ''}${mine && !taken ? ' can' : ''}" data-draft="${r.id}" style="--rb:${r.bg};${owner ? `--c:${PC[owner.col % 5]}` : ''}">${portrait(r.id)}<span class="rt"><b>${esc(r.name)}</b><em>✨ ${esc(r.ab)}</em><small>${esc(r.txt)}</small></span>${owner ? `<span class="own">${nm(owner)}</span>` : ''}</button>`;
    }).join('')}</div>`;
  $('#act').innerHTML = mine ? `<div class="wait">Chạm 1 tay đua để bốc về đội mình.</div>` : `<div class="wait">Chờ <b>${nm(cur)}</b> bốc tay đua…</div>`;
}
function renderPick(v) {
  const no = v.results.length + 1, t = E.TRACKS[(no - 1) % E.TRACKS.length];
  const mine = myActor(v);
  const me = v.players.find(p => p.id === (mine || v.me));
  const left = me ? me.hand.filter(id => !me.used.includes(id)) : [];
  $('#stage').className = 'dd-stage pick th-' + t.theme;
  const body = mine
    ? `<p class="who"><b>${nm(me)}</b> chọn tay đua cho chặng này:</p>
      <div class="hand-pick">${left.map(id => `<button type="button" class="rc big can" data-pick="${id}" style="--rb:${R[id].bg}">${portrait(id)}<span class="rt"><b>${esc(R[id].name)}</b><em>✨ ${esc(R[id].ab)}</em><small>${esc(R[id].txt)}</small></span></button>`).join('')}</div>
      ${left.length === 1 ? '<p class="hint">Chỉ còn một tay đua – chạm để vào vạch xuất phát.</p>' : ''}`
    : `<p class="who">${me && (me.pick || me.picked) ? `Bạn đã chọn <b>${esc(R[me.pick] ? R[me.pick].name : '')}</b>. Chờ mọi người…` : 'Đang chờ mọi người chọn tay đua…'}</p>`;
  $('#stage').innerHTML = `<div class="banner"><small>Chặng ${no}/${E.RACES}</small><h2>${esc(t.name)}</h2>
    <div class="sis">${Object.entries(t.sq).map(([i, k]) => `<span>Ô ${i}: ${E.SQ[k].name}</span>`).join(' · ')}</div>
    <div class="prev">${boardSvg(layout(), t, t.theme)}</div></div>${body}
    <div class="ready">${v.players.map(p => `<span class="${p.pick || p.picked ? 'ok' : ''}" style="--c:${PC[p.col % 5]}">${p.pick || p.picked ? '✓' : '…'} ${nm(p)}</span>`).join('')}</div>`;
  $('#act').innerHTML = mine ? `<div class="wait">Chọn 1 trong ${left.length} tay đua còn lại.</div>` : `<div class="wait">Chờ mọi người chọn xong…</div>`;
}
function ensureBoard(v) {
  const no = v.race.no, t = E.TRACKS[v.race.track];
  const key = v.gid + ':' + no;
  if (A.key !== key) {
    A.key = key; A.race = v.race;
    A.shown = v.race.runners.map(r => r.pos);
    A.fin = v.race.runners.map(r => r.fin);
    A.lastEv = 0; A.q = [];
    $('#stage').className = 'dd-stage race th-' + t.theme;
    $('#stage').innerHTML = `<div class="bw" id="bw">${boardSvg(L, t, t.theme)}<div class="tks" id="tks">${v.race.runners.map((r, i) => {
      const p = v.players[r.pi];
      return `<div class="tk" data-i="${i}" style="--c:${PC[p.col % 5]}" title="${esc(R[r.rid].name)} – ${nm(p)}">${portrait(r.rid)}<span class="tk-nm">${nm(p)}</span></div>`;
    }).join('')}</div><div class="bubs" id="bubs"></div></div>
    <div class="dice" id="dice"></div><div class="tick" id="tick"></div>`;
    placeAll(false);
    v.race.runners.forEach((r, i) => { if (r.fin) medal(i, r.fin); });
    slimeMark(v);
  }
}
function renderAct(v) {
  const el = $('#act'); if (!el) return;
  if (v.phase === 'race') {
    const r = v.race.runners[v.race.order[v.race.turn]];
    const p = v.players[r.pi];
    const mine = ui.controls(p.id) && !v.spec;
    el.innerHTML = A.busy ? '<div class="wait">Đang diễn…</div>' : mine
      ? `<button class="btn big pri roll" data-a="roll">🎲 ${p.local || p.id !== 'host' && p.id !== v.me ? `${nm(p)} tung!` : 'Tung xúc xắc'}</button>`
      : `<div class="wait">Chờ <b>${nm(p)}</b> tung xúc xắc…</div>`;
  } else if (v.phase === 'raceEnd') {
    const mine = myActor(v);
    const me = v.players.find(q => q.id === (mine || v.me));
    const ready = me ? me.ready : false;
    el.innerHTML = A.busy ? '<div class="wait">Đang diễn…</div>' : mine
      ? (ready ? '<div class="wait">Đã sẵn sàng – chờ mọi người…</div>' : '<button class="btn big pri" data-a="next">▶ Chặng tiếp theo</button>')
      : '<div class="wait">Chờ mọi người bấm tiếp tục…</div>';
  }
}
function showPodium(v) {
  const res = v.results[v.results.length - 1];
  if (!res || $('#podium')) return;
  const rows = res.rows.slice().sort((a, b) => (a.fin || 99) - (b.fin || 99));
  const div = document.createElement('div');
  div.id = 'podium'; div.className = 'podium';
  div.innerHTML = `<h3>🏆 Hết chặng ${res.no} – ${esc(E.TRACKS[res.track].name)}</h3>
    <table class="sum-tbl">${rows.map(row => {
      const p = v.players.find(q => q.id === row.pid);
      return `<tr><td>${row.fin === 1 ? '🥇' : row.fin === 2 ? '🥈' : '🏁'}</td><td>${portrait(row.rid)}</td><td><b>${nm(p)}</b><br><small>${esc(R[row.rid].name)} · ô ${row.pos}</small></td><td class="${row.pts ? 'g' : ''}">${row.pts ? '+' + row.pts + ' điểm' : '0 điểm'}</td></tr>`;
    }).join('')}</table>
    <div class="tot">Tổng điểm: ${v.players.map(p => `<span style="--c:${PC[p.col % 5]}">${nm(p)} <b>${p.score}</b></span>`).join(' · ')}</div>`;
  $('#stage').appendChild(div);
}
function renderEnd(v) {
  const order = [...v.players].sort((a, b) => (b.score - a.score) || (b.golds - a.golds) || (b.silvers - a.silvers));
  const win = v.winner.includes(v.me);
  $('#stage').className = 'dd-stage end';
  $('#stage').innerHTML = `<div class="over"><div class="trophy">${win ? '🏆' : '🎖️'}</div>
    <h2>${esc(order.map(p => cleanName(p.name)).slice(0, v.winner.length).join(' & '))} VÔ ĐỊCH!</h2>
    <p>${win ? 'Đội của bạn nhanh nhất đường đua kỳ ảo! 🎉' : 'Ván sau gỡ lại nha 😤'}</p></div>
    <table class="sum-tbl">${order.map((p, i) => `<tr class="${p.id === v.me ? 'me' : ''}"><td>${['🥇', '🥈', '🥉', '4', '5'][i]}</td><td>${avatar(p.name, 30)}</td><td><b>${nm(p)}</b></td><td>⭐ ${p.score} điểm</td><td>🥇${p.golds} 🥈${p.silvers}</td></tr>`).join('')}</table>
    <h3>📜 Từng chặng</h3>${v.results.map(res => `<div class="res-row"><b>Chặng ${res.no} – ${esc(E.TRACKS[res.track].name)}:</b> ${res.rows.filter(x => x.fin).sort((a, b) => a.fin - b.fin).map(x => `${nm(v.players.find(p => p.id === x.pid))} (${esc(R[x.rid].name)}) hạng ${x.fin} +${x.pts}`).join(' · ')}</div>`).join('')}`;
  $('#act').innerHTML = ui.isHost
    ? `<button class="btn big pri" data-a="again">🔁 Đua ván mới</button><button class="btn" data-a="lobby">Về phòng chờ</button>`
    : `<div class="wait">Chờ chủ phòng mở ván mới…</div>`;
  if (!A.overShown) { A.overShown = true; beep('win'); confetti($('#stage'), 70); }
}
function renderLog(v) {
  const el = $('#log-list');
  if (el) el.innerHTML = v.log.slice(-6).reverse().map(l => `<li>${esc(l)}</li>`).join('');
}

// ---------- nhận state ----------
let endShownGid = null;
function render(v, prev) {
  if (!v) { A.key = null; A.overShown = false; endShownGid = null; return; }
  renderScore(v);
  renderLog(v);
  $('#round').innerHTML = v.phase === 'ended' ? '🏆 Chung cuộc'
    : v.phase === 'draft' ? '🎴 Bốc tay đua'
    : `🏁 Chặng ${Math.min(v.results.length + 1, E.RACES)}/${E.RACES}<small> · ${esc(E.TRACKS[Math.min(v.results.length, E.RACES - 1)].name)}</small>`;
  if (v.phase === 'draft') { A.key = null; renderDraft(v); }
  else if (v.phase === 'pick') { A.key = null; renderPick(v); }
  else if (v.phase === 'race' || v.phase === 'raceEnd') {
    ensureBoard(v);
    A.race = v.race;
    enqueue(v);
    if (!A.busy) { renderAct(v); if (v.phase === 'raceEnd') showPodium(v); }
    else renderAct(v);
    slimeMark(v);
  } else if (v.phase === 'ended') {
    if (endShownGid !== v.gid) { endShownGid = v.gid; renderEnd(v); }
  }
}
$('#stage').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.view) return;
  const v = ui.view;
  if (b.dataset.draft) {
    const a = myActor(v);
    if (a && v.phase === 'draft' && !b.classList.contains('taken')) { beep('hop'); ui.actAs(a, { type: 'draft', rid: b.dataset.draft }); }
    else showRacer(b.dataset.draft);
  } else if (b.dataset.pick) {
    const a = myActor(v);
    if (a && v.phase === 'pick') { beep('hop'); ui.actAs(a, { type: 'pick', rid: b.dataset.pick }); }
  }
});
$('#act').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.view) return;
  const v = ui.view, a = b.dataset.a;
  if (a === 'roll' && v.phase === 'race' && !A.busy) {
    const p = v.players[v.race.runners[v.race.order[v.race.turn]].pi];
    b.disabled = true;
    ui.actAs(p.id, { type: 'roll' });
  } else if (a === 'next' && v.phase === 'raceEnd') {
    const actor = myActor(v);
    if (actor) ui.actAs(actor, { type: 'next' });
  } else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
});
addEventListener('resize', () => { const v = ui && ui.view; if (v && (v.phase === 'race' || v.phase === 'raceEnd')) placeAll(false); });

const ui = gameKit({
  game: 'duongdua', net: NET,
  onLobby: (info, ui2, started) => { if (!started) renderLobby(info, ui2); },
  onState: (v, prev) => { if (v) render(v, prev); else { A.key = null; A.overShown = false; endShownGid = null; } },
  offline: h => {
    const lv = (ui.lobby && ui.lobby.opts && ui.lobby.opts.botLevel) || 'vua';
    h.addBot({ level: lv }); h.addBot({ level: lv }); h.addBot({ level: lv });
  },
});
if (location.hash === '#debug') window.__dbg = () => ({ ui, A, L });
