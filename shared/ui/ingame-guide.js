// 🧭 Hướng dẫn TRONG VÁN (patch -204): bấm Bắt đầu vào ván thì web chỉ từng chỗ cần bấm
// cho người lần đầu chơi (spotlight + bong bóng chữ ngắn, bấm đúng chỗ thì qua bước tiếp,
// có Bỏ qua, nhớ localStorage theo game nên lần sau không hiện nữa), và nút hành động chính
// luôn sáng/pulse mỗi khi tới lượt người chơi (vd nút đổ xúc xắc Cờ Tỷ Phú).
// Dữ liệu bước từng game: shared/ingame-steps.js. Game chưa khai báo thì dùng bước chung
// suy từ nút hành động đang hiện trong ván. Nạp từ feel.js ở trang game.
const GAME = location.pathname.replace(/\/+$/, '').split('/').pop();
const KEY = 'gumballz-ingame-' + GAME;
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const $ = s => document.querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];

const CSS = `
.gz-glow{position:relative;z-index:3;outline:3px solid #FFB020!important;outline-offset:2px;box-shadow:0 0 0 5px rgba(255,176,32,.35)!important}
.gz-tour{position:fixed;inset:0;z-index:97;pointer-events:none;font-family:Nunito,system-ui,sans-serif;color:#4A3E5C}
.gz-tour .spot{position:absolute;border:3px solid #FFB020;border-radius:16px;box-shadow:0 0 0 9999px rgba(74,62,92,.55);transition:all .25s;pointer-events:none}
.gz-tour .bub{position:absolute;box-sizing:border-box;width:min(330px,calc(100vw - 24px));background:#FFF8EE;border:2.5px solid #4A3E5C;border-radius:18px;box-shadow:4px 4px 0 rgba(74,62,92,.35);padding:12px 14px;pointer-events:auto;transition:all .25s}
.gz-tour .bub>b{font:400 17px/1.25 var(--font-display,"Bungee","Baloo 2",Nunito,sans-serif);display:flex;justify-content:space-between;gap:8px}
.gz-tour .bub>b small{font:800 12px Nunito,sans-serif;color:#8B7E9E}
.gz-tour .bub p{display:block;width:100%;margin:6px 0 10px;font-weight:700;font-size:15px;line-height:1.45;text-align:left}
.gz-tour .row{display:flex;gap:8px}
.gz-tour .row button{min-height:44px;border-radius:999px;border:1.5px solid #ecdfd0;background:#FFFDF9;color:#4A3E5C;font:800 14.5px Nunito,sans-serif;padding:0 16px;cursor:pointer}
.gz-tour .row .next{flex:1;border:0;background:linear-gradient(120deg,#FFB98A,#FFB9CF 55%,#FFE3A3)}
@media (prefers-reduced-motion:reduce){.gz-glow{animation:none!important}.gz-tour .spot,.gz-tour .bub{transition:none}}`;
let cssOn = false;
function css() { if (!cssOn) { cssOn = true; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); } }

const visible = el => {
  if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
  const r = el.getBoundingClientRect();
  if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight) return false;
  const c = getComputedStyle(el);
  return c.display !== 'none' && c.visibility !== 'hidden' && c.opacity !== '0' && c.pointerEvents !== 'none';
};
const rootEl = () => $$('section.screen.active, section[id^="screen-"].active').find(s => !/screen-(home|lobby)/.test(s.id)) || $('#screen-game');
const inGame = () => { const s = rootEl(); return s && !/screen-(home|lobby)/.test(s.id) && visible(s); };
// nút không phải hành động chơi: thanh công cụ, đóng/mở hộp, nhạc, cài đặt…
const SKIP = /^(←|✕|🏠|🎵|⚙️|📜|🗺️|🎯|😂|🔊|🔇)/;
function actionButtons(data) {
  if (!inGame()) return [];
  const root = rootEl();
  let els = [];
  if (data && data.glow) for (const g of data.glow) {
    if (/^[#.\[]/.test(g) || g.includes('>')) { try { els.push(...$$(g, root)); } catch (e) {} }
    else els.push(...$$('button', root).filter(b => b.textContent.includes(g)));
  }
  if (!els.length) els = $$('button', root).filter(b =>
    (b.classList.contains('pri') || b.classList.contains('main') || b.id === 'rollfab') &&
    !b.closest('.topbar,.tools,.modal,#modal,.log,aside') && !SKIP.test(b.textContent.trim()));
  const CELL = /(^|[-_ ])(cell|cells|square|tile|slot)([-_ ]|$)/;
  const isCell = el => [...el.classList].some(c => CELL.test(c)) || el.closest('[class*="board"],[class*="grid"],[class*="cells"]');
  return [...new Set(els)].filter(el => visible(el) && !isCell(el)).slice(0, 3);
}
let DATA = null, tour = null;
function glow() {
  css();
  const want = new Set(actionButtons(DATA));
  $$('.gz-glow').forEach(el => { if (!want.has(el)) el.classList.remove('gz-glow'); });
  want.forEach(el => el.classList.add('gz-glow'));
  if (tour) place();
}
function findTarget(step) {
  if (step.sel) { try { const el = $(step.sel); if (visible(el)) return el; } catch (e) {} }
  if (step.txt) { const el = $$('button, [role="button"]', rootEl()).find(b => b.textContent.includes(step.txt) && visible(b)); if (el) return el; }
  return null;
}
function stepsFor() {
  let steps = (DATA && DATA.steps) || [];
  if (steps.length) return steps;
  const b = actionButtons(DATA)[0];
  if (!b) return [];
  return [{ sel: b.id ? '#' + b.id : null, txt: b.id ? null : b.textContent.trim().slice(0, 24), t: '👉 Tới lượt bạn!', d: 'Bấm vào nút đang <b>sáng lên</b> này để chơi nước của mình. Nút sáng luôn là chỗ cần bấm khi tới lượt bạn.' }];
}
function startTour() {
  if (tour || ls.get(KEY) || (DATA && DATA.ownTour)) return;
  const steps = stepsFor();
  if (!steps.length) return;
  css();
  const layer = document.createElement('div'); layer.className = 'gz-tour'; layer.id = 'gz-tour';
  layer.innerHTML = '<div class="spot"></div><div class="bub" role="dialog" aria-live="polite"></div>';
  document.body.append(layer);
  tour = { k: 0, steps, el: layer };
  draw();
}
function endTour(done) {
  if (!tour) return;
  tour.el.remove(); tour = null;
  if (done) ls.set(KEY, '1');
}
function draw() {
  const st = tour.steps[tour.k], last = tour.k === tour.steps.length - 1;
  const bub = tour.el.querySelector('.bub');
  bub.innerHTML = `<b>${st.t}<small>${tour.k + 1}/${tour.steps.length}</small></b><p>${st.d}</p>
    <div class="row"><button type="button" data-gz="skip">Bỏ qua</button><button type="button" class="next" data-gz="next">${last ? 'Xong 🎉' : 'Tiếp →'}</button></div>`;
  bub.querySelector('[data-gz="skip"]').onclick = () => endTour(true);
  bub.querySelector('[data-gz="next"]').onclick = () => { if (last) endTour(true); else { tour.k++; draw(); } };
  place();
}
function place() {
  if (!tour) return;
  const st = tour.steps[tour.k], spot = tour.el.querySelector('.spot'), bub = tour.el.querySelector('.bub');
  const el = findTarget(st);
  if (!el) { spot.style.display = 'none'; bub.style.left = '12px'; bub.style.top = '76px'; return; }
  const r = el.getBoundingClientRect(), pad = 6;
  Object.assign(spot.style, { display: 'block', left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  const bw = bub.offsetWidth, bh = bub.offsetHeight, gap = 16;
  let x = Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2));
  let y = r.bottom + pad + gap;
  if (y + bh > innerHeight - 8) y = r.top - pad - gap - bh;
  y = Math.max(8, Math.min(innerHeight - bh - 8, y));
  bub.style.left = x + 'px'; bub.style.top = y + 'px';
}
// bấm đúng chỗ đang chỉ thì qua bước tiếp (hành động của game vẫn chạy bình thường)
addEventListener('click', e => {
  if (!tour || e.target.closest('.gz-tour')) return;
  const el = findTarget(tour.steps[tour.k]);
  if (el && (e.target === el || el.contains(e.target))) {
    setTimeout(() => { if (!tour) return; if (tour.k >= tour.steps.length - 1) endTour(true); else { tour.k++; draw(); } }, 350);
  }
}, true);

let tick = 0;
function scan() {
  const now = performance.now(); if (now - tick < 250) return; tick = now;
  try { glow(); } catch (e) {}
  if (!tour && !ls.get(KEY) && inGame()) setTimeout(startTour, 600);
  if (tour && !inGame()) endTour(false);
}
async function init() {
  try { DATA = (await import('../ingame-steps.js?v=2')).STEPS[GAME] || null; } catch (e) {}
  new MutationObserver(scan).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden', 'disabled', 'style'] });
  addEventListener('resize', place);
  scan();
}
if (GAME && document.querySelector('#screen-game')) init();
export function resetIngameGuide() { try { localStorage.removeItem(KEY); } catch (e) {} }
