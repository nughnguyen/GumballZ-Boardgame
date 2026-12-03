// 🐉 Đoán Dragon Ball (Dragonballdle) – giao diện. Luật ở engine.js, dữ liệu nhân vật ở data.js / media.js, phòng/mạng dùng shared/net/simplenet.js.
// Ảnh lưu trên web mình ở img/ch, img/sh, img/pf – ảnh nào chưa có thì tự quay về wiki (onerror), giống bản gốc.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { START, dayAns, daySpd } from './daily.js?v=1';
import { vnDay, dayNo, drawCard, shareText, history } from './daily-ui.js?v=1';
import { gameKit, $, $$, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const { CH, PIC, FACE, SH, EMO, IMG_BASE, MODES, COLS, GENDER, MAX_TRY } = E;
const MK = Object.keys(MODES); /* cl sh spd emo */
const DK = m => 'ddb-' + m; /* khoá bảng điểm Hôm nay – mỗi chế độ một bảng riêng, không đụng dn-* của Đoán Nhạc */
const MI = m => E.MODE_NAME[m].split(' ')[0], MN = m => E.MODE_NAME[m].split(' ').slice(1).join(' ');
const LOSS = MAX_TRY + 1; /* giá trị gửi bảng điểm khi thua: X/15 */
const vShort = v => v > 0 && v <= MAX_TRY ? `${v}/${MAX_TRY}` : `X/${MAX_TRY}`; /* kết quả Hôm nay gọn: "4/15" · "X/15" */
const dayMark = v => v > 0 && v <= MAX_TRY ? `✓ ${v} lần` : `✗ X/${MAX_TRY}`;
const fmtS = v => (Math.round(v * 10) / 10).toLocaleString('vi-VN') + ' giây';
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const byName = new Map(CH.map((c, i) => [c[0], i]));

// ---------- ảnh + ô chữ cái đầu ----------
/* màu ô chữ cái đầu theo chủng tộc đầu tiên */
const VC = { Saiyan: '#e8590c', 'Người Trái Đất': '#1c7ed6', 'Người Namek': '#2b8a3e', Android: '#5c677d', 'Thần tộc (Kaio)': '#7048e8', 'Tộc Frieza': '#9c36b5', Majin: '#d6336c', 'Thiên sứ': '#1098ad', 'Rồng thần': '#2f9e44' };
const PAL = ['#e8590c', '#0ca678', '#ae3ec9', '#1098ad', '#d9480f', '#5c7cfa', '#d6336c', '#495057'];
const vcol = c => { const f = CH[c][5][0] || ''; if (VC[f]) return VC[f]; let h = 0; for (const ch of f || CH[c][0]) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const initial = c => (CH[c][0].normalize('NFD').replace(/^(Future|Dr\.|Mr\.|Master|King|Grand|Supreme|General|Captain|Emperor|Lord|Android) /, '')[0] || '?').toUpperCase();
const PW = [80, 160, 240, 320, 400];
const hh = E.hh; /* FNV-1a, khớp tên file ảnh trên web mình */
const wiki = (path, n) => /scale-to-width-down\/\d+/.test(path) ? IMG_BASE + path.replace(/scale-to-width-down\/\d+/, 'scale-to-width-down/' + n) : IMG_BASE + path;
const sized = (path, n) => 'img/ch/' + hh(path) + (n <= 160 ? 's' : '') + '.webp';
/* ảnh trên web mình lỗi (chưa tải về) → thử bản trên wiki một lần */
const WIKI = new Map();
document.addEventListener('error', e => {
  const t = e.target; if (!t || t.tagName !== 'IMG') return;
  const w = !t.dataset.wk && WIKI.get(t.getAttribute('src'));
  if (w) { t.dataset.wk = 1; t.referrerPolicy = 'no-referrer'; t.src = w; return; }
  const b = t.classList.contains('dn-pic') && t.closest('.dn-face, .db-sh, .db-spdimg'); if (b) b.classList.add('bad'); /* cả hai nguồn đều lỗi → còn chữ cái đầu / thông báo */
}, true);
const picUrl = (c, need = 400) => { const p = PIC[c]; if (!p) return ''; const n = PW.find(x => x >= need) || 400, u = sized(p[0], n); WIKI.set(u, wiki(p[0], n)); return u; };
/* 🌑 ảnh tách nền: đề phòng chỉ gửi mã băm → tra lại đường dẫn wiki (trình duyệt vẫn có bảng SH) để quay về wiki khi web mình chưa có ảnh */
const SHMAP = new Map(SH.map(p => p ? [hh(p[0]), p[0]] : null).filter(Boolean));
const shUrl = k => { const u = 'img/sh/' + k + '.webp', p = SHMAP.get(k); if (p) WIKI.set(u, wiki(p, 600)); return u; };
const shOf = c => SH[c] ? shUrl(hh(SH[c][0])) : '';
const LOADED = new Set();
document.addEventListener('load', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.classList.contains('dn-pic')) LOADED.add(t.getAttribute('src')); }, true);
const IMG = (src, extra = '', cls = '', lazy = true) => `<img class="dn-pic${cls}${LOADED.has(src) ? ' ld' : ''}" src="${esc(src)}" alt="" referrerpolicy="no-referrer"${lazy ? ' loading="lazy"' : ''} decoding="async" onload="this.classList.add('ld')"${extra}>`;
const r1 = v => Math.round(v * 10) / 10;
/* 🖼️ chân dung vuông: FACE[c] = [cx, cy, cạnh] (% ngang, % dọc, % chiều ngang) → ảnh đặt tuyệt đối, tâm mặt vào giữa khung; chưa có FACE thì phủ khung ngắm 50% 20%.
   Có chân dung cắt sẵn (PF) thì dùng luôn. Dưới ảnh luôn có chữ cái đầu trên nền màu chủng tộc. */
function faceImg(c, hint) {
  const p = PIC[c], f = FACE[c], dpr = 2;
  if (E.PF[c]) return { url: 'img/pf/' + hh(CH[c][0]) + '.webp', extra: ' style="width:100%;height:100%;left:0;top:0;object-fit:cover"', cls: ' fc' }; /* chân dung cắt sẵn từ ảnh tách nền */
  if (!p) { const u = shOf(c); return u ? { url: u, extra: ' style="object-fit:cover;object-position:50% 8%"', cls: '' } : null; }
  const W = p[1] || 1, H = p[2] || 1;
  if (f && f[2] > 0) {
    const wp = 10000 / f[2], hp = wp * H / W;
    const l = Math.min(0, Math.max(100 - wp, 50 - f[0] / 100 * wp));
    const t = hp >= 100 ? Math.min(0, Math.max(100 - hp, 50 - f[1] / 100 * hp)) : (100 - hp) / 2;
    return { url: picUrl(c, hint * wp / 100 * dpr), extra: ` style="width:${r1(wp)}%;left:${r1(l)}%;top:${r1(t)}%"`, cls: ' fc' };
  }
  return { url: picUrl(c, hint * Math.max(1, W / H) * dpr), extra: '', cls: '' };
}
function portrait(c, px = 44, { cls = '', hint = px || 80, lazy = true } = {}) {
  const fi = faceImg(c, hint), img = fi ? IMG(fi.url, fi.extra, fi.cls, lazy) : '';
  return `<span class="dn-face${cls}" style="${px ? `--s:${px}px;` : ''}--vc:${vcol(c)}" aria-hidden="true"><b>${esc(initial(c))}</b>${img}</span>`;
}

// ---------- 🔔 tiếng hiệu ứng (WebAudio tự tổng hợp) ----------
let AC = null;
const sfxOn = () => ls.get('ddb-sfx') !== '0';
function tone(f, at, dur, type = 'triangle', vol = 0.08) {
  if (!sfxOn()) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
    const t0 = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.03);
  } catch (e) {}
}
const SFX = {
  flip: i => tone(380 + i * 45, i * 0.18, 0.06, 'square', 0.025),
  ok: (at = 0) => [523, 659, 784, 1047].forEach((f, i) => tone(f, at + i * 0.09, 0.24, 'triangle', 0.09)),
  no: () => { tone(220, 0, 0.16, 'sawtooth', 0.035); tone(165, 0.09, 0.22, 'sawtooth', 0.035); },
};
const buzz = p => { try { if (ls.get('bgvn-haptic') !== '0' && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
function sfxGuess(mode, ok) {
  if (mode === 'cl' && !reduced()) { for (let i = 1; i < COLS.length; i++) SFX.flip(i - 1); if (ok) SFX.ok((COLS.length - 1) * 0.18); }
  else if (ok) SFX.ok(); else SFX.no();
  if (ok) buzz([30, 50, 30]);
}
const drawSfx = () => $$('#btn-sfx, #btn-sound').forEach(b => { b.textContent = sfxOn() ? '🔔' : '🔕'; b.title = b.ariaLabel = sfxOn() ? 'Tắt tiếng hiệu ứng' : 'Bật tiếng hiệu ứng'; });

// ---------- vẽ đề / lần đoán (dùng chung cho phòng + Tốc độ) ----------
/* cột Tập ra mắt: mũi tên vẽ to làm nền ô */
const ARROW = { ru: ' ↑', rd: ' ↓' };
const ARC_CLS = { ru: ' au', rd: ' ad' };
function cellText(c, [, k, t]) {
  const v = CH[c][k];
  if (t === 'eq') return k === 2 ? GENDER[v] || v : v;
  if (t === 'arr') return v.length ? v.join(', ') : 'Không';
  if (t === 'deb') return CH[c][6];
  if (t === 'first') return E.FIRST[E.firstOf(c)] || E.firstOf(c);
  return CH[c][0];
}
/* 🐉 bảng so sánh: hàng mới nhất ở trên, hàng vừa đoán lật lần lượt từng ô (anim = chỉ số lần đoán cần lật) */
function clTable(g, fbs, anim = -1) {
  if (!g.length) return '';
  const rows = g.map((c, i) => [c, fbs[i], i]).reverse();
  return `<div class="dn-tbl" role="region" aria-label="Các lần đoán – vuốt ngang để xem hết" tabindex="0"><table><thead><tr>${COLS.map(c => `<th scope="col">${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map(([c, fb, i]) => `<tr class="${i === anim && !reduced() ? 'new' : ''}">${COLS.map((col, j) => {
    if (!j) return `<th scope="row" class="nm ${fb[0]}" title="${esc(CH[c][0])}"><div>${portrait(c, 0, { hint: 88 })}<span>${esc(CH[c][0])}</span></div></th>`;
    const tx = cellText(c, col) + (ARROW[fb[j]] || '');
    return `<td class="c ${fb[j][0]}${ARC_CLS[fb[j]] || ''}" style="--i:${j - 1}" title="${esc(tx)}"><span>${esc(cellText(c, col))}</span></td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* chế độ khác: tên đã đoán thành chip có chân dung (sai = đỏ gạch ngang, đúng = xanh), mới nhất đầu */
const chips = (g, fbs) => g.length ? `<ul class="dn-chips" aria-label="Các lần đoán">${g.map((c, i) => [c, fbs[i]]).reverse().map(([c, f]) => `<li class="${f === 'g' ? 'ok' : 'no'}">${portrait(c, 48)}<span>${esc(CH[c][0])}</span></li>`).join('')}</ul>` : '';
let EMO_LAST = ''; /* bộ emoji đã vẽ lần trước – chỉ nảy ô khi vừa lộ thêm */
const LEGEND = '<p class="dn-legend"><span><i class="g"></i>Trùng hết</span><span><i class="y"></i>Một phần</span><span><i class="r"></i>Không trùng</span><span><i class="ar u"></i>ra mắt muộn hơn</span><span><i class="ar d"></i>sớm hơn</span></p>';
/* 🌑 mức gợi ý: 0 bóng đen kịt · 1 lộ nét mờ (sai 5 lần) · 2 hiện màu mờ (sai 10 lần) · 3 đủ màu (giải xong / hết vòng) */
const SH_TXT = ['🌑 Sai 5 lần sẽ lộ nét mờ bên trong bóng', '🌘 Đã lộ nét mờ · sai 10 lần hiện màu mờ', '🌗 Đã hiện màu mờ', ''];
const shNext = (lv, wrong) => lv === 0 ? `🌑 Sai ${E.SH_HINT[0] - wrong} lần nữa sẽ lộ nét mờ bên trong bóng` : lv === 1 ? `🌘 Đã lộ nét mờ · sai ${E.SH_HINT[1] - wrong} lần nữa hiện màu mờ` : SH_TXT[lv];
function promptHTML(mode, q, open, wrong) {
  if (!q) return '';
  if (mode === 'cl') return open ? '' : `<div class="dn-card dn-cl"><p>Đoán nhân vật Dragon Ball bí ẩn – mỗi lần đoán lật ra một hàng so sánh.</p>${LEGEND}</div>`;
  if (mode === 'emo') {
    const n = q.emo.length, N = E.EMO_N, ek = q.emo.join('|'), fresh = ek !== EMO_LAST; EMO_LAST = ek;
    return `<div class="dn-card dn-emoc"><small>Nhân vật nào đây? · ${n}/${N} emoji</small><ol class="dn-emo" aria-label="Emoji gợi ý">${Array.from({ length: N }, (_, i) => i < n
      ? `<li class="${i === n - 1 && i && !open && fresh ? 'new' : ''}"><span>${esc(q.emo[i])}</span></li>` : '<li class="lock" aria-label="Chưa lộ"><span aria-hidden="true">?</span></li>').join('')}</ol>${open ? '' : `<p class="dn-next">${n < N ? '💡 Mỗi lần đoán sai lộ thêm một emoji' : 'Đã lộ hết emoji'}</p>`}</div>`;
  }
  if (mode === 'sh') {
    const u = shUrl(q.sh), im = cls => IMG(u, ` width="${q.w}" height="${q.h}"`, ' ' + cls, false);
    return `<div class="dn-card db-shc"><small>${open ? 'Đây là…' : 'Bóng này của ai?'}</small><div class="db-sh lv${q.lv}" style="--ar:${q.w}/${q.h}" role="img" aria-label="Bóng nhân vật bí ẩn">${im('bk')}${im('co')}<p class="db-shbad">🖼️ Chưa tải được ảnh</p></div><p class="dn-next db-shn">${open ? '' : shNext(q.lv, wrong)}</p></div>`;
  }
  return '';
}
/* vẽ đề vào el; 🌑 cùng ảnh thì chỉ đổi mức (chuyển màu mượt, không tải lại) */
function setPrompt(el, mode, q, open, wrong) {
  const box = mode === 'sh' && q ? el.querySelector('.db-sh') : null;
  if (box && box.querySelector('img').getAttribute('src') === shUrl(q.sh)) {
    box.className = 'db-sh lv' + q.lv; el.querySelector('.db-shn').textContent = open ? '' : shNext(q.lv, wrong); el.querySelector('.db-shc small').textContent = open ? 'Đây là…' : 'Bóng này của ai?'; return;
  }
  el.innerHTML = promptHTML(mode, q, open, wrong);
}
/* thẻ đáp án: ảnh to + tên + chủng tộc · hành tinh */
function ansHTML(mode, a, title) {
  if (!a) return '';
  const c = a.c, C = CH[c];
  return `<div class="dn-ans">${portrait(c, 0, { cls: ' dn-big', hint: 200 })}<div class="dn-ansx"><small>${esc(title)}</small><h2>${esc(C[0])}</h2><p>${esc([C[5].join(', '), C[4].join(', ')].filter(x => x && x !== 'Không rõ').join(' · '))}</p><p>${esc(C[6])}</p></div></div>`;
}

// ---------- ô đoán có gợi ý (một ô dùng chung, chuyển giữa các màn để bàn phím điện thoại khỏi đóng) ----------
const FORM = document.createElement('form');
FORM.className = 'dn-gf'; FORM.autocomplete = 'off';
FORM.innerHTML = `<div class="dn-sw"><span class="sic" aria-hidden="true">🔍</span><input id="gin" maxlength="40" placeholder="Gõ tên nhân vật (Goku, Cađíc, Ma Bư…)…" enterkeyhint="go" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="Tên nhân vật" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sug"><ul class="sug" id="sug" role="listbox" aria-label="Gợi ý nhân vật" hidden></ul></div><button class="btn pri" type="submit">Đoán</button>`;
const GIN = FORM.querySelector('#gin'), SUG = FORM.querySelector('#sug');
let formCtx = { kind: 'room', skip: new Set() }, sugList = [], sugNote = [], sugI = -1;
function mountForm(slot, kind, skip) { formCtx = { kind, skip }; if (FORM.parentNode !== slot) { slot.innerHTML = ''; slot.append(FORM); } if (GIN.value) suggest(); }
function sugClose() { SUG.hidden = true; GIN.setAttribute('aria-expanded', 'false'); GIN.removeAttribute('aria-activedescendant'); sugI = -1; }
function suggest() {
  const q = GIN.value; sugI = -1;
  const hits = q.trim() ? E.searchX(q, 8, formCtx.skip) : [];
  sugList = hits.map(h => h[0]); sugNote = hits.map(h => h[1]);
  /* biệt danh khớp ("bo gohan", "cadic") → ghi chú dưới tên: "Bố Gohan · Cha của Gohan và Goten" */
  SUG.innerHTML = hits.map(([c, note], i) => `<li role="option" id="sg${i}" data-i="${i}" aria-selected="false">${portrait(c, 44, { lazy: false })}<span class="sn">${esc(CH[c][0])}${note ? `<small>${esc(note)}</small>` : ''}</span></li>`).join('');
  warmGuess(sugList.slice(0, 5));
  if (!sugList.length) { if (q.trim()) { SUG.innerHTML = '<li class="none" aria-disabled="true">Không thấy nhân vật này 🤔</li>'; SUG.hidden = false; } else sugClose(); return; }
  SUG.hidden = false; GIN.setAttribute('aria-expanded', 'true');
}
function sugMark() { SUG.querySelectorAll('li[data-i]').forEach((li, i) => { li.classList.toggle('on', i === sugI); li.setAttribute('aria-selected', String(i === sugI)); }); if (sugI >= 0) { GIN.setAttribute('aria-activedescendant', 'sg' + sugI); const li = SUG.querySelector('#sg' + sugI); if (li) li.scrollIntoView({ block: 'nearest' }); } }
function choose(c, keep) {
  if (c == null || c < 0) { ui.toast('Không có nhân vật này – chọn trong danh sách gợi ý nha.'); return; }
  if (formCtx.skip.has(c)) { ui.toast('Bạn đoán nhân vật này rồi.'); return; }
  GIN.value = ''; sugClose();
  if (formCtx.kind === 'room') ui.act({ type: 'guess', c });
  else if (formCtx.kind === 'spd') spdGuess(c);
  if (keep) GIN.focus({ preventScroll: true });
}
GIN.addEventListener('input', () => { if (!spdAuto()) suggest(); }); /* ⏱️ gõ đúng tên người đang hiện → nhận luôn, khỏi bấm Enter */
GIN.addEventListener('focus', () => { if (GIN.value.trim()) suggest(); });
GIN.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!sugList.length) return; e.preventDefault(); if (SUG.hidden) suggest(); sugI = (sugI + (e.key === 'ArrowDown' ? 1 : -1) + sugList.length + (sugI < 0 && e.key === 'ArrowUp' ? 1 : 0)) % sugList.length; sugMark(); }
  else if (e.key === 'Escape') sugClose();
});
FORM.addEventListener('submit', e => {
  e.preventDefault(); const keep = document.activeElement === GIN; if (!GIN.value.trim()) return;
  /* Enter: mục đang chọn → tên gõ đúng → gợi ý đầu tiên */
  const exact = E.findChar(GIN.value);
  if (sugI >= 0) return choose(sugList[sugI], keep);
  if (exact >= 0 && !formCtx.skip.has(exact)) return choose(exact, keep);
  /* biệt danh nhiều người cùng mang hoặc gợi ý đầu chỉ khớp biệt danh → bắt chọn trong danh sách, không tự đoán hộ */
  if (E.akaAmbiguous(GIN.value) || (sugList.length > 1 && sugNote[0])) { suggest(); ui.toast('Có nhiều nhân vật khớp – chọn một người trong danh sách gợi ý nha.'); return; }
  choose(sugList.length ? sugList[0] : exact, keep);
});
/* chuột: giữ tiêu điểm ở ô gõ; chạm: chọn bằng click (kéo ngón tay trên danh sách là cuộn, không bị chọn nhầm) */
document.addEventListener('pointerdown', e => { if (e.target.closest('#sug')) { if (e.pointerType === 'mouse') e.preventDefault(); return; } if (!e.target.closest('#gin')) sugClose(); });
SUG.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) choose(sugList[+li.dataset.i], document.activeElement === GIN); });

// ---------- ⚡ tải trước ảnh ----------
/* tải ngầm một ảnh (cùng đường dẫn với <img> sẽ vẽ → lần sau lấy từ bộ nhớ đệm, hiện ngay) */
const warmed = new Set();
function warm(url) { if (!url || warmed.has(url)) return; warmed.add(url); try { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.decoding = 'async'; im.onload = () => LOADED.add(url); im.src = url; } catch (e) {} }
/* gợi ý vừa hiện → tải trước chân dung đúng cỡ sẽ vẽ khi đoán người đó (🧩 bảng 88px, chế độ khác chip 48px) */
function warmGuess(list) {
  const mode = formCtx.kind === 'spd' ? 'spd' : ui.view && ui.view.opts && ui.view.opts.mode, hint = mode === 'cl' ? 88 : 48; if (mode === 'spd') return;
  for (const c of list) { const f = faceImg(c, hint); if (f) warm(f.url); }
}
/* lúc rảnh: chân dung nhỏ (cỡ gợi ý 44px) của ~150 nhân vật nổi tiếng nhất. Mạng tiết kiệm dữ liệu / 2G thì thôi */
(function idleWarm() {
  try { const cn = navigator.connection; if (cn && (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || ''))) return; } catch (e) {}
  const urls = CH.map((c, i) => i).filter(i => PIC[i] || SH[i]).sort((a, b) => CH[a][1] - CH[b][1] || a - b).slice(0, 150).map(c => faceImg(c, 44).url);
  const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 400));
  let i = 0; const step = dl => { for (let k = 0; k < 8 && i < urls.length && dl.timeRemaining() > 2; k++) warm(urls[i++]); if (i < urls.length) idle(step, { timeout: 4000 }); };
  addEventListener('load', () => setTimeout(() => idle(step, { timeout: 4000 }), 1200), { once: true });
})();

// ---------- 📅 Hôm nay + ♾️ Unlimited (chơi một mình qua gameKit, như Đoán Nhạc) ----------
/* Hôm nay: đề chung cả web, main.js tính sẵn đáp án (dayAns) rồi gửi kèm vào opts.ans – engine chỉ việc chơi 1 vòng.
   Unlimited: 5 vòng ngẫu nhiên trong cả kho, đề không lặp trong ván. */
function startSolo(kind, mode) {
  if (mode === 'spd') return openSpd(kind); /* ⏱️ Tốc độ chơi cục bộ, không qua phòng */
  if (ui.closeModal) ui.closeModal(); if (ui.net) ui.leave();
  const h = ui.startHost(true, true);
  if (kind === 'day') { const day = vnDay(), ans = dayAns(mode, day); if (ans < 0) { ui.toast('Chế độ này hôm nay chưa có đề.'); ui.leave(); return; } h.start({ day, mode, ans, time: 0 }); }
  else h.start({ mode, rounds: 5, time: 180 });
}
/* 📅 chọn chế độ hôm nay: mỗi ô một đề, chơi rồi thì hiện kết quả */
function startDay() {
  const day = vnDay(), no = dayNo(day, START);
  ui.openModal(`<div class="guide dpk"><h2>📅 Đề hôm nay #${no}</h2><p>Mỗi chế độ một đề – cả web đoán chung, mai đổi đề mới.</p><div class="dgrid">${MK.map(m => { const h = history(DK(m)), done = day in h, v = h[day], ok = dayAns(m, day) >= 0;
    return `<button class="dcell${done ? ' done' : ''}" data-dm="${m}"${ok ? '' : ' disabled'}><b>${esc(MODES[m])}</b><small>${!ok ? 'Sắp có' : done ? (m === 'spd' ? `✓ ${v} giây` : v > 0 && v <= MAX_TRY ? `✓ ${v} lần` : '✗ X/15') : '▶ Chơi'}</small></button>`; }).join('')}</div><div id="dcard2"></div>
    <div class="btns"><button class="btn" id="m-more">♾️ Chơi Unlimited</button><button class="btn" id="m-close">Đóng</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
  $('#m-more').onclick = () => startFree();
  document.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => {
    const m = b.dataset.dm, h = history(DK(m));
    if (!(day in h)) return startSolo('day', m);
    const box = $('#dcard2'); box.innerHTML = `<div class="btns"><button class="btn" id="m-share">📋 Chép kết quả ${esc(MODES[m])}</button></div><div id="dcard3"></div>`;
    dayCard($('#dcard3'), m, day, h[day]); $('#m-share').onclick = () => dayShare(m, day, h[day], null);
  });
}
/* ♾️ chọn chế độ Unlimited */
function startFree() {
  ui.openModal(`<div class="guide dpk"><h2>♾️ Unlimited</h2><p>Chọn chế độ – chơi 5 vòng ngẫu nhiên, đề không lặp trong ván.</p><div class="dgrid">${MK.map(m => `<button class="dcell" data-fm="${m}"><b>${esc(MODES[m])}</b><small>${m === 'spd' ? '10 nhân vật · đua giờ' : '5 vòng · tối đa 15 lần đoán'}</small></button>`).join('')}</div>
    <div class="btns"><button class="btn" id="m-close">Đóng</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
  document.querySelectorAll('[data-fm]').forEach(b => b.onclick = () => startSolo('free', b.dataset.fm));
}
$$('.dn-day').forEach(b => b.onclick = () => startSolo('day', b.dataset.mode));
$('#btn-free').onclick = startFree;

/* 📅 thẻ so sánh Hôm nay – nhóm theo số lần đoán (cl/sh/emo) hoặc số giây (spd) */
const BK = [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6–7', 7], [8, '8–10', 10], [11, '11–15', MAX_TRY]].map(([a, label, b = a]) => ({ label, of: v => v >= a && v <= b }))
  .concat({ label: 'X', of: v => v === LOSS, x: true });
const BK_SPD = [[1, 30, '≤ 30s'], [31, 45, '31–45s'], [46, 60, '46–60s'], [61, 90, '61–90s'], [91, 120, '91–120s'], [121, 180, '2–3 ph'], [181, E.SPD_MAXV, '> 3 ph']].map(([a, b, label]) => ({ label, of: v => v >= a && v <= b }));
function dayCard(el, mode, day, v) {
  if (mode === 'spd') return drawCard(el, { g: DK(mode), day, v, buckets: BK_SPD, mainLabel: 'Thời gian', main: v => v + ' giây',
    avg: list => list.length ? list.reduce((a, x) => a + x, 0) / list.length : null, avgFmt: a => Math.round(a) + ' giây',
    sentence: pct => `${pct}% người khác cũng về đích trong khoảng này` });
  drawCard(el, { g: DK(mode), day, v, buckets: BK, mainLabel: 'Kết quả', main: vShort,
    avg: list => { const w = list.filter(x => x > 0 && x <= MAX_TRY); return w.length ? w.reduce((a, x) => a + x, 0) / w.length : null; },
    sentence: (pct, x) => x > 0 && x <= MAX_TRY ? `${pct}% người khác cũng đoán ra sau ${x} lần` : `${pct}% người khác cũng chưa đoán ra sau ${MAX_TRY} lần` });
}
/* 📋 chép kết quả: chỉ ô màu, không có tên nhân vật */
const SQ = x => x === 'g' ? '🟩' : x === 'y' ? '🟨' : '🟥';
function dayShare(mode, day, v, tries) {
  const no = dayNo(day, START);
  let t;
  if (mode === 'spd') {
    t = `Đoán Dragon Ball ${MODES.spd} #${no} 🐉 ${v} giây\ngumballzgames.vercel.app/doandb/`;
  } else {
    const fbs = (tries || []).map(f => f), body = mode === 'cl' ? fbs.map(f => f.map(SQ).join('')).join('\n') : fbs.map(SQ).join('');
    t = `Đoán Dragon Ball ${MODES[mode]} #${no} 🐉 ${vShort(v)}\n${body ? body + '\n' : ''}gumballzgames.vercel.app/doandb/`;
  }
  shareText(t).then(r => { if (r === 'copy') ui.toast('Đã chép kết quả – dán cho bạn bè nha 📋'); else if (r === false) ui.toast('Chưa chép được – thử lại nha.'); });
}
/* đếm giờ tới đề mới (0 giờ VN) */
function tickCd() {
  const ms = 864e5 - ((Date.now() + 7 * 3600e3) % 864e5), s = Math.floor(ms / 1000);
  const t = [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(x => String(x).padStart(2, '0')).join(':');
  $$('[data-cd]').forEach(e => { e.textContent = t; });
}
setInterval(tickCd, 1000);
/* màn hình đầu: nút đề hôm nay hiện trạng thái đã chơi */
function drawHome() {
  const day = vnDay(), no = dayNo(day, START);
  for (const m of MK) {
    const b = $('#btn-day-' + m); if (!b) continue;
    const h = history(DK(m)), done = day in h, ok = dayAns(m, day) >= 0, v = h[day];
    b.disabled = !ok; b.classList.toggle('done', done); b.classList.toggle('lost', done && !(v > 0 && v <= MAX_TRY));
    b.innerHTML = m === 'cl' ? `🐉 Cổ điển hôm nay <small>#${no}${done ? ` · ${dayMark(v)}` : ''}</small>`
      : `<i aria-hidden="true">${MI(m)}</i><span>${esc(MN(m))}</span><small>${!ok ? 'Sắp có' : done ? (m === 'spd' ? `✓ ${v} giây` : v > 0 && v <= MAX_TRY ? `✓ ${v}` : `✗ X/${MAX_TRY}`) : 'Hôm nay'}</small>`;
  }
}
drawHome(); setInterval(drawHome, 60000);

// ---------- ⏱️ Tốc độ: 10 nhân vật nối nhau, đếm giây lên, Bỏ qua +10 giây (chơi cục bộ, không qua phòng) ----------
/* SPD = { kind, list: [10 chỉ số], i: người đang hiện, res: [{ c, ok, t }] (t = ms tính từ lúc bắt đầu), t0: mốc bắt đầu | 0, end: ms tổng | 0, skips, wrong, secs }.
   Lưu localStorage bằng tên – tải lại trang giữa chừng thì đồng hồ vẫn chạy tiếp (không dừng được). */
let SPD = null;
const readJ = (k, d) => { try { const v = JSON.parse(ls.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
function spdFrom(st, kind, day) {
  const list = (Array.isArray(st && st.list) ? st.list : []).map(n => byName.get(n)).filter(x => x != null);
  if (list.length !== E.SPD_N) return null;
  const res = (Array.isArray(st.res) ? st.res : []).map(r => ({ c: byName.get(r.n), ok: r.ok ? 1 : 0, t: +r.t || 0 })).filter(r => r.c != null);
  const G = { kind, mode: 'spd', day, list, res, i: res.length, t0: +st.t0 || 0, end: +st.end || 0, skips: res.filter(r => !r.ok).length, wrong: st.wrong | 0 };
  G.secs = G.end ? E.spdSecs(G.end, G.skips) : 0;
  return G;
}
function saveSpd(G) {
  if (!G.list || G.list.length !== E.SPD_N) return;
  const o = { list: G.list.map(c => CH[c][0]), res: G.res.map(r => ({ n: CH[r.c][0], ok: r.ok, t: r.t })), t0: G.t0, end: G.end, wrong: G.wrong };
  if (G.kind === 'day') o.day = G.day;
  ls.set(G.kind === 'day' ? 'ddb-d-spd' : 'ddb-f-spd', JSON.stringify(o));
}
function newSpd() { const G = { kind: 'free', mode: 'spd', list: E.spdPick(), res: [], i: 0, t0: 0, end: 0, skips: 0, wrong: 0, secs: 0 }; if (G.list.length === E.SPD_N) saveSpd(G); return G; }
function loadSpd(kind) {
  if (kind === 'day') {
    const day = vnDay(), list = daySpd(day);
    if (!list.length) return { kind, mode: 'spd', day, list: [], res: [], i: 0, t0: 0, end: 0, skips: 0, wrong: 0, secs: 0 };
    const st = readJ('ddb-d-spd', {}) || {};
    const G = st.day === day && spdFrom(st, kind, day) || { kind, mode: 'spd', day, list, res: [], i: 0, t0: 0, end: 0, skips: 0, wrong: 0, secs: 0 };
    G.past = !G.end && day in history(DK('spd')); if (G.past) { G.secs = history(DK('spd'))[day]; G.end = 1; }
    return G;
  }
  return spdFrom(readJ('ddb-f-spd', null), 'free') || newSpd();
}
function openSpd(kind) {
  if (ui.closeModal) ui.closeModal(); if (ui.net) ui.leave();
  SPD = loadSpd(kind); ui.show('screen-spd'); drawSpd(); scrollTo(0, 0);
}
const spdRun = () => !!(SPD && SPD.t0 && !SPD.end && $('#screen-spd').classList.contains('active'));
const spdNow = () => SPD && SPD.t0 ? (SPD.end || Date.now() - SPD.t0) : 0;
const fmtClock = ms => { const t = Math.max(0, ms) / 1000, m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s.toFixed(1).padStart(4, '0')}`; };
/* ảnh của người đang hiện: ảnh tách nền đủ màu (có) hoặc chân dung to */
const spdImg = c => SH[c] ? `<div class="db-spdimg">${IMG(shOf(c), ` width="${SH[c][1]}" height="${SH[c][2]}"`, '', false)}<p class="db-shbad">🖼️ Chưa tải được ảnh</p></div>` : portrait(c, 0, { cls: ' dn-big db-spdface', hint: 240, lazy: false });
const spdDots = G => `<ol class="db-dots" aria-label="Tiến độ">${G.list.map((c, k) => `<li class="${k < G.res.length ? (G.res[k].ok ? 'ok' : 'no') : k === G.i && !G.end ? 'cur' : ''}"></li>`).join('')}</ol>`;
function drawSpd() {
  const body = $('#spd-body'); if (!body) return;
  $('#spd-title').textContent = SPD.kind === 'day' ? `⏱️ Tốc độ hôm nay #${dayNo(SPD.day || vnDay(), START)}` : '⏱️ Tốc độ Unlimited';
  if (!SPD.list || SPD.list.length !== E.SPD_N) {
    body.innerHTML = `<div class="dn-card dn-soon"><h2>⏱️ Tốc độ – sắp có</h2><p>Ảnh nhân vật đang được chuẩn bị. Trong lúc chờ, thử các chế độ khác nha!</p></div>`;
    return;
  }
  if (SPD.end) {
    const solvedN = SPD.res.filter(r => r.ok).length, v = SPD.past ? SPD.secs : E.spdV(SPD.secs);
    body.innerHTML = `<div class="dn-res"><div class="db-spdres"><small>${SPD.kind === 'day' ? `⏱️ Tốc độ hôm nay #${dayNo(SPD.day, START)}` : '⏱️ Về đích'}</small><b>${fmtS(SPD.secs)}</b><p>${solvedN}/${E.SPD_N} đoán ra · ${SPD.skips} lần bỏ qua${SPD.wrong ? ` · ${SPD.wrong} lần gõ sai` : ''}</p></div><div id="spd-card"></div>
      <div class="dn-btns"><button type="button" class="btn" data-spd="share">📋 Chép kết quả</button><button type="button" class="btn big pri" data-spd="next">${SPD.kind === 'day' ? '♾️ Unlimited ▶' : 'Lượt mới ▶'}</button><button type="button" class="btn" data-spd="day">📅 Đề hôm nay</button></div></div>
      ${SPD.res.length ? `<ol class="db-spdlist">${SPD.res.map((r, k) => `<li class="${r.ok ? 'ok' : 'no'}">${portrait(r.c, 40)}<span>${esc(CH[r.c][0])}</span><small>${r.ok ? fmtS((r.t - (k ? SPD.res[k - 1].t : 0)) / 1000) : '⏭️ +' + E.SPD_SKIP + ' giây'}</small></li>`).join('')}</ol>` : ''}`;
    if (SPD.kind === 'day') dayCard($('#spd-card'), 'spd', SPD.day, v);
    return;
  }
  if (!SPD.t0) {
    body.innerHTML = `<div class="dn-card db-spdc db-spdgo"><small>${SPD.kind === 'day' ? 'Đề hôm nay · cả web chung 10 nhân vật' : '10 nhân vật ngẫu nhiên'}</small><h2>⏱️ Gõ tên ${E.SPD_N} nhân vật càng nhanh càng tốt</h2><p>Ảnh hiện lần lượt – gõ đúng tên là sang người kế. Bí thì <b>⏭️ Bỏ qua</b> (+${E.SPD_SKIP} giây). Đồng hồ chạy ngay khi bấm Bắt đầu.</p><button type="button" class="btn big pri" data-spd="go">▶ Bắt đầu</button></div><div id="spd-slot"></div><div class="dn-tools" id="spd-tools"></div>`;
    return;
  }
  const c = SPD.list[SPD.i];
  body.innerHTML = `<div class="dn-card db-spdc"><div class="db-spdh"><b class="db-clock" id="spd-clock">${fmtClock(spdNow() + SPD.skips * E.SPD_SKIP * 1000)}</b>${spdDots(SPD)}<span class="db-cnt">${SPD.i + 1}/${E.SPD_N}</span></div>${spdImg(c)}</div><div id="spd-slot"></div><div class="dn-tools" id="spd-tools"><span class="dn-cnt">Đoán sai không bị phạt · bỏ qua +${E.SPD_SKIP} giây</span><button type="button" class="chip" data-spd="skip">⏭️ Bỏ qua (+${E.SPD_SKIP}s)</button></div>`;
  mountForm($('#spd-slot'), 'spd', new Set());
  const nx = SPD.list[SPD.i + 1]; if (nx != null) { const f = SH[nx] ? shOf(nx) : (faceImg(nx, 240) || {}).url; if (f) warm(f); }
}
function spdStart() {
  if (!SPD || SPD.t0) return;
  SPD.t0 = Date.now(); saveSpd(SPD); drawSpd();
  for (const c of SPD.list.slice(0, 3)) { const f = SH[c] ? shOf(c) : (faceImg(c, 240) || {}).url; if (f) warm(f); }
  setTimeout(() => GIN.focus({ preventScroll: true }), 30);
}
function spdStep(ok) {
  const t = Date.now() - SPD.t0; SPD.res.push({ c: SPD.list[SPD.i], ok: ok ? 1 : 0, t }); if (!ok) SPD.skips++; SPD.i++;
  if (SPD.i >= E.SPD_N) { SPD.end = t; SPD.secs = E.spdSecs(t, SPD.skips); SFX.ok(); buzz([30, 50, 30]); }
  else if (ok) { tone(880, 0, 0.09, 'triangle', 0.07); tone(1320, 0.07, 0.12, 'triangle', 0.06); }
  saveSpd(SPD); drawSpd();
  if (!SPD.end) GIN.focus({ preventScroll: true });
}
function spdGuess(c) {
  if (!spdRun()) return;
  if (c === SPD.list[SPD.i]) return spdStep(true);
  SPD.wrong++; saveSpd(SPD); SFX.no(); buzz(40); ui.toast(`Không phải ${CH[c][0]} 😅`);
  const im = $('#spd-body .db-spdc'); if (im && !reduced()) { im.classList.remove('shake'); void im.offsetWidth; im.classList.add('shake'); }
}
/* gõ đúng tên người đang hiện (kể cả biệt danh riêng) → nhận luôn */
function spdAuto() {
  if (!spdRun() || formCtx.kind !== 'spd') return false;
  const c = E.findChar(GIN.value); if (c !== SPD.list[SPD.i]) return false;
  GIN.value = ''; sugClose(); spdStep(true); return true;
}
setInterval(() => { if (!spdRun()) return; const el = $('#spd-clock'); if (el) el.textContent = fmtClock(spdNow() + SPD.skips * E.SPD_SKIP * 1000); }, 100);
$('#screen-spd').addEventListener('click', e => {
  const b = e.target.closest('[data-spd]'); if (!b || !SPD) return; const s = b.dataset.spd;
  if (s === 'go') spdStart();
  else if (s === 'skip') { if (spdRun()) { SFX.no(); spdStep(false); } }
  else if (s === 'next') openSpd(SPD.kind === 'day' ? 'free' : 'free');
  else if (s === 'day') openSpd('day');
  else if (s === 'share') dayShare('spd', SPD.day || vnDay(), SPD.past ? SPD.secs : E.spdV(SPD.secs), null);
});
$('#btn-spd-back').onclick = () => { ui.show('screen-home'); drawHome(); };

// ---------- 👥 phòng chờ ----------
const OPTS = [
  ['mode', '🐉 Chế độ', E.ROOM_MODES.map(m => [m, MODES[m] + (E.hasMode(m) ? '' : ' (sắp có)')])], /* ⏱️ Tốc độ chỉ chơi một mình */
  ['rounds', '🔁 Số vòng', [[3, '3'], [5, '5'], [10, '10']]],
  ['time', '⏱️ Mỗi vòng', [[90, '90 giây'], [180, '3 phút'], [0, 'Không giới hạn']]],
  ['bot', '🤖 Máy', Object.entries(E.BOT_LV).map(([v, nm]) => [+v, nm])], /* mức của máy (nhanh + giỏi), không phải độ khó đề – đề luôn ngẫu nhiên cả kho */
];
const modeNote = m => ({ cl: 'So giới tính, màu tóc, hành tinh, chủng tộc, tập ra mắt, saga, phần… qua ô màu.', sh: `Đoán qua bóng đen – sai ${E.SH_HINT[0]} lần lộ nét mờ, sai ${E.SH_HINT[1]} lần hiện màu mờ.`, emo: `Đầu vòng lộ 1 emoji, mỗi lần sai lộ thêm 1 (tối đa ${E.EMO_N}).` })[m] || '';
function renderLobby(info, ui) {
  const o = info.opts, host = ui.isHost;
  /* chủ phòng: áp luật bàn đã chọn lần trước (một lần mỗi phòng) */
  if (host && ui.net && !ui.net.raw.__dbOpts) {
    const h = ui.net.raw; h.__dbOpts = 1; let sv = {}; try { sv = JSON.parse(ls.get('ddb-opts') || '{}'); } catch (e) {}
    setTimeout(() => { if (ui.net && ui.net.raw === h) for (const k of Object.keys(E.CHOICES)) if (k in sv && E.optOk(k, sv[k]) && ((ui.lobby && ui.lobby.opts) || o)[k] !== sv[k]) h.setOpt(k, sv[k]); }, 0);
  }
  $('#pcount').textContent = `${info.players.length} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected === false ? 'off' : ''}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${host && p.id !== 'host' ? `<button class="chip" data-rm="${p.id}" aria-label="Mời ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = host && info.players.length < NET.MAX ? '<div class="row-btns"><button class="btn" id="btn-addbot">🤖 Thêm máy</button></div>' : '';
  $('#opts').innerHTML = OPTS.map(([k, label, list]) => `<div class="opt"><b>${label}</b><div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${host && E.optOk(k, v) ? '' : 'disabled'}>${esc(nm)}</button>`).join('')}</div>${k === 'mode' ? `<small>${modeNote(o.mode)}</small>` : k === 'bot' ? '<small>Máy Dễ đoán chậm, hay chọn bừa · Khó đoán nhanh, sát hơn.</small>' : ''}</div>`).join('');
  $('#btn-start').style.display = host ? '' : 'none';
  $('#wait-msg').style.display = host ? 'none' : '';
}
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot();
  else if (b.dataset.opt) { const k = b.dataset.opt, v = k === 'mode' ? b.dataset.v : +b.dataset.v; if (!E.optOk(k, v)) return; h.setOpt(k, v); let sv = {}; try { sv = JSON.parse(ls.get('ddb-opts') || '{}'); } catch (x) {} sv[k] = v; ls.set('ddb-opts', JSON.stringify(sv)); }
});
$('#btn-start').onclick = () => ui.isHost && ui.net && ui.net.raw.start();

// ---------- 👥 ván chơi chung ----------
let shown = '', toSent = '', skew = 0, anim = -1;
const left = v => v.deadline ? (v.deadline - (Date.now() + skew)) / 1000 : null;
/* người khác: chỉ thấy màu ô lần đoán gần nhất của họ (tên đã đoán chỉ lộ khi hết vòng) */
function miniFb(mode, p) {
  if (p.solved) return `<i class="dn-st ok">✅ ${p.n}</i>`;
  if (!p.fb.length) return `<i class="dn-st">${p.done ? '🏳️' : '🤔'}</i>`;
  if (mode === 'cl') { const f = p.fb[p.fb.length - 1]; return `<i class="dn-sq" aria-label="Lần đoán gần nhất">${f.slice(1).map(x => `<u class="${x[0]}"></u>`).join('')}</i><i class="dn-st">${p.done ? (p.n >= MAX_TRY ? '💀' : '🏳️') : ''}${p.n}</i>`; }
  return `<i class="dn-st no">❌ ${p.n}${p.done ? (p.n >= MAX_TRY ? ' 💀' : ' 🏳️') : ''}</i>`;
}
function boardHTML(v) {
  if (v.players.length < 2) return '';
  return v.players.slice().sort((a, b) => b.pts - a.pts).map(p => `<div class="pl${p.solved ? ' ok' : p.done ? ' done' : ''}${p.id === ui.myId ? ' me' : ''}" data-pid="${p.id}">${avatar(p.name, 28)}<span class="nm">${esc(cleanName(p.name))}</span><b>${p.pts}</b>${v.phase === 'q' ? miniFb(v.opts.mode, p) : p.last ? `<i class="dn-st ${p.last.ok ? 'ok' : 'no'}">${p.last.ok ? `✅ ${p.last.n} · +${p.last.p}` : '❌'}</i>` : ''}</div>`).join('');
}
function revHTML(v, me) {
  const m = v.me, mode = v.opts.mode;
  const res = m ? (m.ok ? `✅ Bạn đoán ra sau <b>${m.g.length}</b> lần${me && me.last ? ` · +${me.last.p} điểm` : ''}` : m.g.length >= MAX_TRY ? `💀 Hết ${MAX_TRY} lượt – vòng này 0 điểm` : '❌ Vòng này bạn chưa đoán ra') : '';
  const list = v.players.length > 1 ? `<ul class="dn-rlist">${v.players.slice().sort((a, b) => ((b.last && b.last.p) || 0) - ((a.last && a.last.p) || 0)).map(p => `<li>${avatar(p.name, 26)}<span>${esc(cleanName(p.name))}</span><small>${p.last && p.last.ok ? `✅ ${p.last.n} lần · +${p.last.p}` : p.last && p.last.n >= MAX_TRY ? `💀 X/${MAX_TRY}` : '❌ chưa ra'}</small>${p.g && p.g.length && p.id !== ui.myId ? `<em>${p.g.slice(-3).map(c => esc(CH[c][0])).join(' → ')}</em>` : ''}</li>`).join('')}</ul>` : '';
  return `<div class="dn-res">${ansHTML(mode, v.ans, 'Đáp án vòng ' + (v.i + 1))}${res ? `<p class="dn-msg ${m && m.ok ? 'ok' : 'no'}">${res}</p>` : ''}${list}</div>`;
}
function endHTML(v, me) {
  const mode = v.opts.mode, w = v.players.filter(p => (v.winners || []).includes(p.id));
  return `<div class="dn-end"><h2>${v.players.length > 1 && w.length ? `🏆 ${w.map(p => esc(cleanName(p.name))).join(', ')} thắng!` : `🏁 Đoán đúng ${me ? me.ok : 0}/${v.total} vòng`}</h2>${me ? `<p>Bạn được <b>${me.pts}</b> điểm</p>` : ''}<ol class="dn-anslist">${(v.list || []).map(a => `<li>${portrait(a.c, 44)}<b>${esc(CH[a.c][0])}</b></li>`).join('')}</ol></div>`;
}
function renderDay(v, prev) {
  const mode = v.opts.mode, m = v.me, day = v.opts.day, val = m && m.ok ? m.g.length : LOSS, no = dayNo(day, START);
  $('#round').textContent = `${MODES[mode]} · Hôm nay #${no}`; $('#myscore').innerHTML = ''; $('#board').innerHTML = '';
  $('#stage').innerHTML = `<div class="dn-res">${ansHTML(mode, v.ans, `Đáp án hôm nay #${no}`)}${m ? `<p class="dn-msg ${m.ok ? 'ok' : 'no'}">${m.ok ? `🎉 Đoán ra sau <b>${m.g.length}</b> lần` : `💀 Hết ${MAX_TRY} lượt · <b>X/${MAX_TRY}</b>`}</p>` : ''}
    <div class="dn-stats"><div><small>Đề mới sau</small><b data-cd>--:--:--</b></div></div><div id="dcard"></div></div>`;
  dayCard($('#dcard'), mode, day, val); tickCd();
  const left = MK.filter(x => x !== mode && x !== 'spd' && dayAns(x, day) >= 0 && !(day in history(DK(x))));
  $('#acts').innerHTML = `<div class="row"><button class="btn" data-a="dshare">📋 Chép kết quả</button>${left.length ? `<button class="btn pri nx" data-a="dnext" data-m="${left[0]}">${MI(left[0])} ${esc(MN(left[0]))} ▶</button>` : `<button class="btn pri nx" data-a="dfree">♾️ Chơi tiếp ▶</button>`}</div>`;
  if (prev && prev.phase === 'q') sfxGuess(mode, !!(m && m.ok));
}
function render(v, prev) {
  skew = (v.now || Date.now()) - Date.now();
  const mode = v.opts.mode, me = v.players.find(p => p.id === ui.myId), st = $('#stage'), acts = $('#acts');
  if (v.opts.day && (v.phase === 'rev' || v.phase === 'ended')) { if (shown !== 'day|' + v.gid) { shown = 'day|' + v.gid; renderDay(v, prev); } return; }
  $('#round').textContent = v.opts.day ? `${MODES[mode]} · Hôm nay #${dayNo(v.opts.day, START)}` : v.phase === 'ended' ? '🏁 Hết ván' : v.i < 0 ? `${MODES[mode]} · chuẩn bị…` : `${MODES[mode]} · Vòng ${v.i + 1}/${v.total}`;
  $('#myscore').innerHTML = v.opts.day ? '' : me ? `<b>${me.pts}</b> điểm` : '<small>đang xem</small>';
  $('#board').innerHTML = boardHTML(v);
  const m = v.me, key = `${v.gid}|${v.i}|${v.phase}|${m ? m.g.length + ':' + m.done : 's'}`;
  if (shown === key) return;
  if (v.phase === 'ended') {
    st.innerHTML = endHTML(v, me);
    acts.innerHTML = ui.isHost ? '<div class="dn-btns"><button class="btn pri" data-a="again">🔁 Chơi lại</button><button class="btn" data-a="lobby">Về phòng chờ</button></div>' : '<p class="wait">Chờ chủ phòng mở ván mới…</p>';
    shown = key; return;
  }
  if (v.phase === 'intro') {
    st.innerHTML = `<div class="dn-intro"><h2>${MODES[mode]}</h2><p>${v.total} vòng${v.opts.time ? ` · ${v.opts.time} giây/vòng` : ''}</p><b id="cd"></b></div>`; acts.innerHTML = ''; shown = key; return;
  }
  const newRound = !prev || prev.gid !== v.gid || prev.i !== v.i || !st.querySelector('#r-prompt');
  if (newRound) { st.innerHTML = '<div id="r-prompt"></div><div id="r-res"></div><div id="r-slot"></div><div id="r-list"></div>'; GIN.value = ''; sugClose(); }
  const wrong = m ? m.g.length - (m.ok ? 1 : 0) : 0, open = v.phase === 'rev' || !!(m && m.ok);
  let a = -1;
  if (m && prev && prev.me && !newRound && m.g.length > prev.me.g.length) { a = m.g.length - 1; sfxGuess(mode, m.ok); }
  setPrompt($('#r-prompt'), mode, v.q, open, wrong);
  $('#r-res').innerHTML = v.phase === 'rev' ? revHTML(v, me) : m && m.ok ? `<div class="dn-res">${ansHTML(mode, v.ans, 'Chính xác!')}<p class="dn-msg ok">✅ Đúng sau <b>${m.g.length}</b> lần – chờ mọi người…</p></div>` : '';
  if (m && !m.done && v.phase === 'q') mountForm($('#r-slot'), 'room', new Set(m.g)); else $('#r-slot').innerHTML = '';
  $('#r-list').innerHTML = m ? (mode === 'cl' ? clTable(m.g, m.fb, a) : chips(m.g, m.fb)) : '';
  if (v.phase === 'rev') { const last = v.i + 1 >= v.total; acts.innerHTML = ui.isHost ? `<div class="dn-btns"><button class="btn pri" data-a="next">${last ? '🏁 Xem kết quả' : 'Vòng tiếp ▶'}</button></div>` : '<p class="wait">Chờ chủ phòng sang vòng tiếp…</p>'; }
  else acts.innerHTML = (!m ? '<p class="wait">Bạn đang xem – ván sau được chơi.</p>' : m.done ? (m.ok ? '' : m.g.length >= MAX_TRY ? `<p class="wait">💀 Hết ${MAX_TRY} lượt – vòng này 0 điểm, chờ mọi người…</p>` : '<p class="wait">🏳️ Bạn đã chịu vòng này – chờ mọi người…</p>') : `<div class="dn-tools"><span class="dn-cnt${E.triesLeft(m.g.length) <= 5 ? ' low' : ''}">Đã đoán <b>${m.g.length}</b> · còn <b>${E.triesLeft(m.g.length)}</b> lượt</span><button type="button" class="chip" data-a="give">🏳️ Chịu vòng này</button></div>`)
    + (ui.isHost && v.phase === 'q' && !v.deadline ? '<div class="dn-btns"><button type="button" class="btn" data-a="endq">⏭️ Kết thúc vòng này</button></div>' : ''); /* không giới hạn giờ: chủ phòng chốt vòng khi có người treo máy */
  if (newRound && m && !m.done && v.phase === 'q' && matchMedia('(pointer:fine)').matches) setTimeout(() => GIN.focus({ preventScroll: true }), 60);
  shown = key;
}
$('#acts').addEventListener('click', async e => {
  const b = e.target.closest('button[data-a]'); if (!b || !ui.view) return; const a = b.dataset.a, v = ui.view;
  if (a === 'again') ui.net.raw.start(); else if (a === 'lobby') ui.net.raw.restart();
  else if (a === 'next') ui.act({ type: 'next' });
  else if (a === 'endq') { if (await confirmBox('Lật đáp án vòng này luôn? Ai chưa đoán ra thì không được điểm vòng này.', { title: '⏭️ Kết thúc vòng?', ok: 'Kết thúc vòng', cancel: 'Chờ tiếp' })) ui.act({ type: 'next' }); }
  else if (a === 'give') { if (await confirmBox('Chịu vòng này? Bạn sẽ không được điểm vòng này.', { title: '🏳️ Chịu?', ok: 'Chịu', cancel: 'Đoán tiếp' })) ui.act({ type: 'give' }); }
  else if (a === 'dshare') dayShare(v.opts.mode, v.opts.day, v.me && v.me.ok ? v.me.g.length : LOSS, v.me ? v.me.g.map((c, i) => v.me.fb[i]) : []);
  else if (a === 'dnext') startSolo('day', b.dataset.m);
  else if (a === 'dfree') startFree();
});
setInterval(() => {
  const v = ui.view, tb = $('#tbar'); if (tb) tb.style.visibility = v && v.deadline && v.phase !== 'ended' ? '' : 'hidden'; if (!v || !ui.net || v.phase === 'ended' || !v.deadline) return;
  const t = left(v), bar = $('#tbar i');
  if (bar) { const tot = v.phase === 'q' ? (v.opts.time || 1) : v.phase === 'intro' ? E.INTRO_T : Math.max(E.REV_T, t); bar.style.transform = `scaleX(${Math.max(0, Math.min(1, t / tot))})`; bar.parentNode.dataset.ph = v.phase; bar.parentNode.classList.toggle('low', v.phase === 'q' && t < 15); }
  const cd = $('#cd'); if (cd) cd.textContent = t > 0 ? Math.ceil(t) : '🐉';
  if (t <= -0.5 && toSent !== v.gid + ':' + v.seq) { toSent = v.gid + ':' + v.seq; ui.act({ type: 'timeout' }); } /* hết giờ: ai cũng báo được, engine tự chặn khi chưa hết giờ */
}, 200);
$('#hostbar').addEventListener('click', async e => { const b = e.target.closest('[data-h]'); if (b && ui.isHost && await confirmBox('Kết thúc ván và xem kết quả nhé?', { title: '🏁 Kết thúc?', ok: 'Kết thúc', cancel: 'Chơi tiếp' })) ui.act({ type: 'end' }); });

// ---------- 📖 hướng dẫn ----------
function openGuide() {
  ui.openModal(`<div class="guide dn-guide"><h2>📖 Cách chơi Đoán Dragon Ball</h2>
    <p><b>📅 Hôm nay</b> (hoặc một chế độ khác): mỗi chế độ có <b>một đề mỗi ngày</b>, cả web đoán chung. <b>♾️ Unlimited</b>: chơi bao nhiêu đề cũng được.</p>
    <p>Gõ tên nhân vật – <b>không dấu</b> cũng được ("goku", "vegeta"). Gõ <b>tên bản Việt</b> cũng ra: "songoku", "cadic", "ma bu", "quy lao", "bunma"; gõ quan hệ như "bo gohan" cũng thấy Goku (ghi chú nằm dưới tên). Chọn trong danh sách gợi ý để đoán.</p>
    <p>Đọc màu từng ô: <b>xanh</b> = trùng hết, <b>vàng</b> = trùng một phần, <b>đỏ</b> = không trùng. Mũi tên ⬆️ / ⬇️ ở cột Tập ra mắt cho biết đáp án xuất hiện muộn hơn / sớm hơn.</p>
    <p>Tối đa <b>${MAX_TRY} lần đoán</b> – lần thứ ${MAX_TRY} vẫn sai là thua (X/${MAX_TRY}). Xong đề thì xem mình so với mọi người, bấm <b>📋 Chép kết quả</b> (chỉ có ô màu, không lộ tên) để khoe bạn bè.</p>
    <h3>${MK.length} chế độ</h3>
    <ul>
    <li><b>${MODES.cl}</b>: đoán nhân vật bí ẩn. Mỗi lần đoán hiện một hàng ô so sánh: ${COLS.slice(1).map(c => c[0]).join(' · ')}. <b>Tập ra mắt</b> ghi lần đầu nhân vật xuất hiện ("Z tập 44", "Phim: Broly (1993)"), xếp theo thời gian Dragon Ball → Z → phim → GT → Super. <b>Ra mắt ở</b> = bộ có lần xuất hiện đầu tiên của nhân vật. Chủng tộc <b>Người/Saiyan</b> (Gohan, Trunks, Goten…) trùng một phần với Saiyan và Người Trái Đất.</li>
    <li><b>${MODES.sh}</b>: chỉ thấy bóng đen của nhân vật. Sai ${E.SH_HINT[0]} lần lộ nét mờ bên trong bóng, sai ${E.SH_HINT[1]} lần hiện màu mờ; đoán ra thì hiện đủ màu.</li>
    <li><b>${MODES.spd}</b>: ${E.SPD_N} nhân vật hiện lần lượt, gõ tên càng nhanh càng tốt – gõ đúng là sang người kế ngay. Đoán sai không bị phạt; bí thì <b>Bỏ qua</b> nhưng bị cộng ${E.SPD_SKIP} giây. Kết quả là tổng số giây (càng ít càng giỏi). Chỉ chơi một mình.</li>
    <li><b>${MODES.emo}</b>: đoán nhân vật qua emoji. Đầu đề chỉ thấy 1 emoji, mỗi lần đoán sai lộ thêm 1 (tối đa ${E.EMO_N}).</li>
    </ul>
    <h3>Chơi chung</h3>
    <ul>
    <li><b>👥 Tạo phòng</b> rồi gửi mã / link cho bạn bè (1–16 người), hoặc <b>🤖 Đua với máy</b>. Phòng chơi được ${MODES.cl}, ${MODES.sh}, ${MODES.emo}.</li>
    <li>Chủ phòng chọn chế độ, số vòng (3 / 5 / 10), thời gian mỗi vòng và mức của máy (Dễ / Vừa / Khó).</li>
    <li>Mỗi vòng cả bàn đoán cùng một nhân vật, mỗi người tối đa ${MAX_TRY} lần. Ai đoán ra <b>trước</b> và <b>ít lần</b> hơn được nhiều điểm hơn. Trong vòng chỉ thấy màu ô của người khác, tên họ đoán lộ ra khi hết vòng.</li>
    <li>Máy chỉ dùng phản hồi màu của chính nó, không biết trước đáp án.</li>
    </ul>
    <p class="src">Dữ liệu nhân vật từ Dragon Ball Wiki (dragonball.fandom.com, CC BY-SA 3.0); ảnh nhân vật lấy từ Dragon Ball Wiki. Dragon Ball © Akira Toriyama / Bird Studio / Shueisha / Toei Animation – đây là trò chơi do người hâm mộ làm.</p>
    <div class="btns"><button class="btn pri" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
$('#btn-guide-spd').onclick = openGuide;
drawSfx();
$$('#btn-sfx, #btn-sound').forEach(b => b.onclick = () => { ls.set('ddb-sfx', sfxOn() ? '0' : '1'); drawSfx(); if (sfxOn()) SFX.flip(0); });

const ui = gameKit({
  game: 'doandb', net: NET,
  offline: h => { for (let i = 0; i < 2; i++) h.addBot(); },
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => {
    if (v) { render(v, prev); $('#hostbar').innerHTML = ui.isHost && v.phase !== 'ended' && !v.opts.day ? '<button class="chip" data-h="end">🏁 Kết thúc ván</button>' : ''; }
    else { shown = ''; if (FORM.parentNode && FORM.closest('#screen-game')) FORM.remove(); }
  },
});
