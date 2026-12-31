// 🎨 Pha Màu — giao diện. Luật ở engine.js, bot ở bot.js,
// phòng/mạng dùng shared/net/simplenet.js (chủ phòng/máy chủ giữ
// state, khách chỉ gửi action drop/wash/lock/hint/next/timeup).
// Cả phòng (1–12 người) cùng pha một màu mẫu; view giấu công thức
// và chén người khác tới lúc lật kết quả. Sổ dán hình + Màu hôm
// nay lưu localStorage trên máy người chơi.
import {
  PAINTS, MODES, MAX_DROPS, STICKERS, DEFAULT_OPTS, CHOICES, optOk,
  createGame, applyAction, viewFor, actors, mixColor, rgbCss, scoreMix, dailyColors,
} from './engine.js?v=1';
import { botAction, botDelay, BOT_NAMES } from './bot.js?v=1';
import { GUIDE_HTML } from './guide.js?v=1';
import * as Snd from './sound.js?v=1';
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { gameKit, $, esc, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { toast as tip, confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet({
  game: 'phamau', min: 1, max: 12, maxSeats: 12, allowLocal: false,
  minMsg: 'Pha Màu chơi 1–12 người: pha một mình, thêm máy, hoặc mời bạn vào phòng pha cùng.',
  defaults: DEFAULT_OPTS, optOk,
  create: createGame, apply: applyAction, view: viewFor, actors, bot: botAction, botDelay,
  botNames: BOT_NAMES,
});

/* ---------- sổ dán hình (localStorage) ---------- */
const STICKER_KEY = 'gumballz-phamau-stickers';
const loadStickers = () => {
  try { const a = JSON.parse(localStorage.getItem(STICKER_KEY) || '[]'); return Array.isArray(a) ? a : []; }
  catch (e) { return []; }
};
function saveStickers(list) {
  const merged = [...new Set([...loadStickers(), ...list])].filter(x => STICKERS.includes(x));
  try { localStorage.setItem(STICKER_KEY, JSON.stringify(merged)); } catch (e) {}
  drawStickerCount();
  return merged;
}
function drawStickerCount() {
  const el = $('#sticker-count');
  if (el) el.textContent = `(${loadStickers().length}/${STICKERS.length})`;
}
drawStickerCount();
$('#btn-stickers').onclick = () => {
  const got = loadStickers();
  ui.openModal(`<h2>📒 Sổ dán hình</h2>
    <p class="note">Pha giống từ <b>90%</b> một vòng là được dán hình của vòng đó. Đã sưu tầm <b>${got.length}/${STICKERS.length}</b> bạn!</p>
    <div class="pm-stickers">${STICKERS.map(x => `<div class="pm-sticker ${got.includes(x) ? 'got' : 'miss'}">${got.includes(x) ? x : '❔'}</div>`).join('')}</div>
    <div class="btns"><button class="btn big pri" id="m-close">Đóng</button></div>`);
  $('#m-close').onclick = ui.closeModal;
};

/* ---------- màu hôm nay (solo, localStorage theo ngày) ---------- */
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
$('#btn-daily').onclick = () => {
  const date = todayStr();
  const colors = dailyColors(date);
  const KEY = 'gumballz-phamau-daily-' + date;
  let store = { attempts: colors.map(() => []) };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && Array.isArray(raw.attempts)) store = raw;
  } catch (e) {}
  let idx = colors.findIndex((c, i) => (store.attempts[i] || []).length < 3);
  if (idx < 0) idx = colors.length;
  let bowl = [0, 0, 0, 0, 0];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  function draw() {
    if (idx >= colors.length) {
      const rows = colors.map((c, i) => {
        const best = Math.max(...store.attempts[i]);
        return `<div class="pm-daily-row"><span class="sw" style="background:${rgbCss(c.rgb)}"></span><span>Màu ${i + 1} · ${esc(c.name)}<br><small>công thức: ${recipeText(c.recipe)}</small></span><span style="margin-left:auto">⭐ ${best}%</span></div>`;
      }).join('');
      const total = colors.reduce((n, c, i) => n + Math.max(...store.attempts[i]), 0);
      ui.openModal(`<h2>📅 Màu hôm nay — xong!</h2><p class="note">5 màu chung đề hôm nay, tổng điểm cao nhất <b>${total}/500</b>. Mai lại có 5 màu mới nhé!</p>${rows}<div class="btns"><button class="btn big pri" id="m-close">Đóng</button></div>`);
      $('#m-close').onclick = ui.closeModal;
      return;
    }
    const c = colors[idx];
    const used = (store.attempts[idx] || []).length;
    const best = used ? Math.max(...store.attempts[idx]) : null;
    ui.openModal(`<h2>📅 Màu hôm nay ${idx + 1}/5</h2>
      <p class="note">Không giới hạn giờ · lượt ${used + 1}/3${best != null ? ` · cao nhất ${best}%` : ''} · công thức chỉ mở ở lượt cuối.</p>
      <div class="pm-stage" style="margin-bottom:8px">
        <figure class="pm-side"><div class="pm-swatch" style="background:${rgbCss(c.rgb)};height:130px"><span>🎯</span></div><figcaption>Màu mẫu</figcaption></figure>
        <div class="pm-vs">🆚</div>
        <figure class="pm-side"><div class="pm-swatch" style="background:${rgbCss(mixColor(bowl))};height:130px"><span>🥣</span></div><figcaption>Chén của bạn · ${bowl.reduce((a, b) => a + b, 0)}/${MAX_DROPS} giọt</figcaption></figure>
      </div>
      <div class="pm-jars" id="daily-jars">${PAINTS.map((p, i) => jarHtml(p, i, bowl[i], false)).join('')}</div>
      <div class="btns">
        <button class="btn" id="d-wash">🚿 Rửa chén</button>
        <button class="btn big pri" id="d-lock">✅ Chốt lượt ${used + 1}</button>
        <button class="btn" id="m-close">Đóng</button>
      </div>`);
    $('#m-close').onclick = ui.closeModal;
    $('#d-wash').onclick = () => { bowl = [0, 0, 0, 0, 0]; Snd.wash(); draw(); };
    $('#daily-jars').addEventListener('click', e => {
      const minus = e.target.closest('[data-minus]');
      const jar = e.target.closest('[data-jar]');
      if (minus) { const i = +minus.dataset.minus; if (bowl[i] > 0) { bowl[i]--; Snd.undrop(); draw(); } return; }
      if (jar) {
        const i = +jar.dataset.jar;
        if (bowl.reduce((a, b) => a + b, 0) >= MAX_DROPS) { tip(`Chén tối đa ${MAX_DROPS} giọt.`); return; }
        bowl[i]++; Snd.drop(i); draw();
      }
    });
    $('#d-lock').onclick = () => {
      const score = scoreMix(bowl, c.recipe);
      store.attempts[idx] = [...(store.attempts[idx] || []), score];
      save();
      Snd.reveal(score);
      const last = store.attempts[idx].length >= 3;
      if (score >= 90) saveStickers([STICKERS[idx % STICKERS.length]]);
      tip(`🎨 Lượt này giống ${score}%${last ? ' · công thức: ' + recipeText(c.recipe) : ''}`);
      bowl = [0, 0, 0, 0, 0];
      if (last) idx++;
      draw();
    };
  }
  draw();
};
const recipeText = recipe => recipe.map((v, i) => v ? `${v} ${PAINTS[i].name.toLowerCase()}` : '').filter(Boolean).join(' + ') || 'không giọt nào';
function jarHtml(p, i, cnt, disabled) {
  return `<div class="pm-jar" data-jar="${i}">
    <button type="button" class="paint-btn" data-add="${i}" aria-label="Nhỏ giọt ${esc(p.name)}" ${disabled ? 'disabled' : ''}><span class="paint" style="background:${rgbCss(p.rgb)}"></span><span class="nm">${esc(p.name)}</span></button>
    <span class="row"><button type="button" class="minus" data-minus="${i}" aria-label="Bớt giọt ${esc(p.name)}" ${disabled || !cnt ? 'disabled' : ''}>−</button><span class="cnt">${cnt}</span></span>
  </div>`;
}

/* ---------- chế độ chơi (màn hình chính) ---------- */
let mode = 'solo';
let playerCount = 4;
try {
  const c = +localStorage.getItem('gumballz-phamau-count');
  if ([2, 4, 6, 8, 12].includes(c)) playerCount = c;
} catch (e) {}
const modeBtns = [...document.querySelectorAll('[data-mode]')];
const countBtns = [...document.querySelectorAll('#count-seg [data-count]')];
function drawCount() {
  countBtns.forEach(b => { b.classList.toggle('on', +b.dataset.count === playerCount); b.setAttribute('aria-pressed', +b.dataset.count === playerCount); });
}
countBtns.forEach(b => b.addEventListener('click', () => {
  playerCount = +b.dataset.count; drawCount();
  try { localStorage.setItem('gumballz-phamau-count', String(playerCount)); } catch (e) {}
  setMode(mode);
}));
function setMode(m) {
  mode = m;
  modeBtns.forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-pressed', b.dataset.mode === m); });
  $('#count-box').style.display = (m === 'ai-easy' || m === 'ai-hard') ? '' : 'none';
  $('#local-box').style.display = m === 'online' ? 'none' : '';
  $('#online-box').style.display = m === 'online' ? '' : 'none';
  $('#btn-start').textContent = m === 'solo' ? '🎨 Pha màu một mình'
    : m === 'ai-easy' ? `🤖 Pha với máy Dễ (${playerCount} người)` : `🧠 Pha với máy Khó (${playerCount} người)`;
  try { localStorage.setItem('gumballz-phamau-mode', m); } catch (e) {}
}
modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
drawCount();
try {
  const sm = localStorage.getItem('gumballz-phamau-mode');
  if (['solo', 'ai-easy', 'ai-hard', 'online'].includes(sm)) setMode(sm); else setMode('solo');
} catch (e) { setMode('solo'); }

/* ---------- phòng chờ ---------- */
const MODE_LABEL = { look: '👀 Nhìn mẫu', name: '👂 Nghe tên', memory: '🧠 Nhớ màu', blind: '🙈 Pha mù', hint: '💬 Gợi ý' };
function renderLobby(info, ui2) {
  const n = info.players.length;
  $('#pcount').textContent = `${n}/12 người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected ? '' : 'off'}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ` <small>· máy ${p.level === 'easy' ? 'Dễ' : 'Khó'}</small>` : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui2.isHost && p.id !== 'host' ? `<button class="x" data-rm="${p.id}" aria-label="Mời ${esc(p.name)} ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = !ui2.isHost || mode === 'solo' ? '' : (n < 12
    ? `<div class="row-btns"><button class="btn" id="btn-addbot-easy">🤖 Thêm máy Dễ</button><button class="btn" id="btn-addbot-hard">🧠 Thêm máy Khó</button></div>`
    : '');
  const o = info.opts || DEFAULT_OPTS, dis = ui2.isHost ? '' : 'disabled';
  const seg = (key, labels) => `<div class="seg">${CHOICES[key].map(v => { const hintLocked = key === 'mode' && v === 'hint' && n < 2; return `<button type="button" data-opt="${key}" data-v="${v}" aria-pressed="${String(o[key]) === v}" ${dis || hintLocked ? 'disabled' : ''}${hintLocked ? ' title="Gợi ý cần ít nhất 2 người (thêm máy hoặc mời bạn)"' : ''}>${labels[v]}${hintLocked ? ' 🔒' : ''}</button>`; }).join('')}</div>`;
  $('#opts').innerHTML = `
    <div class="opt"><b>🎭 Chế độ pha</b>${seg('mode', MODE_LABEL)}<small>${n < 2 ? '💬 Gợi ý cần ít nhất 2 người — thêm máy hoặc mời bạn vào phòng mới chọn được. ' : ''}Cả phòng pha cùng một màu mẫu mỗi vòng.</small></div>
    <div class="opt"><b>🔁 Số vòng</b>${seg('rounds', { 3: '3 vòng', 5: '5 vòng', 8: '8 vòng' })}</div>
    <div class="opt"><b>⏱️ Giờ mỗi vòng</b>${seg('seconds', { 30: '30 giây', 60: '60 giây', 90: '90 giây' })}</div>`;
  $('#btn-start-online').style.display = ui2.isHost ? '' : 'none';
  $('#btn-start-online').disabled = n < 1 || n > 12 || (o.mode === 'hint' && n < 2);
  $('#btn-start-online').title = o.mode === 'hint' && n < 2 ? 'Chế độ Gợi ý cần ít nhất 2 người' : '';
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
let hintBarKey = '';
let timeupSentFor = '';
const nameOf = (v, pid) => cleanName(((v.players || []).find(p => p.id === pid) || {}).name || '…');
const fmtTime = ms => {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
};
function render(v, prev) {
  cur = v;
  if (!v) { endShownFor = ''; revealShownFor = ''; return; }
  const you = v.you;
  $('#round-label').textContent = `Vòng ${v.round}/${v.roundsTotal}`;
  $('#mode-label').textContent = MODE_LABEL[v.opts.mode] || v.opts.mode;
  const left = v.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = v.phase === 'ended' ? '🏁 Xong' : v.phase === 'reveal' ? '🔎 Lật kết quả' : `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', v.phase === 'mixing' && left < 10000);
  $('#score').textContent = you ? `⭐ ${you.total} điểm` : '👀 Đang xem';
  /* thanh gợi ý / tên màu */
  const hintKey = [v.gid, v.round, v.hintText || '', you && you.hinter ? 'hinter' : '', v.phase].join(':');
  if (hintKey !== hintBarKey) {
    hintBarKey = hintKey;
    const bar = $('#hintbar');
    if (v.opts.mode === 'hint' && v.phase === 'mixing') {
      if (you && you.hinter && !v.hintText) {
        bar.innerHTML = `💬 Bạn thấy màu mẫu — gợi ý 1–3 chữ (không nói tên màu): <input id="hint-input" maxlength="30" placeholder="vd: trời chiều" style="font:inherit;padding:6px 10px;border:3px solid #2a2340;border-radius:12px"> <button class="btn" id="btn-hint-send" type="button">Gửi gợi ý</button>`;
        const send = () => {
          const text = $('#hint-input').value.trim();
          if (!text) { tip('Gõ gợi ý 1–3 chữ nhé.'); return; }
          ui.act({ type: 'hint', text });
        };
        $('#btn-hint-send').onclick = send;
        $('#hint-input').addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
      } else if (v.hintText) {
        bar.textContent = `💬 Gợi ý của ${nameOf(v, v.hinterId)}: “${v.hintText}”`;
      } else {
        bar.textContent = `💬 Đang chờ ${nameOf(v, v.hinterId)} gợi ý…`;
      }
    } else if (v.opts.mode === 'name' && v.phase === 'mixing') {
      bar.textContent = `👂 Màu mẫu tên là: ${v.targetName || '…'}`;
    } else if (v.opts.mode === 'blind' && you && v.phase === 'mixing') {
      bar.textContent = `🙈 Pha mù — lần thử ${Math.min(3, you.triesUsed + 1)}/3, tính lần giống nhất`;
    } else if (v.opts.mode === 'memory' && v.phase === 'mixing') {
      bar.textContent = '🧠 Nhớ màu mẫu nhé — sắp giấu rồi!';
    } else bar.textContent = '';
  }
  /* mẫu + chén */
  const targetEl = $('#target-swatch');
  const memoryHidden = v.targetShowUntil && Date.now() >= v.targetShowUntil && v.phase === 'mixing';
  if (v.targetRgb && !memoryHidden) {
    targetEl.style.background = rgbCss(v.targetRgb);
    targetEl.classList.remove('hidden-color');
    $('#target-face').textContent = '🎯';
    $('#target-label').textContent = v.phase === 'reveal' || v.phase === 'ended'
      ? `Màu mẫu · ${v.reveal ? v.reveal.targetName : ''}` : 'Màu mẫu';
  } else {
    targetEl.style.background = '';
    targetEl.classList.add('hidden-color');
    $('#target-face').textContent = v.opts.mode === 'name' ? '👂' : v.opts.mode === 'hint' ? '💬' : '🙈';
    $('#target-label').textContent = v.opts.mode === 'name' ? `Tên màu: ${v.targetName || '…'}`
      : memoryHidden ? 'Màu mẫu đã giấu' : 'Màu mẫu bí mật';
  }
  const bowlEl = $('#bowl-swatch');
  if (you && you.bowlRgb) {
    bowlEl.style.background = rgbCss(you.bowlRgb);
    bowlEl.classList.remove('hidden-color');
    $('#bowl-face').textContent = you.locked ? '✅' : '🥣';
  } else {
    bowlEl.style.background = '';
    bowlEl.classList.add('hidden-color');
    $('#bowl-face').textContent = you ? '🙈' : '👀';
  }
  $('#bowl-label').textContent = you
    ? (you.hinter ? 'Bạn là người gợi ý vòng này' : `Chén của bạn · ${you.drops}/${MAX_DROPS} giọt${you.locked ? ' · đã chốt ✅' : ''}`)
    : 'Bạn đang xem';
  /* hũ sơn */
  const canMix = v.phase === 'mixing' && you && !you.locked && !you.resigned && !you.hinter;
  $('#jars').innerHTML = PAINTS.map((p, i) => jarHtml(p, i, you ? you.bowl[i] : 0, !canMix)).join('');
  $('#btn-wash').disabled = !canMix || !you.drops;
  $('#btn-lock').disabled = !canMix;
  $('#btn-lock').textContent = v.opts.mode === 'blind' && you
    ? `✅ Chốt lần thử ${Math.min(3, you.triesUsed + 1)}/3` : '✅ Chốt màu';
  $('#btn-resign').disabled = !(v.phase === 'mixing' && you && !you.resigned);
  /* người chơi */
  const sorted = [...v.players].sort((a, b) => b.total - a.total);
  $('#players').innerHTML = v.players.length > 1 ? sorted.map(p => `
    <div class="pm-player ${p.id === v.me ? 'me' : ''} ${p.resigned ? 'out' : ''}">
      <span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' 🤖' : ''}${p.id === v.me ? ' (bạn)' : ''}${p.hinter ? ' 💬 gợi ý' : ''}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}</span>
      <span>${p.resigned ? '🏳️ xin thua' : p.locked ? '✅ đã chốt' : v.phase === 'mixing' ? '🎨 đang pha…' : ''}</span>
      <span>⭐ ${p.total}</span>
    </div>`).join('') : '';
  $('#log').innerHTML = v.log.slice().reverse().map(l => `<div class="${l.kind || ''}">${esc(l.text)}</div>`).join('');
  /* dán hình mới */
  if (you && you.stickers.length) saveStickers(you.stickers);
  /* lật kết quả từng vòng */
  if (v.phase === 'reveal' && v.reveal) {
    const key = v.gid + ':reveal:' + v.round;
    if (revealShownFor !== key) {
      revealShownFor = key;
      const myRow = v.reveal.rows.find(r => r.id === v.me);
      if (myRow) Snd.reveal(myRow.score);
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
  if (!cur || cur.phase !== 'mixing') return;
  const left = cur.deadline - Date.now();
  const timer = $('#timer');
  timer.textContent = `⏱️ ${fmtTime(left)}`;
  timer.classList.toggle('low', left < 10000);
  if (cur.targetShowUntil && Date.now() >= cur.targetShowUntil) render(cur, cur);
  if (left <= 0 && timeupSentFor !== cur.gid + ':' + cur.round && !cur.spec) {
    timeupSentFor = cur.gid + ':' + cur.round;
    ui.act({ type: 'timeup' });
  }
}, 250);

/* ---------- hộp lật kết quả / kết thúc ---------- */
function showReveal(v) {
  const r = v.reveal;
  const rows = r.rows.slice().sort((a, b) => b.score - a.score).map(row => `
    <div class="pm-reveal-cell">
      <div class="sw" style="background:${rgbCss(row.rgb)}"></div>
      <div>${esc(nameOf(v, row.id))}${row.id === v.me ? ' (bạn)' : ''}${row.hinter ? ' 💬' : ''}</div>
      <div>${row.score}% · ⭐ ${row.total}${row.sticker ? ' · dán ' + row.sticker : ''}</div>
      <small>${row.hinter ? 'điểm trung bình cả bàn' : recipeText(row.bowl)}${row.tries.length ? ` · thử: ${row.tries.join(', ')}%` : ''}</small>
    </div>`).join('');
  const last = v.round >= v.roundsTotal;
  ui.openModal(`<h2>🔎 Vòng ${r.round} — màu mẫu là ${esc(r.targetName)}</h2>
    <div class="pm-stage" style="margin-bottom:4px"><figure class="pm-side"><div class="pm-swatch" style="background:${rgbCss(r.targetRgb)};height:110px"><span>🎯</span></div><figcaption>Màu mẫu</figcaption></figure></div>
    <div class="pm-recipe">${r.recipe.map((cnt, i) => cnt ? `<i style="background:${rgbCss(PAINTS[i].rgb)};${i === 2 || i === 4 || i === 0 ? 'color:#fff' : ''}">${cnt} ${PAINTS[i].name.toLowerCase()}</i>` : '').join('')}</div>
    <div class="pm-reveal-grid">${rows}</div>
    <div class="btns"><button class="btn big pri" id="m-next">${last ? '🏁 Xem kết quả chung cuộc' : '▶ Vòng tiếp theo'}</button></div>`, 'lock');
  $('#m-next').onclick = () => { ui.closeModal(); ui.act({ type: 'next' }); };
}
function showEnd(v) {
  const iWon = (v.winnerIds || []).includes(v.me);
  const solo = v.players.length === 1;
  const title = iWon
    ? (solo ? '🎉 Pha xong! Tinh mắt lắm!' : '👑 Bạn thắng — tinh mắt nhất bàn!')
    : v.winnerIds && v.winnerIds.length
      ? `🏁 ${v.winnerIds.map(id => esc(nameOf(v, id))).join(', ')} thắng!`
      : '🏁 Ván kết thúc';
  const rows = [...v.players].sort((a, b) => b.total - a.total).map(p => {
    const sum = v.final && v.final.summary[p.id];
    return `<tr><td style="text-align:left">${esc(cleanName(p.name))}${(v.winnerIds || []).includes(p.id) ? ' 👑' : ''}${p.id === v.me ? ' (bạn)' : ''}</td><td>${sum ? sum.roundScores.join(' · ') : ''}</td><td>⭐ ${p.total}</td><td>${p.stickers.join(' ') || '—'}</td></tr>`;
  }).join('');
  const body = `<table style="width:100%;border-collapse:collapse;font-size:14px;text-align:center"><tr><th style="text-align:left">Người chơi</th><th>Điểm từng vòng</th><th>Tổng</th><th>Dán hình</th></tr>${rows}</table>
    <p class="note">${iWon ? 'Thắng +10 xu, chơi 1 ván +2 xu (tổng +12 xu) — đã ghi vào ví của bạn.' : 'Chơi 1 ván +2 xu.'} Sổ dán hình: ${loadStickers().length}/${STICKERS.length} bạn.</p>`;
  const btns = ui.isHost
    ? `<button class="btn big pri" id="m-again">🔁 Ván mới</button><button class="btn" id="m-lobby">Về phòng chờ</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`
    : `<button class="btn big pri" id="m-close">Đóng</button><button class="btn" id="m-home">🏠 Về trang chủ</button>`;
  ui.openModal(`<h2>${title}</h2>${body}<div class="btns">${btns}</div>`, 'lock');
  const again = $('#m-again'); if (again) again.onclick = () => { ui.closeModal(); ui.net.raw.start(); };
  const lobby = $('#m-lobby'); if (lobby) lobby.onclick = () => { ui.closeModal(); ui.net.raw.restart(); };
  const home = $('#m-home'); if (home) home.onclick = () => { ui.closeModal(); ui.leave(); };
  const close = $('#m-close'); if (close) close.onclick = ui.closeModal;
}

/* ---------- chạm hũ sơn ---------- */
$('#jars').addEventListener('click', e => {
  if (!cur || cur.phase !== 'mixing' || !cur.you || cur.you.locked || cur.you.hinter) return;
  const minus = e.target.closest('[data-minus]');
  const jar = e.target.closest('[data-jar]');
  if (minus) {
    const i = +minus.dataset.minus;
    if (cur.you.bowl[i] > 0) { Snd.undrop(); ui.act({ type: 'drop', paint: i, delta: -1 }); }
    return;
  }
  if (jar) {
    const i = +jar.dataset.jar;
    if (cur.you.drops >= MAX_DROPS) { tip(`Chén tối đa ${MAX_DROPS} giọt — bớt hoặc rửa chén nhé.`); return; }
    Snd.drop(i);
    ui.act({ type: 'drop', paint: i, delta: 1 });
  }
});
$('#btn-wash').addEventListener('click', () => { Snd.wash(); ui.act({ type: 'wash' }); });
$('#btn-lock').addEventListener('click', () => { Snd.lock(); ui.act({ type: 'lock' }); });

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
$('#btn-resign').onclick = async () => {
  const v = cur;
  if (!v || v.phase === 'ended') return;
  const r = await confirmBox('Nhận thua ván này? Điểm các vòng sau tính 0.', { title: '🏳️ Xin thua', ok: 'Xin thua', cancel: 'Chơi tiếp', danger: true });
  if (r) ui.act({ type: 'resign' });
};
const drawSound = () => { $('#btn-sound').textContent = Snd.isSoundOn() ? '🔊' : '🔇'; }; drawSound();
$('#btn-sound').onclick = () => { Snd.setSound(!Snd.isSoundOn()); drawSound(); };

const ui = gameKit({
  game: 'phamau', net: NET,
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
