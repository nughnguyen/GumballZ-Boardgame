// 🥷 Đoán Naruto (Narutodle) – giao diện. Luật ở engine.js, đề hôm nay ở daily.js, phòng/mạng dùng shared/net/simplenet.js.
// Chơi một mình (📅 Hôm nay + ♾️ Unlimited) và phòng đều chạy qua gameKit (host trên máy / máy chủ giữ ván).
// Ảnh nhân vật tải thẳng từ Naruto Wiki (static.wikia.nocookie.net) – không lưu trong repo; ảnh lỗi thì còn chữ cái đầu trên nền màu làng.
import { makeNet } from '../../shared/net/simplenet.js?v=53';
import { DEF } from './def.js?v=1';
import * as E from './engine.js?v=1';
import { START, dayAns } from './daily.js?v=1';
import { vnDay, dayNo, drawCard, shareText, history } from './daily-ui.js?v=1';
import { gameKit, $, $$, esc, ls, avatar, cleanName } from '../../shared/ui/gamekit.js?v=16';
import { confirmBox } from '../../shared/ui/dialog.js?v=10';

const NET = makeNet(DEF);
const { CH, JU, QU, PIC, EYE, FY, FACE, EMO, ICON, IMG_BASE, MODES, COLS, ARCS, GENDER, MAX_TRY } = E;
const MK = Object.keys(MODES);
const DK = m => 'dnj-' + m; /* khoá bảng điểm Hôm nay mỗi chế độ (doannhac dùng dn-<gói>) */
const MI = m => E.MODE_NAME[m].split(' ')[0], MN = m => E.MODE_NAME[m].split(' ').slice(1).join(' ');
const MAXV = MAX_TRY; /* máy chủ ghi nhận 0…15: 1…15 = số lần đoán ra, 0 = thua (15 lần chưa ra, hiện "X/15") */
const LOSS = 0;
const vShort = v => v > 0 ? `${v}/${MAX_TRY}` : `X/${MAX_TRY}`;
const dayMark = v => v > 0 ? `✓ ${v} lần` : `✗ X/${MAX_TRY}`;
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const byName = new Map(CH.map((c, i) => [c[0], i]));

// ---------- ảnh + vòng chữ cái đầu ----------
/* màu vòng chữ cái đầu theo làng / phe đầu tiên của nhân vật */
const VC = { 'Làng Lá': '#2b8a3e', 'Làng Cát': '#b7791f', 'Làng Sương Mù': '#1c7ed6', 'Làng Mây': '#b08900', 'Làng Đá': '#7c5a3c', Akatsuki: '#c92a2a', 'Làng Âm Thanh': '#7048e8', 'Làng Mưa': '#4c6ef5' };
const PAL = ['#e8590c', '#0ca678', '#ae3ec9', '#1098ad', '#d9480f', '#5c7cfa', '#d6336c', '#495057'];
const vcol = c => { const f = CH[c][3][0] || ''; if (VC[f]) return VC[f]; let h = 0; for (const ch of f || CH[c][0]) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };
const initial = c => ((E.FLIP[c] ? CH[c][0].split(' ')[1] : CH[c][0]).normalize('NFD')[0] || '?').toUpperCase(); /* tên đã đảo Họ + Tên thì lấy chữ đầu tên gọi */
/* ⚡ ảnh nhanh: xin bản thu nhỏ của wiki vừa đủ nét – need = số px ngang ảnh cần (đã nhân 2 cho màn nét), làm tròn lên bậc 80/160/240/320/400
   (ít bậc → trình duyệt dùng lại ảnh đã tải giữa gợi ý / bảng / chip). Đường dẫn không có scale-to-width-down thì dùng nguyên */
const PW = [80, 160, 240, 320, 400];
const wiki = (path, n) => /scale-to-width-down\/\d+/.test(path) ? IMG_BASE + path.replace(/scale-to-width-down\/\d+/, 'scale-to-width-down/' + n) : IMG_BASE + path;
const picUrl = (c, need = 400) => { const p = PIC[c]; if (!p) return ''; const n = PW.find(x => x >= need) || 400; return wiki(p[0], n); };
/* ảnh lỗi (wiki chặn / mất mạng) → còn chữ cái đầu: nghe sự kiện error, đánh dấu khung chứa là .bad, CSS ẩn ảnh */
document.addEventListener('error', e => { const t = e.target; if (!t || t.tagName !== 'IMG' || !t.classList.contains('dn-pic')) return; const b = t.closest('.dn-face, .dn-eye, .dn-big'); if (b) b.classList.add('bad'); }, true);
document.addEventListener('click', e => { const b = e.target.closest('.dn-eye.bad'); if (!b) return; const im = b.querySelector('img'); b.classList.remove('bad'); if (im) { const s = im.src; im.src = ''; im.src = s; } });
/* ảnh mờ dần hiện ra khi tải xong (class ld) – bên dưới luôn có ô chữ cái đầu nên không bao giờ trống.
   Đường dẫn đã tải một lần (LOADED) thì in sẵn class ld: bảng đoán / gợi ý dựng lại bằng innerHTML mỗi lần đoán – khỏi nháy về ô chữ cái */
const LOADED = new Set();
document.addEventListener('load', e => { const t = e.target; if (t && t.tagName === 'IMG' && t.classList.contains('dn-pic')) LOADED.add(t.getAttribute('src')); }, true);
const IMG = (src, extra = '', cls = '', lazy = true) => `<img class="dn-pic${cls}${LOADED.has(src) ? ' ld' : ''}" src="${esc(src)}" alt="" referrerpolicy="no-referrer"${lazy ? ' loading="lazy"' : ''} decoding="async" onload="this.classList.add('ld')"${extra}>`;
const r1 = v => Math.round(v * 10) / 10;
/* ảnh phủ khung vuông (object-fit:cover): chọn object-position để điểm (fx%, fy%) của ẢNH nằm giữa khung nhất có thể.
   Trả [px, py, ox, oy]: px/py cho object-position, ox/oy = điểm đó rơi vào đâu trong KHUNG (%) – dùng làm tâm phóng 👁️ */
function crop(w, h, fx, fy) {
  const cl = v => Math.max(0, Math.min(1, v)); let px = 0.5, py = 0.5, ox = fx, oy = fy;
  if (h > w) { const r = h / w; py = cl((fy / 100 * r - 0.5) / (r - 1)); oy = (fy / 100 * r - py * (r - 1)) * 100; }
  else if (w > h) { const r = w / h; px = cl((fx / 100 * r - 0.5) / (r - 1)); ox = (fx / 100 * r - px * (r - 1)) * 100; }
  return [px * 100, py * 100, ox, oy].map(v => Math.round(v * 10) / 10);
}
/* chân dung: lấy tâm mặt (FY) + tâm mắt theo chiều ngang (EYE) đã đánh dấu cho mỗi ảnh; chưa có thì ngắm 50% / 20% như cũ */
const facePos = c => { const p = PIC[c]; if (!p || !(EYE[c] || FY[c])) return ''; const e = EYE[c], [px, py] = crop(p[1], p[2], e ? e[0] : 50, FY[c] || (e ? e[1] : 20)); return ` style="object-position:${px}% ${py}%"`; };
/* 🖼️ chân dung vuông: khung vuông px (0 = cỡ do CSS đặt qua --s, hint = cỡ dự kiến để xin ảnh đủ nét) cắt sát mặt.
   Có FACE[c] = [cx, cy, size] (% ngang, % dọc, cạnh vuông % chiều ngang): ảnh đặt tuyệt đối, rộng 100/size×100% khung, dịch để tâm mặt vào giữa
   (chiều cao ảnh theo tỉ lệ h/w), kẹp để không lộ khoảng trống. Chưa có FACE: object-fit cover ngắm 50% 20% (hoặc tâm mặt cũ FY/EYE).
   Dưới ảnh luôn có chữ cái đầu trên nền màu làng – không có ảnh / ảnh lỗi thì còn chữ. */
function faceImg(c, hint) {
  const p = PIC[c], f = FACE[c], dpr = 2; if (!p) return null;
  const W = p[1] || 1, H = p[2] || 1;
  if (f && f[2] > 0) {
    const wp = 10000 / f[2], hp = wp * H / W;
    const l = Math.min(0, Math.max(100 - wp, 50 - f[0] / 100 * wp));
    const t = hp >= 100 ? Math.min(0, Math.max(100 - hp, 50 - f[1] / 100 * hp)) : (100 - hp) / 2;
    return { url: picUrl(c, hint * wp / 100 * dpr), extra: ` style="width:${r1(wp)}%;left:${r1(l)}%;top:${r1(t)}%"`, cls: ' fc' };
  }
  return { url: picUrl(c, hint * Math.max(1, W / H) * dpr), extra: facePos(c), cls: '' };
}
function portrait(c, px = 44, { cls = '', hint = px || 80, lazy = true } = {}) {
  const fi = faceImg(c, hint), img = fi ? IMG(fi.url, fi.extra, fi.cls, lazy) : '';
  return `<span class="dn-face${cls}" style="${px ? `--s:${px}px;` : ''}--vc:${vcol(c)}" aria-hidden="true"><b>${esc(initial(c))}</b>${img}</span>`;
}
const face = (c, size = 44) => portrait(c, size);

// ---------- 🔔 tiếng hiệu ứng (WebAudio tự tổng hợp) ----------
let AC = null;
const sfxOn = () => ls.get('dnj-sfx') !== '0';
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
  flip: i => tone(380 + i * 45, i * 0.18, 0.06, 'square', 0.025), /* tiếng gỗ lật */
  ok: (at = 0) => [523, 659, 784, 1047].forEach((f, i) => tone(f, at + i * 0.09, 0.24, 'triangle', 0.09)),
  no: () => { tone(220, 0, 0.16, 'sawtooth', 0.035); tone(165, 0.09, 0.22, 'sawtooth', 0.035); },
};
const buzz = p => { try { if (ls.get('bgvn-haptic') !== '0' && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
function sfxGuess(mode, ok) {
  if (mode === 'cl' && !reduced()) { for (let i = 1; i < COLS.length; i++) SFX.flip(i - 1); if (ok) SFX.ok((COLS.length - 1) * 0.18); }
  else if (ok) SFX.ok(); else SFX.no();
  if (ok) buzz([30, 50, 30]);
}

// ---------- ô đoán có gợi ý (một ô dùng chung, chuyển giữa các màn để bàn phím điện thoại khỏi đóng) ----------
const FORM = document.createElement('form');
FORM.className = 'dn-gf'; FORM.autocomplete = 'off';
FORM.innerHTML = `<div class="dn-sw"><span class="sic" aria-hidden="true">🔍</span><input id="gin" maxlength="40" placeholder="Gõ tên nhân vật (không dấu cũng được)…" enterkeyhint="go" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" aria-label="Tên nhân vật" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="sug"><ul class="sug" id="sug" role="listbox" aria-label="Gợi ý nhân vật" hidden></ul></div><button class="btn pri" type="submit">Đoán</button>`;
const GIN = FORM.querySelector('#gin'), SUG = FORM.querySelector('#sug');
let formCtx = { skip: new Set() }, sugList = [], sugNote = [], sugI = -1;
function mountForm(slot, skip) { formCtx = { skip }; if (FORM.parentNode !== slot) { slot.innerHTML = ''; slot.append(FORM); } if (GIN.value) suggest(); }
function sugClose() { SUG.hidden = true; GIN.setAttribute('aria-expanded', 'false'); GIN.removeAttribute('aria-activedescendant'); sugI = -1; }
function suggest() {
  const q = GIN.value; sugI = -1;
  const hits = q.trim() ? E.searchX(q, 8, formCtx.skip) : [];
  sugList = hits.map(h => h[0]); sugNote = hits.map(h => h[1]);
  /* biệt danh khớp ("cuu vi") → ghi chú dưới tên: "Kurama · Cửu Vĩ · Vĩ thú chín đuôi" */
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
  ui.act({ type: 'guess', c });
  if (keep) GIN.focus({ preventScroll: true });
}
GIN.addEventListener('input', suggest);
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
  /* biệt danh nhiều người cùng mang ("Cửu Vĩ" = Naruto + Kurama) hoặc gợi ý đầu chỉ khớp biệt danh → bắt chọn trong danh sách, không tự đoán hộ */
  if (E.akaAmbiguous(GIN.value) || (sugList.length > 1 && sugNote[0])) { suggest(); ui.toast('Có nhiều nhân vật khớp – chọn một người trong danh sách gợi ý nha.'); return; }
  choose(sugList.length ? sugList[0] : exact, keep);
});
/* chuột: giữ tiêu điểm ở ô gõ; chạm: chọn bằng click (kéo ngón tay trên danh sách là cuộn, không bị chọn nhầm – như Đoán Nhạc) */
document.addEventListener('pointerdown', e => { if (e.target.closest('#sug')) { if (e.pointerType === 'mouse') e.preventDefault(); return; } if (!e.target.closest('#gin')) sugClose(); });
SUG.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) choose(sugList[+li.dataset.i], document.activeElement === GIN); });

// ---------- ⚡ tải trước ảnh ----------
/* tải ngầm một ảnh (cùng đường dẫn với <img> sẽ vẽ → lần sau lấy từ bộ nhớ đệm, hiện ngay) */
const warmed = new Set();
function warm(url) { if (!url || warmed.has(url)) return; warmed.add(url); try { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.decoding = 'async'; im.onload = () => LOADED.add(url); im.src = url; } catch (e) {} }
/* gợi ý vừa hiện → tải trước chân dung đúng cỡ sẽ vẽ khi đoán người đó (🧩 bảng 88px, chế độ khác chip 48px) */
function warmGuess(list) {
  const mode = ui.view && ui.view.opts && ui.view.opts.mode, hint = mode === 'cl' ? 88 : 48;
  for (const c of list) { const f = faceImg(c, hint); if (f) warm(f.url); }
}
/* lúc rảnh: chân dung nhỏ (cỡ gợi ý 44px) của ~150 nhân vật nổi tiếng nhất + mọi biểu tượng ICON. Mạng tiết kiệm dữ liệu / 2G thì thôi */
(function idleWarm() {
  try { const cn = navigator.connection; if (cn && (cn.saveData || /(^|-)2g$/.test(cn.effectiveType || ''))) return; } catch (e) {}
  const urls = CH.map((c, i) => i).filter(i => PIC[i]).sort((a, b) => CH[a][1] - CH[b][1] || a - b).slice(0, 150).map(c => faceImg(c, 44).url).concat(Object.keys(ICON).map(x => ICON[x]));
  const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 400));
  let i = 0; const step = dl => { for (let k = 0; k < 8 && i < urls.length && dl.timeRemaining() > 2; k++) warm(urls[i++]); if (i < urls.length) idle(step, { timeout: 4000 }); };
  addEventListener('load', () => setTimeout(() => idle(step, { timeout: 4000 }), 1200), { once: true });
})();

// ---------- 🏷️ chú thích biểu tượng (chạm / di chuột / Tab) ----------
const CAP = document.createElement('div'); CAP.className = 'dn-cap'; CAP.id = 'dn-cap'; CAP.setAttribute('role', 'tooltip'); CAP.hidden = true; document.body.append(CAP);
let capFor = null, capPin = false;
const GLOSS = {
  'Hoả': 'Hoả độn – chakra hệ lửa', 'Phong': 'Phong độn – chakra hệ gió', 'Lôi': 'Lôi độn – chakra hệ sét', 'Thổ': 'Thổ độn – chakra hệ đất', 'Thuỷ': 'Thuỷ độn – chakra hệ nước',
  'Âm': 'Âm độn – chakra tinh thần (trí tưởng tượng)', 'Dương': 'Dương độn – chakra thể chất (sinh lực)', 'Âm Dương': 'Âm Dương độn – hợp nhất Âm và Dương',
  'Mộc độn': 'Huyết kế: Thổ + Thuỷ', 'Băng độn': 'Huyết kế: Phong + Thuỷ', 'Dung độn': 'Huyết kế: Hoả + Thổ', 'Phí độn': 'Huyết kế: Hoả + Thuỷ', 'Chước độn': 'Huyết kế: Phong + Hoả',
  'Từ độn': 'Huyết kế: Phong + Thổ', 'Lam độn': 'Huyết kế: Lôi + Thuỷ', 'Bạo độn': 'Huyết kế: Thổ + Lôi', 'Trần độn': 'Huyết đạo thuật: Thổ + Phong + Hoả',
  'Sharingan': 'Nhãn thuật của gia tộc Uchiha', 'Mangekyō Sharingan': 'Sharingan tiến hoá – Vạn Hoa Đồng', 'Rinnegan': 'Luân Hồi Nhãn', 'Rinne Sharingan': 'Luân Hồi Sharingan', 'Byakugan': 'Bạch Nhãn – đồng thuật gia tộc Hyūga', 'Thi Cốt Mạch': 'Huyết kế điều khiển xương của gia tộc Kaguya',
};
const COLNAME = Object.fromEntries(COLS.map(c => [c[1], c[0]]));
function capShow(b, pin) {
  const x = b.dataset.cap; capPin = !!pin;
  if (capFor !== b) { if (capFor) capFor.removeAttribute('aria-describedby'); capFor = b; b.setAttribute('aria-describedby', 'dn-cap'); }
  CAP.innerHTML = `<small>${esc(COLNAME[b.dataset.col] || '')}</small><b>${esc(x)}</b>${GLOSS[x] ? `<span>${esc(GLOSS[x])}</span>` : ''}`; CAP.hidden = false;
  const r = b.getBoundingClientRect(), cw = CAP.offsetWidth, ch = CAP.offsetHeight;
  CAP.style.left = Math.max(8, Math.min(innerWidth - cw - 8, r.left + r.width / 2 - cw / 2)) + 'px';
  CAP.style.top = (r.top - ch - 8 >= 8 ? r.top - ch - 8 : r.bottom + 8) + 'px';
}
function capHide() { CAP.hidden = true; capPin = false; if (capFor) capFor.removeAttribute('aria-describedby'); capFor = null; }
document.addEventListener('click', e => { const b = e.target.closest('.dn-ic'); if (!b) { if (!CAP.hidden) capHide(); return; } if (capFor === b && capPin) capHide(); else capShow(b, true); });
document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse' || capPin) return; const b = e.target.closest('.dn-ic'); if (b) capShow(b); });
document.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse' || capPin) return; const b = e.target.closest('.dn-ic'); if (b && !b.contains(e.relatedTarget)) capHide(); });
document.addEventListener('focusin', e => { const b = e.target.closest && e.target.closest('.dn-ic'); if (b && !capPin) capShow(b); else if (!b && capFor && !capPin) capHide(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !CAP.hidden) capHide(); });
addEventListener('scroll', () => { if (!CAP.hidden) capHide(); }, { capture: true, passive: true });
addEventListener('resize', () => { if (!CAP.hidden) capHide(); });

// ---------- vẽ đề / lần đoán (dùng chung cho chơi một mình + phòng) ----------
/* cột Ra mắt: mũi tên vẽ to làm nền ô (không dùng emoji) – chữ chú thích vẫn có ↑/↓ */
const ARROW = { ru: ' ↑', rd: ' ↓' };
const ARC_CLS = { ru: ' au', rd: ' ad' };
function cellText(c, [, k, t]) {
  const v = CH[c][k];
  if (t === 'eq') return GENDER[v] || v;
  if (t === 'arr') return v.length ? v.join(', ') : 'Không';
  if (t === 'arc') return ARCS[v] || '?';
  return CH[c][0];
}
/* 🏷️ biểu tượng cho Phe/Làng, Gia tộc, Hệ chakra, Huyết kế (ICON ở media.js, ảnh wiki 96px): mỗi biểu tượng là một nút,
   chạm / di chuột / Tab tới thì hiện chú thích tên tiếng Việt (+ giải thích ngắn GLOSS). Mục chưa có biểu tượng thì vẫn là chữ */
const ICON_COLS = new Set([3, 4, 5, 6]);
function cellHTML(c, col, arrow) {
  const [, k, t] = col, v = CH[c][k];
  if (t !== 'arr' || !ICON_COLS.has(k) || !v.some(x => ICON[x])) return `<span>${esc(cellText(c, col) + arrow)}</span>`;
  const ic = v.filter(x => ICON[x]), tx = v.filter(x => !ICON[x]), n = ic.length;
  return `<span class="dn-ics n${n > 4 ? 'm' : n > 2 ? 4 : n}">${ic.map(x => `<button type="button" class="dn-ic" data-cap="${esc(x)}" data-col="${k}" aria-label="${esc(x)}"><img src="${esc(ICON[x])}" alt="" referrerpolicy="no-referrer" decoding="async" width="34" height="34" onerror="this.closest('.dn-ic').style.display='none'"></button>`).join('')}</span>${tx.length ? `<span class="dn-ict">${esc(tx.join(', '))}</span>` : ''}`;
}
/* 🧩 bảng so sánh: hàng mới nhất ở trên, hàng vừa đoán lật lần lượt từng ô (anim = chỉ số lần đoán cần lật) */
function clTable(g, fbs, anim = -1) {
  if (!g.length) return '';
  const rows = g.map((c, i) => [c, fbs[i], i]).reverse();
  return `<div class="dn-tbl" role="region" aria-label="Các lần đoán – vuốt ngang để xem hết" tabindex="0"><table><thead><tr>${COLS.map(c => `<th scope="col">${esc(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map(([c, fb, i]) => `<tr class="${i === anim && !reduced() ? 'new' : ''}">${COLS.map((col, j) => {
    if (!j) return `<th scope="row" class="nm ${fb[0]}" title="${esc(CH[c][0])}"><div>${portrait(c, 0, { hint: 88 })}<span>${esc(CH[c][0])}</span></div></th>`; /* chân dung vuông to (72px điện thoại / 88px máy tính, CSS đặt), tên đè dải tối ở chân ảnh */
    const ar = ARROW[fb[j]] || '', tx = cellText(c, col) + ar;
    return `<td class="c ${fb[j][0]}${ARC_CLS[fb[j]] || ''}" style="--i:${j - 1}" title="${esc(tx)}">${cellHTML(c, col, '')}</td>`;
  }).join('')}</tr>`).join('')}</tbody></table></div>`;
}
/* chế độ khác: tên đã đoán thành chip có chân dung (sai = đỏ gạch ngang, đúng = xanh), mới nhất đầu */
const chips = (g, fbs) => g.length ? `<ul class="dn-chips" aria-label="Các lần đoán">${g.map((c, i) => [c, fbs[i]]).reverse().map(([c, f]) => `<li class="${f === 'g' ? 'ok' : 'no'}">${portrait(c, 48)}<span>${esc(CH[c][0])}</span></li>`).join('')}</ul>` : '';
const nextHint = (H, wrong) => { const n = H.find(x => x > wrong); return n ? n - wrong : 0; };
const hintsHTML = (h, left) => h.length || left ? `<div class="dn-hints">${h.map(([l, t]) => `<p><b>${esc(l)}:</b> ${esc(t)}</p>`).join('')}${left ? `<p class="dn-next">💡 Thêm gợi ý sau ${left} lần sai nữa</p>` : ''}</div>` : '';
let EMO_LAST = ''; /* bộ emoji đã vẽ lần trước – chỉ nảy ô khi vừa lộ thêm */
const LEGEND = '<p class="dn-legend"><span><i class="g"></i>Trùng hết</span><span><i class="y"></i>Một phần</span><span><i class="r"></i>Không trùng</span><span><i class="ar u"></i>ra mắt muộn hơn</span><span><i class="ar d"></i>sớm hơn</span></p>';
function promptHTML(mode, q, open, wrong) {
  if (!q) return '';
  if (mode === 'cl') return open ? '' : `<div class="dn-card dn-cl"><p>Đoán nhân vật bí ẩn – mỗi lần đoán lật ra một hàng so sánh.</p>${LEGEND}</div>`;
  if (mode === 'ju') return `<div class="dn-card dn-scroll"><small>Ai dùng nhẫn thuật này?</small><h2 class="dn-jname">${esc(q.ju)}</h2>${hintsHTML(q.hints, open ? 0 : nextHint(E.JU_HINT, wrong))}</div>`;
  if (mode === 'emo') { /* 😀 hàng 5 ô: emoji đã lộ to, ô chưa lộ là thẻ "?"; ô VỪA lộ nảy nhẹ một lần – đã lộ đủ 5 thì không nảy lại mỗi lần đoán */
    const n = q.emo.length, N = E.EMO_N, ek = q.emo.join('|'), fresh = ek !== EMO_LAST; EMO_LAST = ek;
    return `<div class="dn-card dn-emoc"><small>Nhân vật nào đây? · ${n}/${N} emoji</small><ol class="dn-emo" aria-label="Emoji gợi ý">${Array.from({ length: N }, (_, i) => i < n
      ? `<li class="${i === n - 1 && i && !open && fresh ? 'new' : ''}"><span>${esc(q.emo[i])}</span></li>` : '<li class="lock" aria-label="Chưa lộ"><span aria-hidden="true">?</span></li>').join('')}</ol>${open ? '' : `<p class="dn-next">${n < N ? '💡 Mỗi lần đoán sai lộ thêm một emoji' : 'Đã lộ hết emoji'}</p>`}</div>`;
  }
  if (mode === 'qu') return `<div class="dn-card dn-qu"><small>Ai đã nói câu này?</small><blockquote class="dn-bubble">${esc(q.quote)}</blockquote>${hintsHTML(q.hints, open ? 0 : nextHint(E.QU_HINT, wrong))}</div>`;
  if (mode === 'eye') return `<div class="dn-card dn-eyec"><small class="dn-eyel">${eyeLabel(q, open)}</small><div class="dn-eye${open ? ' open' : ''}">${IMG(eyeUrl(q), ` style="${eyeStyle(q)}"`, '', false)}<p class="dn-eyebad">🖼️ Chưa tải được ảnh – bấm để thử lại</p></div><p class="dn-next dn-eyen">${eyeNext(open, wrong)}</p></div>`;
  return '';
}
/* 👁️ luôn có màu. Engine gửi khung nhìn vuông (x, y = tâm, s = cạnh, tính bằng điểm ảnh của ảnh w × h): lần đầu tâm khung = tâm mắt, mắt đầy khung;
   sai thêm thì khung to dần về khung mặt FACE; giải xong = cả ảnh. <img> đặt tuyệt đối ở góc trên-trái, rộng = khung (100%), rồi
   transform: translate(%, % theo cỡ chính ảnh) scale(k) với gốc 0 0 → điểm (x, y) rơi đúng giữa khung, không cần đo khung, chuyển bước mượt */
const eyeStyle = q => {
  const W = q.w || 1, H = q.h || 1, k = W / (q.s || W);
  const tx = (0.5 - k * q.x / W) * 100, ty = (W / (2 * H) - k * q.y / H) * 100;
  return `transform:translate(${r1(tx)}%,${r1(ty)}%) scale(${Math.round(k * 1000) / 1000})`;
};
/* ảnh phóng sát mắt cần bản to hơn chân dung: 800px (wiki trả ảnh gốc nếu gốc nhỏ hơn) */
const eyeUrl = q => wiki(q.pic, 800);
const eyeLabel = (q, open) => open ? 'Cả bức ảnh' : `Phóng ×${q.zoom}`;
const eyeNext = (open, wrong) => open ? '' : wrong < E.EYE_STEPS.length - 1 ? '🔍 Mỗi lần sai ảnh lùi ra một chút' : 'Đã lùi ra hết cỡ';
/* vẽ đề vào el; Con mắt cùng ảnh thì chỉ đổi kiểu (ảnh thu nhỏ mượt, không tải lại) */
function setPrompt(el, mode, q, open, wrong) {
  const im = mode === 'eye' && q ? el.querySelector('.dn-eye img') : null;
  if (im && im.getAttribute('src') === eyeUrl(q)) {
    im.setAttribute('style', eyeStyle(q)); im.closest('.dn-eye').classList.toggle('open', !!open);
    el.querySelector('.dn-eyel').textContent = eyeLabel(q, open); el.querySelector('.dn-eyen').textContent = eyeNext(open, wrong); return;
  }
  el.innerHTML = promptHTML(mode, q, open, wrong);
}
/* thẻ đáp án: ảnh to + tên (Nhẫn thuật: tên chiêu + mọi người dùng) */
function ansHTML(mode, a, title) {
  if (!a) return '';
  if (mode === 'ju') return `<div class="dn-ans ju"><div><small>${esc(title)}</small><h2>${esc(a.ju)}</h2><ul class="dn-users">${a.users.map(c => `<li>${face(c, 40)}<span>${esc(CH[c][0])}</span></li>`).join('')}</ul></div></div>`;
  const c = a.c, C = CH[c], q = mode === 'qu' && a.q != null ? QU[a.q] : null;
  return `<div class="dn-ans">${portrait(c, 0, { cls: ' dn-big', hint: 200 })}<div class="dn-ansx"><small>${esc(title)}</small><h2>${esc(C[0])}</h2><p>${esc([C[3].slice(0, 2).join(', '), C[4].join(', ')].filter(Boolean).join(' · '))}</p>${q ? `<p class="dn-qsrc">“${esc(q[1])}”</p>` : ''}</div></div>`;
}

// ---------- 📅 Hôm nay + ♾️ Unlimited (chạy qua host trên máy, như Đoán Nhạc) ----------
const readJ = (k, d) => { try { const v = JSON.parse(ls.get(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
/* lưu đáp án bằng TÊN (data.js sinh lại thì chỉ số đổi nhưng tên vẫn khớp) */
const ansKey = (mode, a) => mode === 'ju' ? JU[a][0] : mode === 'qu' ? QU[a][5] : CH[a][0];
function ansFrom(mode, k) {
  if (mode === 'ju') return JU.findIndex(j => j[0] === k);
  if (mode === 'qu') return QU.findIndex(q => q[5] === k);
  const i = byName.get(k); return i == null || (mode === 'eye' && !(PIC[i] && FACE[i] && EYE[i])) || (mode === 'emo' && !EMO[i]) ? -1 : i;
}
/* ♾️ đề kế tiếp: chưa gặp trong cả kho của chế độ (dnj-seen-<mode>); gặp hết thì xoá vòng, bắt đầu lượt mới */
function seenIdx(mode) {
  const key = `dnj-seen-${mode}`, seen = readJ(key, null);
  if (!Array.isArray(seen)) return [];
  return seen.map(k => ansFrom(mode, k)).filter(x => x >= 0);
}
function startSolo(extra) { if (ui.closeModal) ui.closeModal(); if (ui.net) ui.leave(); const h = ui.startHost(true, true); h.start(extra); }
function startFree(mode) {
  const pool = E.poolOf(mode);
  let seen = seenIdx(mode);
  if (pool.length && seen.length >= pool.length) { try { localStorage.removeItem('dnj-seen-' + mode); } catch (e) {} seen = []; }
  startSolo({ day: '', free: true, mode, avoid: seen });
}
/* ♾️ thống kê mỗi chế độ: n đã chơi · w đoán ra · cur chuỗi hiện tại · best chuỗi dài nhất · sum tổng số lần đoán của các đề đoán ra */
const ustGet = m => { const o = readJ('dnj-ust-' + m, {}) || {}; return { n: o.n | 0, w: o.w | 0, cur: o.cur | 0, best: o.best | 0, sum: o.sum | 0 }; };
function ustRecord(mode, ok, n) {
  const s = ustGet(mode); s.n++;
  if (ok) { s.w++; s.cur++; s.best = Math.max(s.best, s.cur); s.sum += n; } else s.cur = 0;
  ls.set('dnj-ust-' + mode, JSON.stringify(s)); return s;
}
const ustHTML = m => { const s = ustGet(m); return `<div class="dn-ust" aria-label="Thống kê ${esc(MN(m))} Unlimited"><div><small>Đoán ra</small><b>${s.w}</b></div><div><small>Chuỗi</small><b>${s.cur} 🔥</b></div><div><small>Dài nhất</small><b>${s.best}</b></div><div><small>TB lần đoán</small><b>${s.w ? (Math.round(s.sum / s.w * 10) / 10).toLocaleString('vi-VN') : '–'}</b></div></div>`; };
/* chuỗi ngày đoán ra liên tiếp (ngày thua X/15 làm đứt chuỗi) */
const dShift = (d, k) => new Date(Date.parse(d) + k * 864e5).toISOString().slice(0, 10);
function streak(g) { const h = history(g), won = d => d in h && h[d] > 0; let d = vnDay(), n = 0; if (!(d in h)) d = dShift(d, -1); while (won(d)) { n++; d = dShift(d, -1); } return n; }
const BK = [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6–7', 7], [8, '8–10', 10], [11, '11–15', MAX_TRY]].map(([a, label, b = a]) => ({ label, of: v => v >= a && v <= b }))
  .concat({ label: 'X', of: v => v === LOSS, x: true });
function dayCard(el, mode, day, v) {
  drawCard(el, { g: DK(mode), day, v, buckets: BK, mainLabel: 'Kết quả', main: vShort,
    avg: list => { const w = list.filter(x => x > 0); return w.length ? w.reduce((a, x) => a + x, 0) / w.length : null; },
    sentence: (pct, x) => x > 0 ? `${pct}% người khác cũng đoán ra sau ${x} lần` : `${pct}% người khác cũng chưa đoán ra sau ${MAX_TRY} lần` });
}
/* 📋 chép kết quả: chỉ ô màu, không có tên nhân vật */
const SQ = x => x === 'g' ? '🟩' : x === 'y' ? '🟨' : '🟥';
function shareDay(v) {
  if (!v || !v.opts.day) return;
  const mode = v.opts.mode, day = v.opts.day, m = v.me, n = m && m.ok ? m.g.length : LOSS, fbs = m ? m.fb : [];
  let body = '';
  if (mode === 'cl') { const rows = fbs.map(f => f.map(SQ).join('')); body = rows.length > 8 ? [...rows.slice(0, 2), `⋯ (+${rows.length - 7} hàng)`, ...rows.slice(-5)].join('\n') : rows.join('\n'); }
  else { const s = fbs.map(SQ); for (let i = 0; i < s.length; i += 10) body += (i ? '\n' : '') + s.slice(i, i + 10).join(''); }
  const t = `Đoán Naruto ${MODES[mode]} #${dayNo(day, START)} 🥷 ${vShort(n)}\n${body ? body + '\n' : ''}gumballzgames.vercel.app/doanninja/`;
  shareText(t).then(r => { if (r === 'copy') ui.toast('Đã chép kết quả – dán cho bạn bè nha 📋'); else if (r === false) ui.toast('Chưa chép được – thử lại nha.'); });
}
/* đếm giờ tới đề mới (0 giờ VN) */
function tickCd() {
  const ms = 864e5 - ((Date.now() + 7 * 3600e3) % 864e5), s = Math.floor(ms / 1000);
  const t = [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60].map(x => String(x).padStart(2, '0')).join(':');
  $$('[data-cd]').forEach(e => { e.textContent = t; });
}

// ---------- màn hình đầu: chọn chế độ + 📅 Đề hôm nay ----------
const curMode = () => MK.includes(ls.get('dnj-mode')) ? ls.get('dnj-mode') : 'cl';
function drawModes() {
  $$('#mode-pick [data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === curMode())));
}
function drawDayBtn() {
  const b = $('#btn-day'); if (!b) return; const day = vnDay(), n = MK.filter(k => day in history(DK(k))).length;
  b.innerHTML = `📅 Đề hôm nay <small>#${dayNo(day, START)} · ${n}/${MK.length} chế độ</small>`;
}
drawModes(); drawDayBtn(); setInterval(drawDayBtn, 60000);
$('#mode-pick').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; ls.set('dnj-mode', b.dataset.m); drawModes(); });
/* 📅 chọn chế độ: mỗi ô một đề hôm nay, chơi rồi thì hiện kết quả */
function startDay() {
  const day = vnDay(), no = dayNo(day, START);
  ui.openModal(`<div class="guide dpk"><h2>📅 Đề hôm nay #${no}</h2><p>Mỗi chế độ một đề – cả web đoán chung, mai đổi đề mới.</p><div class="dgrid">${MK.map(k => { const h = history(DK(k)), done = day in h, v = h[day], ok = dayAns(k, day) >= 0;
    return `<button class="dcell${done ? ' done' : ''}" data-dm="${k}"${ok ? '' : ' disabled'}><b>${esc(MODES[k])}</b><small>${!ok ? 'Sắp có' : done ? (v > 0 ? `✅ ${v} lần` : '❌ chưa ra') : '▶ Chơi'}</small></button>`; }).join('')}</div><div id="dcard2"></div>
    <div class="btns"><button class="btn" id="m-more">🎯 Chơi một mình</button><button class="btn" id="m-close">Đóng</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
  $('#m-more').onclick = () => startSolo({ day: '', mode: curMode(), rounds: 5, time: 180, bot: 2 });
  document.querySelectorAll('[data-dm]').forEach(b => b.onclick = () => {
    const k = b.dataset.dm, h = history(DK(k));
    if (!(day in h)) return startSolo({ day, mode: k });
    const box = $('#dcard2'); box.innerHTML = `<div class="btns"><button class="btn" id="m-share">📤 Chia sẻ ${esc(MODES[k])}</button></div><div id="dcard3"></div>`;
    dayCard($('#dcard3'), k, day, h[day]); $('#m-share').onclick = () => { const v = ui.view; shareDay(v && v.opts.day === day && v.opts.mode === k ? v : null) || shareText(`Đoán Naruto ${MODES[k]} #${no} 🥷 ${vShort(h[day])}\ngumballzgames.vercel.app/doanninja/`).then(r => r === 'copy' && ui.toast('Đã chép kết quả 📋')); };
  });
}
$('#btn-day').onclick = startDay;
$('#btn-free').onclick = () => startFree(curMode());
$('#btn-solo').onclick = () => startSolo({ day: '', mode: curMode(), rounds: 5, time: 180, bot: 2 });

// ---------- 👥 phòng chờ ----------
const OPTS = [
  ['mode', '🥷 Chế độ', MK.map(m => [m, MODES[m] + (m === 'qu' && !E.HAS_QU ? ' (sắp có)' : '')])],
  ['rounds', '🔁 Số vòng', [[3, '3'], [5, '5'], [10, '10']]],
  ['time', '⏱️ Mỗi vòng', [[90, '90 giây'], [180, '3 phút'], [0, 'Không giới hạn']]],
  ['bot', '🤖 Máy', Object.entries(E.BOT_LV).map(([v, nm]) => [+v, nm])], /* mức của máy (nhanh + giỏi), không phải độ khó đề – đề luôn ngẫu nhiên cả kho */
];
function renderLobby(info, ui) {
  const o = info.opts, host = ui.isHost;
  /* chủ phòng: áp luật bàn đã chọn lần trước (một lần mỗi phòng) */
  if (host && ui.net && !ui.net.raw.__dnOpts) {
    const h = ui.net.raw; h.__dnOpts = 1; let sv = {}; try { sv = JSON.parse(ls.get('dnj-opts') || '{}'); } catch (e) {}
    setTimeout(() => { if (ui.net && ui.net.raw === h) for (const k of Object.keys(E.CHOICES)) if (k in sv && E.optOk(k, sv[k]) && ((ui.lobby && ui.lobby.opts) || o)[k] !== sv[k]) h.setOpt(k, sv[k]); }, 0);
  }
  $('#pcount').textContent = `${info.players.length} người`;
  $('#plist').innerHTML = info.players.map(p => `<li class="${p.connected === false ? 'off' : ''}" data-id="${p.id}">${avatar(p.name)}<span class="nm">${esc(cleanName(p.name))}${p.isBot ? ' <small>· máy</small>' : p.id === 'host' ? ' <small>· chủ phòng</small>' : ''}</span>${host && p.id !== 'host' ? `<button class="chip" data-rm="${p.id}" aria-label="Mời ra">✕</button>` : ''}</li>`).join('');
  $('#add-box').innerHTML = host && info.players.length < NET.MAX ? '<div class="row-btns"><button class="btn" id="btn-addbot">🤖 Thêm máy</button></div>' : '';
  $('#opts').innerHTML = OPTS.map(([k, label, list]) => `<div class="opt"><b>${label}</b><div class="seg">${list.map(([v, nm]) => `<button type="button" data-opt="${k}" data-v="${v}" aria-pressed="${o[k] === v}" ${host && E.optOk(k, v) ? '' : 'disabled'}>${esc(nm)}</button>`).join('')}</div>${k === 'mode' ? `<small>${modeNote(o.mode)}</small>` : k === 'bot' ? '<small>Máy Dễ đoán chậm, hay chọn bừa · Khó đoán nhanh, sát hơn.</small>' : ''}</div>`).join('');
  $('#btn-start').style.display = host ? '' : 'none';
  $('#wait-msg').style.display = host ? 'none' : '';
}
const modeNote = m => ({ cl: 'So làng, gia tộc, hệ chakra, huyết kế… qua ô màu.', ju: 'Cho tên nhẫn thuật – đoán ai dùng.', emo: `Đầu vòng lộ 1 emoji, mỗi lần sai lộ thêm 1 (tối đa ${E.EMO_N}).`, qu: 'Đọc câu nói (tiếng Việt) – đoán ai nói.', eye: 'Ảnh phóng sát vào một con mắt, mỗi lần sai lùi ra một chút.' })[m] || '';
$('#screen-lobby').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !ui.net || !ui.isHost) return; const h = ui.net.raw;
  if (b.dataset.rm) h.removePlayer(b.dataset.rm);
  else if (b.id === 'btn-addbot') h.addBot();
  else if (b.dataset.opt) { const k = b.dataset.opt, v = k === 'mode' ? b.dataset.v : +b.dataset.v; if (!E.optOk(k, v)) return; h.setOpt(k, v); let sv = {}; try { sv = JSON.parse(ls.get('dnj-opts') || '{}'); } catch (x) {} sv[k] = v; ls.set('dnj-opts', JSON.stringify(sv)); }
});
$('#btn-start').onclick = () => ui.isHost && ui.net.raw.start();

// ---------- 👥 ván chơi chung ----------
let shown = '', toSent = '', skew = 0, anim = -1, recGid = '';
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
  return `<div class="dn-end"><h2>${v.players.length > 1 && w.length ? `🏆 ${w.map(p => esc(cleanName(p.name))).join(', ')} thắng!` : `🏁 Đoán đúng ${me ? me.ok : 0}/${v.total} vòng`}</h2>${me ? `<p>Bạn được <b>${me.pts}</b> điểm</p>` : ''}<ol class="dn-anslist">${(v.list || []).map(a => `<li>${mode === 'ju' ? `<b>${esc(a.ju)}</b><small>${a.users.map(c => esc(CH[c][0])).join(', ')}</small>` : `${portrait(a.c, 44)}<b>${esc(CH[a.c][0])}</b>`}</li>`).join('')}</ol></div>`;
}
/* 📅 màn kết quả đề hôm nay: đáp án + thẻ so sánh với mọi người + chia sẻ + đề chế độ khác */
function renderDay(v) {
  const mode = v.opts.mode, day = v.opts.day, m = v.me, val = m && m.ok ? m.g.length : LOSS;
  const leftModes = MK.filter(k => k !== mode && dayAns(k, day) >= 0 && !(day in history(DK(k))));
  $('#round').textContent = `${MODES[mode]} hôm nay · #${dayNo(day, START)}`; $('#myscore').innerHTML = ''; $('#board').innerHTML = '';
  $('#stage').innerHTML = `<div class="dn-res">${ansHTML(mode, v.ans, `Đáp án hôm nay #${dayNo(day, START)}`)}${m ? (m.ok ? `<p class="dn-msg ok">🎉 Đoán ra sau <b>${val}</b> lần</p>` : `<p class="dn-msg no">💀 Hết ${MAX_TRY} lượt · <b>X/${MAX_TRY}</b></p>`) : ''}
    <div class="dn-stats"><div><small>Chuỗi ngày</small><b id="s-streak">…</b></div><div><small>Đề mới sau</small><b data-cd>--:--:--</b></div></div><div id="dcard"></div></div>`;
  dayCard($('#dcard'), mode, day, val);
  $('#s-streak').textContent = streak(DK(mode)) + ' 🔥'; tickCd();
  $('#acts').innerHTML = `<div class="row"><button class="btn" data-a="dshare">📤 Chia sẻ</button><button class="btn pri nx" data-a="dnext">${leftModes.length ? `${MI(leftModes[0])} ${esc(MN(leftModes[0]))} ▶` : 'Chơi tiếp ▶'}</button></div>`;
  $('#hostbar').innerHTML = '';
  drawDayBtn();
}
function render(v, prev) {
  skew = (v.now || Date.now()) - Date.now();
  const mode = v.opts.mode, me = v.players.find(p => p.id === ui.myId), st = $('#stage'), acts = $('#acts');
  if (v.opts.day && (v.phase === 'rev' || v.phase === 'ended')) { if (shown !== 'day|' + v.gid) { shown = 'day|' + v.gid; renderDay(v); } return; }
  $('#round').textContent = v.phase === 'ended' ? '🏁 Hết ván' : v.i < 0 ? `${MODES[mode]} · chuẩn bị…` : `${MODES[mode]} · Vòng ${v.i + 1}/${v.total}`;
  $('#myscore').innerHTML = me ? `<b>${me.pts}</b> điểm` : '<small>đang xem</small>';
  $('#board').innerHTML = boardHTML(v);
  const m = v.me, key = `${v.gid}|${v.i}|${v.phase}|${m ? m.g.length + ':' + m.done : 's'}`;
  if (shown === key) return;
  if (v.phase === 'ended') {
    /* ♾️: ghi thống kê + đánh dấu đề đã gặp (một lần mỗi ván) */
    if (v.opts.free && v.gid !== recGid && v.list && v.list[0] != null) {
      recGid = v.gid;
      const a = v.list[0], ai = mode === 'ju' ? JU.findIndex(j => j[0] === a.ju) : mode === 'qu' ? a.q : a.c;
      if (ai >= 0) { const key2 = 'dnj-seen-' + mode, arr = readJ(key2, []); const k = ansKey(mode, ai); if (!arr.includes(k)) { arr.push(k); ls.set(key2, JSON.stringify(arr)); } }
      ustRecord(mode, !!(m && m.ok), m ? m.g.length : 0);
    }
    st.innerHTML = endHTML(v, me);
    if (v.opts.free) {
      st.innerHTML += `<div class="dn-res">${ustHTML(mode)}<div class="dn-btns"><button type="button" class="btn big pri" data-a="nextq">Câu mới ▶</button><button type="button" class="btn" data-a="goday">📅 Đề hôm nay</button></div></div>`;
      acts.innerHTML = '';
    } else {
      acts.innerHTML = ui.isHost ? '<div class="dn-btns"><button class="btn pri" data-a="again">🔁 Chơi lại</button><button class="btn" data-a="lobby">Về phòng chờ</button></div>' : '<p class="wait">Chờ chủ phòng mở ván mới…</p>';
    }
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
  if (m && !m.done && v.phase === 'q') mountForm($('#r-slot'), new Set(m.g)); else $('#r-slot').innerHTML = '';
  $('#r-list').innerHTML = m ? (mode === 'cl' ? clTable(m.g, m.fb, a) : chips(m.g, m.fb)) : '';
  if (v.phase === 'rev') { const last = v.i + 1 >= v.total; acts.innerHTML = ui.isHost ? `<div class="dn-btns"><button class="btn pri" data-a="next">${last ? '🏁 Xem kết quả' : 'Vòng tiếp ▶'}</button></div>` : '<p class="wait">Chờ chủ phòng sang vòng tiếp…</p>'; }
  else acts.innerHTML = (!m ? '<p class="wait">Bạn đang xem – ván sau được chơi.</p>' : m.done ? (m.ok ? '' : m.g.length >= MAX_TRY ? `<p class="wait">💀 Hết ${MAX_TRY} lượt – vòng này 0 điểm, chờ mọi người…</p>` : '<p class="wait">🏳️ Bạn đã chịu vòng này – chờ mọi người…</p>') : `<div class="dn-tools"><span class="dn-cnt${E.triesLeft(m.g.length) <= 5 ? ' low' : ''}">Đã đoán <b>${m.g.length}</b> · còn <b>${E.triesLeft(m.g.length)}</b> lượt</span><button type="button" class="chip" data-a="give">🏳️ Chịu vòng này</button></div>`)
    + (ui.isHost && v.phase === 'q' && !v.deadline ? '<div class="dn-btns"><button type="button" class="btn" data-a="endq">⏭️ Kết thúc vòng này</button></div>' : ''); /* không giới hạn giờ: chủ phòng chốt vòng khi có người treo máy */
  if (newRound && m && !m.done && v.phase === 'q' && matchMedia('(pointer:fine)').matches) setTimeout(() => GIN.focus({ preventScroll: true }), 60);
  shown = key;
}
$('#acts').addEventListener('click', async e => {
  const b = e.target.closest('button[data-a]'); if (!b || !ui.view) return; const a = b.dataset.a, v = ui.view;
  if (a === 'again') ui.net.raw.start({ day: '' });
  else if (a === 'lobby') ui.net.raw.restart();
  else if (a === 'next') ui.act({ type: 'next' });
  else if (a === 'nextq') startFree(v.opts.mode);
  else if (a === 'goday') startDay();
  else if (a === 'dshare') shareDay(v);
  else if (a === 'dnext') { const day = v.opts.day, leftModes = MK.filter(k => k !== v.opts.mode && dayAns(k, day) >= 0 && !(day in history(DK(k)))); if (leftModes.length) startSolo({ day, mode: leftModes[0] }); else startDay(); }
  else if (a === 'endq') { if (await confirmBox('Lật đáp án vòng này luôn? Ai chưa đoán ra thì không được điểm vòng này.', { title: '⏭️ Kết thúc vòng?', ok: 'Kết thúc vòng', cancel: 'Chờ tiếp' })) ui.act({ type: 'next' }); }
  else if (a === 'give') { if (await confirmBox('Chịu vòng này? Bạn sẽ không được điểm vòng này.', { title: '🏳️ Chịu?', ok: 'Chịu', cancel: 'Đoán tiếp' })) ui.act({ type: 'give' }); }
});
setInterval(() => {
  const v = ui.view, tb = $('#tbar'); if (tb) tb.style.visibility = v && v.deadline && v.phase !== 'ended' ? '' : 'hidden'; if (!v || !ui.net || v.phase === 'ended' || !v.deadline) return;
  const t = left(v), bar = $('#tbar i');
  if (bar) { const tot = v.phase === 'q' ? (v.opts.time || 1) : v.phase === 'intro' ? E.INTRO_T : Math.max(E.REV_T, t); bar.style.transform = `scaleX(${Math.max(0, Math.min(1, t / tot))})`; bar.parentNode.dataset.ph = v.phase; bar.parentNode.classList.toggle('low', v.phase === 'q' && t < 15); }
  const cd = $('#cd'); if (cd) cd.textContent = t > 0 ? Math.ceil(t) : '🥷';
  if (t <= -0.5 && toSent !== v.gid + ':' + v.seq) { toSent = v.gid + ':' + v.seq; ui.act({ type: 'timeout' }); } /* hết giờ: ai cũng báo được, engine tự chặn khi chưa hết giờ */
  tickCd();
}, 200);
$('#hostbar').addEventListener('click', async e => { const b = e.target.closest('[data-h]'); if (b && ui.isHost && await confirmBox('Kết thúc ván và xem kết quả nhé?', { title: '🏁 Kết thúc?', ok: 'Kết thúc', cancel: 'Chơi tiếp' })) ui.act({ type: 'end' }); });

// ---------- 📖 hướng dẫn ----------
function openGuide() {
  ui.openModal(`<div class="guide"><h2>📖 Cách chơi Đoán Naruto</h2>
    <p>Bấm <b>📅 Đề hôm nay</b> (mỗi chế độ một đề mỗi ngày, cả web đoán chung) hoặc <b>♾️ Unlimited</b> / <b>🎯 Chơi một mình</b> / <b>👥 Tạo phòng</b>. Gõ tên nhân vật – <b>không dấu</b>, gõ họ hay tên trước đều được ("naruto", "uzumaki naruto", "oonoki"). Gõ <b>biệt danh</b> cũng ra: "cuu vi" hiện cả Kurama lẫn Naruto (ghi chú nằm dưới tên). Chọn trong danh sách gợi ý để đoán.</p>
    <ul>
    <li><b>${MODES.cl}</b>: đoán nhân vật bí ẩn. Mỗi lần đoán hiện một hàng ô so sánh: ${COLS.slice(1).map(c => c[0]).join(' · ')}. Xanh = trùng hết, vàng = trùng một phần, đỏ = không trùng; mũi tên ở cột Ra mắt cho biết đáp án ở arc sau / trước. Làng, gia tộc, hệ chakra, huyết kế hiện bằng <b>biểu tượng</b> – chạm (hoặc di chuột) vào biểu tượng để xem đó là gì.</li>
    <li><b>${MODES.ju}</b>: cho tên một nhẫn thuật, đoán <b>ai dùng</b> (ai trong danh sách người dùng cũng tính đúng). Sai ${E.JU_HINT[0]} lần lộ phân loại + hệ, sai ${E.JU_HINT[1]} lần lộ arc ra mắt + hạng.</li>
    <li><b>${MODES.emo}</b>: đoán nhân vật qua emoji. Đầu đề chỉ thấy 1 emoji, mỗi lần đoán sai lộ thêm 1 (tối đa ${E.EMO_N}).</li>
    <li><b>${MODES.qu}</b>: đọc một câu nói (đã dịch tiếng Việt), đoán ai nói. Sai ${E.QU_HINT[0]} lần lộ ngữ cảnh, sai ${E.QU_HINT[1]} lần lộ chương truyện / tập phim.</li>
    <li><b>${MODES.eye}</b>: ảnh nhân vật (có màu) phóng thật sát vào một con mắt. Mỗi lần đoán sai ảnh lùi ra một chút (hết ${MAX_TRY} lượt vẫn chưa thấy hết mặt).</li>
    </ul>
    <ul><li>Tối đa <b>${MAX_TRY} lần đoán</b> – lần thứ ${MAX_TRY} vẫn sai là thua (X/${MAX_TRY}), càng ít lần càng giỏi. Xong đề thì xem mình so với mọi người, bấm <b>📤 Chia sẻ</b> (chỉ có ô màu, không lộ tên) để khoe bạn bè.</li>
    <li><b>♾️ Unlimited</b>: chơi bao nhiêu đề cũng được, đề lấy ngẫu nhiên trong mọi nhân vật, không lặp cho tới khi đã gặp hết kho của chế độ đó. Bí quá thì <b>🏳️ Chịu</b> (xem đáp án) hoặc bấm <b>Câu mới ▶</b> – tính là thua, chuỗi đoán ra về 0.</li>
    <li><b>👥 Chơi chung</b>: chủ phòng chọn chế độ, số vòng (3 / 5 / 10), thời gian mỗi vòng và mức của máy (Dễ / Vừa / Khó – máy Khó đoán nhanh và sát hơn). Mỗi vòng cả bàn đoán cùng một nhân vật, ai đoán ra <b>trước</b> và <b>ít lần</b> hơn được nhiều điểm hơn. Trong vòng chỉ thấy màu ô của người khác, tên họ đoán lộ ra khi hết vòng. Máy chỉ dùng phản hồi màu của chính nó, không biết trước đáp án.</li></ul>
    <p class="src">Dữ liệu nhân vật và nhẫn thuật từ Naruto Wiki (naruto.fandom.com, CC BY-SA 3.0). Ảnh nhân vật hiển thị trực tiếp từ Naruto Wiki, không lưu trên GumballZ. Naruto © Masashi Kishimoto / Shueisha / Studio Pierrot – đây là trò chơi do người hâm mộ làm.</p>
    <div class="btns"><button class="btn" id="m-close">Đã hiểu</button></div></div>`);
  $('#m-close').onclick = ui.closeModal;
}
$('#btn-guide').onclick = $('#btn-guide-home').onclick = openGuide;
const drawSfx = () => { const b = $('#btn-sound'); if (b) { b.textContent = sfxOn() ? '🔔' : '🔕'; b.title = b.ariaLabel = sfxOn() ? 'Tắt tiếng hiệu ứng' : 'Bật tiếng hiệu ứng'; } };
$('#btn-sound').onclick = () => { ls.set('dnj-sfx', sfxOn() ? '0' : '1'); drawSfx(); if (sfxOn()) SFX.flip(0); };
drawSfx();

const ui = gameKit({
  game: 'doanninja', net: NET,
  offline: h => { for (let i = 0; i < 2; i++) h.addBot(); },
  onLobby: (info, ui, started) => { if (!started) renderLobby(info, ui); },
  onState: (v, prev) => {
    if (v) { render(v, prev); $('#hostbar').innerHTML = ui.isHost && v.phase !== 'ended' && !v.opts.day ? '<button class="chip" data-h="end">🏁 Kết thúc ván</button>' : ''; }
    else { shown = ''; anim = -1; if (FORM.parentNode && FORM.closest('#screen-game')) FORM.remove(); }
  },
});
