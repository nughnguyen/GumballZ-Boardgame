// ❄️ Trại Mùa Đông — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (máy chủ giữ state,
// khách chỉ gửi action scavenge/build/defend/share/contribute/
// pass/vote/next/resign). View giấu bài + mục tiêu + thân phận
// người khác và loại lá đóng góp tới lúc mở bài.
import {
  ITEMS, OBJECTIVES, TRAITOR_OBJECTIVE, DEFAULT_OPTS, CHOICES, optOk,
  createGame, applyAction, viewFor, actors,
} from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'traimuadong', min: 2, max: 6, maxSeats: 6, allowLocal: false,
  minMsg: 'Trại Mùa Đông chơi 2–6 người: thêm máy hoặc mời bạn vào trại.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'ai-hard';
let playerCount = 4;
try {
  const c = +localStorage.getItem('gumballz-traimuadong-count');
  if ([2, 3, 4, 5, 6].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-traimuadong-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = m === 'online' ? 'none' : '';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = `❄️ Vào trại với máy ${m === 'ai-easy' ? 'Dễ' : 'Khó'} (${playerCount} người)`;
  try { localStorage.setItem('gumballz-traimuadong-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-traimuadong-mode');
  setMode(['ai-easy', 'ai-hard', 'online'].includes(sm) ? sm : 'ai-hard');
} catch (e) { setMode('ai-hard'); }

/* ---------- phòng chờ ---------- */
const TRAITOR_LABEL = { maybe: '🎭 Có thể có', always: '🎭 Chắc chắn có', never: '🤝 Không có' };
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/6 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost ? '' : (n < 6
    ? `<div class="row-btns"><button class="btn" id="btn-addbot-easy">🤖 Thêm máy Dễ</button><button class="btn" id="btn-addbot-hard">🧠 Thêm máy Khó</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  const seg = (key, labels) => `<div class="seg">${CHOICES[key].map(v => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}" ${dis}>${labels[v]}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>❄️ Số vòng mùa đông</b>${seg('rounds', { 4: '4 vòng', 6: '6 vòng', 8: '8 vòng' })}</div>
    <div class="opt"><b>🎭 Kẻ phản bội</b>${seg('traitor', TRAITOR_LABEL)}<small>Trại 2 người luôn thuần hợp tác, không kẻ phản bội.</small></div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 2 || n > 6;
  $('#wait-msg').style.display = ui2.isHost ? 'none' : '';
  $('#wait-msg').textContent = n < 2 ? 'Cần ít nhất 2 người trong trại — chờ thêm bạn hoặc chủ phòng thêm máy…' : 'Đang chờ chủ phòng bắt đầu…';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net) return;
  const h = ui.net.raw;
  if (!h) return;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot-easy') h.addBot({ level: 'easy' });
  else if (b.id === 'btn-addbot-hard') h.addBot({ level: 'hard' });
  else if (b.dataset.opt) h.setOpt(b.dataset.opt, b.dataset.v);
});
$('#btn-start-online').onclick = () => ui.isHost && ui.net.raw.start();
$('#btn-start').onclick = () => { ui.startHost(true); };

/* ---------- trạng thái hiển thị ---------- */
let cur = null;
let endShownFor = '';
let reportShownFor = '';
let selDie = 0;      /* xúc xắc đang chọn (chỉ số trong you.dice) */
let selCard = null;  /* lá đang chọn trên tay */
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const DICE_FACE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

function render(v) {
  cur = v;
  if (!v) { endShownFor = ''; reportShownFor = ''; return; }
  const you = v.you;
  const myTurn = v.phase === 'action' && v.turn === v.me && you && !you.exiled && !you.resigned;
  if (you && selDie >= you.dice.length) selDie = Math.max(0, you.dice.length - 1);
  if (you && selCard != null && selCard >= you.hand.length) selCard = null;

  $('#hud').innerHTML = `
    <span class="tmd-stat">❄️ Vòng ${v.round}/${v.roundsTotal}</span>
    <span class="tmd-stat ${v.morale <= 2 ? 'bad' : ''}">❤️ Tinh thần ${v.morale}</span>
    <span class="tmd-stat ${v.food <= 1 ? 'bad' : ''}">🍞 Lương thực ${v.food}</span>
    <span class="tmd-stat">🧱 Hàng rào ${v.barricade}</span>
    <span class="tmd-stat">⚔️ Đã hạ ${v.killsThisRound}</span>
    <span class="tmd-stat ${v.pressure > v.barricade + v.killsThisRound ? 'bad' : ''}">🧟 Áp lực ${v.pressure}</span>`;
  const c = v.crisis;
  $('#crisis').innerHTML = c ? `
    <b>${c.icon} Khủng hoảng: ${esc(c.name)}</b> — ${esc(c.text)}
    <br>Cần <b>${v.crisisNeed} lá ${ITEMS[c.need].icon} ${ITEMS[c.need].name}</b> góp úp · đã góp <b>${v.contributionsCount} lá</b>${you && you.contributed ? ' · bạn đã góp ✅' : ''}
    ${v.report && v.phase !== 'action' ? `<br>${v.report.crisisOk ? '✅' : '❌'} Mở bài: ${v.report.contributed.map(x => ITEMS[x].icon).join(' ') || 'không lá nào'} — ${v.report.good}/${v.report.need} đúng loại${v.report.bad ? `, ${v.report.bad} lá sai 🎭` : ''}.` : ''}` : '';

  if (you) {
    const obj = you.isTraitor ? TRAITOR_OBJECTIVE : OBJECTIVES[you.objective];
    $('#objective').innerHTML = `<b>${obj.icon} Mục tiêu bí mật của bạn: ${esc(obj.name)}</b> — ${esc(obj.desc)}
      <span class="tmd-prog">${you.isTraitor ? `phá hoại ${you.sabotage}/3` : `tiến độ ${Math.min(you.progress, you.goal)}/${you.goal}${you.objectiveDone ? ' ✅ xong!' : ''}`}</span>`;
    $('#objective').classList.toggle('traitor', !!you.isTraitor);
  } else {
    $('#objective').innerHTML = '👀 Bạn đang xem trại này.';
    $('#objective').classList.remove('traitor');
  }

  $('#players').innerHTML = v.players.map(p => `
    <div class="tmd-player ${p.id === v.me ? 'me' : ''} ${p.exiled || p.resigned ? 'out' : ''} ${v.turn === p.id && v.phase === 'action' ? 'turn' : ''}">
      <span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}</span>
      <span>${p.exiled ? '🚪 bị trục xuất' : p.resigned ? '🏳️ bỏ trại' : `🃏 ${p.handCount} lá · 🎲 ${p.dice.map(d => DICE_FACE[d]).join(' ') || '—'}${p.contributed ? ' · 🙌 đã góp' : ''}`}</span>
      <span class="sub">🔎${p.stats.scavenges} 🧱${p.stats.builds} ⚔️${p.stats.kills} 🤲${p.stats.shares} 🙌${p.stats.contribRounds}${p.objective && p.id !== v.me ? ` · ${p.isTraitor ? '🎭 kẻ phản bội' : OBJECTIVES[p.objective].icon + ' ' + OBJECTIVES[p.objective].name}` : ''}</span>
    </div>`).join('');

  /* thanh lượt + hành động */
  const bar = $('#turnbar');
  const acts = $('#actions');
  if (v.phase === 'action') {
    bar.textContent = myTurn
      ? `🎲 Lượt của bạn! Chọn xúc xắc rồi chọn việc${you.dice.length ? '' : ' — hết xúc xắc, kết thúc lượt nhé'}.`
      : `⏳ Đang chờ ${nameOf(v, v.turn)} hành động…`;
    if (myTurn) {
      const dieVal = you.dice[selDie];
      acts.innerHTML = `
        <div class="tmd-dice">${you.dice.map((d, i) => `<button type="button" class="tmd-die ${i === selDie ? 'on' : ''}" data-die="${i}" aria-label="Xúc xắc ${d}">${DICE_FACE[d]}<small>${d}</small></button>`).join('') || '<span class="note">Hết xúc xắc</span>'}</div>
        <div class="tmd-btns">
          <button type="button" class="btn" data-act="scavenge" ${dieVal ? '' : 'disabled'}>🔎 Lục đồ</button>
          <button type="button" class="btn" data-act="build" ${dieVal ? '' : 'disabled'}>🧱 Xây rào${dieVal >= 4 ? ' +2' : ' +1'}</button>
          <button type="button" class="btn" data-act="defend" ${dieVal ? '' : 'disabled'}>⚔️ Chống zombie${dieVal >= 5 ? ' ×2' : ''}</button>
          <button type="button" class="btn" data-act="share" ${dieVal ? '' : 'disabled'}>🤲 Chia sẻ${selCard != null ? ' lá đã chọn' : dieVal >= 5 ? ' (nấu ăn +❤️)' : ' (pha trà)'}</button>
          <button type="button" class="btn" data-act="contribute" ${you.contributed || selCard == null ? 'disabled' : ''}>🙌 Góp úp lá đã chọn</button>
          <button type="button" class="btn pri" data-act="pass">⏭️ Kết thúc lượt</button>
        </div>
        <p class="note">Chạm lá trên tay để chọn lá góp úp / chia sẻ. Đưa lá cho bạn: chọn lá rồi chạm tên người đó ở danh sách trên.</p>`;
    } else acts.innerHTML = '';
  } else if (v.phase === 'vote') {
    const iVoted = v.players.find(p => p.id === v.me)?.voted;
    bar.textContent = you && !you.exiled && !you.resigned && !iVoted
      ? '🗳️ Bỏ phiếu trục xuất: chạm vào người đáng ngờ nhất, hoặc bỏ qua.'
      : `🗳️ Đang bỏ phiếu… (${v.votesCast}/${v.players.filter(p => !p.exiled && !p.resigned).length} phiếu)`;
    acts.innerHTML = you && !you.exiled && !you.resigned && !iVoted
      ? `<div class="tmd-btns">${v.players.filter(p => p.id !== v.me && !p.exiled && !p.resigned)
          .map(p => `<button type="button" class="btn" data-vote="${p.id}">🚪 Đuổi ${esc(cleanName(p.name))}</button>`).join('')}
          <button type="button" class="btn pri" data-vote="">🤝 Không đuổi ai</button></div>`
      : '';
  } else if (v.phase === 'report') {
    bar.textContent = '📋 Báo cáo vòng — xem kết quả rồi sang vòng mới.';
    acts.innerHTML = you && !you.exiled && !you.resigned
      ? `<div class="tmd-btns"><button type="button" class="btn big pri" data-act="next">${v.round >= v.roundsTotal ? '🏁 Xem kết quả chung cuộc' : '▶ Vòng tiếp theo'}</button></div>`
      : '';
    const key = v.gid + ':report:' + v.round;
    if (reportShownFor !== key && v.report) {
      reportShownFor = key;
      Snd.report(v.report.crisisOk && v.report.breach === 0);
      showReport(v);
    }
  } else {
    bar.textContent = v.phase === 'ended' ? '🏁 Ván kết thúc' : '';
    acts.innerHTML = '';
  }

  /* bài trên tay */
  $('#hand').innerHTML = you ? `
    <div class="tmd-hand-title">🃏 Bài của bạn (${you.hand.length} lá)${myTurn ? ' — chạm để chọn' : ''}</div>
    <div class="tmd-cards">${you.hand.map((card, i) => `
      <button type="button" class="tmd-card ${i === selCard ? 'on' : ''} ${c && card === c.need ? 'need' : ''}" data-card="${i}" ${myTurn ? '' : 'disabled'}>
        <span class="ic">${ITEMS[card].icon}</span><span>${ITEMS[card].name}</span>${c && card === c.need ? '<small>khủng hoảng cần</small>' : ''}
      </button>`).join('') || '<span class="note">Tay trống — lục đồ để kiếm lá nhé.</span>'}</div>` : '';

  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');

  if (v.phase === 'ended') {
    const key = v.gid + ':end';
    if (endShownFor !== key) {
      endShownFor = key;
      showEnd(v);
      if ((v.winnerIds || []).includes(v.me)) Snd.winJingle(); else Snd.lose();
    }
  }
}

function showReport(v) {
  const r = v.report;
  if (!r) return;
  const cards = r.contributed.map(card => `${ITEMS[card].icon}`).join(' ') || 'không lá nào';
  ui.openModal(`<h2>📋 Báo cáo vòng ${r.round}</h2>
    <ul class="rules-mini">
      <li>${r.crisisOk ? '✅' : '❌'} Khủng hoảng: mở bài ${cards} — <b>${r.good}/${r.need}</b> lá đúng loại${r.bad ? `, ${r.bad} lá sai loại 🎭` : ''}.</li>
      <li>${r.breach ? `🧟 Zombie lọt lưới ${r.breach} con (áp lực ${r.pressure} > phòng thủ ${r.defense}).` : `🛡️ Hàng rào giữ vững (phòng thủ ${r.defense} ≥ áp lực ${r.pressure}).`}</li>
      <li>🍞 Lương thực: ăn ${r.foodNeed}, kho còn ${r.foodAfter}. ❤️ Tinh thần: ${r.moraleBefore} → <b>${r.moraleAfter}</b>.</li>
      ${r.exiledId ? `<li>${r.exiledWasTraitor ? '🎭' : '😢'} ${esc(nameOf(v, r.exiledId))} bị trục xuất${r.exiledWasTraitor ? ' — đúng kẻ phản bội!' : ' oan…'}</li>` : ''}
    </ul>
    <div class="btns"><button class="btn big pri" id="m-close">Đã rõ</button></div>`);
  $('#m-close').onclick = ui.closeModal;
}
function showEnd(v) {
  const iWon = (v.winnerIds || []).includes(v.me);
  const title = v.endReason === 'morale'
    ? (iWon ? '🎭 Trại sụp — bạn thắng với vai kẻ phản bội!' : '💀 Trại tan rã giữa mùa đông…')
    : (iWon ? '🌅 Trại sống sót — bạn thắng!' : '🌅 Trại sống sót qua mùa đông!');
  const rows = v.players.map(p => {
    const sum = v.final && v.final.summary[p.id];
    const obj = sum ? (sum.isTraitor ? TRAITOR_OBJECTIVE : OBJECTIVES[sum.objective]) : null;
    return `<tr><td style="text-align:left">${esc(cleanName(p.name))}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td>
      <td>${obj ? `${obj.icon} ${esc(obj.name)}` : '—'}</td>
      <td>${sum ? (sum.isTraitor ? `phá hoại ${sum.sabotage}` : sum.objectiveDone ? '✅ xong' : `${sum.progress} tiến độ`) : ''}${sum && sum.exiled ? ' · bị đuổi' : ''}</td></tr>`;
  }).join('');
  const body = `<table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center">
      <tr><th style="text-align:left">Người chơi</th><th>Mục tiêu bí mật</th><th>Kết quả</th></tr>${rows}</table>
    <p class="note">❤️ Tinh thần cuối: ${v.morale} · 🍞 kho còn ${v.food}. ${iWon ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- chạm hành động ---------- */
$('#actions').addEventListener('click', e => {
  const dieBtn = e.target.closest('[data-die]');
  if (dieBtn) { selDie = +dieBtn.dataset.die; render(cur); return; }
  const voteBtn = e.target.closest('[data-vote]');
  if (voteBtn) { Snd.vote(); ui.act({ type: 'vote', target: voteBtn.dataset.vote || null }); return; }
  const b = e.target.closest('[data-act]');
  if (!b || !cur || !cur.you) return;
  const act = b.dataset.act;
  if (act === 'next') { ui.closeModal(); ui.act({ type: 'next' }); return; }
  if (act === 'pass') { selCard = null; ui.act({ type: 'pass' }); return; }
  if (act === 'contribute') {
    if (selCard == null) { tip('Chọn một lá trên tay trước nhé.'); return; }
    Snd.share(); ui.act({ type: 'contribute', card: selCard }); selCard = null; return;
  }
  if (act === 'share') {
    Snd.share();
    ui.act({ type: 'share', die: selDie, card: selCard });
    selCard = null; return;
  }
  if (act === 'scavenge') Snd.scavenge();
  if (act === 'build') Snd.build();
  if (act === 'defend') Snd.defend();
  ui.act({ type: act, die: selDie });
});
$('#hand').addEventListener('click', e => {
  const b = e.target.closest('[data-card]');
  if (!b) return;
  const i = +b.dataset.card;
  selCard = selCard === i ? null : i;
  render(cur);
});
/* đưa lá cho bạn: chạm vào dòng người chơi khi đang chọn lá + lượt mình */
$('#players').addEventListener('click', e => {
  if (!cur || cur.phase !== 'action' || cur.turn !== cur.me || selCard == null) return;
  const row = e.target.closest('.tmd-player');
  if (!row) return;
  const idx = [...$('#players').children].indexOf(row);
  const target = cur.players[idx];
  if (!target || target.id === cur.me || target.exiled || target.resigned) return;
  Snd.share();
  ui.act({ type: 'share', die: selDie, card: selCard, target: target.id });
  selCard = null;
});

/* ---------- nút phụ ---------- */
function openGuide() { ui.openModal(GUIDE_HTML); const c = $('#m-close'); if (c) c.onclick = ui.closeModal; }
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
$('#btn-log').onclick = () => {
  const v = cur, log = v ? v.log.slice().reverse() : [];
  ui.openModal(`<h2>📜 Nhật ký trại</h2>${log.length ? `<ul class="logl">${log.map(l => `<li class="${l.kind || ''}">${esc(l.text)}</li>`).join('')}</ul>` : '<p style="text-align:center;color:var(--muted)">Chưa có gì.</p>'}<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};
$('#btn-new').onclick = () => {
  if (!cur) return;
  if (!ui.isHost) { tip('Chỉ chủ phòng mở ván mới được.'); return; }
  ui.net.raw.start();
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'traimuadong', net: NET,
  offline: h => {
    for (let i = 0; i < playerCount - 1; i++) h.addBot({ level: mode === 'ai-easy' ? 'easy' : 'hard' });
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: v => { render(v); },
});

$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ phòng: rời đi là cả phòng giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời ván?', ok: 'Rời ván', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
