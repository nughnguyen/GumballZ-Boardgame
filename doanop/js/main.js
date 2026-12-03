// 🏴‍☠️ Đoán One Piece (Onepiecedle) – giao diện. Luật ở engine.js, dữ liệu nhân vật ở data.js / media.js, đề hôm nay ở daily.js, phòng/mạng dùng shared/net/simplenet.js.
// Ảnh chân dung KHÔNG kèm theo (bản quyền) – giao diện dùng ô chữ cái đầu, poster Truy nã vẽ bằng CSS.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { START, dayAns } from './daily.js?v=1';
import { vnDay, dayNo, drawCard, shareText, history } from './daily-ui.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const MODES = E.MODES;
const DG = mode => 'dop-' + mode; /* mỗi chế độ một bảng điểm riêng – đề hôm nay theo chế độ, như dn-<pack> của Đoán Nhạc */
const DPN = mode => MODES[mode] || mode;

/* 📖 mốc truyện của mình (ls 'dop-mk'): Hết Wano 1057 / Mới nhất 99999 – chỉ đổi thông tin hiện ra, đề hôm nay vẫn chung cả web */
const mk = () => { const v = +(ls.get('dop-mk') || E.MK_NEW); return E.mkOk(v) ? v : E.MK_NEW; };
const setMk = v => { ls.set('dop-mk', String(v)); drawMkBtn(); };
function drawMkBtn() { const b = $('#btn-mk-home'); if (b) b.textContent = '📖 ' + E.mkLabel(mk()); }
drawMkBtn();
$('#btn-mk-home').onclick = () => setMk(mk() === E.MK_NEW ? E.MK_ALL[0] : E.MK_NEW);

/* ---------- phòng chờ ---------- */
function renderLobby(info, ui) {
  const o = info.opts, dis = ui.isHost ? '' : 'disabled', seg = (k, list) => `<div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${info.players.length} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected === false ? 'off' : ''}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${ui.isHost && p.id !== 'host' ? `<button class="chip" data-rm="${p.id}" aria-label="Mời ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = ui.isHost && info.players.length < NET.MAX ? '<div class="row-btns"><button class="btn" id="btn-addbot">+ Thêm máy</button></div>' : '';
  $('#opts').innerHTML = `<div class="opt"><b>🏴‍☠️ Chế độ</b>${seg('mode', Object.entries(MODES).map(([k, n]) => [k, n]))}</div>
    <div class="opt"><b>📖 Mốc truyện</b>${seg('mk', E.MK.map(([n, v]) => [v, n]))}</div>
    <div class="opt"><b>🔁 Số vòng</b>${seg('rounds', [[3, '3'], [5, '5'], [10, '10']])}</div>
    <div class="opt"><b>⏱️ Thời gian mỗi vòng</b>${seg('time', [[90, '90 giây'], [180, '180 giây'], [0, 'Không giới hạn']])}</div>
    <div class="opt"><b>🤖 Mức của máy</b>${seg('bot', [[1, 'Dễ'], [2, 'Vừa'], [3, 'Khó']])}</div>`;
  $('#btn-start').style.display = ui.isHost ? '' : 'none';
  $('#wait-msg').style.display = ui.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot();
  else if (b.dataset.opt) { const k = b.dataset.opt, v = (k === 'mode') ? b.dataset.v : +b.dataset.v; h.setOpt(k, v); try { ls.set('dop-opts', JSON.stringify({ ...h.opts, [k]: v })); } catch (x) {} }
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start({ day: '' });

// ---------- ván chơi ----------
let skew = 0, toSent = '', shown = '';
const left = v => v.deadline ? (v.deadline - (Date.now() + skew)) / 1000 : null;
const ini = c => `<span class="ini" aria-hidden="true">${esc(E.CH[c][0].trim()[0] || '?')}</span>`;
const ARROW = { ru: ' ⬆️', rd: ' ⬇️' };
const clsOf = code => code === 'g' ? 'g' : code === 'y' ? 'y' : 'r';
/* hàng ô so sánh Cổ điển: tên đoán + 8 ô thuộc tính (màu + mũi tên ở cột số / arc) */
function clRow(c, fb, mkv) {
  return `<tr><td class="nm">${ini(c)}<span>${esc(E.CH[c][0])}</span></td>${E.COLS.slice(1).map(([, t], j) => {
    const code = fb[j + 1] || 'r';
    return `<td class="${clsOf(code)}" title="${esc(E.cellText(c, t, mkv) + (ARROW[code] || ''))}">${esc(E.cellText(c, t, mkv))}${ARROW[code] || ''}</td>`;
  }).join('')}</tr>`;
}
const clTable = (g, fb, mkv) => g.length ? `<div class="tbl-wrap"><table class="dn-table"><thead><tr>${E.COLS.map(([n]) => `<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${g.map((c, i) => clRow(c, fb[i], mkv)).join('')}</tbody></table></div>` : '';
/* chế độ khác: tên đã đoán thành chip (sai = đỏ gạch ngang, đúng = xanh), mới nhất đầu */
const chips = g => g.length ? `<ul class="dn-chips">${g.map((c, i) => [c, g._fb[i]]).reverse().map(([c, f]) => `<li class="${f === 'g' ? 'ok' : 'no'}">${ini(c)}<span>${esc(E.CH[c][0])}</span></li>`).join('')}</ul>` : '';
const LEGEND = '<p class="dn-legend"><span><i class="g"></i>Trùng hết</span><span><i class="y"></i>Một phần</span><span><i class="r"></i>Không trùng</span><span>⬆️⬇️ đáp án cao hơn / thấp hơn</span></p>';
/* thẻ đề theo chế độ (không lộ tên đáp án) */
function promptCard(v) {
  const mode = v.opts.mode, q = v.q, mkv = v.opts.mk || E.MK_NEW;
  if (mode === 'cl') return `<div class="dn-card dn-cl"><p>Đoán nhân vật One Piece bí ẩn – mỗi lần đoán lật ra một hàng so sánh.</p>${LEGEND}<p class="mk-note">Mốc truyện: <b>${esc(E.mkLabel(mkv))}</b> – thông tin hiện đúng như ở mốc này.</p></div>`;
  if (mode === 'df') {
    const hint = q.lv >= 1 && q.ty ? `<p>💡 Loại trái: <b>${esc(q.ty.join(', '))}</b></p>` : '';
    const ch = q.lv >= 2 && q.ch ? `<p>💡 Trái này lộ ra ở chương <b>${q.ch}</b>.</p>` : '';
    return `<div class="dn-card dn-df"><small>🍎 AI ĂN TRÁI NÀY?</small><h2>${esc(q.fr)}</h2><p>${esc(q.vi || '')}</p>${hint}${ch}<p class="mk-note">Sai 5 lần lộ loại trái · sai 10 lần lộ chương xuất hiện.</p></div>`;
  }
  if (mode === 'wp') {
    const bty = q.bty != null ? `<p class="wp-bty">💰 Truy nã: <b>${esc(E.fmtBounty(q.bty))}</b> Berry</p>` : `<p class="mk-note">💰 Sai ${E.WP_BTY - (v.me ? v.me.g.length - (v.me.ok ? 1 : 0) : 0)} lần nữa lộ tiền truy nã.</p>`;
    return `<div class="dn-card dn-wp"><div class="op-wp" role="img" aria-label="Poster truy nã"><b class="op-wt">WANTED</b><div class="op-wp-in" style="transform:scale(${q.z})"><span class="op-q">?</span></div><span class="op-wp-sub">DEAD OR ALIVE</span></div>${bty}<p class="mk-note">🔍 Mỗi lần sai ảnh lùi ra một chút.</p></div>`;
  }
  const n = q.emo.length, N = E.EMO_N;
  return `<div class="dn-card dn-emoc"><small>Nhân vật nào đây? · ${n}/${N} emoji</small><ol class="dn-emo">${Array.from({ length: N }, (_, i) => i < n ? `<li>${q.emo[i]}</li>` : `<li class="hid">❓</li>`).join('')}</ol><p class="mk-note">Mỗi lần đoán sai lộ thêm 1 emoji.</p></div>`;
}
/* thẻ đáp án khi lật */
function ansCard(v) {
  const a = v.ans ? v.ans.c : -1, mkv = v.opts.mk || E.MK_NEW;
  if (a < 0) return '';
  const c = E.CH[a];
  return `<div class="rv"><small class="dk">${v.opts.mode === 'df' ? 'NGƯỜI ĂN TRÁI NÀY LÀ' : v.opts.mode === 'wp' ? 'POSTER NÀY LÀ' : v.opts.mode === 'emo' ? 'NHÂN VẬT NÀY LÀ' : 'NHÂN VẬT BÍ ẨN LÀ'}</small>
    <h2>${ini(a)} ${esc(c[0])}</h2><p>${esc(E.affAt(a, mkv))} · ${esc(E.GENDER[c[2]] || '')} · ${esc(c[8])} · ra mắt: ${esc(c[9])}</p>
    <p>🍎 ${esc(E.fmtDf(E.dfAt(a, mkv)))} · Haki: ${esc(E.fmtHaki(E.hakiAt(a, mkv)))} · 💰 ${esc(E.fmtBounty(E.bountyAt(a, mkv)))} · 📏 ${esc(E.fmtHeight(E.heightAt(a, mkv)))}</p></div>`;
}
function render(v, prev) {
  skew = (v.now || Date.now()) - Date.now();
  const me = v.players.find(p => p.id === ui.myId);
  const mode = v.opts.mode;
  $('#round').textContent = v.opts.day ? `${DPN(mode)} hôm nay · #${dayNo(v.opts.day, START)}` : v.phase === 'ended' ? '🏁 Hết ván' : v.i < 0 ? 'Chuẩn bị…' : `Vòng ${v.i + 1}/${v.total} · ${DPN(mode)}`;
  $('#myscore').innerHTML = v.opts.day ? '' : me ? `<b>${me.pts}</b> điểm` : '<small>đang xem</small>';
  $('#board').innerHTML = v.players.length > 1 ? v.players.slice().sort((a, b) => b.pts - a.pts).map(p => `<div class="pl${p.done ? ' done' : ''}" data-pid="${p.id}">${avatar(p.name, 28)}<span>${esc(cleanName(p.name))}</span><b>${p.pts}</b>${p.last ? `<i>${p.last.ok ? `✅ ${p.last.n} lần` : '❌'}</i>` : v.phase === 'q' ? `<i>${p.done ? '✔' : p.solved ? '✅' : `🎯 ${p.n}/${E.MAX_TRY}`}</i>` : ''}</div>`).join('') : '';
  const st = $('#stage'), acts = $('#acts'), key = `${v.gid}|${v.i}|${v.phase}|${v.me ? v.me.g.length + ':' + v.me.done : ''}|${v.q ? JSON.stringify(v.q) : ''}`;
  if (v.opts.day && (v.phase === 'rev' || v.phase === 'ended')) { if (shown !== 'day|' + v.gid) { shown = 'day|' + v.gid; renderDay(v, prev); } return; }
  if (v.phase === 'ended') {
    if (shown !== key) {
      const w = v.players.filter(p => v.winners.includes(p.id));
      st.innerHTML = `<div class="endc"><h2>${v.players.length > 1 && w.length ? `🏆 ${w.map(p => esc(cleanName(p.name))).join(', ')} thắng!` : `🏁 Bạn đoán đúng ${me ? me.ok : 0}/${v.total} vòng`}</h2>${me ? `<p>Bạn được <b>${me.pts}</b> điểm</p>` : ''}<ol class="songs">${v.list.map(a => `<li>${ini(a.c)}<b>${esc(E.CH[a.c][0])}</b> <small>${esc(E.affAt(a.c, v.opts.mk || E.MK_NEW))}</small></li>`).join('')}</ol></div>`;
      acts.innerHTML = ui.isHost ? '<button class="btn big pri" data-a="again">🔁 Chơi lại</button><button class="btn" data-a="lobby">Về phòng chờ</button>' : '<p class="wait">Chờ chủ phòng mở ván mới…</p>';
    }
    shown = key; return;
  }
  if (v.phase === 'intro') { st.innerHTML = `<div class="intro"><h2>🏴‍☠️ Chuẩn bị đoán!</h2><p>${esc(DPN(mode))} · tối đa ${E.MAX_TRY} lần đoán mỗi vòng</p><b id="cd"></b></div>`; acts.innerHTML = ''; shown = key; return; }
  if (shown === key) return;
  const rev = v.phase === 'rev', m = v.me;
  if (rev) {
    const val = dayVal(m);
    st.innerHTML = `${ansCard(v)}${m ? `<p class="res ${m.ok ? 'ok' : 'no'}">${m.ok ? `✅ Đoán ra sau ${m.g.length} lần!` : `❌ Hết ${E.MAX_TRY} lần rồi`}${me && me.last && me.last.p ? ` · +${me.last.p} điểm` : ''}</p>` : ''}`;
    const last = v.i + 1 >= v.total;
    acts.innerHTML = `<div class="row"><button class="btn" data-a="sshare">📤 Chia sẻ</button>${v.opts.free ? `<button class="btn pri nx" data-a="fnext">Đề mới ▶</button>` : ui.isHost ? `<button class="btn pri nx" data-a="next">${last ? '🏁 Kết quả' : 'Tiếp ▶'}</button>` : ''}</div>${!v.opts.free && !ui.isHost ? '<p class="wait">Chờ chủ phòng sang vòng tiếp…</p>' : ''}`;
  } else {
    const done = m && m.done;
    const g = m ? m.g : [], fb = m ? m.fb : [];
    const g2 = g.map(x => x); g2._fb = fb;
    st.innerHTML = `${promptCard(v)}${mode === 'cl' ? clTable(g, fb, v.opts.mk || E.MK_NEW) : chips(g2)}`;
    acts.innerHTML = done ? `<p class="res ${m.ok ? 'ok' : 'no'}">${m.ok ? `✅ Đoán ra sau ${m.g.length} lần!` : `🏳️ Chịu vòng này (${m.g.length}/${E.MAX_TRY} lần)`}</p>${v.players.length > 1 ? '<p class="wait">Chờ mọi người…</p>' : ''}`
      : m ? `<form class="gf" id="gf" autocomplete="off"><div class="sw"><span class="sic" aria-hidden="true">🔍</span><input id="gin" maxlength="80" placeholder="Biết ai đây? Gõ tên nhân vật…" enterkeyhint="send" spellcheck="false" aria-label="Tên nhân vật" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="sug"><ul class="sug" id="sug" role="listbox" hidden></ul></div>
        <div class="sb"><button class="btn give" type="button" data-a="give" title="Chịu thua vòng này">🏳️ Chịu</button><button class="btn pri send" type="submit">Đoán</button></div></form><p class="tries-left">Còn <b>${E.triesLeft(m.g.length)}</b> lần đoán · gõ không dấu cũng được</p>` : '<p class="wait">Đang xem…</p>';
    if (prev && (prev.i !== v.i || prev.phase !== 'q')) setTimeout(() => $('#gin') && $('#gin').focus({ preventScroll: true }), 50);
  }
  shown = key;
}
/* gợi ý tên nhân vật (thay datalist – điện thoại hiển thị tốt hơn) */
let sugList = [], sugI = -1;
function suggest(q) {
  const box = $('#sug'), inp = $('#gin'); if (!box || !inp) return;
  const f = E.fold(q); sugI = -1;
  if (f.length < 2) { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
  const skip = ui.view && ui.view.me ? new Set(ui.view.me.g) : null;
  sugList = E.searchX(q, 8, skip);
  box.innerHTML = sugList.map(([c, note], i) => `<li role="option" data-i="${i}"><b>${esc(E.CH[c][0])}</b>${note ? `<small>${esc(note)}</small>` : ''}</li>`).join('');
  box.hidden = !sugList.length; inp.setAttribute('aria-expanded', String(!!sugList.length));
}
function pickSug(i) { const [c] = sugList[i] || [], inp = $('#gin'); if (c == null || !inp) return; inp.value = E.CH[c][0]; $('#sug').hidden = true; inp.dataset.c = String(c); }
document.addEventListener('input', e => { if (e.target.id === 'gin') { delete e.target.dataset.c; suggest(e.target.value); } });
document.addEventListener('keydown', e => {
  if (e.target.id !== 'gin') return; const box = $('#sug'); if (!box || box.hidden) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sugI = (sugI + (e.key === 'ArrowDown' ? 1 : -1) + sugList.length) % sugList.length; box.querySelectorAll('li').forEach((li, i) => li.classList.toggle('on', i === sugI)); }
  else if (e.key === 'Enter' && sugI >= 0) { e.preventDefault(); pickSug(sugI); }
  else if (e.key === 'Escape') box.hidden = true;
});
document.addEventListener('pointerdown', e => { if (e.target.closest('#sug')) { if (e.pointerType === 'mouse') e.preventDefault(); return; } if (!e.target.closest('#gin')) { const b = $('#sug'); if (b) b.hidden = true; } });
document.addEventListener('click', e => { const li = e.target.closest('#sug li'); if (li) { pickSug(+li.dataset.i); } });
// ---------- 📅 Đề hôm nay ----------
const BK = [{ label: '1–3', of: v => v >= 1 && v <= 3 }, { label: '4–6', of: v => v >= 4 && v <= 6 }, { label: '7–9', of: v => v >= 7 && v <= 9 }, { label: '10–12', of: v => v >= 10 && v <= 12 }, { label: '13–15', of: v => v >= 13 && v <= 15 }, { label: 'X', of: v => v > 15, x: true }];
const dayVal = m => m && m.ok ? m.g.length : E.MAX_TRY + 1;
const shareGrid = (mode, g, fb) => mode === 'cl'
  ? g.map((c, i) => (fb[i] || []).map(x => x === 'g' ? '🟩' : x === 'y' ? '🟨' : '🟥').join('')).join('\n')
  : g.map((c, i) => fb[i] === 'g' ? '🟩' : '🟥').join('');
function dayCard(el, day, v, mode) {
  drawCard(el, { g: DG(mode), day, v, buckets: BK, mainLabel: 'Đoán ra sau', main: x => x > E.MAX_TRY ? 'X' : x + ' lần',
    avg: list => { const ok = list.filter(x => x <= E.MAX_TRY); return ok.length ? ok.reduce((a, x) => a + x, 0) / ok.length : null; }, avgFmt: a => (Math.round(a * 10) / 10).toLocaleString('vi-VN') + ' lần',
    sentence: (pct, x) => x > E.MAX_TRY ? `Bạn và ${pct}% người khác chưa đoán ra đề hôm nay` : `${pct}% người khác cũng đoán ra sau ${x} lần` });
}
function dayShare(day, val, mode, g, fb) {
  const t = `Đoán One Piece ${DPN(mode).replace(/^\S+\s/, '')} #${dayNo(day, START)} 🏴‍☠️ ${val > E.MAX_TRY ? 'X' : val}/${E.MAX_TRY}\n${shareGrid(mode, g, fb)}\ngumballzgames.vercel.app/doanop/`;
  shareText(t).then(r => r === 'copy' && ui.toast('Đã chép kết quả – dán cho bạn bè nha 📋'));
}
function startSolo(extra) { if (ui.closeModal) ui.closeModal(); if (ui.net) ui.leave(); const h = ui.startHost(true, true); h.start(extra); }
function startDayMode(mode) {
  const day = vnDay(), h = history(DG(mode));
  if (day in h) { /* chơi rồi: xem lại kết quả */
    ui.openModal(`<div class="guide dpk"><h2>${esc(DPN(mode))} hôm nay #${dayNo(day, START)}</h2><p>Bạn đã đoán ${h[day] > E.MAX_TRY ? 'chưa ra' : `ra sau ${h[day]} lần`} – mai có đề mới.</p><div id="dcard2"></div>
      <div class="btns"><button class="btn" id="m-share">📤 Chia sẻ</button><button class="btn" id="m-close">Đóng</button></div></div>`);
    dayCard($('#dcard2'), day, h[day], mode);
    $('#m-close').onclick = ui.closeModal;
    $('#m-share').onclick = () => dayShare(day, h[day], mode, [], []);
    return;
  }
  const ans = dayAns(mode, day);
  if (ans < 0) { ui.toast('Chưa có đề hôm nay cho chế độ này.'); return; }
  startSolo({ day, mode, mk: mk(), ans });
}
/* ♾️ Unlimited: đề ngẫu nhiên, không lặp cho tới khi gặp hết kho */
const seenKey = mode => 'dop-seen-' + mode;
const seenOf = mode => { try { return JSON.parse(ls.get(seenKey(mode)) || '[]'); } catch (e) { return []; } };
const markSeen = (mode, c) => { const s = seenOf(mode); if (!s.includes(c)) { s.push(c); try { ls.set(seenKey(mode), JSON.stringify(s.slice(-500))); } catch (e) {} } };
function startFree(mode) {
  startSolo({ day: '', free: true, mode, mk: mk(), rounds: 1, avoid: seenOf(mode) });
}
function startFreePick() {
  ui.openModal(`<div class="guide dpk"><h2>♾️ Unlimited</h2><p>Chơi bao nhiêu đề cũng được – đề ngẫu nhiên, không lặp cho tới khi gặp hết kho.</p><div class="dgrid">${Object.entries(MODES).map(([k, n]) => `<button class="dcell" data-fmode="${k}"><b>${esc(n)}</b><small>▶ Chơi</small></button>`).join('')}</div>
    <div class="btns"><button class="btn" id="m-close">Đóng</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
  document.querySelectorAll('[data-fmode]').forEach(b => b.onclick = () => startFree(b.dataset.fmode));
}
function renderDay(v, prev) {
  const m = v.me, val = dayVal(m), mode = v.opts.mode;
  $('#round').textContent = `${DPN(mode)} hôm nay · #${dayNo(v.opts.day, START)}`; $('#myscore').innerHTML = ''; $('#board').innerHTML = '';
  $('#stage').innerHTML = `${ansCard(v)}<p class="res ${m && m.ok ? 'ok' : 'no'}">${m && m.ok ? `✅ Đoán ra sau ${m.g.length} lần!` : `❌ Hết ${E.MAX_TRY} lần rồi`}</p><pre class="share-grid">${esc(shareGrid(mode, m ? m.g : [], m ? m.fb : []))}</pre><div id="dcard"></div>`;
  dayCard($('#dcard'), v.opts.day, val, mode);
  const left = Object.keys(MODES).filter(k => !(v.opts.day in history(DG(k))) && k !== mode).length;
  $('#acts').innerHTML = `<div class="row"><button class="btn" data-a="dshare">📤 Chia sẻ</button><button class="btn pri nx" data-a="dnext">${left ? `Chế độ khác ▶` : 'Chơi tiếp ▶'}</button></div>`;
}
function drawDayBtns() {
  const day = vnDay();
  document.querySelectorAll('.dn-day').forEach(b => {
    const mode = b.dataset.mode, h = history(DG(mode)), done = day in h;
    b.querySelector('small').textContent = done ? (h[day] > E.MAX_TRY ? '❌ chưa ra' : `✅ ${h[day]} lần`) : 'Hôm nay';
    b.classList.toggle('done', done);
  });
}
drawDayBtns(); setInterval(drawDayBtns, 60000);
document.querySelectorAll('.dn-day').forEach(b => b.onclick = () => startDayMode(b.dataset.mode));
$('#btn-free').onclick = startFreePick;
$('#btn-solo').onclick = () => { let o = {}; try { o = JSON.parse(ls.get('dop-opts') || '{}'); } catch (e) {} startSolo({ day: '', mode: E.optOk('mode', o.mode) ? o.mode : 'cl', mk: mk(), rounds: E.optOk('rounds', o.rounds) ? o.rounds : 5, time: E.optOk('time', o.time) ? o.time : 180, bot: 2 }); };
/* #btn-offline ("Đua với máy") do gameKit tự nối: mở phòng trên máy này + thêm 2 máy, chủ phòng chọn luật ở phòng chờ rồi bấm Bắt đầu */
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'), v = ui.view; if (!b || !v) return; const a = b.dataset.a;
  if (a === 'again') ui.net.raw.start({ day: '' });
  else if (a === 'lobby') ui.net.raw.restart();
  else if (a === 'next') ui.act({ type: 'next' });
  else if (a === 'fnext') { if (v.ans) markSeen(v.opts.mode, v.ans.c); startFree(v.opts.mode); }
  else if (a === 'sshare') { const val = dayVal(v.me); shareText(`Đoán One Piece ${DPN(v.opts.mode)} 🏴‍☠️ ${val > E.MAX_TRY ? 'X' : val}/${E.MAX_TRY}\n${shareGrid(v.opts.mode, v.me ? v.me.g : [], v.me ? v.me.fb : [])}\ngumballzgames.vercel.app/doanop/`).then(r => r === 'copy' && ui.toast('Đã chép kết quả 📋')); }
  else if (a === 'dshare') dayShare(v.opts.day, dayVal(v.me), v.opts.mode, v.me ? v.me.g : [], v.me ? v.me.fb : []);
  else if (a === 'dnext') { /* mở lại bảng chọn chế độ hôm nay */
    const day = vnDay(), no = dayNo(day, START);
    ui.openModal(`<div class="guide dpk"><h2>📅 Đề hôm nay #${no}</h2><p>Mỗi chế độ một đề – cả web đoán chung, mai đổi đề mới.</p><div class="dgrid">${Object.keys(MODES).map(k => { const h = history(DG(k)), done = day in h, val = h[day];
      return `<button class="dcell${done ? ' done' : ''}" data-dmode="${k}"><b>${esc(DPN(k))}</b><small>${done ? (val > E.MAX_TRY ? '❌ chưa ra' : `✅ ${val} lần`) : '▶ Chơi'}</small></button>`; }).join('')}</div><div id="dcard2"></div>
      <div class="btns"><button class="btn" id="m-close">Đóng</button></div></div>`);
    $('#m-close').onclick = ui.closeModal;
    document.querySelectorAll('[data-dmode]').forEach(x => x.onclick = () => startDayMode(x.dataset.dmode));
  }
  else if (a === 'give') ui.act({ type: 'give' });
});
$('#acts').addEventListener('submit', e => {
  e.preventDefault(); const v = ui.view, inp = $('#gin'); if (!v || !inp) return;
  const c = inp.dataset.c != null ? +inp.dataset.c : E.findChar(inp.value.trim());
  if (c < 0) { if (E.akaAmbiguous(inp.value.trim())) ui.toast('Biệt danh này có nhiều người mang – gõ tên đầy đủ nha.'); else ui.toast('Không có nhân vật này – chọn trong danh sách gợi ý nha.'); return; }
  ui.act({ type: 'guess', c }); inp.value = ''; delete inp.dataset.c;
});
setInterval(() => {
  const v = ui.view; if (!v || !ui.net || v.phase === 'ended' || !v.deadline) return;
  const t = left(v), s = Math.ceil(t), bar = $('#tbar i');
  if (bar) { const tot = v.phase === 'q' ? v.t : v.phase === 'intro' ? E.INTRO_T : Math.max(E.REV_T, t); bar.style.transform = `scaleX(${Math.max(0, Math.min(1, t / tot))})`; bar.parentNode.dataset.ph = v.phase; }
  const cd = $('#cd'); if (cd) cd.textContent = s > 0 ? s : '🏴‍☠️';
  if (t <= -0.5 && toSent !== v.gid + ':' + v.seq) { toSent = v.gid + ':' + v.seq; ui.act({ type: 'timeout' }); }
}, 200);
$('#hostbar').addEventListener('click', async e => { const b = e.target.closest('[data-h]'); if (b && ui.isHost && await confirmBox('Kết thúc ván và xem kết quả nhé?', { title: '🏁 Kết thúc?', ok: 'Kết thúc', cancel: 'Chơi tiếp' })) ui.act({ type: 'end' }); });
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Đoán One Piece</h2>
    <p>Lần đầu vào game, chọn <b>mình đọc tới đâu</b> (Hết Wano hoặc Mới nhất) ở nút 📖 trên màn đầu. Truy nã, băng/phe, trái ác quỷ, haki, chiều cao sẽ hiện đúng như ở mốc đó – đỡ bị lộ truyện.</p>
    <p>Gõ tên nhân vật – <b>không dấu</b> cũng được ("luffy", "zoro", "law"). Gõ biệt hiệu / tên khác cũng ra ("straw hat", "pirate hunter") – ghi chú nằm dưới tên. Chọn trong danh sách gợi ý để đoán.</p>
    <ul><li><b>🟩 xanh</b> = trùng hết, <b>🟨 vàng</b> = trùng một phần, <b>🟥 đỏ</b> = không trùng. Mũi tên ⬆️ / ⬇️ ở cột Truy nã, Chiều cao, Arc ra mắt cho biết đáp án cao hơn / thấp hơn, ra mắt muộn hơn / sớm hơn.</li><li>Tối đa <b>${E.MAX_TRY} lần đoán</b> – lần thứ ${E.MAX_TRY} vẫn sai là thua (X/${E.MAX_TRY}).</li><li><b>📅 Đề hôm nay</b>: mỗi chế độ một đề, cả web đoán chung, đổi đề lúc 0 giờ.</li><li><b>♾️ Unlimited</b>: chơi bao nhiêu đề cũng được, đề ngẫu nhiên không lặp.</li></ul>
    <h3>4 chế độ</h3>
    <ul><li><b>${MODES.cl}</b>: đoán nhân vật bí ẩn. Mỗi lần đoán hiện một hàng ô so sánh: ${E.COLS.slice(1).map(c => c[0]).join(' · ')}. Trái ác quỷ so loại trái (Paramecia / Zoan / Logia / Không). Haki gồm Quan sát, Vũ trang, Bá vương – trùng một phần là ô vàng.</li>
    <li><b>${MODES.df}</b>: cho tên một trái ác quỷ – đoán ai ăn trái đó. Sai ${E.DF_HINT[0]} lần lộ loại trái, sai ${E.DF_HINT[1]} lần lộ chương trái xuất hiện. Trái có hai người từng ăn (như Mera Mera: Ace và Sabo) thì đoán ai cũng đúng.</li>
    <li><b>${MODES.wp}</b>: poster truy nã vẽ sẵn – mỗi lần đoán sai ảnh lùi ra một chút. Sai ${E.WP_BTY} lần lộ số tiền truy nã (theo mốc bạn chọn).</li>
    <li><b>${MODES.emo}</b>: đoán nhân vật qua emoji. Đầu đề chỉ thấy 1 emoji, mỗi lần đoán sai lộ thêm 1 (tối đa ${E.EMO_N}).</li></ul>
    <p>Chơi chung: <b>👥 Tạo phòng</b> rồi gửi mã / link cho bạn bè (1–16 người), hoặc <b>🤖 Đua với máy</b>. Chủ phòng chọn chế độ, mốc truyện, số vòng (3 / 5 / 10), thời gian mỗi vòng và mức của máy (Dễ / Vừa / Khó). Mỗi vòng cả bàn đoán cùng một nhân vật, ai đoán ra trước và ít lần hơn được nhiều điểm hơn.</p>
    <p class="src">Dữ liệu nhân vật từ One Piece Wiki (onepiece.fandom.com, CC BY-SA 3.0); có cả nhân vật trong truyện và trong phim điện ảnh, không có nhân vật chỉ có ở anime (filler). One Piece © Eiichiro Oda / Shueisha / Toei Animation – đây là trò chơi do người hâm mộ làm. Ảnh chân dung không kèm theo game.</p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const ui = gameKit({
  game: 'doanop', net: NET,
  offline: h => { for (let i = 0; i < 2; i++) h.addBot(); },
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => { if (v) { render(v, prev); $('#hostbar').innerHTML = ui.isHost && v.phase !== 'ended' && !v.opts.day ? '<button class="chip" data-h="end">🏁 Kết thúc ván</button>' : ''; } else { shown = ''; } },
});
