// 👤 Tài khoản GumballZ (tuỳ chọn): nút đăng nhập + hộp đăng nhập / tạo tài khoản / Google.
// Dùng: import { mountAccount, openLogin } from '…/shared/ui/account.js?v=53'; mountAccount(element)
import { auth } from '../net/api.js?v=29';
import { promptBox, formBox } from './dialog.js?v=10';
/* profile.js (76 KB + dragon-frame/aura) chỉ nạp khi cần (patch -195): mở Hồ sơ /
   tạo nhân vật / avatar topbar. Nạp 1 lần rồi cache ở profMod; chưa nạp xong thì
   topbar hiện avatar tạm 👤 rồi tự đổi sang avatar thật. */
let profMod = null, profPromise = null;
function loadProfile() { return profPromise || (profPromise = import('./profile.js?v=64').then(m => { profMod = m; return m; })); }

const CSS = `/* patch -113: form kiểu spotty-goose (Uiverse) với bảng màu web; overlay chấm lưới 55px */
.ac-btn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 14px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink2);font:800 14px Nunito,system-ui,sans-serif;cursor:pointer;max-width:220px}
.ac-btn span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ac-lv{flex:none;background:var(--y1);color:var(--ink);border:2px solid var(--ink);border-radius:999px;padding:1px 7px;font:800 12px/1.4 Nunito,sans-serif;white-space:nowrap}.ac-btn .v{color:#2f9e5b}.ac-bdg{background:#ff4d6a;color:var(--on-accent);border-radius:999px;padding:1px 6px;font:800 11px/1.3 Nunito,sans-serif}.ac-bdg:empty{display:none}
.ac-menu{position:absolute;z-index:9998;background:var(--card);border-radius:14px;box-shadow:0 12px 32px var(--sh-soft);padding:6px;min-width:190px;font:700 14px Nunito,sans-serif}
.ac-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:10px 12px;border-radius:10px;cursor:pointer;color:var(--ink2);font:inherit}.ac-menu button:hover{background:var(--bg)}
.ac-ov{position:fixed;inset:0;z-index:9999;background-color:#1a1426aa;background-image:linear-gradient(0deg,transparent 24%,rgba(185,166,255,.16) 25%,rgba(185,166,255,.16) 26%,transparent 27%,transparent 74%,rgba(185,166,255,.16) 75%,rgba(185,166,255,.16) 76%,transparent 77%,transparent),linear-gradient(90deg,transparent 24%,rgba(185,166,255,.16) 25%,rgba(185,166,255,.16) 26%,transparent 27%,transparent 74%,rgba(185,166,255,.16) 75%,rgba(185,166,255,.16) 76%,transparent 77%,transparent);background-size:55px 55px;display:grid;place-items:center;padding:14px}
.ac-box{width:min(400px,100%);max-height:calc(100dvh - 28px);overflow:auto;background:var(--card);color:var(--ink2);border:2px solid var(--ink);border-radius:20px;padding:18px;box-shadow:3px 4px 0 var(--y1);font:600 15px/1.45 Nunito,system-ui,sans-serif;position:relative}
.ac-box h2{margin:0 36px 4px 0;font:900 22px/1.2 "Baloo 2",Nunito,sans-serif;color:var(--ink)}
.ac-x{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;border:0;background:var(--line);font-size:18px;cursor:pointer;color:var(--ink2)}
.ac-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--line);border:2px solid var(--ink);border-radius:999px;padding:4px;margin:10px 0}
.ac-tabs button{border:0;border-radius:999px;min-height:38px;font:800 14px Nunito,sans-serif;background:none;color:var(--ink2);cursor:pointer}.ac-tabs button[aria-pressed=true]{background:var(--card);box-shadow:0 2px 6px #0001}
.ac-box label{display:block;font-weight:800;font-size:13px;margin:10px 0 4px;color:var(--ink)}
.ac-box input{width:100%;box-sizing:border-box;border:2px solid var(--ink);border-radius:4px;box-shadow:3px 4px 0 var(--y1);padding:12px 10px;font:600 16px Nunito,sans-serif;background:#fff;color:var(--ink2);outline:none}
.ac-box input:focus{transform:translateY(4px);box-shadow:1px 2px 0 var(--y1)}
.ac-go{width:100%;margin-top:14px;border:2px solid var(--ink);border-radius:10px;box-shadow:var(--sh-sm);min-height:48px;font:800 16px "Baloo 2",Nunito,sans-serif;color:var(--ink);background:var(--y1);cursor:pointer}.ac-go:hover{opacity:.9}.ac-go:focus{transform:translateY(4px);box-shadow:1px 2px 0 var(--ink)}.ac-go:disabled{opacity:.6}
.ac-err{color:#c0263b;font-weight:700;min-height:20px;margin:8px 0 0;font-size:14px}
.ac-or{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:13px;margin:14px 0 10px}.ac-or::before,.ac-or::after{content:"";flex:1;height:1.5px;background:var(--line)}
.ac-g{display:flex;justify-content:center;min-height:44px}
.ac-note{font-size:12.5px;color:var(--muted);margin-top:12px}`;
function css() { if (document.getElementById('ac-css')) return; const s = document.createElement('style'); s.id = 'ac-css'; s.textContent = CSS; document.head.append(s); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function modal(html) {
  css(); closeModal();
  const ov = document.createElement('div'); ov.className = 'ac-ov'; ov.id = 'ac-ov';
  ov.innerHTML = `<div class="ac-box" role="dialog" aria-modal="true"><button class="ac-x" aria-label="Đóng">✕</button>${html}</div>`;
  ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('.ac-x')) closeModal(); });
  document.body.append(ov); return ov.querySelector('.ac-box');
}
function closeModal() { document.getElementById('ac-ov')?.remove(); }

let gsi = null;
function loadGsi() { return gsi || (gsi = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = () => res(window.google); s.onerror = rej; document.head.append(s); })); }

// Callback Google dùng chung cho nút trong hộp đăng nhập và One Tap: đăng nhập
// được thì đóng hộp (nếu đang mở) + chào; lỗi thì ghi vào hộp (nếu đang mở), còn
// không thì toast — One Tap không có hộp nên không được chạm vào biến box.
async function onGoogleCredential(resp) {
  const r = await auth.google(resp.credential);
  if (r.ok) { closeModal(); if (r.new) { loadProfile().then(m => m.openCharSetup()); return; } toast(`Chào ${r.user.name} 👋`); return; }
  const errEl = document.querySelector('#ac-e');
  if (errEl) errEl.textContent = r.msg || 'Không đăng nhập được bằng Google';
  else toast(r.msg || 'Không đăng nhập được bằng Google');
}

let gsiInit = null;
function initGoogle() {
  if (gsiInit) return gsiInit;
  gsiInit = (async () => {
    const cfg = await auth.config();
    if (!cfg || !cfg.google) return null;
    try { const g = await loadGsi(); g.accounts.id.initialize({ client_id: cfg.google, callback: onGoogleCredential }); return g; }
    catch (e) { return null; }
  })();
  return gsiInit;
}

// One Tap — đăng nhập nhanh bằng Google: vừa vào trang (chưa đăng nhập) thì Google
// hiện khung nhỏ góc phải, bấm 1 cái là vào, không cần mở hộp đăng nhập. Google tự
// quyết định có hiện hay không (cần phiên Google trong trình duyệt, người dùng chưa
// tắt nhắc nhiều lần); nút Google trong hộp đăng nhập vẫn là đường dự phòng.
let oneTapTried = false;
async function maybeOneTap() {
  if (oneTapTried || auth.user() || document.getElementById('ac-ov')) return;
  oneTapTried = true;
  const g = await initGoogle();
  if (!g) return;
  try { g.accounts.id.prompt(); } catch (e) {}
}

export async function openLogin(mode = 'login') {
  const box = modal(`<h2>👤 Tài khoản GumballZ</h2><p style="margin:0;color:var(--muted)">Không bắt buộc nha – đăng nhập để giữ tên, có dấu ✓ khi chat ở Sảnh chung.</p>
    <div class="ac-tabs"><button data-m="login">Đăng nhập</button><button data-m="register">Tạo tài khoản</button></div>
    <form id="ac-f" autocomplete="on"><div id="ac-name-w"><label for="ac-name">Tên hiển thị</label><input id="ac-name" maxlength="20" autocomplete="nickname" placeholder="VD: Kẹo"></div>
    <label for="ac-u">Tên đăng nhập</label><input id="ac-u" maxlength="20" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="chữ thường không dấu, số, . _">
    <label for="ac-p">Mật khẩu</label><input id="ac-p" type="password" maxlength="100" autocomplete="current-password" placeholder="ít nhất 6 ký tự">
    <p class="ac-err" id="ac-e"></p><button class="ac-go" id="ac-go">Đăng nhập</button></form>
    <div id="ac-gw" hidden><div class="ac-or">hoặc</div><div class="ac-g" id="ac-g"></div></div>
    <p class="ac-note">Quên mật khẩu? Nhắn chủ web qua 💌 Góp ý để được đặt lại. GumballZ không lưu email. · <a href="${new URL('../../privacy/', import.meta.url).href}" target="_blank" rel="noopener">Chính sách riêng tư</a></p>`);
  const setMode = m => {
    mode = m; box.querySelectorAll('.ac-tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
    box.querySelector('#ac-name-w').hidden = m !== 'register'; box.querySelector('#ac-go').textContent = m === 'register' ? 'Tạo tài khoản' : 'Đăng nhập';
    box.querySelector('#ac-p').autocomplete = m === 'register' ? 'new-password' : 'current-password'; box.querySelector('#ac-e').textContent = '';
  };
  box.querySelector('.ac-tabs').onclick = e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); };
  setMode(mode);
  try { box.querySelector('#ac-name').value = localStorage.getItem('gumballz-name') || ''; } catch (e) {}
  box.querySelector('#ac-f').onsubmit = async e => {
    e.preventDefault();
    const go = box.querySelector('#ac-go'), err = box.querySelector('#ac-e');
    const u = box.querySelector('#ac-u').value.trim().toLowerCase(), p = box.querySelector('#ac-p').value;
    if (!u || !p) { err.textContent = 'Điền tên đăng nhập và mật khẩu nha'; return; }
    go.disabled = true; err.textContent = '';
    let ts = ''; if (mode === 'register') { const { humanToken } = await import('./turnstile.js?v=1').catch(() => ({})); if (humanToken) ts = await humanToken('register'); } /* 🛡️ Turnstile: chống bơm tài khoản rác (chưa cài khoá thì rỗng, máy chủ bỏ qua) */
    const r = mode === 'register' ? await auth.register(u, p, box.querySelector('#ac-name').value.trim(), ts) : await auth.login(u, p);
    go.disabled = false;
    if (r.ok) { closeModal(); if (mode === 'register') loadProfile().then(m => m.openCharSetup()); else toast(`Chào ${r.user.name} 👋`); } else err.textContent = r.msg || 'Có lỗi, thử lại nha';
  };
  // Google (nếu chủ web đã bật)
  const g = await initGoogle();
  if (g) {
    try {
      box.querySelector('#ac-gw').hidden = false;
      g.accounts.id.renderButton(box.querySelector('#ac-g'), { theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: 'vi', width: Math.min(320, box.clientWidth - 40) });
    } catch (e) {}
  }
}

function toast(t) {
  css(); const d = document.createElement('div');
  d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10000;background:var(--ink);color:var(--on-ink);padding:10px 18px;border-radius:999px;font:800 15px Nunito,sans-serif;box-shadow:0 8px 24px #0004;max-width:90vw;text-align:center';
  d.textContent = t; document.body.append(d); setTimeout(() => d.remove(), 2600);
}

let frCount = 0;
function menu(anchor) {
  document.querySelector('.ac-menu')?.remove();
  const m = document.createElement('div'); m.className = 'ac-menu';
  const u = auth.user();
  const b = frCount ? ` <span class="ac-bdg">${frCount > 9 ? '9+' : frCount}</span>` : '';
  m.innerHTML = `<div style="padding:8px 12px;color:var(--muted);font-size:13px">${u.username ? '@' + esc(u.username) : 'Tài khoản Google'}</div>${u.admin ? '<button data-a="admin">🛠️ Quản trị GumballZ</button>' : ''}<button data-a="friends">🤝 Bạn bè &amp; Tin nhắn${b}</button><button data-a="prof">🏅 Hồ sơ &amp; thành tích</button><button data-a="set">⚙️ Cài đặt</button><button data-a="name">✏️ Đổi tên hiển thị</button>${u.username ? '<button data-a="pw">🔑 Đổi mật khẩu</button>' : ''}<button data-a="out">🚪 Đăng xuất</button>`;
  document.body.append(m);
  const r = anchor.getBoundingClientRect(); m.style.top = (r.bottom + scrollY + 6) + 'px'; m.style.left = Math.max(8, Math.min(r.right + scrollX - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + 'px';
  const off = e => { if (!m.contains(e.target)) { m.remove(); removeEventListener('pointerdown', off, true); } };
  setTimeout(() => addEventListener('pointerdown', off, true), 0);
  m.onclick = async e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return; m.remove();
    if (a === 'out') { await auth.logout(); toast('Đã đăng xuất'); }
    if (a === 'admin') location.href = new URL('../../quantri/', import.meta.url).href;
    if (a === 'friends') import('./friends.js?v=37').then(m => m.openFriends());
    if (a === 'prof') loadProfile().then(m => m.openProfile());
    if (a === 'set') import('./settings.js?v=48').then(m => m.openSettings());
    if (a === 'name') { const n = await promptBox('Tên này hiện khi bạn vào phòng và chat (2–20 ký tự).', { title: '✏️ Đổi tên hiển thị', value: u.name, maxlength: 20, ok: 'Đổi tên', required: true }); if (n) { const r = await auth.rename(n); toast(r.ok ? 'Đổi tên rồi nè ✨' : r.msg); } }
    if (a === 'pw') {
      const v = await formBox('🔑 Đổi mật khẩu', [{ id: 'o', label: 'Mật khẩu hiện tại', type: 'password', autocomplete: 'current-password' }, { id: 'n', label: 'Mật khẩu mới (ít nhất 6 ký tự)', type: 'password', autocomplete: 'new-password', maxlength: 100 }], { ok: 'Đổi mật khẩu', validate: v => !v.o ? 'Nhập mật khẩu hiện tại nha' : v.n.length < 6 ? 'Mật khẩu mới cần ít nhất 6 ký tự' : '' });
      if (!v) return; const r = await auth.password(v.o, v.n); toast(r.ok ? 'Đổi mật khẩu rồi 🔑' : r.msg);
    }
  };
}

export function mountAccount(el) {
  css();
  let lv = 1, stMod = null; /* cấp người chơi — nạp stats.js động như topbar.js (tránh vòng lặp import); Lv mặc định 1 cho tới khi nạp xong */
  const draw = u => {
    if (u && !profMod) loadProfile().then(m => { m.profileCss(); draw(auth.user()); }).catch(() => {}); /* chỉ nạp profile.js khi có người đăng nhập cần avatar */
    const b = u && frCount ? `<b class="ac-bdg">${frCount > 9 ? '9+' : frCount}</b>` : `<b class="ac-bdg"></b>`;
    el.innerHTML = u ? `<button class="ac-btn" type="button" aria-haspopup="menu" style="padding-left:5px">${profMod ? profMod.avatarHTML(30) : '<span class="pf-av" style="width:30px;height:30px;font-size:17px">👤</span>'} <span class="ac-lv">Lv ${lv}</span><span>${esc(u.name)}</span> <b class="v" title="Đã đăng nhập">✓</b>${b}</button>` : `<button class="ac-btn" type="button">👤 <span>Đăng nhập</span></button>`;
    el.firstElementChild.onclick = e => u ? menu(e.currentTarget) : openLogin();
  };
  const syncBdg = () => { const d = el.querySelector('.ac-btn .ac-bdg'); if (d) d.textContent = frCount ? (frCount > 9 ? '9+' : frCount) : ''; };
  addEventListener('gumballz-friends', e => { frCount = (e.detail && e.detail.count) || 0; syncBdg(); });
  draw(auth.user()); auth.onChange(draw); addEventListener('gumballz-avatar', () => draw(auth.user()));
  import('./stats.js?v=104').then(m => { stMod = m; lv = m.level().lv; draw(auth.user()); }).catch(() => {});
  addEventListener('gumballz-stats', () => { if (stMod) { lv = stMod.level().lv; draw(auth.user()); } });
  maybeOneTap(); // chưa đăng nhập thì hiện khung đăng nhập nhanh One Tap của Google
  import('./friends.js?v=37').then(m => { frCount = m.unreadCount(); syncBdg(); m.mountFriendsPoll(); }).catch(() => {});
  import('./friends-chat.js?v=1').catch(() => {}); /* hộp chat bạn bè kiểu Messenger (tự bật khi nạp) */
  if (auth.user()) auth.refresh(); // phiên hết hạn → tự đăng xuất
}
