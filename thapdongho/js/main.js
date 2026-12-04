// 🕰️ Đêm Tháp Đồng Hồ – giao diện. Luật + quản trò máy ở engine.js/bot.js,
// phòng/mạng dùng shared/net/simplenet.js. Bàn bạc qua chat phòng 💬.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';

const NET = makeNet(DEF);
let sound = ls.get('thapdongho-sound') !== '0', ac = null, endShown = '', sel = [], cdT = null, tmoKey = '', notesN = 0;
const TCOL = { town: '#3b7dd8', out: '#3aa7a0', min: '#d8653b', dem: '#c0283a' };
function beep(k) {
  if (!sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime;
    const N = { tap: [[700, 0, .04, 'triangle']], bell: [[523, 0, 1.2, 'sine'], [1046, 0, 1, 'sine'], [784, .01, 1.1, 'sine']],
      night: [[392, 0, .5, 'sine'], [311, .4, .5, 'sine'], [262, .8, .9, 'sine']],
      vote: [[660, 0, .1, 'square'], [880, .1, .12, 'square']], die: [[220, 0, .4, 'sawtooth'], [165, .3, .7, 'sawtooth']],
      note: [[988, 0, .08, 'sine'], [1318, .08, .12, 'sine']],
      win: [[523, 0, .15, 'triangle'], [659, .15, .15, 'triangle'], [784, .3, .15, 'triangle'], [1047, .45, .5, 'triangle']],
      lose: [[330, 0, .2, 'sine'], [262, .2, .2, 'sine'], [196, .4, .5, 'sine']] }[k] || [];
    for (const [f, at, len, ty] of N) { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.value = f; g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(k === 'bell' ? .05 : .06, t + at + .01); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); o.connect(g).connect(ac.destination); o.start(t + at); o.stop(t + at + len + .03); }
  } catch (e) {}
}
$('#hero').innerHTML = `<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="#1d1630" stroke="#c9a24a" stroke-width="5"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(60 + Math.sin(a) * 42).toFixed(1)}" cy="${(60 - Math.cos(a) * 42).toFixed(1)}" r="${i % 3 ? 2.5 : 4}" fill="#c9a24a"/>`; }).join('')}<path d="M60 60V26" stroke="#f3e6c2" stroke-width="5" stroke-linecap="round"/><path d="M60 60l22 12" stroke="#c0283a" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="60" r="6" fill="#c0283a"/></svg>`;

// ---------- phòng chờ ----------
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', n = info.players.length;
  const seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${n}/${E.MAXP} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${E.LEVEL_NAME[p.level || o.level || 2] || ''}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && n < E.MAXP ? `<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button><button class="btn" id="btn-fill">🤖 Đủ 8 người</button></div>` : '';
  const st = n >= E.MINP ? E.SETUP[n] : null;
  $('#opts').innerHTML = `<div class="otop"><b>🤖 Độ khó của máy</b>${seg('level', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}<small>Máy Khó dùng thông tin tốt hơn, đêm nhắm vai quan trọng, giữ phiếu ma.</small></div>
    <div class="otop"><b>☀️ Thời gian mỗi ngày</b>${seg('day', [[180, '3 phút'], [300, '5 phút'], [480, '8 phút'], [600, '10 phút']])}</div>
    <div class="otop"><b>🌙 Thời gian mỗi đêm</b>${seg('night', [[30, '30s'], [45, '45s'], [60, '60s']])}</div>
    <p class="note2">${st ? `${n} người: <b>${st[0]}</b> Dân làng · <b>${st[1]}</b> Ngoại đạo · <b>${st[2]}</b> Tay sai · <b>1</b> Quỷ.` : 'Cần ít nhất 5 người.'} Máy làm quản trò. Ban ngày bàn bạc bằng 💬 chat phòng (hoặc 🎙️ kênh thoại).</p>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#btn-start').disabled = n < E.MINP;
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot({ level: ui.lobby.opts.level || 2 });
  else if (b.id === 'btn-fill') { while (h.players.length < 8) h.addBot({ level: ui.lobby.opts.level || 2 }); }
  else if (b.dataset.opt) h.setOpt(b.dataset.opt, +b.dataset.v);
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- ván chơi ----------
const nmOf = (v, id) => id === ui.myId ? 'Bạn' : esc(cleanName((v.players.find(p => p.id === id) || {}).name || ''));
function line(v, L) {
  if (!L) return '';
  const role = r => r && E.ROLES[r] ? `${E.ROLES[r].e} ${E.ROLES[r].n}` : '?';
  return {
    dawn: () => L.dead.length ? `🌅 Trời sáng — ${L.dead.map(id => `<b>${nmOf(v, id)}</b>`).join(', ')} đã chết trong đêm.` : '🌅 Trời sáng — không ai chết trong đêm.',
    exec: () => `⚖️ Thị trấn xử tử <b>${nmOf(v, L.who)}</b>.`,
    noexec: () => '☀️ Hôm nay không ai bị xử tử.',
    vote: () => `🗳️ ${nmOf(v, L.by)} đề cử ${nmOf(v, L.nominee)}: <b>${L.yes}/${L.need}</b> phiếu đồng ý.`,
    claim: () => `💬 ${nmOf(v, L.by)}: ${L.role ? `tự nhận là ${role(L.role)}` : 'tự nhận là Dân làng'} — “${esc(L.text || '')}”`,
    virgin: () => `🕊️ ${nmOf(v, L.by)} đề cử Trinh nữ ${nmOf(v, L.to)} — người đề cử bị xử tử ngay!`,
    slay: () => `🏹 ${nmOf(v, L.by)} bắn ${nmOf(v, L.to)}: ${L.hit ? '<b>trúng Quỷ!</b>' : 'trượt.'}`,
  }[L.t]?.() || '';
}
function phaseText(v) {
  if (v.phase === 'ended') return v.side === 'good' ? '🎉 Phe Thiện thắng!' : '😈 Phe Ác thắng!';
  if (v.phase === 'night') return `🌙 Đêm ${v.night} — quản trò đang gọi từng vai…`;
  if (v.phase === 'raven') return '🐦‍⬛ Quạ báo tin…';
  if (v.phase === 'vote') return `🗳️ Bỏ phiếu xử tử ${nmOf(v, v.vote.nominee)}`;
  return `☀️ Ngày ${v.day} — bàn bạc rồi đề cử`;
}
function render(v, prev) {
  if (!v) { endShown = ''; sel = []; notesN = 0; clearInterval(cdT); cdT = null; return; }
  if (prev && v.phase !== prev.phase) { beep(v.phase === 'night' ? 'night' : v.phase === 'vote' ? 'vote' : v.phase === 'ended' ? (v.side === 'good' ? 'win' : 'lose') : 'bell'); sel = []; }
  if (v.me && v.me.notes.length > notesN) { notesN = v.me.notes.length; beep('note'); }
  const me = v.me, alive = me && me.alive;
  $('#round').textContent = phaseText(v);
  document.body.classList.toggle('is-night', v.phase === 'night' || v.phase === 'raven');
  // Đồng hồ đếm ngược: hết giờ thì gửi timeout cho quản trò.
  clearInterval(cdT); cdT = null;
  if (v.left > 0 && v.phase !== 'ended') {
    const key = v.phase + ':' + v.seq + ':' + v.day + ':' + v.night;
    cdT = setInterval(() => {
      const el = $('#cd'); if (!el) { clearInterval(cdT); cdT = null; return; }
      const left = Math.max(0, v.left - (Date.now() - (v._t0 || (v._t0 = Date.now()))));
      el.textContent = Math.ceil(left / 1000) + 's';
      if (left <= 0 && tmoKey !== key) { tmoKey = key; clearInterval(cdT); cdT = null; ui.act({ type: 'timeout' }); }
    }, 500);
  }
  // Vai của mình.
  const r = me && me.role ? E.ROLES[me.role] : null;
  $('#role').innerHTML = me ? `<div class="mycard ${alive ? '' : 'dead'}"><div class="mc-e">${r ? r.e : '❓'}</div><div class="mc-n">${r ? r.n : 'Người xem'}</div><div class="mc-t">${me.team ? E.TEAM[me.team] : ''}${alive ? '' : ' · ☠️ ĐÃ CHẾT' + (me.ghost ? ' · còn 1 phiếu ma' : ' · hết phiếu ma')}</div><div class="mc-d">${r ? r.d : 'Bạn đang xem ván.'}</div></div>
    ${me.notes.length ? `<div class="notes"><b>📜 Tin riêng của bạn</b>${me.notes.slice(-4).map(nt => `<p><small>${esc(nt.at)}</small> ${nt.text}</p>`).join('')}</div>` : ''}` : '';
  // Thị trấn xếp quanh mặt đồng hồ.
  const n = v.players.length;
  $('#town').innerHTML = `<div class="clockface"><div class="clk-hands"><i class="hh"></i><i class="mh"></i></div>${v.players.map((p, i) => {
    const a = (i / n) * 360;
    const cls = ['seat', p.alive ? '' : 'dead', p.id === ui.myId ? 'me' : '', v.vote && v.vote.nominee === p.id ? 'nominee' : '', v.block === p.id ? 'condemned' : '', sel.includes(p.id) ? 'sel' : ''].join(' ');
    return `<button type="button" class="${cls}" data-id="${p.id}" style="--a:${a}deg" title="${esc(cleanName(p.name))}">${avatar(p.name, 44)}<span class="sn">${esc(cleanName(p.name))}</span>${p.claim ? `<span class="cl">${E.ROLES[p.claim] ? E.ROLES[p.claim].e : '💬'}</span>` : ''}${p.alive ? '' : '<span class="sk">☠️</span>'}${v.ready.includes(p.id) ? '<span class="rd">✓</span>' : ''}</button>`;
  }).join('')}<div class="clk-c">${v.phase === 'night' || v.phase === 'raven' ? '🌙' : v.phase === 'ended' ? (v.side === 'good' ? '🎉' : '😈') : '☀️'}<span id="cd">${v.left > 0 ? Math.ceil(v.left / 1000) + 's' : ''}</span></div></div>
  ${v.block ? `<p class="condemned">⚖️ Đang bị kết tội: <b>${nmOf(v, v.block)}</b> (${v.blockV} phiếu) — ai nhiều phiếu hơn sẽ thay thế.</p>` : ''}`;
  // Hành động.
  const acts = [];
  const need = me && me.need;
  if (need) {
    const label = { poison: '🧪 Đầu độc ai?', protect: '🙏 Che chở cho ai đêm nay?', kill: '😈 Giết ai đêm nay?', fortune: '🔮 Soi 2 người (chọn 2)', master: '🤵 Chọn chủ nhân cho ngày mai', raven: '🐦‍⬛ Quạ soi ai?' }[need.k] || 'Chọn người';
    acts.push(`<p class="act-t">${label}</p><p class="hint">Bấm vào người trên mặt đồng hồ để chọn (${sel.length}/${need.n}) rồi bấm Xác nhận.</p><button class="btn big pri" id="btn-confirm" ${sel.length === need.n ? '' : 'disabled'}>✓ Xác nhận</button>`);
  } else if (v.phase === 'vote' && v.vote) {
    const canVote = alive || (me && me.ghost);
    const voted = me && v.vote.v[me.id] !== undefined;
    acts.push(`<p class="act-t">🗳️ Xử tử <b>${nmOf(v, v.vote.nominee)}</b>?</p><p class="hint">${alive ? '' : 'Bạn đã chết — đây là phiếu ma duy nhất của bạn.'} Cần ${Math.ceil(v.players.filter(p => p.alive).length / 2)} phiếu đồng ý.</p>
      <div class="row-btns"><button class="btn big pri" id="btn-yes" ${canVote && !voted ? '' : 'disabled'}>👍 Đồng ý</button><button class="btn big" id="btn-no" ${canVote && !voted ? '' : 'disabled'}>👎 Không</button></div>${voted ? '<p class="hint">Đã bỏ phiếu.</p>' : ''}`);
  } else if (v.phase === 'day' && alive) {
    const claimed = me.claim;
    acts.push(`<p class="act-t">☀️ Ban ngày — bàn bạc, tự nhận vai, đề cử</p>
      <div class="claim-row"><select id="claim-role"><option value="">— Tự nhận là… —</option>${Object.entries(E.ROLES).map(([k, rr]) => `<option value="${k}">${rr.e} ${rr.n}</option>`).join('')}</select><input id="claim-text" maxlength="120" placeholder="Tin của bạn…"><button class="btn" id="btn-claim" ${claimed ? 'disabled' : ''}>Nói</button></div>
      <p class="hint">Bấm vào 1 người còn sống trên mặt đồng hồ rồi bấm Đề cử (mỗi người 1 lần/ngày).</p>
      <div class="row-btns"><button class="btn" id="btn-nom" ${sel.length === 1 ? '' : 'disabled'}>⚖️ Đề cử ${sel.length ? nmOf(v, sel[0]) : ''}</button>
      ${me.role === 'slayer' && !me.used ? `<button class="btn" id="btn-slay" ${sel.length === 1 ? '' : 'disabled'}>🏹 Bắn quỷ</button>` : ''}
      <button class="btn pri" id="btn-ready">${v.ready.includes(ui.myId) ? '↩ Chưa xong' : '✓ Xong ngày'}</button></div>`);
  } else if (v.phase === 'day' && !alive) {
    acts.push('<p class="hint">☠️ Bạn đã chết — vẫn được nói chuyện và giữ 1 phiếu ma khi có bỏ phiếu.</p>');
  } else if (v.phase === 'night' || v.phase === 'raven') {
    acts.push('<p class="hint">🌙 Đêm nay bạn không phải thức — chờ quản trò gọi người khác.</p>');
  }
  $('#acts').innerHTML = acts.join('');
  $('#msg').innerHTML = v.lastVote ? `🗳️ Lần bỏ phiếu gần nhất: ${nmOf(v, v.lastVote.nominee)} được ${v.lastVote.yes}/${v.lastVote.need} phiếu.` : '';
  $('#log').innerHTML = v.log.slice().reverse().map(L => `<li>${line(v, L)}</li>`).join('');
  // Kết thúc.
  if (v.phase === 'ended' && endShown !== v.gid + v.seq) {
    endShown = v.gid + v.seq;
    const won = me && v.winner.includes(me.id);
    const why = { saint: 'Thánh nhân bị xử tử — phe Thiện thua ngay.', mayor: 'Còn 3 người mà không xử tử ai — Thị trưởng cứu phe Thiện.' }[v.why] || '';
    ui.openModal(`<div class="end"><h2>${v.side === 'good' ? '🎉 Phe Thiện thắng!' : '😈 Phe Ác thắng!'}</h2><p>${won ? 'Bạn thắng! 🏆' : 'Bạn thua — ván sau gỡ lại nhé.'}</p>${why ? `<p>${why}</p>` : ''}<h3>Vai của mọi người</h3><ul>${v.players.map(p => `<li>${p.role ? E.ROLES[p.role].e : ''} <b>${esc(cleanName(p.name))}</b> — ${p.role ? E.ROLES[p.role].n : '?'}${p.fake ? ` (tưởng ${E.ROLES[p.fake].n})` : ''}${p.poisoned ? ' 🧪' : ''}</li>`).join('')}</ul><button class="btn big pri" id="btn-again">↻ Về phòng chờ</button></div>`, 'end');
  }
}
$('#town').addEventListener('click', e => {
  const b = e.target.closest('.seat'); if (!b || !ui.view) return;
  const id = b.dataset.id, v = ui.view, me = v.me;
  const need = me && me.need;
  if (need) {
    if (sel.includes(id)) sel = sel.filter(x => x !== id);
    else if (sel.length < need.n) sel.push(id);
    render(v, v);
  } else if (v.phase === 'day' && me && me.alive) {
    sel = sel.includes(id) ? [] : [id];
    render(v, v);
  }
});
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.view) return;
  const v = ui.view;
  if (b.id === 'btn-confirm' && ui.view.me.need) { ui.act({ type: 'pick', ids: sel }); sel = []; }
  else if (b.id === 'btn-yes') ui.act({ type: 'vote', yes: true });
  else if (b.id === 'btn-no') ui.act({ type: 'vote', yes: false });
  else if (b.id === 'btn-nom' && sel.length) { ui.act({ type: 'nominate', target: sel[0] }); sel = []; }
  else if (b.id === 'btn-slay' && sel.length) { ui.act({ type: 'slay', target: sel[0] }); sel = []; }
  else if (b.id === 'btn-ready') ui.act({ type: 'ready' });
  else if (b.id === 'btn-claim') {
    const role = $('#claim-role').value || null, text = $('#claim-text').value.trim();
    ui.act({ type: 'claim', role, text });
  }
});
$('#modal-box').addEventListener('click', e => {
  if (e.target.id === 'btn-again') { ui.closeModal(); if (ui.net) ui.net.raw.restart(); }
});
$('#btn-sound').onclick = () => { sound = !sound; ls.set('thapdongho-sound', sound ? '1' : '0'); $('#btn-sound').textContent = sound ? '🔊' : '🔇'; };
$('#btn-sound').textContent = sound ? '🔊' : '🔇';
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Đêm Tháp Đồng Hồ</h2>
  <p><b>5–12 người.</b> Một Tiểu quỷ ẩn trong thị trấn. Ai cũng có vai riêng với khả năng đặc biệt — kể cả người phe Thiện.</p>
  <p><b>🌙 Ban đêm:</b> quản trò (máy) gọi từng vai theo thứ tự: Kẻ đầu độc → Thầy tu → Quỷ giết người → Thầy bói, Người thấu cảm… xem tin riêng của mình. Người chết trong đêm được báo lúc trời sáng.</p>
  <p><b>☀️ Ban ngày:</b> cả thị trấn bàn bạc, tự nhận vai, rồi đề cử 1 người và bỏ phiếu. Đủ ≥ nửa số người sống đồng ý thì người đó bị kết tội; cuối ngày, người nhiều phiếu nhất bị xử tử.</p>
  <p><b>☠️ Người chết</b> vẫn được nói chuyện và còn <b>1 phiếu ma</b> duy nhất.</p>
  <p><b>🏆 Thắng:</b> phe Thiện thắng khi Quỷ chết. Phe Ác thắng khi chỉ còn 2 người sống. Ngoại lệ: Thánh nhân bị xử tử thì phe Thiện thua ngay; còn 3 người mà không xử tử ai thì Thị trưởng cứu phe Thiện.</p>
  <p><a href="huong-dan/">📖 Xem hướng dẫn đầy đủ →</a></p>
  <button class="btn big pri" onclick="document.getElementById('modal').classList.remove('open')">Đã hiểu</button></div>`);
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;

const ui = gameKit({ game: 'thapdongho', net: NET,
  onLobby: (info, ui2, started) => { if (!started) renderLobby(info, ui2); },
  onState: (v, prev) => { if (v) render(v, prev); else { endShown = ''; sel = []; notesN = 0; } },
  offline: h => { for (let i = 0; i < 7; i++) h.addBot({ level: 2 }); },
});
