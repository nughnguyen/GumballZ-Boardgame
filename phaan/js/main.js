// 🗂️ Hồ Sơ Phá Án – giao diện. Luật ở engine.js, vụ án ở cases.js, phòng/mạng dùng shared/net/simplenet.js.
// Chơi chung một máy: cả nhóm ngồi chung, lưu tiến độ vào localStorage 'phaan-hs:<case>'.
// Online: phòng simplenet, 2 chế độ Chung hồ sơ / Chia hồ sơ, không giới hạn 2 người.
import { NET } from './net.js?v=1';
import { CASES, caseById } from './cases.js?v=1';
import * as E from './engine.js?v=1';
import { gameKit, $, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { confirmBox } from '../../shared/ui/dialog.js?v=10';
import { record } from '../../shared/ui/stats.js?v=105';

const LS_SAVE = cid => 'phaan-hs:' + cid;
const DIFF = { 1: '🟢 Dễ', 2: '🟡 Vừa', 3: '🔴 Khó' };
const KIND = { cv: '📄 Trình báo', ds: '👥 Danh sách', giay: '📝 Giấy tờ', lk: '💬 Lời khai', bs: '💬 Khai bổ sung', anh: '🖼️ Ảnh', cam: '🎥 Ghi chép', lock: '🔒 Ổ khoá' };
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

/* ---------- trang chủ: danh sách vụ ---------- */
function loadSave(cid) {
  try {
    const s = JSON.parse(ls.get(LS_SAVE(cid)) || 'null');
    if (s && s.run && s.run.cid === cid && typeof s.run.stage === 'number') return s;
  } catch (e) {}
  return null;
}
function renderHome() {
  $('#case-list').innerHTML = CASES.map(C => {
    const sv = loadSave(C.id);
    const prog = sv ? (sv.run.done
      ? (sv.run.lost ? '💀 Chưa phá được — chơi lại' : `✅ Đã phá án · ${'★'.repeat(sv.run.stars || 1)}${'☆'.repeat(3 - (sv.run.stars || 1))} · ${sv.run.score}đ`)
      : `▶ Đang dở chặng ${sv.run.stage + 1}/${C.stages.length} · ${sv.run.score}đ`) : '';
    return `<article class="case-card d${C.d}">
      <div class="case-top"><span class="diff">${DIFF[C.d]}</span><span class="mins">⏱️ ${C.mins}</span></div>
      <h3>${esc(C.t)}</h3>
      <p class="where">📍 ${esc(C.where)} · 👤 ${esc(C.boss)}</p>
      <p class="brief">${esc(C.brief)}</p>
      <p class="meta">${C.stages.length} chặng · ${C.docs.filter(d => d.lock).length} ổ khoá · ${C.sus.length} nghi phạm</p>
      ${prog ? `<p class="prog">${esc(prog)}</p>` : ''}
      <div class="row-btns">
        <button class="btn big pri" data-play="${C.id}">🕵️ Chơi vụ này</button>
        ${sv ? `<button class="btn" data-continue="${C.id}">▶ Tiếp tục</button><button class="btn" data-reset="${C.id}" title="Xoá tiến độ đã lưu">🔄 Chơi lại</button>` : ''}
      </div>
    </article>`;
  }).join('');
}
$('#case-list').addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.play) openSetup(b.dataset.play, false);
  else if (b.dataset.continue) openSetup(b.dataset.continue, true);
  else if (b.dataset.reset) {
    if (await confirmBox('Xoá tiến độ đã lưu của vụ này và chơi lại từ đầu?', { title: '🔄 Chơi lại?', ok: 'Xoá + chơi lại', cancel: 'Để đó', danger: true })) {
      try { ls.remove(LS_SAVE(b.dataset.reset)); } catch (err) {}
      renderHome();
    }
  }
});

/* ---------- chơi chung một máy (solo, lưu localStorage) ---------- */
let solo = null; // { C, run, team, feed, recorded, hintText, lockHintText }
function soloState() {
  return { gid: 'solo', cid: solo.C.id, mode: 'shared', run: solo.run, owners: {},
    players: solo.team.map((n, i) => ({ id: 't' + i, name: n })), seq: 0, ev: solo.ev || null };
}
function saveSolo() {
  if (!solo) return;
  try { ls.set(LS_SAVE(solo.C.id), JSON.stringify({ run: solo.run, team: solo.team, savedAt: Date.now() })); } catch (e) {}
}
function openSetup(cid, resume) {
  const C = caseById(cid);
  const sv = resume ? loadSave(cid) : null;
  const names = (sv && sv.team && sv.team.join(', ')) || ($('#name').value.trim() || '');
  ui.openModal(`<div class="guide"><h2>🕵️ ${esc(C.t)}</h2>
    <p>${esc(C.brief)}</p>
    <p class="dim">${DIFF[C.d]} · ${esc(C.mins)} · ${C.stages.length} chặng · cả nhóm ngồi chung một máy.</p>
    <label class="fld"><span>Đội phá án (tên các thành viên, cách nhau bằng dấu phẩy)</span>
      <input id="m-team" maxlength="120" placeholder="Ví dụ: Hưng, Quỳnh, Thanh" value="${esc(names)}" autocomplete="off"></label>
    <label class="chk"><input type="checkbox" id="m-hard"> 🕵️ Chế độ Thám tử (khó hơn: mọi tài liệu lên bàn từ đầu, gõ tên thay vì chọn, nộp đúng cặp bằng chứng)</label>
    <label class="chk"><input type="checkbox" id="m-timer"> ⏱️ Đếm ngược 60 phút (hết giờ là thua)</label>
    <p><button class="btn big pri" id="m-go">${sv ? '▶ Tiếp tục vụ án' : '🔍 Mở hồ sơ vụ án'}</button>
    <button class="btn" id="m-close">Để sau</button></p></div>`);
  $('#m-close').onclick = ui.closeModal;
  $('#m-go').onclick = () => {
    const team = $('#m-team').value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 8);
    if (!team.length) { ui.toast('Nhập ít nhất 1 tên thành viên nhé.'); return; }
    ui.closeModal();
    startSolo(C, sv, team, { hard: $('#m-hard').checked, timer: $('#m-timer').checked });
  };
}
function startSolo(C, sv, team, opts) {
  if (ui.net) ui.leave();
  const run = sv ? sv.run : E.newRun(C, opts);
  solo = { C, run, team, feed: [], recorded: false, hintText: '', lockHintText: {}, ev: null };
  if (sv) solo.feed.push('📂 Đã tải lại tiến độ đã lưu.');
  renderSolo();
  ui.show('screen-solo');
}
function soloAct(a) {
  if (!solo) return;
  const { C, run } = solo;
  const push = m => { solo.ev = { msg: m }; solo.feed.unshift(m); solo.feed = solo.feed.slice(0, 8); };
  if (a.type === 'lock') {
    const res = E.tryLock(C, run, a.id, String(a.code || ''));
    if (!res.ok) { ui.toast('Chưa mở được ổ khoá này.'); return; }
    if (res.wait) { ui.toast(`Ổ khoá đang bị tạm khoá thêm ${res.wait} giây.`); return; }
    push(res.right ? `🔓 Đã mở khoá "${(E.docOf(C, a.id) || {}).t}"` : `✘ Sai mã "${(E.docOf(C, a.id) || {}).t}" (−${E.PEN.lock}đ)`);
    if (!res.right) ui.toast('Sai mã rồi! (−20đ)');
  } else if (a.type === 'lockHint') {
    const h = E.lockHint(C, run, a.id);
    if (!h || h.none) { ui.toast('Đã hết gợi ý cho ổ khoá này.'); return; }
    solo.lockHintText[a.id] = h.t;
    push(`💡 Gợi ý ổ khoá "${(E.docOf(C, a.id) || {}).t}" (−${E.PEN.hint}đ)`);
  } else if (a.type === 'hint') {
    const h = E.hint(C, run);
    if (!h) return;
    if (h.none) { ui.toast('Đã hết gợi ý cho chặng này.'); return; }
    solo.hintText = h.t;
    push(`💡 Gợi ý chặng ${run.stage + 1} (−${E.PEN.hint}đ)`);
  } else if (a.type === 'answer') {
    const res = E.answer(C, run, a.val);
    if (!res.ok) return;
    if (res.right) { solo.hintText = ''; push(`✅ Trả lời đúng chặng ${run.stage + 1}! Giờ nộp bằng chứng.`); }
    else { push(`📻 Trả lời chưa đúng (−${E.PEN.ans}đ)`); ui.toast('Chưa đúng, thử lại nhé! (−100đ)'); }
  } else if (a.type === 'proof') {
    const was = run.stage;
    const res = E.proof(C, run, a.ids);
    if (!res.ok) { ui.toast('Không nộp được bằng chứng này.'); return; }
    if (res.right) {
      push(`📎 Nộp đúng bằng chứng chặng ${was + 1}!`);
      if (res.done) push('🏆 PHÁ ÁN THÀNH CÔNG!');
    } else { push(`📎 Nộp sai bằng chứng (−${E.PEN.proof}đ)`); ui.toast('Bằng chứng này chưa đúng! (−50đ)'); }
  }
  saveSolo();
  renderSolo();
  if (run.done) finishSolo();
}
function finishSolo() {
  if (!solo || solo.recorded) return;
  solo.recorded = true;
  const dur = (solo.run.t1 - solo.run.t0) || 0;
  const extra = [];
  if (!solo.run.lost) {
    extra.push('pa-solo-win');
    if ((solo.run.stars || 0) >= 3) extra.push('pa-three-star');
    if ((solo.run.wrong || 0) === 0) extra.push('pa-flawless');
  }
  try { record('phaan', !solo.run.lost, extra, { dur }); } catch (e) {}
  renderSolo();
}
$('#btn-solo-back').onclick = () => { solo = null; renderHome(); ui.show('screen-home'); };
$('#btn-solo-leave').onclick = async () => {
  if (!solo || solo.run.done) return;
  if (await confirmBox('Bỏ cuộc là vụ án khép lại chưa phá được. Chắc chưa?', { title: '🏳️ Bỏ cuộc?', ok: 'Bỏ cuộc', cancel: 'Phá tiếp', danger: true })) {
    solo.run.done = true; solo.run.lost = true; solo.run.t1 = Date.now();
    solo.feed.unshift('🏳️ Đội đã bỏ cuộc.');
    saveSolo(); finishSolo();
  }
};

/* ---------- vẽ màn chơi (dùng chung cho solo + online) ---------- */
function docCard(d, ctx) {
  const locked = d.lock && !ctx.open.includes(d.id);
  const notMine = d.mine === false;
  const cls = locked ? 'locked' : notMine ? 'notmine' : '';
  const tag = d.lock ? (locked ? '🔒 Chưa mở' : '🔓 Đã mở') : notMine ? '🔒 Của đồng đội' : KIND[d.k] || '📄';
  return `<button type="button" class="doc ${cls}" data-doc="${d.id}">
    <span class="doc-ic">${d.lock ? '🔒' : d.icon || '📄'}</span>
    <span class="doc-tx"><b>${esc(d.t)}</b><small>${esc(tag)}${d.at ? ' · ' + esc(d.at) : ''}</small></span></button>`;
}
function docBody(d) {
  if (d.k === 'ds') return `<table class="tbl"><tr><th>Người</th><th>Vai trò</th><th>Ghi chú</th></tr>${(d.ppl || []).map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</table>`;
  if (d.k === 'lk' || d.k === 'bs') return (d.qa || []).map(([q, a]) => `<p class="qa"><b>Hỏi:</b> ${esc(q)}<br><b>Đáp:</b> ${esc(a)}</p>`).join('');
  if (d.k === 'cam') return `<table class="tbl"><tr>${(d.rows.h || []).map(h => `<th>${esc(h)}</th>`).join('')}</tr>${(d.rows.r || []).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
  if (d.k === 'anh') return `<div class="photo"><div class="photo-ic">${d.icon || '🖼️'}</div>${(d.p || []).map(p => `<p>${esc(p)}</p>`).join('')}</div>`;
  return (d.p || []).map(p => `<p>${esc(p)}</p>`).join('');
}
function openDoc(d, ctx) {
  const locked = d.lock && !ctx.open.includes(d.id);
  let extra = '';
  if (d.lock && locked) {
    const hint = ctx.lockHintText && ctx.lockHintText[d.id];
    extra = `<div class="lockbox"><p><b>${esc(d.lock.q)}</b></p>
      <div class="row"><input id="m-code" maxlength="${d.lock.len + 6}" placeholder="${d.lock.kind === 'num' ? 'Nhập mã số…' : 'Nhập mật khẩu…'}" autocomplete="off" inputmode="${d.lock.kind === 'num' ? 'numeric' : 'text'}">
      <button class="btn pri" id="m-unlock">🔓 Mở khoá</button></div>
      <p><button class="btn" id="m-lockhint">💡 Gợi ý ổ khoá (−100đ)</button></p>
      ${hint ? `<p class="hint">💡 ${esc(hint)}</p>` : ''}</div>`;
  } else if (d.lock) {
    extra = '<p class="ok">🔓 Ổ khoá đã mở.</p>';
  }
  if (d.mine === false) extra = '<p class="dim">🔒 Tài liệu này đang ở máy của đồng đội — nhờ họ đọc cho nghe, hoặc bảo họ bấm "Chia sẻ lên bàn".</p>';
  ui.openModal(`<div class="docview"><h2>${esc(d.t)}</h2><p class="dim">${esc(KIND[d.k] || '')}${d.at ? ' · ' + esc(d.at) : ''}</p>${docBody(d)}${extra}<p><button class="btn pri" id="m-close">Đóng</button></p></div>`);
  $('#m-close').onclick = ui.closeModal;
  const un = $('#m-unlock');
  if (un) {
    un.onclick = () => { const v = $('#m-code').value.trim(); if (!v) { ui.toast('Nhập mã đã nhé.'); return; } ui.closeModal(); ctx.act({ type: 'lock', id: d.id, code: v }); };
    $('#m-code').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) un.click(); });
    const lh = $('#m-lockhint');
    if (lh) lh.onclick = () => { ui.closeModal(); ctx.act({ type: 'lockHint', id: d.id }); };
  }
}
function renderPlay(v, ctx) {
  // ctx: { act, open, lockHintText, hintText, feed, solo, onEnd }
  const C = caseById(v.cid);
  const head = ctx.solo ? $('#solo-stats') : $('#myscore');
  if (head) head.textContent = `⭐ ${v.score}đ · ${v.timer ? '⏱️ ' + E.clock(Math.max(0, v.left == null ? 0 : v.left)) : '🕐 ' + E.clock(v.elapsed)} · Chặng ${Math.min(v.stage ? v.stage.n : v.total, v.total)}/${v.total}`;
  const roundEl = ctx.solo ? $('#solo-title') : $('#round');
  if (roundEl) roundEl.textContent = `${v.title} · ${DIFF[v.difficulty] || ''}`;
  const docsEl = ctx.solo ? $('#solo-docs') : $('#board');
  const stageEl = ctx.solo ? $('#solo-stage') : $('#stage');
  const actsEl = ctx.solo ? $('#solo-acts') : $('#acts');
  const feedEl = ctx.solo ? $('#solo-feed') : null;
  if (docsEl) {
    const count = v.docs.length;
    const dc = $('#solo-doccount');
    if (dc) dc.textContent = `${count} tài liệu`;
    docsEl.innerHTML = v.docs.length
      ? v.docs.map(d => docCard(d, ctx)).join('')
      : '<p class="dim">Chưa có tài liệu nào.</p>';
  }
  if (feedEl) feedEl.innerHTML = ctx.feed.length ? `<h4>📻 Diễn biến</h4><ul>${ctx.feed.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : '';
  if (!stageEl) return;
  if (v.done) { renderEnd(v, C, ctx, stageEl, actsEl); return; }
  const S = v.stage;
  if (!S) { stageEl.innerHTML = '<p class="dim">Đang tải chặng…</p>'; if (actsEl) actsEl.innerHTML = ''; return; }
  let html = `<div class="stage-head"><span class="stage-no">Chặng ${S.n}/${S.total}</span><h3>${esc(S.order)}</h3></div>`;
  if (S.sub === 'ans') {
    html += `<p class="q">${esc(S.q)}</p>`;
    if (S.kind === 'pick') html += `<div class="opts">${S.opts.map((o, i) => `<button type="button" class="opt" data-ans="${i}">${esc(o)}</button>`).join('')}</div>`;
    else if (S.kind === 'who') {
      if (v.hard) html += `<div class="row"><input id="a-text" maxlength="40" placeholder="Gõ tên nghi phạm…" autocomplete="off"><button class="btn pri" id="a-send">Trả lời</button></div><p class="dim">Chế độ Thám tử: gõ tên người (đủ họ tên, hoặc tên gọi).</p>`;
      else html += `<div class="opts">${v.sus.map(s => `<button type="button" class="opt" data-ans="${s.id}">${esc(s.n)} <small>· ${esc(s.role)}</small></button>`).join('')}</div>`;
    } else html += `<div class="row"><input id="a-text" maxlength="40" placeholder="Gõ đáp án…" autocomplete="off"><button class="btn pri" id="a-send">Trả lời</button></div>`;
    html += `<p><button class="btn" id="a-hint">💡 Gợi ý (${S.hintUsed}/${S.hintMax}) −100đ</button></p>`;
    if (ctx.hintText) html += `<p class="hint">💡 ${esc(ctx.hintText)}</p>`;
  } else {
    html += `<p class="q">${esc(S.pq)}</p><p class="dim">${S.needPair ? 'Chế độ Thám tử: chọn đúng 2 tài liệu.' : 'Chọn 1 tài liệu làm bằng chứng.'}</p>
      <div class="proof-list">${v.docs.filter(d => !d.lock || ctx.open.includes(d.id)).map(d => `<label class="proof-opt"><input type="${S.needPair ? 'checkbox' : 'radio'}" name="proof" value="${d.id}"> ${esc(d.t)}</label>`).join('')}</div>
      <p><button class="btn big pri" id="a-proof">📎 Nộp bằng chứng</button></p>`;
  }
  stageEl.innerHTML = html;
  if (actsEl) actsEl.innerHTML = ctx.solo
    ? `<p class="dim">👥 Đội: ${solo.team.map(n => esc(cleanName(n))).join(', ')}</p>`
    : (v.ev ? `<p class="ev">📻 ${esc(v.ev.who || '')}: ${esc(v.ev.msg || '')}</p>` : '');
  const sendText = () => {
    const inp = $('#a-text');
    if (!inp || !inp.value.trim()) { ui.toast('Gõ đáp án đã nhé.'); return; }
    ctx.act({ type: 'answer', val: inp.value.trim() });
  };
  stageEl.querySelectorAll('[data-ans]').forEach(b => b.addEventListener('click', () => {
    const raw = b.dataset.ans;
    ctx.act({ type: 'answer', val: S.kind === 'pick' ? +raw : raw });
  }));
  const sendBtn = $('#a-send');
  if (sendBtn) {
    sendBtn.onclick = sendText;
    $('#a-text').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) sendText(); });
  }
  const hintBtn = $('#a-hint');
  if (hintBtn) hintBtn.onclick = () => ctx.act({ type: 'hint' });
  const proofBtn = $('#a-proof');
  if (proofBtn) proofBtn.onclick = () => {
    const ids = [...stageEl.querySelectorAll('input[name="proof"]:checked')].map(x => x.value);
    if (!ids.length) { ui.toast('Chọn tài liệu làm bằng chứng đã nhé.'); return; }
    if (S.needPair && ids.length !== 2) { ui.toast('Chế độ Thám tử: chọn đúng 2 tài liệu.'); return; }
    ctx.act({ type: 'proof', ids });
  };
}
function renderEnd(v, C, ctx, stageEl, actsEl) {
  const won = !v.lost;
  const time = E.clock(v.elapsed);
  stageEl.innerHTML = `<div class="end">
    <div class="big">${won ? '🏆 PHÁ ÁN THÀNH CÔNG!' : '💀 Vụ án khép lại'}</div>
    ${won ? `<div class="stars">${'★'.repeat(v.stars)}${'☆'.repeat(3 - v.stars)}</div>
    <p>Điểm: <b>${v.score}đ</b> · Thời gian: <b>${time}</b> · Sai: ${v.wrong} lần</p>` : '<p>Hết giờ / bỏ cuộc — vụ án chưa được phá. Chơi lại để thử sức nhé!</p>'}
    <h4>🔍 Sự thật vụ án</h4>${C.truth.map(t => `<p>${esc(t)}</p>`).join('')}
    <h4>🕐 Dòng thời gian</h4><table class="tbl">${C.tl.map(([t, e]) => `<tr><td><b>${esc(t)}</b></td><td>${esc(e)}</td></tr>`).join('')}</table>
  </div>`;
  if (actsEl) actsEl.innerHTML = `<div class="row-btns">
    <button class="btn big pri" data-end="again">🔁 Chơi vụ khác / chơi lại</button>
    <button class="btn" data-end="home">🏠 Về trang chủ</button>
    ${won ? `<button class="btn" data-end="share">📤 Chia sẻ</button>` : ''}</div>`;
  actsEl.querySelectorAll('[data-end]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.end;
    if (k === 'home') { if (ctx.solo) { solo = null; renderHome(); } ui.show('screen-home'); }
    else if (k === 'again') { if (ctx.solo) { solo = null; renderHome(); } ui.show('screen-home'); }
    else if (k === 'share') {
      const txt = `Hồ Sơ Phá Án 🗂️ – mình vừa phá vụ "${C.t}" được ${v.stars} sao, ${v.score}đ trong ${time}! gumballzgames.vercel.app/phaan/`;
      (navigator.clipboard ? navigator.clipboard.writeText(txt).then(() => ui.toast('Đã chép kết quả 📋'), () => ui.toast(txt)) : Promise.resolve()).catch(() => ui.toast(txt));
    }
  }));
}
function renderSolo() {
  if (!solo) return;
  const v = E.viewFor(soloState(), null);
  renderPlay(v, { solo: true, act: a => soloAct(a), open: solo.run.open, lockHintText: solo.lockHintText, hintText: solo.hintText, feed: solo.feed });
}
$('#solo-docs').addEventListener('click', e => {
  const b = e.target.closest('[data-doc]');
  if (!b || !solo) return;
  const v = E.viewFor(soloState(), null);
  const d = v.docs.find(x => x.id === b.dataset.doc);
  if (d) openDoc(d, { act: a => soloAct(a), open: solo.run.open, lockHintText: solo.lockHintText });
});
$('#solo-stage').addEventListener('click', e => {
  const b = e.target.closest('[data-doc]');
  if (b && solo) {
    const v = E.viewFor(soloState(), null);
    const d = v.docs.find(x => x.id === b.dataset.doc);
    if (d) openDoc(d, { act: a => soloAct(a), open: solo.run.open, lockHintText: solo.lockHintText });
  }
});

/* ---------- đồng hồ đếm giờ (solo) ---------- */
setInterval(() => {
  if (!solo || solo.run.done || !solo.run.timer) return;
  if (E.timeUp(solo.run)) {
    solo.run.done = true; solo.run.lost = true; solo.run.t1 = Date.now();
    solo.feed.unshift('⏰ Hết giờ! Vụ án khép lại.');
    saveSolo(); finishSolo();
    return;
  }
  const el = $('#solo-stats');
  if (el && $('#screen-solo').classList.contains('active')) {
    el.textContent = `⭐ ${solo.run.score}đ · ⏱️ ${E.clock(E.timeLeft(solo.run) || 0)} · Chặng ${Math.min(solo.run.stage + 1, solo.C.stages.length)}/${solo.C.stages.length}`;
  }
}, 1000);

/* ---------- phòng chờ online ---------- */
function renderLobby(info, u) {
  const o = info.opts, dis = u.isHost ? '' : 'disabled';
  const seg = (k, list, str) => `<div class="seg">${list.map(([val, nm]) => `<button type="button" data-opt="${k}" data-v="${val}" aria-pressed="${String(o[k]) === String(val)}" ${dis}>${nm}</button>`).join('')}</div>`;
  $('#pcount').textContent = `${info.players.length} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected === false ? 'off' : ''}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${u.isHost && p.id !== 'host' ? `<button class="chip" data-rm="${p.id}" aria-label="Mời ra">✕</button>` : ''}</li>`).join('');
  $('#opts').innerHTML = `<div class="opt"><b>🗂️ Vụ án</b>${seg('cid', CASES.map(C => [C.id, `${DIFF[C.d]} ${C.t}`]))}</div>
    <div class="opt"><b>👥 Cách chia hồ sơ</b>${seg('mode', [['shared', 'Chung hồ sơ — mọi máy thấy y như nhau'], ['split', 'Chia hồ sơ — mỗi người giữ một phần']])}</div>
    <div class="opt"><b>🕵️ Chế độ</b>${seg('hard', [['false', 'Thường'], ['true', 'Thám tử (khó hơn)']])}</div>
    <div class="opt"><b>⏱️ Đếm ngược</b>${seg('timer', [['false', 'Không giới hạn'], ['true', '60 phút']])}</div>
    <p class="note">Cả phòng cùng phá 1 vụ án — ai cũng có thể mở khoá, trả lời và nộp bằng chứng. Không giới hạn số người trong phòng.</p>`;
  $('#btn-start').style.display = u.isHost ? '' : 'none';
  $('#wait-msg').style.display = u.isHost ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || !ui.net || !ui.isHost) return;
  const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.dataset.opt) {
    const k = b.dataset.opt, raw = b.dataset.v;
    const v = k === 'hard' || k === 'timer' ? raw === 'true' : raw;
    h.setOpt(k, v);
  }
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start({});

/* ---------- ván online ---------- */
let onlineFeed = [], onlineRecorded = false, toSent = '';
let onlineHint = '', onlineLockHints = {};
function renderOnline(v, prev) {
  const C = caseById(v.cid);
  $('#round').textContent = `${v.title} · ${DIFF[v.difficulty] || ''}`;
  $('#myscore').textContent = `⭐ ${v.score}đ · ${v.timer ? '⏱️ ' + E.clock(Math.max(0, v.left == null ? 0 : v.left)) : '🕐 ' + E.clock(v.elapsed)} · Chặng ${Math.min(v.stage ? v.stage.n : v.total, v.total)}/${v.total}`;
  const t = v.left;
  $('#tbar').innerHTML = v.timer ? `<i style="width:${Math.max(0, Math.min(100, (t || 0) / E.TIMER * 100))}%"></i>` : '<i style="width:100%"></i>';
  if (v.ev && (!prev || !prev.ev || prev.ev.seq !== v.ev.seq)) {
    onlineFeed.unshift(`${v.ev.who}: ${v.ev.msg}`);
    onlineFeed = onlineFeed.slice(0, 8);
    if (v.ev.kind === 'hint') onlineHint = v.ev.text || '';
    if (v.ev.kind === 'lockHint' && v.ev.id) onlineLockHints[v.ev.id] = v.ev.text || '';
    if (v.ev.kind === 'answer' && v.ev.right) onlineHint = '';
  }
  renderPlay(v, { solo: false, act: a => ui.act(a), open: v.open || [],
    lockHintText: onlineLockHints, hintText: onlineHint, feed: onlineFeed });
  // mở khoá: docs đã mở = khoá không còn khoá nữa — view không báo trực tiếp nên suy ra từ ev/docs:
  $('#hostbar').innerHTML = ui.isHost && !v.done ? '<button class="chip" data-h="end">🏳️ Kết thúc vụ án</button>' : '';
  if (v.done && !onlineRecorded) { onlineRecorded = true; }
}
$('#board').addEventListener('click', e => {
  const b = e.target.closest('[data-doc]');
  if (!b || !ui.view) return;
  const d = ui.view.docs.find(x => x.id === b.dataset.doc);
  if (!d) return;
  openDoc(d, { act: a => ui.act(a), open: ui.view.open || [], lockHintText: onlineLockHints });
});
$('#acts').addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  if (b.dataset.a === 'share') {
    const v = ui.view;
    if (!v) return;
    const txt = `Hồ Sơ Phá Án 🗂️ – cả phòng vừa phá vụ "${v.title}" được ${v.stars} sao, ${v.score}đ! gumballzgames.vercel.app/phaan/`;
    (navigator.clipboard ? navigator.clipboard.writeText(txt).then(() => ui.toast('Đã chép kết quả 📋'), () => ui.toast(txt)) : Promise.resolve()).catch(() => ui.toast(txt));
  }
});
$('#hostbar').addEventListener('click', async e => {
  const b = e.target.closest('[data-h]');
  if (b && ui.isHost && await confirmBox('Kết thúc vụ án và xem sự thật nhé?', { title: '🏁 Kết thúc?', ok: 'Kết thúc', cancel: 'Phá tiếp' })) ui.act({ type: 'end' });
});
setInterval(() => {
  const v = ui.view;
  if (!v || !ui.net || v.done || !v.timer || v.left == null) return;
  if (v.left <= 0 && ui.isHost && toSent !== v.gid + ':' + v.seq) { toSent = v.gid + ':' + v.seq; ui.act({ type: 'timeout' }); }
}, 1000);

/* ---------- cách chơi ---------- */
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Hồ Sơ Phá Án</h2>
  <p><b>Phá án là gì?</b> Cả nhóm ngồi chung một máy (hoặc vào chung phòng online), đọc hồ sơ vụ án, mở từng ổ khoá, trả lời câu hỏi từng chặng và nộp tài liệu làm bằng chứng — phá được vụ án trong 45–60 phút.</p>
  <p><b>Cách phá:</b> (1) Đọc kỹ tài liệu ở chặng hiện tại. (2) Ổ khoá nào chặn tài liệu thì tìm mã trong các tài liệu khác (số, từ, mã Morse, mã chữ–số). (3) Trả lời câu hỏi chặng rồi nộp đúng tài liệu chứng minh để sang chặng sau.</p>
  <p><b>Điểm:</b> bắt đầu 1000đ. Sai mã −20đ, trả lời sai −100đ, nộp sai bằng chứng −50đ, xin gợi ý −100đ. Trên 850đ được 3 sao ⭐⭐⭐.</p>
  <p><b>Chế độ Thám tử:</b> mọi tài liệu lên bàn từ đầu, phải gõ tên nghi phạm, nộp đúng cặp bằng chứng, sai mã khoá bị khoá 30 giây.</p>
  <p><b>Chia hồ sơ (online):</b> mỗi người giữ một phần tài liệu — đọc cho nhau nghe hoặc bấm "Chia sẻ lên bàn".</p>
  <p><a href="huong-dan/" target="_blank" rel="noopener">Xem hướng dẫn đầy đủ →</a></p>
  <p><button class="btn pri" id="m-close">Phá án ngay</button></p></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;

const ui = gameKit({
  game: 'phaan', net: NET,
  onLobby: (info, u) => renderLobby(info, u),
  onState: (v, prev) => {
    if (v) { renderOnline(v, prev); }
    else { onlineFeed = []; onlineRecorded = false; onlineHint = ''; onlineLockHints = {}; toSent = ''; }
  },
});

renderHome();
