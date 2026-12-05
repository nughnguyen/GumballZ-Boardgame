// 🌳 Rừng Loạn – giao diện. Luật ở engine.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
// Phòng online do máy người tạo phòng giữ ván (host-held, xem js/def.js).
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { PATHS } from './data.js?v=1';
import { headSVG, suitSVG, bldSVG, dieFace, coverSVG, homeBgSVG } from './art.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const { CL, ADJ, FAC, FACS, CARDS, BLD, B_COST, B_VP, ROOST_VP, DECREE, MAM_COST, MAM_VP, ITEMS, QUESTS } = E;
const SN = { N: 'Nấm', H: 'Hạt', L: 'Lá', W: 'Đom Đóm' };
const range12 = [...Array(12).keys()];

let sound = ls.get('rungloan-sound') !== '0', ac = null, endShown = null;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const notes = {
      step: [[620, 0, .05]], build: [[180, 0, .09], [200, .13, .09]], dice: [[440, 0, .06], [520, .07, .06]],
      hit: [[140, 0, .25]], vp: [[880, 0, .1], [1320, .08, .16]], turn: [[523, 0, .14], [784, .12, .2]],
      sprout: [[660, 0, .1], [990, .09, .12]], caw: [[620, 0, .16], [560, .2, .18]],
      win: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .35]],
    }[kind] || [];
    for (const [f, at, len] of notes) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = kind === 'hit' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.09, t + at + .015);
      g.gain.exponentialRampToValueAtTime(.0001, t + at + len);
      o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03);
    }
  } catch (e) {}
}

// ---------- bản đồ ----------
const VB = '0 0 1000 720';
const POS = c => [CL[c].x, CL[c].y];
const R = 74;
/* đặt một chuỗi <svg …> lồng vào vị trí (x,y) với kích thước w×h (ghi đè width/height gốc, tránh trùng thuộc tính) */
const place = (s, x, y, w, h) => s.replace('<svg ', `<svg x="${x}" y="${y}" `).replace(/ width="[^"]*"/, ` width="${w}"`).replace(/ height="[^"]*"/, ` height="${h}"`);
function mapSVG(v, hi = new Set(), sel = null) {
  let h = `<rect width="1000" height="720" rx="26" fill="#6e9a46"/>`;
  // thảm cỏ lốm đốm
  for (let i = 0; i < 40; i++) {
    const x = ((i * 173) % 980) + 10, y = ((i * 271) % 700) + 10;
    h += `<ellipse cx="${x}" cy="${y}" rx="${30 + (i % 5) * 12}" ry="${14 + (i % 3) * 8}" fill="${i % 2 ? '#9cc463' : '#5d8a3c'}" opacity=".22"/>`;
  }
  // đường mòn
  for (const [a, b] of PATHS) {
    const [ax, ay] = POS(a), [bx, by] = POS(b);
    h += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#5a4321" stroke-opacity=".35" stroke-width="30" stroke-linecap="round"/><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#d8b57c" stroke-width="20" stroke-linecap="round"/><line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#ecd3a2" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/>`;
  }
  for (let c = 0; c < 12; c++) {
    const [X, Y] = POS(c), C = CL[c], cl = v ? v.cl[c] : null;
    const ru = v ? E.ruler(v, c) : -1;
    const cls = ['glade', hi.has(c) ? 'hi' : '', sel === c ? 'sel' : ''].join(' ');
    h += `<g class="${cls}" data-c="${c}" transform="translate(${X} ${Y})">`;
    h += `<circle r="${R + 4}" fill="#2c3f17" opacity=".35"/><circle r="${R}" fill="#c8de8c" stroke="#8a6a3a" stroke-width="3"/><circle r="${R - 7}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 7"/>`;
    if (ru >= 0 && v) h += `<circle r="${R - 2}" fill="none" stroke="${FAC[v.players[ru].fac].c}" stroke-width="6" stroke-opacity=".85"/>`;
    if (hi.has(c)) h += `<circle class="ring" r="${R + 9}" fill="none" stroke="#ffd34d" stroke-width="7" stroke-dasharray="14 10"/>`;
    if (sel === c) h += `<circle r="${R + 9}" fill="none" stroke="#ff8a1c" stroke-width="8"/>`;
    // ô công trình
    for (let i = 0; i < C.k; i++) {
      const sx = (i - (C.k - 1) / 2) * 46, sy = -26;
      h += `<rect x="${sx - 19}" y="${sy - 19}" width="38" height="38" rx="9" fill="#00000014" stroke="#6b4f26" stroke-opacity=".5" stroke-width="2" stroke-dasharray="4 4"/>`;
    }
    if (cl) {
      const items = cl.b.map(b => ({ ...b }));
      if (v.ruin[c]) items.push({ t: 'RUIN', o: -1 });
      items.forEach((b, i) => {
        const [sx, sy] = [(i - (C.k - 1) / 2) * 46, -26];
        const fc = b.o >= 0 ? FAC[v.players[b.o].fac] : null;
        h += `<g transform="translate(${sx} ${sy})"><rect x="-20" y="-20" width="40" height="40" rx="9" fill="${fc ? fc.l : '#d9d4c7'}" stroke="${fc ? fc.c : '#77736a'}" stroke-width="3.5"/>${place(bldSVG(b.t.startsWith('BASE') ? 'BASE' : b.t, 26), -20, -20, 40, 40)}</g>`;
      });
      cl.t.forEach((t, i) => {
        h += `<g transform="translate(${R - 14} ${-8 + i * 26})"><circle r="15" fill="#d6f3df" stroke="#2c9a58" stroke-width="3"/>${place(bldSVG('MAM', 20), -15, -15, 30, 30)}</g>`;
      });
      // lính + Nhím
      const ws = [];
      v.players.forEach((p, pi) => { const n = cl.w[pi] || 0; if (n > 0) ws.push([pi, p.fac, n]); });
      const hp = E.piOf(v, 'h');
      if (hp >= 0 && v.F.h && v.F.h.at === c) ws.push([hp, 'h', 1]);
      ws.forEach(([pi, fac, n], i) => {
        const px = (i - (ws.length - 1) / 2) * 42, py = 24, F = FAC[fac];
        h += `<g transform="translate(${px} ${py})"><ellipse cy="16" rx="18" ry="5" fill="#0005"/><circle r="18" fill="${F.c}" stroke="#fff" stroke-width="3"/>${place(headSVG(fac, 30, false), -15, -15, 30, 30)}${n > 1 ? `<g transform="translate(15 -15)"><circle r="11" fill="#fffaf0" stroke="${F.d}" stroke-width="2.5"/><text y="5" class="pn">${n}</text></g>` : ''}</g>`;
      });
    }
    // nhãn tên + chất
    const fs = 15, w = C.nm.length * fs * 0.68 + 24, hh = fs + 12;
    h += `<g transform="translate(0 ${R + 4})"><rect x="${-w / 2}" y="${-hh / 2}" width="${w}" height="${hh}" rx="7" fill="#fbf0d4" stroke="#9c6b34" stroke-width="2.5"/><text y="${fs * 0.36}" class="gn" style="font-size:${fs}px">${esc(C.nm)}</text></g>`;
    h += `<g transform="translate(${-R + 8} ${-R + 12})"><circle r="19" fill="#fffaf0" stroke="#8a6a3a" stroke-width="2.5"/>${place(suitSVG(C.s, 26), -13, -13, 26, 26)}</g>`;
    h += `<circle class="tap" r="${R + 6}" fill="transparent"/></g>`;
  }
  return h;
}
$('#hero').innerHTML = `<svg viewBox="${VB}">${mapSVG(null)}</svg>`;
$('#map').setAttribute('viewBox', VB);

// ---------- trạng thái bấm ----------
const ST = { mode: null, from: null, n: 1, bt: null, card: null, tgtC: null };
const reset = () => { ST.mode = null; ST.from = null; ST.n = 1; ST.bt = null; ST.card = null; ST.tgtC = null; };
const meP = v => v.me != null ? v.players[v.me] : null;
const myTurn = v => v.phase === 'play' && v.me != null && v.cur === v.me && !v.spec;
const myFac = v => { const m = meP(v); return m && m.fac; };
const pname = (v, pi) => (pi === v.me ? 'Bạn' : esc(cleanName(v.players[pi].name)));
const facName = (v, pi) => (FAC[v.players[pi].fac] ? FAC[v.players[pi].fac].sh : pname(v, pi));
const moveTos = (v, pi, c) => ADJ[c].filter(to => E.war(v, c, pi) > 0 && (E.rules(v, c, pi) || E.rules(v, to, pi)));
function crowItem(v) {
  const F = v.F.c;
  if (!F || F.step !== 'do' || !F.ptr) return null;
  const col = DECREE[F.ptr.col][0];
  return { col, card: F.dec[col][F.ptr.i] };
}
/* khoảnh cần làm sáng theo chế độ đang chọn */
function hiFor(v) {
  const hi = new Set();
  if (!myTurn(v)) return hi;
  const pi = v.me, fac = myFac(v), add = c => hi.add(c);
  const mv = () => { if (ST.from == null) range12.filter(c => moveTos(v, pi, c).length).forEach(add); else moveTos(v, pi, ST.from).forEach(add); };
  const bt = () => range12.filter(c => E.present(v, c).some(q => E.canBattle(v, pi, c, q))).forEach(add);
  if (fac === 'b') {
    if (ST.mode === 'move') mv();
    if (ST.mode === 'battle') bt();
    if (ST.mode === 'build' && ST.bt) range12.filter(c => E.bCanBuild(v, pi, c, ST.bt)).forEach(add);
  }
  if (fac === 'c') {
    const it = crowItem(v);
    if (it) {
      const opts = E.cOptions(v, pi, it.col, it.card.s);
      if (it.col === 'M') {
        if (ST.from == null) opts.forEach(o => add(o.c));
        else opts.filter(o => o.c === ST.from).forEach(o => add(o.to));
      } else opts.forEach(o => add(o.c));
    }
  }
  if (fac === 'f') {
    if (ST.mode === 'spread') range12.filter(c => E.fCanSpread(v, pi, c)).forEach(add);
    if (ST.mode === 'revolt') range12.filter(c => E.fCanRevolt(v, pi, c)).forEach(add);
    if (ST.mode === 'move') mv();
    if (ST.mode === 'battle') bt();
    if (ST.mode === 'recruit') range12.filter(c => v.cl[c].b.some(b => b.o === pi && b.t.startsWith('BASE'))).forEach(add);
    if (ST.mode === 'org') range12.filter(c => E.war(v, c, pi) > 0 && !E.hasMam(v, c)).forEach(add);
  }
  if (fac === 'h' && ST.mode === 'hmove' && E.hFresh(v, 'B')) ADJ[v.F.h.at].forEach(add);
  return hi;
}

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([vv, nm]) => `<button type="button" data-opt="${k}" data-v="${vv}" aria-pressed="${o[k] === vv}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/4 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < 4 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🏆 Điểm để thắng</b>${seg('vp', [[20, '20 – nhanh'], [25, '25'], [30, '30 – dài']])}<small>Ai đạt đủ điểm trước thì thắng. Hết 20 vòng, ai nhiều điểm nhất thắng.</small></div>
    <div class="opt"><b>⏱️ Giờ mỗi lượt</b>${seg('time', [[60, '60 giây'], [90, '90 giây'], [0, 'Không giới hạn']])}</div>
    <div class="opt"><b>🤖 Sức máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Máy chơi được cả 4 phe.</small></div>`;
  $('#facs-intro').innerHTML = `<h3>Bốn phe trong rừng</h3><div class="fi">${FACS.map(f => `<div class="fic" style="--c:${FAC[f].c};--l:${FAC[f].l}">${headSVG(f, 54)}<div><b>${FAC[f].n}</b><small>${FAC[f].tip}</small></div></div>`).join('')}</div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#btn-start').disabled = n < 2;
  $('#btn-start').textContent = n < 2 ? '⏳ Cần thêm 1 người hoặc máy' : '🌳 Vào rừng';
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || !ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot();
  else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- bảng phe ----------
function fboardHTML(v, pi, big) {
  const p = v.players[pi], f = p.fac, F = v.F[f], C = FAC[f];
  if (!F) return '';
  let body = '';
  if (f === 'b') {
    body = `<div class="res"><span class="big">🪵 <b>${F.wood}</b> gỗ</span>${pi === v.cur ? `<span class="acts">Hành động: ${'●'.repeat(Math.max(0, F.act))}${'○'.repeat(Math.max(0, 3 - F.act))}</span>` : ''}</div>`
      + ['TG', 'HL', 'XU'].map(t => `<div class="trk"><span class="tl">${bldSVG(t, 26)}<b>${BLD[t].n}</b></span><div class="cells">${B_COST.map((cost, i) => `<i class="${i < F.built[t] ? 'on' : ''}">${i < F.built[t] ? bldSVG(t, 20) : `<small>🪵${cost}</small><em>+${B_VP[i]}</em>`}</i>`).join('')}</div></div>`).join('')
      + `<p class="fd">Trại gỗ: +1 gỗ mỗi lượt · Hang lính: chỗ tuyển quân · Xưởng: 3 và 5 xưởng rút thêm bài.</p>`;
  } else if (f === 'c') {
    const roosts = E.count(v, pi, 'ROOST'), it = crowItem(v);
    body = `<div class="dec">${DECREE.map(([k, n, e], ci) => `<div class="dcol${it && it.col === k ? ' now' : ''}"><b>${e} ${n}</b><div>${F.dec[k].map((x, i) => `<span class="dc s-${x.s}${it && it.col === k && F.ptr.i === i ? ' cur' : ''}${x.v ? ' loyal' : ''}" title="${x.v ? 'Cận thần (không bao giờ bị bỏ)' : SN[x.s]}">${suitSVG(x.s, 22)}</span>`).join('') || '<small>trống</small>'}</div></div>`).join('')}</div>
      <div class="trk"><span class="tl">${bldSVG('ROOST', 26)}<b>Tổ: ${roosts}/7</b></span><div class="cells c7">${ROOST_VP.slice(1).map((x, i) => `<i class="${i < roosts ? 'on' : ''}">${i < roosts ? bldSVG('ROOST', 20) : `<em>+${x}</em>`}</i>`).join('')}</div></div>
      <p class="fd">Cuối lượt được điểm theo số tổ (số dưới ô). Làm không nổi 1 việc của Pháp Lệnh → Loạn: mất điểm, Pháp Lệnh về lại 2 cận thần.</p>`;
  } else if (f === 'f') {
    const bases = ['N', 'H', 'L'].map(s => `<span class="base${E.fHasBase(v, pi, s) ? ' on' : ''}">${suitSVG(s, 20)}${E.fHasBase(v, pi, s) ? bldSVG('BASE', 22) : '<small>căn cứ</small>'}</span>`).join('');
    body = `<div class="res"><span class="big">🙋 <b>${F.supN}</b>/${E.supCap(v)} ủng hộ</span><span class="sups">${['N', 'H', 'L', 'W'].map(s => `<span>${suitSVG(s, 18)}${F.supS[s]}</span>`).join('')}</span></div>
      <div class="res"><span>🎖️ Sĩ quan: <b>${F.off}</b>${pi === v.cur ? ` (còn ${F.off - F.used})` : ''}</span><span class="bases">${bases}</span></div>
      <div class="trk"><span class="tl">${bldSVG('MAM', 26)}<b>Mầm ${F.placed}/10</b></span><div class="cells c10">${MAM_COST.map((cost, i) => `<i class="${i < F.placed ? 'on' : ''}">${i < F.placed ? bldSVG('MAM', 18) : `<small>${cost}🃏</small><em>+${MAM_VP[i]}</em>`}</i>`).join('')}</div></div>
      <p class="fd">Ai lấy mầm hoặc dẫn lính vào khoảnh có mầm phải nộp 1 lá cùng chất cho Ếch (phẫn nộ).</p>`;
  } else if (f === 'h') {
    body = `<div class="items">${F.items.map(i => `<span class="it${i.ex ? ' ex' : ''}${i.dm ? ' dm' : ''}" title="${ITEMS[i.t].n}: ${ITEMS[i.t].d}${i.dm ? ' (hỏng)' : i.ex ? ' (đã dùng lượt này)' : ''}"><i>${ITEMS[i.t].e}</i><small>${ITEMS[i.t].n}</small></span>`).join('')}</div>
      <div class="qs">${F.quests.map(qi => {
        const q = QUESTS[qi], ok = pi === v.me && myTurn(v) && E.hQuestOk(v, qi);
        return `<button type="button" class="qc${ok ? ' can' : ''}" data-quest="${qi}">${suitSVG(q.s, 20)}<b>${q.n}</b><span>${q.need.map(t => ITEMS[t].e).join(' + ')}</span><em>+${2 + F.done[q.s]}</em></button>`;
      }).join('')}</div>
      <p class="fd">Đồ mờ = đã dùng (hồi lại đầu lượt sau) · đồ gạch đỏ = hỏng, cần 🔨 sửa. Nhiệm vụ làm ở khoảnh cùng chất.</p>`;
  }
  return `<div class="fb f-${f}${big ? ' big' : ''}" style="--c:${C.c};--d:${C.d};--l:${C.l}"><div class="fbh">${headSVG(f, big ? 64 : 48)}<div><b>${C.n}</b><small>${pname(v, pi)} · ⭐ ${p.vp} điểm · 🃏 ${p.handN} lá</small></div></div>${body}</div>`;
}

// ---------- người chơi + bảng hành động ----------
function playersHTML(v) {
  const goal = v.opts.vp;
  const list = v.phase === 'pick' ? v.players.map((_, i) => i) : v.order;
  return list.map(pi => {
    const p = v.players[pi], f = p.fac, C = FAC[f] || { c: '#8a7a66', l: '#eee' }, on = v.cur === pi;
    return `<button type="button" class="pl${on ? ' cur' : ''}" data-pl="${pi}" style="--c:${C.c};--l:${C.l}">${f ? headSVG(f, 34) : avatar(p.name, 34)}<span class="pn"><b>${pname(v, pi)}</b><small>${f ? C.sh : 'chưa chọn'}${v.away && v.away.includes(p.id) ? ' · mất mạng' : ''}</small></span><span class="vp"><b>${p.vp}</b><i><u style="width:${Math.min(100, p.vp / goal * 100)}%"></u></i></span></button>`;
  }).join('');
}
const B = (attr, label, dis = false, cls = '') => `<button type="button" class="btn ch ${cls}" ${attr} ${dis ? 'disabled' : ''}>${label}</button>`;
function stepper(v) {
  const max = E.war(v, ST.from, v.me);
  ST.n = Math.max(1, Math.min(ST.n, max));
  return `<div class="stp">Số lính đi: <button type="button" class="chip" data-n="-1" ${ST.n <= 1 ? 'disabled' : ''}>−</button><b>${ST.n}</b><button type="button" class="chip" data-n="1" ${ST.n >= max ? 'disabled' : ''}>+</button><small>/ ${max}</small></div>`;
}
function tgtButtons(v, c, kind) {
  return `<div class="row">${E.present(v, c).filter(q => E.canBattle(v, v.me, c, q)).map(q => B(`data-tgt="${q}" data-kind="${kind}"`, `${headSVG(v.players[q].fac, 24, false)} Đánh ${facName(v, q)}`)).join('')}</div>`;
}
const back = () => B('data-a="back"', '← Thôi');
function panelHTML(v) {
  const me = meP(v);
  if (v.spec || !me) return '<div class="tick">👀 Bạn đang xem ván này.</div>';
  if (v.phase === 'ended') return `<div class="tick">🏁 Hết ván! ${B('data-a="res"', '🏆 Xem kết quả')}</div>`;
  if (v.phase === 'pick') return '<div class="tick">🎭 Đang chọn phe…</div>';
  if (!myTurn(v)) return `<div class="tick wait">⏳ Lượt của <b>${pname(v, v.cur)}</b> (${FAC[v.players[v.cur].fac].n})</div>`;
  const pi = v.me, f = me.fac, F = v.F[f];
  let h = '';
  const tip = t => `<div class="q">${t}</div>`;
  const moveFlow = label => (ST.from == null
    ? tip(`🥾 ${label}: chạm khoảnh có lính của bạn (sáng vàng).`) + `<div class="row">${back()}</div>`
    : tip(`🥾 Từ <b>${CL[ST.from].nm}</b>: chạm khoảnh đến (theo đường mòn).`) + stepper(v) + `<div class="row">${back()}</div>`);
  const battleFlow = () => (ST.tgtC == null
    ? tip('⚔️ Đánh: chạm khoảnh có cả lính bạn lẫn phe khác.') + `<div class="row">${back()}</div>`
    : tip(`⚔️ Ở <b>${CL[ST.tgtC].nm}</b>, đánh ai?`) + tgtButtons(v, ST.tgtC, 'b') + `<div class="row">${back()}</div>`);
  if (f === 'b') {
    if (ST.mode === 'move') h = moveFlow('Hành quân');
    else if (ST.mode === 'battle') h = battleFlow();
    else if (ST.mode === 'build') {
      h = !ST.bt
        ? tip(`🔨 Xây gì? (đang có 🪵 ${F.wood} gỗ)`) + `<div class="row">${['TG', 'HL', 'XU'].map(t => {
          const i = F.built[t], ok = i < 6 && F.wood >= B_COST[i] && range12.some(c => E.bCanBuild(v, pi, c, t));
          return B(`data-bt="${t}"`, `${bldSVG(t, 24)} ${BLD[t].n}<small>${i < 6 ? `🪵${B_COST[i]} · +${B_VP[i]}⭐` : 'đủ rồi'}</small>`, !ok);
        }).join('')}${back()}</div>`
        : tip(`🔨 ${BLD[ST.bt].n}: chạm khoảnh bạn cai quản còn ô trống.`) + `<div class="row">${back()}</div>`;
    }
    else if (ST.mode === 'extra') h = tip('🃏 Chạm 1 lá trên tay để bỏ đi, đổi lấy 1 hành động.') + `<div class="row">${back()}</div>`;
    else h = tip(`🦡 Lượt của bạn – còn <b>${F.act}</b> hành động · 🪵 ${F.wood} gỗ.`) + `<div class="row acts">${B('data-mode="battle"', '⚔️ Đánh', F.act < 1)}${B('data-mode="move"', '🥾 Hành quân', F.act < 1)}${B('data-a="brec"', '🪖 Tuyển quân', F.act < 1 || F.rec)}${B('data-mode="build"', '🔨 Xây', F.act < 1)}${B('data-mode="extra"', '🃏 Bỏ lá +1 việc', F.extra >= 2 || !me.hand.length)}${B('data-a="end"', '✅ Xong lượt', false, F.act < 1 ? 'pri' : '')}</div>`;
  } else if (f === 'c') {
    if (F.step === 'add') {
      if (ST.card != null) h = tip(`📜 Đặt lá <b>${CARDS[ST.card].n}</b> vào cột nào?`) + `<div class="row">${DECREE.map(([k, n, e]) => B(`data-col="${k}"`, `${e} ${n}<small>${E.cOptions(v, pi, k, CARDS[ST.card].s).length ? 'làm được ngay' : '⚠️ chưa làm được'}</small>`)).join('')}${back()}</div>`;
      else h = tip(`🐦‍⬛ Thêm 1–2 lá trên tay vào Pháp Lệnh (đã thêm ${F.added}/2, tối đa 1 Đom Đóm). Sau đó PHẢI làm hết từng việc theo chất khoảnh.`) + `<div class="row">${B('data-a="go"', '📣 Thi hành Pháp Lệnh', !F.added && me.hand.length > 0, F.added ? 'pri' : '')}</div>`;
    } else {
      const it = crowItem(v);
      if (it) {
        const [, n, e] = DECREE.find(d => d[0] === it.col), s = it.card.s;
        const sw = s === 'W' ? 'bất kỳ khoảnh nào' : `khoảnh ${SN[s]} ${suitSVG(s, 18)}`;
        if (it.col === 'M') h = ST.from == null ? tip(`${e} Pháp Lệnh – Bay: chạm ${sw} có lính Quạ.`) : tip(`💨 Từ <b>${CL[ST.from].nm}</b>: chạm khoảnh đến.`) + stepper(v) + `<div class="row">${back()}</div>`;
        else if (it.col === 'B') h = ST.tgtC == null ? tip(`⚔️ Pháp Lệnh – Đánh ở ${sw}: chạm khoảnh sáng.`) : tip(`⚔️ Ở <b>${CL[ST.tgtC].nm}</b>, đánh ai?`) + tgtButtons(v, ST.tgtC, 'c') + `<div class="row">${back()}</div>`;
        else h = tip(`${e} Pháp Lệnh – ${n} ở ${sw}: chạm khoảnh sáng.`);
        h += `<div class="row">${B('data-a="giveup"', '🌀 Chịu thua (Loạn)')}</div>`;
      }
    }
  } else if (f === 'f') {
    const off = E.fOffLeft(v);
    if (ST.mode === 'spread') h = tip('🌱 Gieo mầm: chạm khoảnh sáng (kề mầm cũ, đủ lá ủng hộ cùng chất).') + `<div class="row">${back()}</div>`;
    else if (ST.mode === 'revolt') h = tip('🔥 Nổi dậy: chạm khoảnh có mầm – quét sạch phe khác, lập căn cứ.') + `<div class="row">${back()}</div>`;
    else if (ST.mode === 'mob') h = tip('📣 Chạm 1 lá trên tay để thêm vào người ủng hộ.') + `<div class="row">${back()}</div>`;
    else if (ST.mode === 'train') h = tip('🎖️ Chạm 1 lá cùng chất với một căn cứ để có thêm sĩ quan.') + `<div class="row">${back()}</div>`;
    else if (ST.mode === 'move') h = moveFlow('Sĩ quan – Đi');
    else if (ST.mode === 'battle') h = battleFlow();
    else if (ST.mode === 'recruit') h = tip('🪖 Chạm khoảnh có căn cứ để thêm 1 lính.') + `<div class="row">${back()}</div>`;
    else if (ST.mode === 'org') h = tip('🌿 Chạm khoảnh có lính Ếch nhưng chưa có mầm.') + `<div class="row">${back()}</div>`;
    else {
      h = tip(`🐸 Lượt của bạn · 🙋 ${F.supN} ủng hộ · 🎖️ còn ${off} việc sĩ quan.`)
        + `<div class="row acts">${B('data-mode="spread"', '🌱 Gieo mầm', !range12.some(c => E.fCanSpread(v, pi, c)))}${B('data-mode="mob"', '📣 Huy động', !me.hand.length || F.supN >= E.supCap(v) || (F.mob || 0) >= 2)}${B('data-mode="revolt"', '🔥 Nổi dậy', !range12.some(c => E.fCanRevolt(v, pi, c)))}${B('data-mode="train"', '🎖️ Huấn luyện', F.train || !['N', 'H', 'L'].some(s => E.fHasBase(v, pi, s)))}</div>
        <div class="row acts sub"><small>Sĩ quan:</small>${B('data-mode="battle"', '⚔️ Đánh', off < 1)}${B('data-mode="move"', '🥾 Đi', off < 1)}${B('data-mode="recruit"', '🪖 Tuyển', off < 1)}${B('data-mode="org"', '🌿 Tổ chức', off < 1)}${B('data-a="end"', '✅ Xong lượt')}</div>`;
    }
  } else if (f === 'h') {
    const at = F.at, here = E.present(v, at).filter(q => q !== pi);
    if (ST.mode === 'hmove') h = tip('🥾 Chạm khoảnh kề để đi tới.') + `<div class="row">${back()}</div>`;
    else if (ST.mode === 'aid') h = ST.card == null
      ? tip(`🤝 Giúp: chạm 1 lá chất ${SN[CL[at].s]} ${suitSVG(CL[at].s, 18)} (hoặc Đom Đóm) trên tay.`) + `<div class="row">${back()}</div>`
      : tip('🤝 Tặng lá này cho ai?') + `<div class="row">${here.map(q => B(`data-aid="${q}"`, `${headSVG(v.players[q].fac, 24, false)} ${facName(v, q)}`)).join('')}${back()}</div>`;
    else if (ST.mode === 'hbattle') h = tip('⚔️ Đánh ai ở đây?') + `<div class="row">${here.filter(q => E.canBattle(v, pi, at, q)).map(q => B(`data-htgt="${q}"`, `${headSVG(v.players[q].fac, 24, false)} ${facName(v, q)}`)).join('')}${back()}</div>`;
    else {
      const fresh = t => !!E.hFresh(v, t);
      h = tip(`🦔 Lượt của bạn ở <b>${CL[at].nm}</b> ${suitSVG(CL[at].s, 18)}. Mỗi việc dùng 1 món đồ.`)
        + `<div class="row acts">${B('data-mode="hmove"', '🥾 Đi', !fresh('B'))}${B('data-a="explore"', '🏮 Khám tàn tích', !fresh('T') || !v.ruin[at])}${B('data-mode="hbattle"', '⚔️ Đánh', !fresh('S') || !here.some(q => E.canBattle(v, pi, at, q)))}${B('data-mode="aid"', '🤝 Giúp', !here.length || !me.hand.some(id => ['W', CL[at].s].includes(CARDS[id].s)))}${B('data-a="repair"', '🔨 Sửa đồ', !fresh('H') || !F.items.some(i => i.dm))}${B('data-a="end"', '✅ Xong lượt')}</div><p class="fd">📜 Nhiệm vụ: bấm thẻ nhiệm vụ sáng trong bảng phe bên dưới.</p>`;
    }
  }
  return h;
}
function cardHTML(id, cls = '') {
  const c = CARDS[id];
  return `<button type="button" class="card s-${c.s} ${cls}" data-card="${id}" title="${esc(c.n)} – chất ${SN[c.s]}${c.amb ? ' · Phục kích: tự gây 2 đòn khi bị đánh ở khoảnh cùng chất' : ''}"><span class="ct">${SN[c.s]}</span>${suitSVG(c.s, 40)}<b>${esc(c.n)}</b>${c.amb ? '<em>⚡ Phục kích</em>' : ''}</button>`;
}
function cardUsable(v) {
  if (!myTurn(v)) return false;
  const f = myFac(v), F = v.F[f];
  return (f === 'b' && ST.mode === 'extra') || (f === 'c' && F.step === 'add') || (f === 'f' && (ST.mode === 'mob' || ST.mode === 'train')) || (f === 'h' && ST.mode === 'aid' && ST.card == null);
}

// ---------- vẽ ----------
let seenEv = 0, gidNow = null, lastPtr = '';
function render(v) {
  const me = meP(v), hi = hiFor(v), sel = ST.from ?? ST.tgtC;
  $('#round').innerHTML = v.phase === 'ended' ? '🏁 Hết ván' : v.phase === 'pick' ? '🎭 Chọn phe' : `Vòng ${v.round}/20 <small>· cần ${v.opts.vp}⭐</small>`;
  $('#players').innerHTML = playersHTML(v);
  $('#map').innerHTML = mapSVG(v, hi, sel);
  $('#mapbox').classList.toggle('picking', hi.size > 0);
  $('#panel').innerHTML = panelHTML(v);
  const use = cardUsable(v);
  $('#hand').innerHTML = me && me.hand && v.phase !== 'pick'
    ? `<h4>🃏 Bài trên tay (${me.hand.length}/6)</h4><div class="cards">${me.hand.map(id => cardHTML(id, (use ? 'can' : '') + (ST.card === id ? ' on' : ''))).join('') || '<small class="empty">Hết bài – cuối lượt sẽ rút thêm.</small>'}</div>`
    : '';
  $('#fboard').innerHTML = me && me.fac && v.phase !== 'pick' ? fboardHTML(v, v.me, false) : '';
  $('#log').innerHTML = v.log.slice(-7).reverse().map(t => `<li>${esc(t)}</li>`).join('');
  renderPick(v);
  if (v.phase === 'ended') showEnd(v);
}
function renderPick(v) {
  const el = $('#pick');
  if (v.phase !== 'pick') { el.classList.remove('open'); el.innerHTML = ''; return; }
  const myPick = v.me != null && v.pickI === v.me && !v.spec;
  el.classList.add('open');
  el.innerHTML = `<div class="pk"><h2>Chọn phe</h2><p>${myPick ? '✨ Tới lượt bạn chọn!' : `⏳ ${pname(v, v.pickI)} đang chọn…`}</p><div class="pkg">${FACS.map(f => {
    const by = v.players.findIndex(p => p.fac === f), C = FAC[f];
    return `<button type="button" class="pkc${by >= 0 ? ' taken' : ''}" data-pick="${f}" style="--c:${C.c};--d:${C.d};--l:${C.l}" ${myPick && by < 0 ? '' : 'disabled'}><span class="art">${headSVG(f, 92)}</span><b>${C.n}</b><em>${C.diff}</em><small>${C.tip}</small>${by >= 0 ? `<span class="by">${pname(v, by)}</span>` : ''}</button>`;
  }).join('')}</div>
    ${myPick ? '<button type="button" class="btn" data-pick="rnd">🎲 Chọn giúp tôi</button>' : ''}<p class="note">Thứ tự lượt trong ván luôn là Lửng → Quạ → Ếch → Nhím.</p></div>`;
}

// ---------- hiệu ứng trận đánh ----------
let diceT = 0;
function showDice(v, e) {
  const el = $('#dice'), A = FAC[v.players[e.a].fac], D = FAC[v.players[e.d].fac];
  const res = out => (out.length ? out.map(o => (o.t === 'war' ? `−${o.n} lính` : o.t === 'item' ? `hỏng ${ITEMS[o.it].e}` : `mất ${o.t === 'MAM' ? 'mầm' : o.t === 'ROOST' ? 'tổ' : o.t.startsWith('BASE') ? 'căn cứ' : BLD[o.t] ? BLD[o.t].n : o.t}`)).join(', ') : 'vô sự');
  el.innerHTML = `<div class="db"><b class="dt">⚔️ ${esc(CL[e.c].nm)}</b>
    <div class="dr"><div class="side a" style="--c:${A.c}">${headSVG(v.players[e.a].fac, 56)}<b>${A.sh}</b><small>đánh</small></div>
    <div class="dd">${e.r ? e.r.map(n => `<span class="die">${dieFace(n)}</span>`).join('') : '<span class="nod">💥</span>'}</div>
    <div class="side d" style="--c:${D.c}">${headSVG(v.players[e.d].fac, 56)}<b>${D.sh}</b><small>thủ</small></div></div>
    ${e.amb ? '<p class="amb">⚡ PHỤC KÍCH! Bên đánh dính 2 đòn trước.</p>' : ''}
    <p class="rs"><span style="--c:${A.c}">${A.sh}: ${res(e.aout)}</span><span style="--c:${D.c}">${D.sh}: ${res(e.out)}</span></p></div>`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  beep('dice');
  setTimeout(() => beep('hit'), 500);
  clearTimeout(diceT);
  diceT = setTimeout(() => el.classList.remove('show'), 2600);
}
function playEvents(v) {
  for (const e of v.evs) {
    if (e.id <= seenEv) continue;
    seenEv = e.id;
    if (e.k === 'battle') showDice(v, e);
    else if (e.k === 'build') beep(e.t === 'MAM' ? 'sprout' : 'build');
    else if (e.k === 'vp' && e.n > 0) beep('vp');
    else if (e.k === 'turmoil') { beep('caw'); toast(`🌀 Hội Đồng Quạ rối loạn! Mất ${e.lose} điểm.`); }
    else if (e.k === 'turn' && e.pi === v.me) beep('turn');
  }
}

// ---------- kết thúc ----------
function showEnd(v, force) {
  if (!v.final || (endShown === v.gid && !force)) return;
  endShown = v.gid;
  const won = v.me != null && v.winner.includes(v.players[v.me].id);
  if (!force) setTimeout(() => beep('win'), 300);
  const top = v.final.slice(0, 3);
  const podium = [1, 0, 2].filter(i => top[i]).map(i => {
    const r = top[i];
    return `<div class="pod p${i + 1}" style="--c:${FAC[r.fac].c};--l:${FAC[r.fac].l}">${headSVG(r.fac, i ? 58 : 76)}<b>${pname(v, r.pi)}</b><small>${FAC[r.fac].sh} · ${r.vp}⭐</small><div class="step">${['🥇', '🥈', '🥉'][i]}</div></div>`;
  }).join('');
  ui.openModal(`<div class="endbox"><h2>${won ? '🏆 Khu rừng là của bạn!' : `🏆 ${FAC[v.players[v.final[0].pi].fac].n} thắng!`}</h2>
    <div class="podium">${podium}</div>
    <table class="sc"><tbody>${v.final.map((r, i) => `<tr class="${i ? '' : 'w'}"><td>${i + 1}</td><td>${headSVG(r.fac, 28, false)} ${pname(v, r.pi)}</td><td>${FAC[r.fac].sh}</td><td><b>${r.vp}</b>⭐</td></tr>`).join('')}</tbody></table>
    <div class="btns">${ui.isHost ? '<button class="btn pri" data-a="again">🌳 Ván mới</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : ''}<button class="btn" id="m-close">Xem bàn</button></div></div>`, 'endm');
  $('#m-close').onclick = ui.closeModal;
  $('#modal-box').onclick = e => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    ui.closeModal();
    if (b.dataset.a === 'again' && ui.isHost) ui.net.raw.start();
    else if (b.dataset.a === 'lobby' && ui.isHost) ui.net.raw.restart();
  };
}

// ---------- bấm ----------
const act = a => { reset(); ui.act(a); };
$('#map').addEventListener('click', e => {
  const g = e.target.closest('[data-c]');
  if (g) boardTap(+g.dataset.c);
});
function boardTap(c) {
  const v = ui.view;
  if (!v || c == null || c < 0) return;
  const hi = hiFor(v);
  if (!myTurn(v) || !hi.has(c)) {
    const C = CL[c], ru = E.ruler(v, c);
    const ws = v.players.map((p, pi) => (v.cl[c].w[pi] || 0) ? `${FAC[p.fac].sh} ${v.cl[c].w[pi]}` : '').filter(Boolean).join(', ');
    toast(`${C.nm} · ${SN[C.s]} · ${C.k} ô${v.ruin[c] ? ' · có tàn tích' : ''}${ws ? ' · lính: ' + ws : ''}${ru >= 0 ? ' · ' + FAC[v.players[ru].fac].sh + ' cai quản' : ''}`);
    return;
  }
  const pi = v.me, f = myFac(v);
  const battleTap = kind => {
    const ts = E.present(v, c).filter(q => E.canBattle(v, pi, c, q));
    if (ts.length === 1) doBattle(kind, c, ts[0]);
    else { ST.tgtC = c; render(v); }
  };
  if (ST.mode === 'move' || (f === 'c' && crowItem(v) && crowItem(v).col === 'M')) {
    if (ST.from == null) { ST.from = c; ST.n = Math.max(1, E.war(v, c, pi) - (E.blds(v, c, pi).length ? 1 : 0)); render(v); return; }
    const a = f === 'c' ? { type: 'do', from: ST.from, to: c, n: ST.n } : { type: 'move', from: ST.from, to: c, n: ST.n };
    reset(); beep('step'); act(a);
    return;
  }
  if (f === 'b') {
    if (ST.mode === 'battle') return battleTap('b');
    if (ST.mode === 'build') { act({ type: 'build', c, t: ST.bt }); reset(); return; }
  }
  if (f === 'c') {
    const it = crowItem(v);
    if (it.col === 'B') return battleTap('c');
    act({ type: 'do', c }); reset();
    return;
  }
  if (f === 'f') {
    if (ST.mode === 'battle') return battleTap('b');
    const t = { spread: 'spread', revolt: 'revolt', recruit: 'recruit', org: 'org' }[ST.mode];
    if (t) { act({ type: t, c }); reset(); }
    return;
  }
  if (f === 'h' && ST.mode === 'hmove') { act({ type: 'hmove', to: c }); reset(); }
}
function doBattle(kind, c, tgt) { reset(); act(kind === 'c' ? { type: 'do', c, tgt } : { type: 'battle', c, tgt }); }
$('#screen-game').addEventListener('click', e => {
  const v = ui.view;
  if (!v) return;
  const b = e.target.closest('button');
  if (!b || b.closest('#map')) return;
  if (b.dataset.pl != null) {
    const pi = +b.dataset.pl;
    if (v.players[pi].fac && v.phase !== 'pick') {
      ui.openModal(fboardHTML(v, pi, true) + '<div class="btns"><button class="btn" id="m-close">Đóng</button></div>', 'fbm');
      $('#m-close').onclick = ui.closeModal;
    }
    return;
  }
  if (b.dataset.pick) {
    const free = FACS.filter(f => !v.players.some(p => p.fac === f));
    const f = b.dataset.pick === 'rnd' ? free[Math.floor(Math.random() * free.length)] : b.dataset.pick;
    beep('step'); act({ type: 'pick', fac: f });
    return;
  }
  if (!myTurn(v)) { if (b.dataset.a === 'res') showEnd(v, true); return; }
  const f = myFac(v), F = v.F[f];
  if (b.dataset.mode) { reset(); ST.mode = b.dataset.mode; render(v); return; }
  if (b.dataset.n) { ST.n += +b.dataset.n; render(v); return; }
  if (b.dataset.bt) { ST.bt = b.dataset.bt; render(v); return; }
  if (b.dataset.tgt != null) { doBattle(b.dataset.kind, ST.tgtC, +b.dataset.tgt); return; }
  if (b.dataset.htgt != null) { reset(); act({ type: 'hbattle', tgt: +b.dataset.htgt }); return; }
  if (b.dataset.aid != null) { const card = ST.card; reset(); act({ type: 'aid', tgt: +b.dataset.aid, card }); return; }
  if (b.dataset.col) { const card = ST.card; reset(); beep('step'); act({ type: 'add', card, col: b.dataset.col }); return; }
  if (b.dataset.quest != null) {
    if (b.classList.contains('can')) { reset(); act({ type: 'quest', q: +b.dataset.quest }); }
    else toast('Nhiệm vụ cần đúng chất khoảnh đang đứng + đủ đồ còn dùng được.');
    return;
  }
  if (b.dataset.card != null) {
    const id = +b.dataset.card;
    if (!b.classList.contains('can')) { toast(`${CARDS[id].n} – chất ${SN[CARDS[id].s]}${CARDS[id].amb ? '. Phục kích: khi bị đánh ở khoảnh cùng chất, tự gây 2 đòn cho bên đánh.' : ''}`); return; }
    beep('step');
    if (f === 'b') { reset(); act({ type: 'extra', card: id }); }
    else if (f === 'c') { ST.card = ST.card === id ? null : id; render(v); }
    else if (f === 'f') { const t = ST.mode === 'mob' ? 'mob' : 'train'; reset(); act({ type: t, card: id }); }
    else if (f === 'h') {
      if (!['W', CL[F.at].s].includes(CARDS[id].s)) { toast('Lá phải cùng chất với khoảnh đang đứng (hoặc Đom Đóm).'); return; }
      ST.card = id; render(v);
    }
    return;
  }
  const a = b.dataset.a;
  if (!a) return;
  if (a === 'back') { reset(); render(v); }
  else if (a === 'end') { reset(); act({ type: 'end' }); }
  else if (a === 'go') { reset(); beep('caw'); act({ type: 'go' }); }
  else if (a === 'giveup') { reset(); act({ type: 'end' }); }
  else if (a === 'brec') act({ type: 'recruit' });
  else if (a === 'explore') act({ type: 'explore' });
  else if (a === 'repair') act({ type: 'repair' });
  else if (a === 'res') showEnd(v, true);
});
/* giờ mỗi lượt: hết giờ thì máy chơi thay (engine xử lý action timeout) */
let dlAt = 0, lastTO = 0;
setInterval(() => {
  const v = ui.view;
  if (!v || v.phase === 'ended') return;
  if (dlAt && performance.now() > dlAt + 400 && v.me != null && performance.now() - lastTO > 2500 && v.acts.length) {
    lastTO = performance.now();
    ui.act({ type: 'timeout' });
  }
}, 500);
function onView(v) {
  dlAt = v.left >= 0 ? performance.now() + v.left : 0;
  if (v.gid !== gidNow) { gidNow = v.gid; reset(); endShown = ''; seenEv = v.evN; }
  if (!myTurn(v)) reset();
  else {
    const f = myFac(v);
    if (f === 'c' && v.F.c.step === 'do') {
      const k = JSON.stringify(v.F.c.ptr);
      if (lastPtr !== k) { lastPtr = k; ST.from = null; ST.tgtC = null; }
    }
  }
  render(v);
  playEvents(v);
}

// ---------- hướng dẫn ----------
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Rừng Loạn</h2>
    <p>Bốn phe thú tranh khu rừng 12 khoảnh, mỗi phe chơi một kiểu riêng. Ai đạt đủ điểm ⭐ (chủ phòng chọn 20 / 25 / 30) trước thì thắng. Hết 20 vòng thì ai nhiều điểm nhất thắng.</p>
    <h3>Luật chung</h3><ul>
    <li><b>Khoảnh rừng</b> có 1 trong 3 chất: ${suitSVG('N', 18)} Nấm, ${suitSVG('H', 18)} Hạt, ${suitSVG('L', 18)} Lá. Lá ${suitSVG('W', 18)} Đom Đóm thay được mọi chất.</li>
    <li><b>Cai quản</b>: phe có nhiều lính + công trình nhất ở một khoảnh (hoà thì không ai). Vòng màu quanh khoảnh cho biết ai cai quản.</li>
    <li><b>Đi</b>: theo đường mòn sang khoảnh kề, phải cai quản nơi đi hoặc nơi đến.</li>
    <li><b>Đánh</b>: tung 2 xúc xắc 0–3. Bên đánh lấy số lớn, bên thủ số nhỏ; số đòn trúng không quá số lính mình có ở đó. Bên thủ không có lính dính thêm 1 đòn. Đòn trúng diệt lính trước, rồi tới công trình / mầm – <b>mỗi công trình, mầm bị phá: bên đánh +1⭐</b>.</li>
    <li><b>Phục kích</b>: có lá Phục Kích cùng chất khoảnh trên tay thì khi bị đánh tự gây 2 đòn cho bên đánh trước.</li>
    <li>Cuối lượt rút bài; giữ tối đa 6 lá.</li></ul>
    <h3>${headSVG('b', 24, false)} Lửng Thợ Xây</h3><ul><li>3 hành động mỗi lượt: <b>Đánh</b>, <b>Hành quân</b>, <b>Tuyển quân</b> (1 lần: +1 lính ở mỗi Hang Lính), <b>Xây</b>. Bỏ 1 lá để có thêm 1 hành động (tối đa 2 lần).</li>
    <li>Xây cần cai quản khoảnh, còn ô trống và đủ 🪵 gỗ (mỗi Trại Gỗ cho 1 gỗ đầu lượt). Công trình càng về sau càng đắt nhưng càng nhiều điểm.</li></ul>
    <h3>${headSVG('c', 24, false)} Quạ Hội Đồng</h3><ul><li>Đầu lượt thêm 1–2 lá vào <b>Pháp Lệnh</b> (4 cột: Tuyển, Bay, Đánh, Xây Tổ; tối đa 1 Đom Đóm).</li>
    <li>Rồi <b>bắt buộc</b> làm lần lượt mọi lá, mỗi lá ở một khoảnh cùng chất. Làm không nổi → <b>Loạn</b>: mất điểm (bằng số Đom Đóm trong lệnh, ít nhất 1), Pháp Lệnh trở về 2 cận thần.</li>
    <li>Cuối lượt được điểm theo số tổ trên bản đồ. Xây tổ cần cai quản khoảnh còn ô trống.</li></ul>
    <h3>${headSVG('f', 24, false)} Ếch Nổi Dậy</h3><ul><li><b>Gieo mầm</b> ở khoảnh kề mầm cũ, trả lá <b>ủng hộ</b> cùng chất: mầm càng về sau càng nhiều điểm. <b>Huy động</b>: đưa tối đa 2 lá trên tay lên ủng hộ mỗi lượt (giữ tối đa 5, có căn cứ thì 12).</li>
    <li><b>Nổi dậy</b> ở khoảnh có mầm (trả 2 lá ủng hộ cùng chất): xoá sạch quân phe khác ở đó, lập căn cứ, xuất hiện lính bằng số mầm cùng chất, +1 sĩ quan.</li>
    <li><b>Sĩ quan</b>: mỗi người làm 1 việc: Đánh, Đi, Tuyển (ở căn cứ) hoặc Tổ chức (đổi 1 lính thành mầm).</li>
    <li><b>Phẫn nộ</b>: ai phá mầm hoặc dẫn lính vào khoảnh có mầm phải nộp cho Ếch 1 lá cùng chất (không có thì Ếch rút 1 lá).</li></ul>
    <h3>${headSVG('h', 24, false)} Nhím Lang Thang</h3><ul><li>Không có lính, chỉ có đồ: 🥾 đi, 🗡️ đánh, 🏮 khám tàn tích (+2⭐ và nhặt đồ), 🔨 sửa đồ, 🫖 hồi thêm đồ, 🪙 dùng cho nhiệm vụ. Mỗi việc dùng 1 món; đầu lượt hồi lại 3 món.</li>
    <li><b>Nhiệm vụ</b> ở khoảnh cùng chất: dùng 2 món ghi trên thẻ, được +2⭐ (cùng chất làm càng nhiều càng tăng). <b>Giúp</b>: tặng 1 lá cùng chất khoảnh cho phe có mặt ở đó, +1⭐.</li>
    <li>Bị đánh trúng thì đồ hỏng. Nhím không cai quản khoảnh nào.</li></ul>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; };
drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('rungloan-sound', sound ? '1' : '0'); drawSound(); beep('turn'); };
$('#rl-cover').style.backgroundImage = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(coverSVG().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
{ const bg = document.createElement('div'); bg.className = 'homebg'; bg.innerHTML = homeBgSVG(); $('#screen-home').prepend(bg); }
const ui = gameKit({
  game: 'rungloan', net: NET,
  onLobby: (info, ui2, started) => { if (!started) renderLobby(info, ui2); },
  onState: v => { if (v) onView(v); else { gidNow = null; reset(); } },
  offline: h => { h.addBot(); h.addBot(); h.addBot(); },
});
window.__rl = {
  get view() { return ui.view; },
  auto() {
    const h = ui.net && ui.net.raw, v = ui.view;
    if (!h || !h.state || !v || !v.acts.includes('host')) return false;
    const a = E.botAction(h.state, 'host');
    if (a) ui.act(a);
    return true;
  },
};
