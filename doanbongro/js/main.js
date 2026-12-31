// 🏀 Đoán Bóng Rổ — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action guess/giveup/next/timeup). Cả phòng
// (1–16 người) đua đoán cùng một nhân vật; view giấu đáp án và
// lượt đoán người khác tới lúc lật kết quả. Nhân vật hôm nay chơi
// solo trong hộp thoại, lưu localStorage.
import {
  ATTRS, ROSTER, MAX_GUESSES, DEFAULT_OPTS, CHOICES, optOk,
  createGame, applyAction, viewFor, actors, searchRoster, findEntry, normName,
} from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'doanbongro', min: 1, max: 16, maxSeats: 16, allowLocal: false,
  minMsg: 'Đoán Bóng Rổ chơi 1–16 người: đoán một mình, thêm máy, hoặc mời bạn vào phòng đua đoán.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

const attrSummary = e => ATTRS.map(a => e[a.key]).join(' · ');
const SYMBOL = { eq: '=', up: '↑', down: '↓', ne: '≠' };
function tableHtml(guesses) {
  if (!guesses.length) return '<p class="gd-empty">Chưa đoán lượt nào — gõ tên ở trên để bắt đầu phá án! 🕵️</p>';
  const head = `<tr><th class="nm">Nhân vật</th>${ATTRS.map(a => `<th>${esc(a.label)}</th>`).join('')}</tr>`;
  const rows = guesses.map((g, i) => `<tr class="${g.correct ? 'correct' : ''} ${i === guesses.length - 1 ? 'latest' : ''}">
    <td class="nm">${g.correct ? '🎉 ' : ''}${esc(g.name)}</td>
    ${g.feedback.map(f => `<td class="fb ${f.result}${f.close ? ' close' : ''}"><span class="v">${esc(String(f.value))}</span><span class="s">${SYMBOL[f.result]}</span></td>`).join('')}
  </tr>`).join('');
  return `<table class="gd-table"><thead>${head}</thead><tbody>${rows}</tbody></table>`;
}
function targetCard(t) {
  return `<div class="gd-target"><div class="gd-target-name">🎉 ${esc(t.name)}</div>
    <div class="gd-target-attrs">${ATTRS.map(a => `<span><b>${esc(a.label)}:</b> ${esc(String(t[a.key]))}</span>`).join('')}</div></div>`;
}

/* ---------- danh sách nhân vật ---------- */
function openRoster() {
  ui.openModal(`<h2>📋 Danh sách 60 cầu thủ</h2>
    <p class="note">Toàn bộ nhân vật tự chế của GumballZ. Tìm theo tên rồi đối chiếu thuộc tính với gợi ý bạn đã nhận.</p>
    <input id="roster-q" placeholder="Tìm tên…" autocomplete="off" style="width:100%;font:inherit;padding:9px 12px;border:3px solid #2a2340;border-radius:12px;box-sizing:border-box">
    <div class="gd-tablewrap" id="roster-list" style="margin-top:10px"></div>
    <div class="btns"><button class="btn big pri" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
  const draw = () => {
    const q = normName($('#roster-q').value);
    const list = ROSTER.filter(e => !q || normName(e.name).includes(q) || normName(attrSummary(e)).includes(q));
    $('#roster-list').innerHTML = `<table class="gd-table"><thead><tr><th class="nm">Nhân vật</th>${ATTRS.map(a => `<th>${esc(a.label)}</th>`).join('')}</tr></thead>
      <tbody>${list.map(e => `<tr><td class="nm">${esc(e.name)}</td>${ATTRS.map(a => `<td>${esc(String(e[a.key]))}</td>`).join('')}</tr>`).join('')}</tbody></table>
      <p class="note">${list.length}/${ROSTER.length} nhân vật</p>`;
  };
  $('#roster-q').addEventListener('input', draw);
  draw();
}
$('#btn-roster-home').onclick = openRoster;
$('#btn-roster').onclick = openRoster;

/* ---------- nhân vật hôm nay (solo, localStorage) ---------- */
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
$('#btn-daily').onclick = () => {
  const date = todayStr();
  const KEY = 'gumballz-doanbongro-daily-' + date;
  let saved = [];
  try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(a)) saved = a; } catch (e) {}
  const s = createGame([{ id: 'me', name: 'Bạn' }], { daily: date, seed: 1, now: 0, seconds: '240' });
  for (const name of saved) applyAction(s, 'me', { type: 'guess', name, now: 1000 });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s.prog.me.guesses.map(g => g.name))); } catch (e) {} };
  function draw() {
    const v = viewFor(s, 'me');
    const done = v.you.done;
    const share = v.you.guesses.map(g => g.feedback.map(f => f.result === 'eq' ? '🟩' : f.close ? '🟨' : '⬛').join('')).join('\n');
    ui.openModal(`<h2>📅 Cầu thủ hôm nay — ${date.split('-').reverse().join('/')}</h2>
      <p class="note">Chung đề cả web hôm nay · ${done ? (v.you.solved ? `đoán ra ở lượt ${v.you.solvedIn}/${MAX_GUESSES} 🎉` : 'chưa đoán ra 😵') : `còn ${v.you.guessesLeft} lượt · còn ${v.you.candidatesLeft} ứng viên khớp gợi ý`}.</p>
      ${done && v.target ? targetCard(v.target) : ''}
      ${done ? '' : `<div class="gd-guessbox"><div class="gd-search"><input id="d-input" placeholder="Gõ tên nhân vật…" autocomplete="off"><div class="gd-suggest" id="d-suggest" style="display:none"></div></div><button class="btn big pri" id="d-guess" type="button">🕵️ Đoán</button></div>`}
      <div class="gd-tablewrap">${tableHtml(v.you.guesses)}</div>
      <div class="btns">
        ${done ? '<button class="btn" id="d-share">📋 Sao chép kết quả</button>' : '<button class="btn" id="d-roster">📋 Danh sách</button>'}
        <button class="btn big pri" id="m-close">Đóng</button>
      </div>`);
    $('#m-close').onclick = ui.closeModal;
    const rosterBtn = $('#d-roster'); if (rosterBtn) rosterBtn.onclick = openRoster;
    const shareBtn = $('#d-share');
    if (shareBtn) shareBtn.onclick = async () => {
      const text = `🏀 Cầu thủ hôm nay ${date.split('-').reverse().join('/')} — ${v.you.solved ? v.you.solvedIn : 'X'}/${MAX_GUESSES}\n${share}\nhttps://gumballzgames.vercel.app/doanbongro/`;
      try { await navigator.clipboard.writeText(text); tip('Đã sao chép kết quả! 📋'); }
      catch (e) { tip(text); }
    };
    if (!done) {
      const input = $('#d-input'), box = $('#d-suggest');
      const guessed = new Set(v.you.guesses.map(g => g.name));
      const suggest = () => {
        const list = searchRoster(input.value, 8).filter(e => !guessed.has(e.name));
        box.innerHTML = list.map(e => `<button type="button" data-name="${esc(e.name)}"><b>${esc(e.name)}</b><small>${esc(attrSummary(e))}</small></button>`).join('');
        box.style.display = list.length ? '' : 'none';
      };
      input.addEventListener('input', suggest);
      input.addEventListener('focus', suggest);
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-name]'); if (!b) return;
        guess(b.dataset.name);
      });
      const guess = name => {
        const r = applyAction(s, 'me', { type: 'guess', name, now: 1000 });
        if (!r.ok) { tip(r.reason); return; }
        save();
        if (r.correct) Snd.correct(); else Snd.wrong();
        draw();
      };
      $('#d-guess').onclick = () => {
        const exact = findEntry(input.value);
        if (exact) guess(exact.name);
        else {
          const first = searchRoster(input.value, 1)[0];
          if (first && input.value.trim()) guess(first.name);
          else tip('Gõ tên rồi chọn gợi ý nhé.');
        }
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter') $('#d-guess').click(); });
      setTimeout(() => input.focus(), 50);
    }
  }
  draw();
};

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'solo';
let playerCount = 4;
try {
  const c = +localStorage.getItem('gumballz-doanbongro-count');
  if ([2, 4, 8, 12, 16].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-doanbongro-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'solo' ? '🏀 Đoán một mình'
    : m === 'ai-easy' ? `🤖 Đua với máy Dễ (${playerCount} người)` : `🧠 Đua với máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-doanbongro-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-doanbongro-mode');
  if (['solo', 'ai-easy', 'ai-hard', 'online'].includes(sm)) setMode(sm); else setMode('solo');
} catch (e) { setMode('solo'); }

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/16 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost || mode === 'solo' ? '' : (n < 16
    ? `<div class="row-btns"><button class="btn" id="btn-addbot-easy">🤖 Thêm máy Dễ</button><button class="btn" id="btn-addbot-hard">🧠 Thêm máy Khó</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  const seg = (key, labels) => `<div class="seg">${CHOICES[key].map(v => `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}" ${dis}>${labels[v]}</button>`).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🔁 Số vòng</b>${seg('rounds', { 1: '1 vòng', 3: '3 vòng', 5: '5 vòng' })}<small>Mỗi vòng một nhân vật bí ẩn mới, cả phòng đua đoán.</small></div>
    <div class="opt"><b>⏱️ Giờ mỗi vòng</b>${seg('seconds', { 90: '90 giây', 150: '150 giây', 240: '240 giây' })}</div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 1 || n > 16;
  $('#wait-msg').style.display = ui2.isHost ? 'none' : '';
  $('#wait-msg').textContent = 'Đang chờ chủ phòng bắt đầu…';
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
let revealShownFor = '';
let timeupSentFor = '';
let lastGuessCount = -1;
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const fmtTime = ms => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};
function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; revealShownFor = ''; lastGuessCount = -1; return; }
  const you = v.you;
  $('#round-label').textContent = `Vòng ${v.round}/${v.roundsTotal}`;
  $('#left-label').textContent = you
    ? (you.solved ? `🎉 Đúng ở lượt ${you.solvedIn}` : you.done ? '🏁 Đã xong vòng' : `🎯 Còn ${you.guessesLeft} lượt · ${you.candidatesLeft} ứng viên`)
    : '👀 Đang xem';
  const left = v.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = v.phase === 'ended' ? '🏁 Xong' : v.phase === 'reveal' ? '🔎 Lật kết quả' : `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', v.phase === 'guessing' && left < 15000);
  $('#score').textContent = you ? `⭐ ${you.total} điểm` : '👀 Đang xem';
  $('#mystery').innerHTML = v.target
    ? `🔎 Đáp án: <b>${esc(v.target.name)}</b>`
    : you && you.solved ? '🎉 Bạn đoán ra rồi! Chờ cả phòng xong để lật kết quả…'
    : you && you.done ? '🏁 Bạn đã xong vòng này. Chờ cả phòng…'
    : '❓ Cầu thủ bí ẩn đang chờ bạn phá án…';
  const canGuess = v.phase === 'guessing' && you && !you.done;
  $('#guess-input').disabled = !canGuess;
  $('#btn-guess').disabled = !canGuess;
  $('#btn-giveup').disabled = !canGuess;
  if (!canGuess) $('#suggest').style.display = 'none';
  $('#tablewrap').innerHTML = you ? tableHtml(you.guesses) : '<p class="gd-empty">Bạn đang xem ván này.</p>';
  if (you && you.guesses.length !== lastGuessCount) {
    if (lastGuessCount >= 0 && you.guesses.length > lastGuessCount) {
      const g = you.guesses[you.guesses.length - 1];
      if (g.correct) Snd.correct(); else Snd.wrong();
      $('#guess-input').value = '';
    }
    lastGuessCount = you.guesses.length;
  }
  const sorted = [...v.players].sort((a, b) => b.total - a.total);
  $('#players').innerHTML = v.players.length > 1 ? sorted.map(p => `
    <div class="gd-player ${p.id === v.me ? 'me' : ''} ${p.done && !p.solved ? 'out' : ''}">
      <span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}</span>
      <span>${p.solved ? `🎉 đúng lượt ${p.solvedIn}` : p.gaveUp ? '🏳️ bỏ cuộc' : p.done ? '😵 hết lượt' : `🕵️ đã đoán ${p.guessesUsed}/${v.maxGuesses}`}</span>
      <span>⭐ ${p.total}</span>
    </div>`).join('') : '';
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  if (v.phase === 'reveal' && v.reveal) {
    const key = v.gid + ':reveal:' + v.round;
    if (revealShownFor !== key) {
      revealShownFor = key;
      Snd.reveal();
      showReveal(v);
    }
  }
  if (v.phase === 'ended') {
    const key = v.gid + ':end';
    if (endShownFor !== key) {
      endShownFor = key;
      showEnd(v);
      if ((v.winnerIds || []).includes(v.me)) Snd.winJingle();
      else if (prev && prev.phase !== 'ended') Snd.lose();
    }
  }
}
setInterval(() => {
  if (!cur || cur.phase !== 'guessing') return;
  const left = cur.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', left < 15000);
  if (left <= 0 && timeupSentFor !== cur.gid + ':' + cur.round && !cur.spec) {
    timeupSentFor = cur.gid + ':' + cur.round;
    ui.act({ type: 'timeup' });
  }
}, 250);

/* ---------- hộp lật kết quả / kết thúc ---------- */
function showReveal(v) {
  const r = v.reveal;
  const rows = r.rows.slice().sort((a, b) => b.points - a.points).map(row => `
    <div class="gd-reveal-row">
      <span class="nm">${esc(nameOf(v, row.id))}${row.id === v.me ? ' (bạn)' : ''}${row.first ? ' ⚡ đầu tiên' : ''}</span>
      <span>${row.solved ? `🎉 đúng lượt ${row.solvedIn}` : row.gaveUp ? '🏳️ bỏ cuộc' : `😵 ${row.guesses.length} lượt chưa ra`}</span>
      <span>+${row.points} · ⭐ ${row.total}</span>
    </div>`).join('');
  const last = v.round >= v.roundsTotal;
  ui.openModal(`<h2>🔎 Vòng ${r.round} — đáp án là…</h2>
    ${targetCard(r.target)}
    <div class="gd-reveal-rows">${rows}</div>
    <div class="btns"><button class="btn big pri" id="m-next">${last ? '🏁 Xem kết quả chung cuộc' : '▶ Vòng tiếp theo'}</button></div>`, 'lock');
  $('#m-next').onclick = () => { ui.closeModal(); ui.act({ type: 'next' }); };
}
function showEnd(v) {
  const iWon = (v.winnerIds || []).includes(v.me);
  const solo = v.players.length === 1;
  const title = iWon
    ? (solo ? '🎉 Phá án xong! Thám tử giỏi!' : '👑 Bạn thắng — phá án nhanh nhất bàn!')
    : v.winnerIds && v.winnerIds.length
      ? `🏁 ${v.winnerIds.map(id => esc(nameOf(v, id))).join(', ')} thắng!`
      : '🏁 Ván kết thúc';
  const rows = [...v.players].sort((a, b) => b.total - a.total).map(p => {
    const sum = v.final && v.final.summary[p.id];
    return `<tr><td style="text-align:left">${esc(cleanName(p.name))}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>${sum ? sum.roundScores.join(' · ') : ''}</td><td>${sum ? `${sum.solved}/${sum.rounds} vòng` : ''}</td><td>⭐ ${p.total}</td></tr>`;
  }).join('');
  const body = `<table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Điểm từng vòng</th><th>Đoán ra</th><th>Tổng</th></tr>${rows}</table>
    <p class="note">${iWon ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'}</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- ô đoán + gợi ý ---------- */
const guessInput = $('#guess-input');
const suggestBox = $('#suggest');
function drawSuggest() {
  if (!cur || !cur.you || cur.you.done || cur.phase !== 'guessing') { suggestBox.style.display = 'none'; return; }
  const guessed = new Set(cur.you.guesses.map(g => g.name));
  const list = searchRoster(guessInput.value, 8).filter(e => !guessed.has(e.name));
  suggestBox.innerHTML = list.map(e => `<button type="button" data-name="${esc(e.name)}"><b>${esc(e.name)}</b><small>${esc(attrSummary(e))}</small></button>`).join('');
  suggestBox.style.display = list.length ? '' : 'none';
}
guessInput.addEventListener('input', drawSuggest);
guessInput.addEventListener('focus', drawSuggest);
guessInput.addEventListener('blur', () => setTimeout(() => { suggestBox.style.display = 'none'; }, 200));
suggestBox.addEventListener('click', e => {
  const b = e.target.closest('[data-name]');
  if (!b) return;
  Snd.tick();
  suggestBox.style.display = 'none';
  ui.act({ type: 'guess', name: b.dataset.name });
});
function submitGuess() {
  const exact = findEntry(guessInput.value);
  if (exact) { ui.act({ type: 'guess', name: exact.name }); return; }
  const first = searchRoster(guessInput.value, 1)[0];
  if (first && guessInput.value.trim()) ui.act({ type: 'guess', name: first.name });
  else tip('Gõ tên rồi chọn gợi ý nhé.');
}
$('#btn-guess').addEventListener('click', submitGuess);
guessInput.addEventListener('keydown', e => { if (e.key === 'Enter') submitGuess(); });

/* ---------- nút phụ ---------- */
function openGuide() { ui.openModal(GUIDE_HTML); const c = $('#m-close'); if (c) c.onclick = ui.closeModal; }
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
$('#btn-log').onclick = () => {
  const v = cur, log = v ? v.log.slice().reverse() : [];
  ui.openModal(`<h2>📜 Nhật ký ván chơi</h2>${log.length ? `<ul class="logl">${log.map(l => `<li class="${l.kind || ''}">${esc(l.text)}</li>`).join('')}</ul>` : '<p style="text-align:center;color:var(--muted)">Chưa có gì.</p>'}<div class="btns"><button class="btn" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};
$('#btn-new').onclick = () => {
  if (!cur) return;
  if (!ui.isHost) { tip('Chỉ chủ phòng mở ván mới được.'); return; }
  ui.net.raw.start();
};
$('#btn-giveup').onclick = async () => {
  const v = cur;
  if (!v || v.phase !== 'guessing' || !v.you || v.you.done) return;
  const r = await confirmBox('Bỏ cuộc vòng này? Bạn được 0 điểm vòng và đáp án hiện khi cả phòng xong.', { title: '🏳️ Bỏ cuộc', ok: 'Bỏ cuộc', cancel: 'Đoán tiếp', danger: true });
  if (r) ui.act({ type: 'giveup' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'doanbongro', net: NET,
  offline: h => {
    if (mode === 'ai-easy' || mode === 'ai-hard') {
      for (let i = 0; i < playerCount - 1; i++) h.addBot({ level: mode === 'ai-easy' ? 'easy' : 'hard' });
    }
  },
  onLobby: (info, u, started) => { if (!started) renderLobby(info, u); },
  onState: (v, prev) => { render(v, prev); },
});

$('#btn-leave').onclick = async () => {
  const r = await confirmBox(ui.isHost ? 'Bạn là chủ phòng: rời đi là cả phòng giải tán.' : 'Bạn có thể vào lại bằng mã phòng.', { title: 'Rời ván?', ok: 'Rời ván', cancel: 'Ở lại', danger: true });
  if (r) { ui.leave(); setTimeout(() => { location.href = '../'; }, 250); }
};
