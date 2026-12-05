// ⚔️ Huyết Nộ Viking – giao diện. Luật ở engine.js, bài + bản đồ ở cards.js, máy ở bot.js, phòng/mạng dùng shared/net/simplenet.js.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { PROV, FJORD, CLANS, STAT, STAT_NAME, STAT_ICON, CARD } from './cards.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const Cd = id => CARD(id);
const ROMAN = ['', 'I', 'II', 'III'];
const FIG_E = { L: '👑', W: '⚔️', S: '🚢', M: '👹' };
const TOK_E = { rage: '🔥', axes: '🪓', horns: '📯', glory: '⭐', all: '🌟' };
const CLAN_E = cl => CLANS[cl].e;
let sound = ls.get('huyetno-sound') !== '0', ac = null;
let mode = null, selFig = null, selCard = null, marchFrom = null, marchSel = new Set(), callSel = new Set(), endShown = null, battleShown = null;
function beep(kind) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
    const notes = { pick: [[523, 0, .06], [659, .05, .08]], war: [[110, 0, .25], [147, .15, .25]], age: [[392, 0, .12], [523, .12, .12], [659, .24, .2]], end: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .3]] }[kind] || [];
    for (const [f, at, len] of notes) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(.08, t + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
const clanOf = v => v.players[v.me] ? CLANS[v.players[v.me].cl] : null;
const myFigs = v => v.figs.filter(f => f.cl === v.me);
const cardHTML = (id, cls = '') => {
  const c = Cd(id);
  const type = c.t === 'B' ? '⚔️ Chiến đấu' : c.t === 'Q' ? '📜 Nhiệm vụ' : '✨ Nâng cấp';
  const cost = c.t === 'U' ? `🔥${c.c}` : c.t === 'B' ? `💪${c.str}` : `⭐+${c.g}`;
  return `<div class="bc t-${c.t} ${cls}"><div class="kh"><b>${esc(c.n)}</b><span>${cost}</span></div><div class="kt">${type}</div><div class="ke">${esc(c.d || '')}</div>${c.t === 'Q' ? `<div class="kc">Hoàn thành: +${c.g} ⭐ +1 bậc chỉ số</div>` : ''}</div>`;
};
$('#hero').innerHTML = `<div class="hw">⚔️</div>`;
// ---------- phòng chờ ----------
function renderLobby(info, ui2) {
  const o = info.opts, dis = ui2.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/5 tộc`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui2.isHost && n < 5 ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>` : '';
  $('#opts').innerHTML = `<div class="opt"><b>🤖 Sức máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Chỉ dùng khi có máy trong bàn.</small></div>
    <div class="opt"><b>👥 Số người</b><small>2–5 tộc. Ít người thì một số tỉnh bị huỷ sẵn từ đầu ván.</small></div>
    <div class="opt"><b>⚔️ Luật chơi</b><small>3 Kỷ: chọn bài → hành động → tính nhiệm vụ → Ragnarök huỷ 1 tỉnh. Quân chết về Valhalla, cuối Kỷ trở lại hậu phương.</small></div>`;
  $('#btn-start').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start').disabled = n < 2;
  $('#wait-msg').style.display = ui2.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm); else if (b.id === 'btn-addbot') h.addBot(); else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();
// ---------- bản đồ ----------
const CX = 300, CY = 300, R_OUT = 195;
const polar = (r, deg) => [CX + r * Math.cos(deg * Math.PI / 180), CY + r * Math.sin(deg * Math.PI / 180)];
const provXY = pr => pr === 0 ? [CX, CY] : polar(R_OUT, -90 + (pr - 1) * 45);
const fjordXY = i => { const [a, b] = FJORD[i]; const [ax, ay] = provXY(a), [bx, by] = provXY(b); const mx = (ax + bx) / 2, my = (ay + by) / 2; const d = Math.hypot(mx - CX, my - CY) || 1; return [CX + (mx - CX) / d * R_OUT, CY + (my - CY) / d * R_OUT]; };
function boardSVG(v) {
  const me = v.me, myTurn = v.phase === 'action' && v.turn === me && !v.battle && !v.pend;
  const hi = pr => {
    if (!myTurn && !(v.pend && v.pend.pi === me)) return '';
    if (mode === 'pillage') return v.pil.includes(pr) || !v.figs.some(f => f.cl === me && (f.at === pr || (pr !== 0 && typeof f.at === 'string' && f.at[0] === 'f' && FJORD[+f.at.slice(1)].includes(pr)))) ? '' : ' hi';
    if (mode === 'invade' && selFig != null) { const f = v.figs[selFig]; if (!f) return ''; return E.invadeSpots ? '' : ''; }
    if (v.pend && v.pend.k === 'place') return ' hi';
    if (v.pend && v.pend.k === 'hammer') return v.pend.opts.includes(pr) ? ' hi' : '';
    return '';
  };
  let s = `<svg class="map" viewBox="0 0 600 600" role="img" aria-label="Bản đồ Huyết Nộ">`;
  s += `<circle cx="${CX}" cy="${CY}" r="285" fill="#2c5a78"/><circle cx="${CX}" cy="${CY}" r="285" fill="none" stroke="#0b1c2a" stroke-width="4"/>`;
  for (let i = 0; i < 4; i++) {
    const [x, y] = fjordXY(i);
    s += `<g class="fj" data-fjord="${i}"><circle class="fjw" cx="${x}" cy="${y}" r="34"/><circle class="fjb" cx="${x}" cy="${y}" r="28"/><text class="fjn" x="${x}" y="${y - 38}" fill="#e0f4ff">Vịnh ${i + 1}</text></g>`;
  }
  for (let pr = 0; pr <= 8; pr++) {
    const [x, y] = provXY(pr), dead = v.dead.includes(pr), pil = v.pil.includes(pr);
    const r = pr === 0 ? 64 : 52;
    const fill = dead ? '#5b4a4a' : pr === 0 ? '#7fb069' : ['#8ecae6', '#e07a5f', '#f2c14e', '#90be6d'][pr % 4];
    s += `<g class="pv${dead ? ' dead' : ''}${hi(pr)}" data-prov="${pr}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${pil ? '#f59e0b' : '#2a1608'}" stroke-width="${pil ? 5 : 3}"/>`;
    s += `<text class="pn${pr === 0 ? ' yn' : ''}" x="${x}" y="${y - r + 20}">${esc(PROV[pr].n)}</text>`;
    if (pr !== 0) s += `<text class="tkt" x="${x}" y="${y - r + 40}">${TOK_E[v.tok[pr]] || ''}</text>`;
    if (dead) s += `<text class="dd" x="${x}" y="${y + 14}">🌋</text>`;
    else if (pil) s += `<text class="dd" x="${x}" y="${y + 14}" font-size="22">✅</text>`;
    else if (v.rag[v.age] === pr) s += `<text class="dd" x="${x}" y="${y + 14}" font-size="22">💀</text>`;
    const list = v.figs.filter(f => f.at === pr || (pr !== 0 && typeof f.at === 'string' && f.at[0] === 'f' && FJORD[+f.at.slice(1)].includes(pr)));
    const byClan = {};
    for (const f of list) { (byClan[f.cl] = byClan[f.cl] || []).push(f); }
    let ly = y + 8;
    for (const [cl, fs] of Object.entries(byClan)) {
      const counts = {};
      for (const f of fs) counts[f.k] = (counts[f.k] || 0) + 1;
      const txt = Object.entries(counts).map(([k, n]) => `${FIG_E[k]}${n > 1 ? '×' + n : ''}`).join(' ');
      s += `<text class="fgt" x="${x}" y="${ly + 14}" font-size="15"><tspan fill="${CLANS[cl].c}">●</tspan> ${txt}</text>`;
      ly += 18;
    }
    s += `</g>`;
  }
  s += `</svg>`;
  return s;
}
function figLabel(f) {
  const c = f.k === 'M' ? Cd(f.m) : null;
  return f.k === 'M' ? `👹 ${c ? c.n : 'Quái vật'}` : `${FIG_E[f.k]} ${E.KIND[f.k]}`;
}
// ---------- ván chơi ----------
function resetSel() { mode = null; selFig = null; selCard = null; marchFrom = null; marchSel = new Set(); callSel = new Set(); }
function draw(v) {
  const me = v.players.find(p => p.id === ui.myId), ended = v.phase === 'ended', n = v.players.length;
  $('#round').textContent = ended ? '🏁 Hết ván' : v.phase === 'draft' ? `⚔️ Kỷ ${ROMAN[v.age + 1]} · chọn bài (vòng ${v.round + 1}/6)`
    : v.phase === 'discard' ? `📜 Kỷ ${ROMAN[v.age + 1]} · giữ lại 1 lá`
    : v.battle ? `🔥 Cướp bóc ${PROV[v.battle.prov].n} – ${v.battle.step === 'call' ? 'gọi quân tiếp viện' : 'chọn bài đánh nhau'}`
    : `🔥 Kỷ ${ROMAN[v.age + 1]} · lượt của ${v.players[v.turn] ? nmOf(v, v.players[v.turn].id) : ''} · Ragnarök: ${PROV[v.rag[v.age]].n}`;
  $('#doom').textContent = ended ? '' : `🌋 Ragnarök Kỷ ${ROMAN[v.age + 1]} sẽ huỷ ${PROV[v.rag[v.age]].n}${v.age < 2 ? ` · Kỷ sau: ${PROV[v.rag[v.age + 1]].n}` : ''}`;
  $('#players').innerHTML = v.players.map((p, j) => {
    const reserve = v.figs.filter(f => f.cl === j && f.at === 'R').length;
    const valh = v.figs.filter(f => f.cl === j && f.at === 'V').length;
    const ups = [...(p.ups.mon || []), p.ups.lead, p.ups.war, p.ups.ship, ...(p.ups.clan || [])].filter(Boolean);
    return `<div class="pl${v.turn === j && v.phase === 'action' && !ended ? ' cur' : ''}${p.passed ? ' passed' : ''}" style="--c:${CLANS[p.cl].c}">
      <div class="pt"><span>${CLANS[p.cl].e}</span><b>${p.id === ui.myId ? 'Bạn' : esc(cleanName(p.name))}</b><span class="gl">⭐${p.glory}</span></div>
      <div class="ps"><span>🔥 còn ${p.rage}</span><span>🪓${STAT.axes[p.st.axes]}</span><span>📯${STAT.horns[p.st.horns]}</span><span>bậc ${p.st.rage}/${p.st.axes}/${p.st.horns}</span></div>
      <div class="ps"><span>🃏${p.handN} lá</span><span>📜${p.questN} nhiệm vụ</span><span>🏕️ hậu phương ${reserve}</span><span>😇 Valhalla ${valh}</span>${p.passed ? '<span>💤 đã bỏ lượt</span>' : ''}</div>
      ${ups.length ? `<div class="pu">${ups.map(k => `<i>${esc(k)}</i>`).join('')}</div>` : ''}</div>`;
  }).join('');
  $('#board').innerHTML = boardSVG(v);
  let msg = '', acts = '';
  const myTurn = !v.spec && v.phase === 'action' && v.turn === v.me && !v.battle && !v.pend;
  if (ended) {
    msg = (v.winner || []).includes(ui.myId) ? `🎉 Bạn thắng Ragnarök!` : `🏆 ${v.winner.map(id => nmOf(v, id)).join(', ')} thắng!`;
    acts = `<button class="btn" data-a="result">📊 Bảng điểm</button>` + (ui.isHost ? '<button class="btn pri" data-a="again">🔁 Ván nữa</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '');
  } else if (v.spec) msg = '<small>👀 Bạn đang xem.</small>';
  else if (v.phase === 'draft') {
    const p = v.players[v.me];
    msg = p.picked ? '✔ Bạn đã chọn 1 lá. Đang chờ cả bàn…' : 'Chọn 1 lá trong xấp, rồi chuyền xấp sang trái. Sau 6 vòng giữ 6 lá.';
    if (!p.picked) acts = `<button class="btn pri" data-a="draft" ${selCard == null ? 'disabled' : ''}>✔ Chọn lá này</button>`;
  } else if (v.phase === 'discard') {
    const p = v.players[v.me];
    msg = p.kept ? '✔ Đã chọn xong. Đang chờ cả bàn…' : 'Giữ lại đúng 1 lá cho Kỷ sau (lá còn lại bỏ).';
    if (!p.kept) acts = `<button class="btn pri" data-a="keep" ${selCard == null ? 'disabled' : ''}>✔ Giữ lá này</button><button class="btn" data-a="keepnone">Không giữ lá nào</button>`;
  } else if (v.battle) {
    const b = v.battle;
    if (b.step === 'call' && v.pend && v.pend.pi === v.me) {
      msg = `📯 Gọi quân tiếp viện vào ${PROV[b.prov].n}: chọn quân ở tỉnh kề (tối đa ${v.pend.cap} quân, còn ${Math.max(0, v.pend.cap)} chỗ).`;
      acts = `<button class="btn pri" data-a="call">✔ Gọi ${callSel.size} quân vào trận</button><button class="btn" data-a="callnone">Không gọi ai</button>`;
    } else if (b.step === 'cards' && b.parts.includes(v.me) && !b.done.includes(v.me)) {
      msg = `⚔️ Đánh nhau ở ${PROV[b.prov].n}! Chọn 1 lá trên tay để đánh (úp) – lá chiến đấu cộng sức, lá nhiệm vụ tính 0 (trừ khi có nâng cấp Tyr).`;
      acts = `<button class="btn" data-a="bcardnone">Không đánh bài</button>`;
    } else msg = b.step === 'call' ? '📯 Đang gọi quân tiếp viện…' : '⚔️ Đang chờ mọi người chọn bài đánh nhau…';
  } else if (v.pend && v.pend.pi === v.me) {
    const pd = v.pend;
    if (pd.k === 'place') { msg = '✨ Quái vật mới triệu hồi: chạm 1 tỉnh (hoặc vịnh) trên bản đồ để xuất quân miễn phí.'; acts = `<button class="btn" data-a="placenone">Để ở hậu phương</button>`; }
    else if (pd.k === 'hammer') { msg = '🔨 Chúa Tể Búa: dời thủ lĩnh sang 1 tỉnh kề (chạm tỉnh sáng trên bản đồ).'; acts = `<button class="btn" data-a="hammernone">Không dời</button>`; }
    else if (pd.k === 'tdom') { msg = '⚡ Lãnh Địa Thor: trả 2 thịnh nộ để cướp bóc luôn tỉnh vừa xuất quân?'; acts = `<button class="btn pri" data-a="tdomyes">✔ Cướp bóc luôn (2🔥)</button><button class="btn" data-a="tdomno">Không</button>`; }
  } else if (myTurn) {
    const p = v.players[v.me];
    msg = `🔥 Lượt của bạn – còn ${p.rage} thịnh nộ. Chọn 1 việc:`;
    acts = `<button class="btn ch${mode === 'invade' ? ' on' : ''}" data-a="m-invade">⚔️ Xuất quân</button>
      <button class="btn ch${mode === 'march' ? ' on' : ''}" data-a="m-march">🥾 Hành quân</button>
      <button class="btn ch${mode === 'pillage' ? ' on' : ''}" data-a="m-pillage">🔥 Cướp bóc</button>
      <button class="btn ch${mode === 'upgrade' ? ' on' : ''}" data-a="m-upgrade">✨ Nâng cấp</button>
      <button class="btn ch${mode === 'quest' ? ' on' : ''}" data-a="m-quest">📜 Nhận nhiệm vụ</button>
      <button class="btn" data-a="pass">💤 Bỏ lượt</button>`;
    if (mode === 'invade') {
      const res = myFigs(v).filter(f => f.at === 'R' || f.at === 'V');
      msg += `<br>Chọn quân ở hậu phương${v.players[v.me].ups.clan.includes('friggadomain') ? ' / Valhalla' : ''}, rồi chạm tỉnh (hoặc vịnh) trên bản đồ.`;
      acts += '<div class="row">' + res.map(f => `<button class="btn ch${selFig === f.id ? ' on' : ''}" data-fig="${f.id}">${figLabel(f)}</button>`).join('') + '</div>';
    } else if (mode === 'march') {
      msg += `<br>Chạm 1 tỉnh có quân của bạn, chọn quân, rồi chạm tỉnh kề để đi (tốn 1🔥).`;
      if (marchFrom != null) acts += `<div class="row">${myFigs(v).filter(f => f.at === marchFrom && f.k !== 'S').map(f => `<button class="btn ch${marchSel.has(f.id) ? ' on' : ''}" data-mfig="${f.id}">${figLabel(f)}</button>`).join('')}</div><div class="row"><button class="btn" data-a="marchcancel">✕ Huỷ hành quân</button></div>`;
    } else if (mode === 'pillage') msg += '<br>Chạm 1 tỉnh có quân của bạn (chưa bị cướp Kỷ này) để cướp bóc.';
    else if (mode === 'upgrade') msg += '<br>Chạm 1 lá Nâng cấp trên tay (tốn thịnh nộ theo giá lá).';
    else if (mode === 'quest') msg += '<br>Chạm 1 lá Nhiệm vụ trên tay để nhận (úp, tính cuối Kỷ).';
  } else if (v.phase === 'action') msg = `Đang chờ ${nmOf(v, v.players[v.turn].id)} hành động…`;
  if (!ended && v.log.length) msg += `<br><small>${esc(v.log[v.log.length - 1])}</small>`;
  $('#panel').innerHTML = `<div class="q">${msg}</div><div class="row">${acts}</div>`;
  const meP = v.players[v.me];
  const handCards = v.phase === 'draft' ? (meP ? meP.pack : []) : (meP ? meP.hand : []);
  const title = v.phase === 'draft' ? '📦 Xấp bài chọn' : v.phase === 'discard' ? '🃏 Tay bài – chọn 1 lá giữ lại' : '🃏 Tay bài của bạn';
  $('#hand').innerHTML = handCards && handCards.length ? `<h4>${title} (${handCards.length} lá)</h4><div class="cards">${handCards.map((id, k) => `<button type="button" class="bc-wrap" data-k="${k}" style="padding:0;border:0;background:none">${cardHTML(id, selCard === k ? 'sel' : '')}</button>`).join('')}</div>` : `<h4>${title}</h4><p class="tick"><small>${v.phase === 'draft' ? 'Đang chờ chia bài…' : 'Tay bài trống.'}</small></p>`;
  $('#log').innerHTML = v.log.slice(-8).map(t => `<li>${esc(t)}</li>`).join('');
  if (v.last && battleShown !== v.last.id) {
    battleShown = v.last.id;
    const b = v.last, w = b.w;
    const rows = b.parts.map(pi => `<tr class="${pi === w ? 'w' : ''}"><td>${CLANS[v.players[pi].cl].e} ${nmOf(v, v.players[pi].id)}</td><td>${b.cards[pi] != null ? esc(Cd(b.cards[pi]).n) : '—'}</td><td>${b.sc[pi] != null ? b.sc[pi] : '—'}</td></tr>`).join('');
    $('#bbox').innerHTML = `<b>${w < 0 ? '⚔️ Hoà!' : '🏆 ' + nmOf(v, v.players[w].id) + ' thắng!'}</b><small>Trận ở ${esc(PROV[b.prov].n)} · ${b.died} quân chết</small><table>${rows}</table>`;
    $('#bbox').classList.add('show');
    setTimeout(() => $('#bbox').classList.remove('show'), 5200);
    if (w >= 0) beep('war');
  }
}
function openResult(v) {
  const rows = (v.final || []).map(r => ({ ...r, p: v.players[r.pi] })).sort((a, b) => b.total - a.total);
  ui.openModal(`<h2>📊 Bảng điểm – Huyết Nộ Viking</h2><div style="overflow-x:auto"><table class="res"><tr><th>Tộc</th><th>Vinh quang</th><th>Chỉ số</th><th>Chinh phạt</th><th>Tổng</th></tr>${rows.map(r => `<tr class="${v.winner.includes(r.p.id) ? 'win' : ''}"><td>${CLANS[r.p.cl].e} ${nmOf(v, r.p.id)}</td><td>${r.base}</td><td>${r.st}</td><td>${r.cq}</td><td><b>${r.total}</b></td></tr>`).join('')}</table></div>
    <p class="hint center">Điểm chỉ số: bậc 3 → +10, bậc 5 (tối đa) → +20 mỗi chỉ số.</p><div class="btns"><button class="btn" id="m-close">Đóng</button>${ui.isHost ? '<button class="btn pri" id="m-again">🔁 Ván nữa</button>' : ''}</div>`);
  $('#m-close').onclick = ui.closeModal;
  const ag = $('#m-again'); if (ag) ag.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
}
function render(v, prev) {
  if (!v) { endShown = null; battleShown = null; resetSel(); return; }
  if (!prev || prev.gid !== v.gid) { resetSel(); endShown = null; battleShown = null; }
  if (prev && prev.gid === v.gid && prev.seq !== v.seq) {
    if (prev.age !== v.age) beep('age');
    if (v.phase === 'draft' && prev.phase !== 'draft') resetSel();
  }
  draw(v);
  if (v.phase === 'ended' && endShown !== v.gid) { endShown = v.gid; beep('end'); openResult(v); }
  if (v.phase !== 'ended') endShown = null;
}
// ---------- tương tác ----------
$('#board').addEventListener('click', e => {
  const v = ui.view; if (!v) return;
  const pv = e.target.closest('.pv'), fj = e.target.closest('.fj');
  const me = v.me;
  if (v.pend && v.pend.pi === me) {
    const pd = v.pend;
    if (pd.k === 'call') return;
    if (pd.k === 'place') {
      const to = pv ? +pv.dataset.prov : fj ? 'f' + fj.dataset.fjord : null;
      if (to != null) { resetSel(); ui.act({ type: 'place', to }); }
      return;
    }
    if (pd.k === 'hammer' && pv) {
      const to = +pv.dataset.prov;
      if (pd.opts.includes(to)) { resetSel(); ui.act({ type: 'hammer', to }); }
      return;
    }
    return;
  }
  if (v.phase !== 'action' || v.turn !== me || v.battle) return;
  if (mode === 'pillage' && pv) {
    const pr = +pv.dataset.prov;
    if (!v.pil.includes(pr) && !v.dead.includes(pr)) { ui.act({ type: 'pillage', prov: pr }); resetSel(); }
    return;
  }
  if (mode === 'invade' && selFig != null) {
    const to = pv ? +pv.dataset.prov : fj ? 'f' + fj.dataset.fjord : null;
    if (to != null) { ui.act({ type: 'invade', fig: selFig, to }); resetSel(); }
    return;
  }
  if (mode === 'march' && pv) {
    const pr = +pv.dataset.prov;
    if (marchFrom == null) {
      if (myFigs(v).some(f => f.at === pr && f.k !== 'S')) { marchFrom = pr; marchSel = new Set(); draw(v); }
    } else if (pr !== marchFrom && marchSel.size) {
      ui.act({ type: 'march', figs: [...marchSel], from: marchFrom, to: pr });
      resetSel();
    }
  }
});
$('#panel').addEventListener('click', e => {
  const b = e.target.closest('button'), v = ui.view; if (!b || !v) return;
  const a = b.dataset.a;
  if (b.dataset.fig != null) { selFig = +b.dataset.fig; draw(v); return; }
  if (b.dataset.mfig != null) {
    const id = +b.dataset.mfig;
    marchSel.has(id) ? marchSel.delete(id) : marchSel.add(id);
    draw(v); return;
  }
  if (!a) return;
  if (a === 'result') openResult(v);
  else if (a === 'again' && ui.isHost) ui.net.raw.start();
  else if (a === 'lobby' && ui.isHost) ui.net.raw.restart();
  else if (a.startsWith('m-')) { mode = a.slice(2); selFig = null; marchFrom = null; marchSel = new Set(); draw(v); }
  else if (a === 'pass') { resetSel(); ui.act({ type: 'pass' }); }
  else if (a === 'draft' && selCard != null) { ui.act({ type: 'draft', card: v.players[v.me].pack[selCard] }); selCard = null; }
  else if (a === 'keep' && selCard != null) { ui.act({ type: 'keep', card: v.players[v.me].hand[selCard] }); selCard = null; }
  else if (a === 'keepnone') ui.act({ type: 'keep', card: null });
  else if (a === 'call') ui.act({ type: 'call', figs: [...callSel] });
  else if (a === 'callnone') ui.act({ type: 'call', figs: [] });
  else if (a === 'bcardnone') ui.act({ type: 'bcard', card: null });
  else if (a === 'placenone') ui.act({ type: 'place', to: null });
  else if (a === 'hammernone') ui.act({ type: 'hammer', to: null });
  else if (a === 'tdomyes') ui.act({ type: 'tdom', yes: true });
  else if (a === 'tdomno') ui.act({ type: 'tdom', yes: false });
  else if (a === 'marchcancel') { marchFrom = null; marchSel = new Set(); draw(v); }
});
$('#hand').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'), v = ui.view; if (!b || !v) return;
  const k = +b.dataset.k;
  const cards = v.phase === 'draft' ? v.players[v.me].pack : v.players[v.me].hand;
  const id = cards[k];
  if (v.battle && v.battle.step === 'cards' && v.battle.parts.includes(v.me) && !v.battle.done.includes(v.me)) {
    ui.act({ type: 'bcard', card: id });
    return;
  }
  if (v.phase === 'action' && v.turn === v.me && !v.battle && !v.pend) {
    const c = Cd(id);
    if (mode === 'upgrade' && c.t === 'U') { ui.act({ type: 'upgrade', card: id }); resetSel(); return; }
    if (mode === 'quest' && c.t === 'Q') { ui.act({ type: 'quest', card: id }); resetSel(); return; }
  }
  selCard = k;
  draw(v);
});
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Huyết Nộ Viking</h2>
    <p><b>Mục tiêu:</b> sau 3 Kỷ, tộc nào nhiều <b>vinh quang ⭐</b> nhất thì thắng. Quân chết vinh quang cũng được điểm – chết ở Valhalla, cuối Kỷ trở về.</p>
    <h3>Mỗi Kỷ – 3 pha</h3><ul>
    <li><b>Chọn bài:</b> mỗi người được xấp 8 lá, chọn 1 lá giữ lại rồi chuyền xấp sang trái. Sau 6 vòng mỗi người có 6 lá.</li>
    <li><b>Hành động:</b> lần lượt làm 1 việc mỗi lượt, tốn <b>thịnh nộ 🔥</b> (đầu Kỷ được cấp theo chỉ số Thịnh nộ): <b>Xuất quân</b> (thủ lĩnh 0🔥, chiến binh 1🔥, thuyền 2🔥, quái vật theo giá lá), <b>Hành quân</b> (1🔥, sang tỉnh kề), <b>Nâng cấp</b> (trả giá lá), <b>Nhận nhiệm vụ</b> (úp lá, tính cuối Kỷ), <b>Cướp bóc</b> (miễn phí, mở trận đánh), <b>Bỏ lượt</b>.</li>
    <li><b>Giữ bài:</b> giữ lại đúng 1 lá cho Kỷ sau. <b>Tính nhiệm vụ</b> rồi <b>Ragnarök</b> huỷ 1 tỉnh: quân ở đó chết vinh quang (+2/+3/+4 ⭐).</li></ul>
    <h3>Đánh trận ⚔️</h3><ul>
    <li>Cướp bóc 1 tỉnh: các tộc kề được <b>gọi quân</b> vào (tối đa số làng trống), rồi mỗi bên <b>úp 1 lá</b> cùng lúc.</li>
    <li>Sức = sức quân (thủ lĩnh 3, chiến binh 1, thuyền 2, quái vật theo lá, cặp chiến binh có nâng cấp mạnh hơn) + sức lá bài.</li>
    <li>Thắng: <b>+⭐ theo chỉ số Rìu</b>, quân thua chết về Valhalla. Người cướp bóc thắng thì nhận <b>thưởng tỉnh</b> (🔥/🪓/📯 +1 bậc, ⭐ +5, hoặc cả 3). Hoà: mọi bên đều chết.</li>
    <li>Lá bài có hiệu ứng chữ: Odin Trừng Phạt, Thuỷ Triều, Mắt Thần Heimdall, Canh Gác Heimdall, Đâm Lén Loki, Độc Dược Loki…</li></ul>
    <h3>Nhiệm vụ &amp; điểm cuối ván</h3><ul>
    <li>Nhiệm vụ: mạnh nhất ở 1 vùng / Yggdrasil / 4 quân trong Valhalla → +5/+7/+9 ⭐ (Kỷ I/II/III) và +1 bậc chỉ số (tăng cái đang thấp nhất).</li>
    <li>Cuối ván: mỗi chỉ số bậc 3 → +10 ⭐, bậc 5 → +20 ⭐.</li></ul>
    <h3>Bản đồ</h3><ul>
    <li><b>Yggdrasil</b> (giữa): không giới hạn quân, kề mọi tỉnh. 8 tỉnh ngoài kề nhau theo vòng, mỗi tỉnh có 3–5 làng (số quân tối đa).</li>
    <li><b>Vịnh</b> nằm giữa 2 tỉnh kề: thuyền đứng ở vịnh hỗ trợ cả 2 tỉnh khi đánh trận.</li></ul>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSound = () => { $('#btn-sound').textContent = sound ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { sound = !sound; ls.set('huyetno-sound', sound ? '1' : '0'); drawSound(); beep('pick'); };
const ui = gameKit({ game: 'huyetno', net: NET, onLobby: (info, ui2, started) => { if (!started) renderLobby(info, ui2); }, onState: (v, prev) => render(v, prev), offline: h => { h.addBot(); h.addBot(); h.addBot(); } });
