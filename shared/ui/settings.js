// ⚙️ Cài đặt chung GumballZ (lưu trên máy này): tên mặc định, âm thanh, phòng công khai, số online, dữ liệu.
import { auth } from '../net/api.js?v=29';
import { confirmBox } from './dialog.js?v=10';
import { volumeRowsHTML, bindVolumeRows } from '../audio/volume.js?v=1';
const ROOT = new URL('../../', import.meta.url).href;
const GAMES = ['bang', 'uno', 'typhu', 'tamquoc', 'meono', 'masoi', 'scribble', 'tienlen', 'poker', 'xidach', 'catte', 'bacao', 'cangua', 'camel', 'solitaire', 'cotuong', 'thathaythach', 'baitan', 'loto', 'covua', 'tala', 'cholon', 'tusac', 'bantau', 'oanquan', 'caro', 'tictactoe', 'memory', 'covay', 'cothu', 'ranvathang', 'giandiep', 'codam', 'lieng', 'maubinh', 'xito', 'colat', 'domino'];
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

const CSS = `.st-ov{position:fixed;inset:0;z-index:9999;background:rgba(21,17,42,.55);backdrop-filter:blur(3px);display:grid;place-items:center;padding:16px}
.st-box{width:min(540px,100%);max-height:calc(100dvh - 32px);overflow:auto;overscroll-behavior:contain;background:var(--bg,#ECE9FE);color:var(--ink,#15112A);border:2.5px solid var(--ink,#15112A);border-radius:24px;padding:0 18px 18px;box-shadow:0 6px 0 var(--ink,#15112A);font:600 15px/1.45 'Be Vietnam Pro',system-ui,sans-serif;position:relative;scrollbar-width:thin}
.st-box h2{position:sticky;top:0;z-index:2;margin:0 -18px 14px;padding:18px 64px 14px 20px;background:linear-gradient(135deg,#8B6BFD,#7B5CFC);color:#fff;border-bottom:2.5px solid var(--ink,#15112A);border-radius:21px 21px 0 0;font:800 22px 'Be Vietnam Pro',sans-serif}
.st-x{position:absolute;top:14px;right:14px;z-index:3;width:42px;height:42px;border-radius:50%;border:2.5px solid var(--ink,#15112A);background:#FED23E;font-size:17px;font-weight:900;cursor:pointer;color:#15112A;box-shadow:0 3px 0 var(--ink,#15112A)}
.st-x:active{transform:translateY(2px);box-shadow:0 1px 0 var(--ink,#15112A)}
.st-sec{background:var(--card,#fff);border-radius:18px;padding:16px;margin:0 0 14px;border:2.5px solid var(--ink,#15112A);box-shadow:0 4px 0 var(--ink,#15112A)}
.st-sec h3{margin:0 0 12px;font:800 16px 'Be Vietnam Pro',sans-serif;color:var(--ink,#15112A)}
.st-row{display:flex;align-items:center;gap:14px;min-height:52px;padding:8px 0;cursor:pointer}
.st-row+.st-row{border-top:2px dashed color-mix(in srgb,var(--ink,#15112A) 18%,transparent)}
.st-row span{flex:1;order:1;font-weight:800}
.st-row small{display:block;color:var(--muted,#5B5470);font-weight:600;font-size:12.5px;margin-top:2px}
.st-row input[type=checkbox]{order:2;appearance:none;-webkit-appearance:none;width:56px;height:32px;flex:none;margin:0;border:2.5px solid var(--ink,#15112A);border-radius:999px;background:color-mix(in srgb,var(--card,#fff) 70%,#B7ABD0);position:relative;cursor:pointer;transition:background .15s}
.st-row input[type=checkbox]::after{content:"";position:absolute;top:2px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid var(--ink,#15112A);box-sizing:border-box;transition:transform .15s}
.st-row input[type=checkbox]:checked{background:#7BDFAD}
.st-row input[type=checkbox]:checked::after{transform:translateX(24px)}
.st-row input[type=checkbox]:focus-visible{outline:3px solid #8B6BFD;outline-offset:2px}
.st-vol{display:flex;align-items:center;gap:12px;min-height:48px;padding:6px 0}
.st-vol span{flex:none;width:112px;white-space:nowrap;font-weight:800}
.st-vol input[type=range]{flex:1;min-width:0;accent-color:#8B6BFD;height:32px}
.st-vol b{flex:none;width:46px;text-align:right;font-size:13.5px}
.st-box input[type=text]{width:100%;box-sizing:border-box;border:2.5px solid var(--ink,#15112A);border-radius:14px;padding:12px 14px;font:700 16px 'Be Vietnam Pro',sans-serif;background:var(--card,#fff);color:var(--ink,#15112A)}
.st-box input[type=text]:focus{outline:3px solid #C8B7FE;outline-offset:1px}
.st-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:46px;padding:8px 16px;border-radius:999px;border:2.5px solid var(--ink,#15112A);background:var(--card,#fff);color:var(--ink,#15112A);font:800 14px 'Be Vietnam Pro',sans-serif;cursor:pointer;text-decoration:none;box-shadow:0 3px 0 var(--ink,#15112A)}
.st-btn:active{transform:translateY(2px);box-shadow:0 1px 0 var(--ink,#15112A)}
.st-btn.red{background:#FE9AE0;color:#15112A}
.st-acts{display:flex;gap:10px;flex-wrap:wrap}
.st-acts .st-btn{flex:1 1 auto}
@media(max-width:520px){.st-ov{padding:10px}.st-box{padding:0 12px 12px;border-radius:20px}.st-box h2{margin:0 -12px 12px;padding:16px 60px 12px 16px}.st-sec{padding:14px}}`;

export function openSettings() {
  if (!document.getElementById('st-css')) { const s = document.createElement('style'); s.id = 'st-css'; s.textContent = CSS; document.head.append(s); }
  document.getElementById('st-ov')?.remove();
  const musicOn = GAMES.some(g => ls.get('gumballz-music-' + g) !== '0');
  /* patch -130: chế độ tối — trạng thái ban đầu = theme đang áp (đã theo hệ thống nếu chưa chọn). */
  const themeDark = (window.__gumballzTheme ? window.__gumballzTheme.current() : document.documentElement.getAttribute('data-theme')) === 'dark';
  const ov = document.createElement('div'); ov.className = 'st-ov'; ov.id = 'st-ov';
  const u = auth.user();
  ov.innerHTML = `<div class="st-box" role="dialog" aria-modal="true"><button class="st-x" aria-label="Đóng">✕</button><h2>⚙️ Cài đặt</h2>
    <div class="st-sec"><h3>🌐 Ngôn ngữ / Language</h3><div class="st-acts">
      <button class="st-btn" id="st-lang-vi" type="button">🇻🇳 Tiếng Việt</button>
      <button class="st-btn" id="st-lang-en" type="button">🇬🇧 English</button></div>
      <p style="margin:6px 0 0;font-size:12.5px;color:var(--muted)">Đổi ngôn ngữ sẽ tải lại trang. Câu chưa có bản dịch thì vẫn hiện tiếng Việt.</p></div>
    <div class="st-sec"><h3>🌙 Giao diện</h3>
      <label class="st-row"><input type="checkbox" id="st-theme" ${themeDark ? 'checked' : ''}><span>Chế độ tối<small>Nền tối dịu mắt, chơi ban đêm đỡ mỏi mắt (đồng bộ với nút 🌙/☀️ ở topbar)</small></span></label></div>
    <div class="st-sec"><h3>👤 Tên của bạn</h3><input type="text" id="st-name" maxlength="20" placeholder="Tên hiện khi vào phòng" value="">
      <p style="margin:6px 0 0;font-size:12.5px;color:var(--muted)">${u ? 'Đang đăng nhập: ' + esc(u.name) + (u.admin ? ' · 🛠️ quản trị viên' : '') : 'Tự điền sẵn ở mọi game. Đăng nhập để giữ tên trên mọi máy.'}</p></div>
    <div class="st-sec"><h3>🔊 Âm thanh &amp; cảm giác</h3>
      <label class="st-row"><input type="checkbox" id="st-music" ${musicOn ? 'checked' : ''}><span>Nhạc nền ở mọi game<small>Tắt/bật một lần cho tất cả game (vẫn chỉnh riêng trong từng game được)</small></span></label>
      <label class="st-row"><input type="checkbox" id="st-mute" ${ls.get('gumballz-mute-all') === '1' ? 'checked' : ''}><span>Tắt hết nhạc nền<small>Dùng khi đang ở chỗ cần yên lặng</small></span></label>
      <label class="st-row"><input type="checkbox" id="st-uisfx" ${ls.get('gumballz-ui-sfx') === '0' ? '' : 'checked'}><span>Tiếng bấm nút<small>Tiếng "tách" nhỏ ở trang chủ, hộp thoại, cài đặt</small></span></label>
      <label class="st-row"><input type="checkbox" id="st-haptic" ${ls.get('gumballz-haptic') === '0' ? '' : 'checked'}><span>Rung nhẹ khi bấm<small>Chỉ trên điện thoại có hỗ trợ rung</small></span></label>
      ${volumeRowsHTML()}</div>
    <div class="st-sec"><h3>🌐 Chơi online</h3>
      <label class="st-row"><input type="checkbox" id="st-pub" ${ls.get('gumballz-pub-default') === '1' ? 'checked' : ''}><span>Tạo phòng là tự công khai<small>Phòng mới tự hiện ở Sảnh chung (vẫn tắt được trong phòng)</small></span></label>
      <label class="st-row"><input type="checkbox" id="st-online" ${ls.get('gumballz-hide-online') === '1' ? '' : 'checked'}><span>Hiện số người đang online</span></label></div>
    <div class="st-sec"><h3>🧰 Khác</h3><div class="st-acts">
      <button class="st-btn" id="st-prof" type="button">🏅 Hồ sơ &amp; thành tích</button><a class="st-btn" href="${ROOT}luat/">⚙️ Luật mặc định</a><a class="st-btn" href="${ROOT}privacy/">🔒 Riêng tư</a>
      ${u && u.admin ? `<a class="st-btn" href="${ROOT}quantri/">🛠️ Quản trị</a>` : ''}
      <button class="st-btn red" id="st-clear" type="button">🗑️ Xoá dữ liệu trên máy này</button></div></div>
  </div>`;
  document.body.append(ov);
  const $ = s => ov.querySelector(s);
  const curLang = ls.get('gumballz-lang') === 'en' ? 'en' : 'vi';
  const langBtn = $('#st-lang-' + curLang); if (langBtn) { langBtn.style.background = '#FED23E'; langBtn.style.color = 'var(--on-accent)'; } /* patch -130: chữ trên nền đào phải là chữ tối ở cả 2 theme */
  const setLang = l => { if (l === curLang) return; ls.set('gumballz-lang', l); location.reload(); };
  $('#st-lang-vi').onclick = () => setLang('vi');
  $('#st-lang-en').onclick = () => setLang('en');
  $('#st-name').value = ls.get('gumballz-name') || '';
  /* patch -130: bật/tắt chế độ tối — qua theme.js nếu có, chưa có thì nạp động rồi đặt. */
  $('#st-theme').onchange = e => {
    const t = e.target.checked ? 'dark' : 'light';
    if (window.__gumballzTheme) window.__gumballzTheme.set(t);
    else import('./theme.js?v=1').then(() => window.__gumballzTheme.set(t)).catch(function () {});
  };
  $('#st-name').onchange = e => { const v = e.target.value.trim().slice(0, 20); ls.set('gumballz-name', v); if (auth.user() && v.length >= 2) auth.rename(v); };
  $('#st-music').onchange = e => GAMES.forEach(g => ls.set('gumballz-music-' + g, e.target.checked ? '1' : '0'));
  $('#st-mute').onchange = e => ls.set('gumballz-mute-all', e.target.checked ? '1' : '0');
  $('#st-uisfx').onchange = e => ls.set('gumballz-ui-sfx', e.target.checked ? '1' : '0');
  $('#st-haptic').onchange = e => ls.set('gumballz-haptic', e.target.checked ? '1' : '0');
  bindVolumeRows(ov); /* hai thanh trượt âm lượng nhạc nền / hiệu ứng (shared/audio/volume.js) */
  $('#st-pub').onchange = e => ls.set('gumballz-pub-default', e.target.checked ? '1' : '0');
  $('#st-online').onchange = e => { ls.set('gumballz-hide-online', e.target.checked ? '0' : '1'); document.querySelectorAll('#online').forEach(el => { el.style.display = e.target.checked ? '' : 'none'; }); };
  $('#st-prof').onclick = () => { ov.remove(); import('./profile.js?v=64').then(m => m.openProfile()); };
  $('#st-clear').onclick = async () => {
    if (!(await confirmBox('Tên, giao diện, luật đã chọn và ván đang chơi dở trên máy này sẽ bị xoá. Tài khoản vẫn còn trên máy chủ, bạn chỉ bị đăng xuất.', { title: '🗑️ Xoá dữ liệu trên máy này?', ok: 'Xoá hết', danger: true }))) return;
    try { Object.keys(localStorage).filter(k => /^(gumballz|bangvn|meono|uno|typhu|sol|tq|masoi|scribble|camel|cangua|poker|tienlen|xidach|catte|bacao|cotuong|tht|tan-|loto|covua|tala|cholon|tusac|bantau|oanquan|caro|tictactoe|memory|covay|cothu|ranvathang)/i.test(k)).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    location.reload();
  };
  const close = () => { ov.remove(); removeEventListener('keydown', k); };
  const k = e => { if (e.key === 'Escape') close(); };
  addEventListener('keydown', k);
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.st-x')) close(); });
}
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
