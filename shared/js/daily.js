// Thử thách hôm nay: 4 việc thắng game theo ngày (không giải thế cờ).
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
const KEY = 'gumballz-quest'; /* khóa đã đổi sang tiền tố gumballz- */
const COVUA_KEY = 'covua-daily'; /* khóa chung với covua/js/main.js (nối dây Giải đố hằng ngày); giữ nguyên */
export const dayVN = (t = Date.now()) => new Date(t + 7 * 3600e3).toISOString().slice(0, 10);
/* [mã game, số ván phải thắng, tên hiện, emoji khi không có icon svg] – CHỈ game đã có trong repo.
   POOL có 18 game (thêm sam / daochinh / noitu ngày 18/11/2026). */
export const POOL = [
  ['uno', 1, 'UNÔ', '🃏'], ['tienlen', 1, 'Tiến Lên'], ['caro', 1, 'Cờ caro'], ['cothu', 1, 'Cờ thú'], ['oanquan', 1, 'Ô ăn quan'],
  ['bantau', 1, 'Bắn tàu'], ['tala', 1, 'Tá lả'], ['xidach', 3, 'Xì dách'], ['catte', 1, 'Cát tê'],
  ['meono', 1, 'Mèo Nổ'], ['baitan', 1, 'Bài Tấn'], ['solitaire', 1, 'Xếp bài'], ['cangua', 1, 'Cờ cá ngựa'],
  ['tusac', 1, 'Tứ sắc'], ['bacao', 3, 'Ba Cào'],
  ['sam', 1, 'Sâm lốc'],
  ['daochinh', 1, 'Đảo Chính'],
  ['noitu', 1, 'Nối từ'],
];
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* Chọn 2 game khác nhau của ngày `day` (chuỗi 'YYYY-MM-DD', giờ VN): a = hash('q'+day) % n,
   b = hash('w'+day) % (n-1), nếu b >= a thì b++ → b luôn khác a. Cùng ngày → cùng cặp;
   đổi ngày → cặp khác (xác suất 2 ngày liên tiếp trùng cặp ≈ 1/(n·(n-1)) = 1/210). */
export function picks(day) { const out = [], seen = new Set(); for (let i = 0; out.length < 4 && i < 40; i++) { const p = POOL[hash('q' + i + day) % POOL.length]; if (!seen.has(p[0])) { seen.add(p[0]); out.push(p); } } return out; }
function prog() { let d = null; try { d = JSON.parse(ls.get(KEY)); } catch (e) {} return d && d.day === dayVN() ? d : { day: dayVN(), w: {} }; }
export function questProgress() { return prog(); }
/* Ghi 1 ván thắng của `game` – chỉ đếm khi game đó nằm trong 2 việc của hôm nay.
   Được gọi từ shared/ui/stats.js record() khi won === true (xem hướng dẫn nối dây cuối file).
   Thắng thừa vẫn đếm (d.w tăng tiếp) nhưng quests() kẹp hiển thị ở mức n. */
export function questWin(game) {
  const d = prog(); if (!picks(d.day).some(p => p[0] === game)) return false;
  d.w[game] = (d.w[game] || 0) + 1; ls.set(KEY, JSON.stringify(d));
  try { if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('gumballz-quest', { detail: { game, day: d.day, count: d.w[game] } })); } catch (e) {}
  return true;
}
/* Danh sách đúng 4 việc hôm nay; cotuongToday = { no, n, day } từ cotuong/js/today.js, ctDone = đã giải cờ thế hôm nay.
   Mỗi việc: { k, icon, emo, title, sub, href, done }. href tương đối từ thư mục gốc của site. */
export function quests(cotuongToday, ctDone) {
  const day = dayVN(), d = prog(); let cv = {}; try { cv = JSON.parse(ls.get(COVUA_KEY)) || {}; } catch (e) {}
  const L = [];
  for (const [g, n, name, emo] of picks(day)) { const have = Math.min(n, d.w[g] || 0); L.push({ k: g, icon: emo ? '' : g, emo, title: `Thắng ${n} ván ${name}`, sub: n > 1 ? `${have}/${n} ván · đánh với máy cũng tính` : 'Đánh với máy cũng tính', href: g + '/', done: have >= n }); }
  return L;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Nạp shared/css/daily.css nếu trang chưa có (đường dẫn tính từ module này, đúng với mọi trang). */
export function ensureDailyCss() {
  try {
    if (typeof document === 'undefined') return;
    if (document.querySelector('link[data-daily-css]')) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.setAttribute('data-daily-css', '');
    l.href = new URL('../css/daily.css?v=1', import.meta.url).href; document.head.appendChild(l);
  } catch (e) {}
}
/* Vẽ thẻ Thử thách hôm nay vào phần tử `el` (thẻ <div class="daily" id="daily"> ở trang chủ).
   streak = chuỗi ngày giải Cờ thế liên tiếp (lấy từ cotuong state().streak). */
export function renderDaily(el, cotuongToday, ctDone, streak = 0) {
  if (!el) return false;
  ensureDailyCss();
  const L = quests(cotuongToday, ctDone), n = L.filter(q => q.done).length;
  el.classList.toggle('alldone', n === L.length);
  el.innerHTML = `<div class="dq-hd"><i>📅</i><b>Thử thách hôm nay</b><small>${n}/${L.length} xong${streak ? ` · 🔥 ${streak} ngày` : ''}</small></div>`
    + `<div class="dq-list">` + L.map(q => `<a class="dq${q.done ? ' done' : ''}" href="${esc(q.href)}">${q.icon ? `<img src="shared/img/icons/${esc(q.icon)}.svg" alt="" width="34" height="34" loading="lazy">` : `<span class="dq-emo">${esc(q.emo || '🎲')}</span>`}<span class="dq-t"><b>${esc(q.title)}</b><small>${esc(q.sub)}</small></span><em>${q.done ? '✅' : 'Chơi ▶'}</em></a>`).join('') + `</div>`;
  el.hidden = false;
  return true;
}
/* Tự chạy đủ: lấy Cờ thế hôm nay từ cotuong/js/today.js rồi vẽ vào `el`; tự vẽ lại khi
   tiến độ 'gumballz-quest' đổi ở tab khác (storage) hoặc cùng tab (sự kiện gumballz-quest).
   Chỉ dùng ở trang chủ (href/icon tương đối từ gốc site). Trả về hàm hủy listener. */
export async function mountDaily(el) {
  if (!el) return () => {};
  const draw = () => renderDaily(el, null, false, 0);
  const onStorage = e => { if (e.key === KEY) draw(); };
  const onQuest = () => draw();
  try { window.addEventListener('storage', onStorage); window.addEventListener('gumballz-quest', onQuest); } catch (e) {}
  draw();
  return () => { try { window.removeEventListener('storage', onStorage); window.removeEventListener('gumballz-quest', onQuest); } catch (e) {} };
}

