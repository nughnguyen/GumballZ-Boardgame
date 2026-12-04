// 🤖 Máy chơi Đêm Tháp Đồng Hồ — chỉ dùng thông tin riêng của nó (ghi chú quản trò
// đưa) + điều công khai (ai tự nhận vai gì, phiếu bầu, ai chết). 3 cấp độ:
// 1 Dễ: chọn gần như ngẫu nhiên, ít dùng thông tin. 2 Vừa: dùng thông tin.
// 3 Khó: dùng thông tin mạnh hơn, đêm nhắm vai thông tin phe Thiện, giữ phiếu ma.
import { ROLES, isEvil, actors } from './engine.js?v=1';
export { actors };
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const P = (s, id) => s.players.find(p => p.id === id);
const living = s => s.players.filter(p => p.alive);
export const botDelay = s => s.phase === 'vote' ? 1500 + Math.random() * 5000 : s.phase === 'day' ? 2500 + Math.random() * 4000 : 1500 + Math.random() * 3500;
const levelOf = (s, p, lobbyP) => (lobbyP && lobbyP.level) || p.level || s.opts.level || 2;
// Phe Ác biết đồng đội từ 7 người trở lên (luật trong engine).
const knowsEvil = (s, p) => isEvil(p) && (s.players.length >= 7 || p.role === 'imp');
// Điểm nghi của máy p dành cho q (cao = nghi là Ác).
function susScore(s, p, q) {
  if (q === p) return -9;
  if (knowsEvil(s, p)) return isEvil(q) ? -9 : 1 + Math.random();
  let v = (p.sus[q.id] || 0) + Math.random() * .6;
  const sameClaim = s.players.filter(o => o !== q && o.claim && q.claim && o.claim.role === q.claim.role && o.alive).length;
  if (sameClaim) v += 1.5;
  if (!q.claim && s.day > 1) v += .4;
  return v;
}
// Cộng điểm nghi từ 1 mẩu thông tin (ghi chú quản trò hoặc lời tự nhận).
function applyClue(s, p, d, w) {
  if (!d || !d.ids) return;
  const ww = (d.w || 1) * w;
  for (const id of d.ids) {
    if (id === p.id) continue;
    if (d.k === 'evil') p.sus[id] = (p.sus[id] || 0) + 1.4 * ww;
    else if (d.k === 'clear' || d.k === 'good') p.sus[id] = (p.sus[id] || 0) - .9 * ww;
    else if (d.k === 'role') p.sus[id] = (p.sus[id] || 0) + (ROLES[d.role] && (ROLES[d.role].t === 'min' || ROLES[d.role].t === 'dem') ? 3 : -2) * ww;
  }
}
// Đọc ghi chú mới + lời tự nhận mới của người khác vào bảng nghi.
function learn(s, p) {
  p.seen = p.seen || 0;
  for (; p.seen < p.notes.length; p.seen++) applyClue(s, p, p.notes[p.seen].data, 1);
  p.seenC = p.seenC || [];
  for (const q of s.players) if (q !== p && q.claim && !p.seenC.includes(q.id + ':' + q.claim.day)) {
    p.seenC.push(q.id + ':' + q.claim.day);
    const trust = (p.sus[q.id] || 0) > 1 ? .15 : .55;
    for (const d of q.claim.about || []) applyClue(s, p, d, trust);
    if (q.claim.role === 'saint' || q.claim.role === 'virgin') p.sus[q.id] = (p.sus[q.id] || 0) - (q.claim.role === 'saint' ? 1.2 : .5);
  }
  p.seenK = p.seenK || [];
  for (const q of s.players) if (q.nk && !p.seenK.includes(q.id)) {
    p.seenK.push(q.id); p.sus[q.id] = (p.sus[q.id] || 0) - 2;
    if (q.claim) for (const d of q.claim.about || []) applyClue(s, p, d, .4);
  }
}
// Bot tự nhận vai: phe Ác giả 1 vai không có trong ván (bluff), phe Thiện nói thật.
function claimText(s, p) {
  const nm = id => (P(s, id) || {}).name || '?';
  const face = p.role === 'drunk' ? p.fake : p.role;
  if (isEvil(p)) {
    const taken = s.players.filter(q => q.claim).map(q => q.claim.role);
    const pool = (s.players.length >= 7 || p.role === 'imp' ? s.bluffs : Object.keys(ROLES).filter(k => ROLES[k].t === 'town')).filter(k => !taken.includes(k));
    const r = p.bluff || (p.bluff = pick(pool.length ? pool : Object.keys(ROLES).filter(k => ROLES[k].t === 'town')));
    const others = shuffle(living(s).filter(q => q !== p)).map(q => q.id);
    const lie = {
      washerwoman: () => `${nm(others[0])} hoặc ${nm(others[1])} là ${ROLES[pick(Object.keys(ROLES).filter(k => ROLES[k].t === 'town'))].n}.`,
      librarian: () => 'Ván này không có Ngoại đạo.',
      investigator: () => `${nm(others[0])} hoặc ${nm(others[1])} là ${ROLES[pick(Object.keys(ROLES).filter(k => ROLES[k].t === 'min'))].n}.`,
      chef: () => `Có ${pick([0, 0, 1])} cặp phe Ác ngồi cạnh nhau.`,
      empath: () => `Hai người cạnh tôi có ${pick([0, 1])} người phe Ác.`,
      fortune: () => `${nm(others[0])} và ${nm(others[1])}: không có Quỷ.`,
      undertaker: () => 'Chưa có ai bị xử tử để xem.',
    }[r];
    const goods = shuffle(living(s).filter(q => q !== p && !(knowsEvil(s, p) && isEvil(q)))).map(q => q.id);
    const frame = goods.length > 1 ? [{ ids: [goods[0], others.find(x => x !== goods[0])], k: 'evil', w: .6 }] : [];
    return { role: r, text: `Tôi là ${ROLES[r].e} ${ROLES[r].n}. ${lie ? lie() : 'Chưa có gì để kể.'}`, about: ['investigator', 'fortune', 'empath'].includes(r) ? frame : [] };
  }
  const last = p.notes.filter(n => !/Ván ít người/.test(n.text)).slice(-2)
    .map(n => n.text.replace(/<@([^>]+)>/g, (_, id) => nm(id)).replace(/<[^>]+>/g, '')).join(' ');
  if ((face === 'virgin' || face === 'soldier' || face === 'mayor' || face === 'slayer') && Math.random() < .4)
    return { role: null, text: 'Tôi là Dân làng, giờ chưa tiện nói vai.' };
  return { role: face, text: `Tôi là ${ROLES[face].e} ${ROLES[face].n}. ${last || 'Chưa có gì để kể.'}`, about: p.notes.map(n => n.data).filter(d => d && d.ids) };
}

export function botAction(s, pid, lobbyP) {
  const p = P(s, pid); if (!p) return null;
  const lv = levelOf(s, p, lobbyP);
  const easy = lv <= 1, hard = lv >= 3;
  // --- Đêm / quạ ---
  if ((s.phase === 'night' || s.phase === 'raven') && p.need && !p.pick) {
    if (!easy) learn(s, p);
    const k = p.need.k;
    let pool = living(s).filter(q => !(p.need.other && q === p));
    if (k === 'kill' || k === 'poison') {
      pool = pool.filter(q => q !== p && !(knowsEvil(s, p) && isEvil(q)));
      if (hard) { // máy Khó ưu tiên giết vai thông tin phe Thiện
        const info = ['fortune', 'empath', 'undertaker', 'investigator', 'washerwoman', 'monk'];
        pool.sort((a, b) => ((b.claim && info.includes(b.claim.role)) ? 1 : 0) - ((a.claim && info.includes(a.claim.role)) ? 1 : 0) || Math.random() - .5);
      } else pool = shuffle(pool);
    } else if (k === 'fortune') pool = [...pool].sort((a, b) => (easy ? Math.random() - .5 : susScore(s, p, b) - susScore(s, p, a)));
    else if (k === 'protect') pool = [...pool].sort((a, b) => (easy ? Math.random() - .5 : (b.claim ? 1 : 0) - (a.claim ? 1 : 0) || Math.random() - .5));
    else if (k === 'raven') pool = s.players.filter(q => q !== p).sort((a, b) => (easy ? Math.random() - .5 : susScore(s, p, b) - susScore(s, p, a)));
    else pool = shuffle([...pool]);
    let ids;
    if (k === 'fortune' && pool.length >= 2) ids = [pool[0].id, pool[1 + Math.floor(Math.random() * Math.min(2, pool.length - 1))].id];
    else ids = pool.slice(0, p.need.n).map(q => q.id);
    if (ids.length !== p.need.n || new Set(ids).size !== ids.length) {
      const all = shuffle(living(s).filter(q => !(p.need.other && q === p)).map(q => q.id));
      ids = all.slice(0, p.need.n);
    }
    return { type: 'pick', ids };
  }
  // --- Bỏ phiếu ---
  if (s.phase === 'vote') {
    if (p.id in s.vote.v) return null;
    if (!p.alive && !p.ghost) return null;
    if (!easy) learn(s, p);
    const t = P(s, s.vote.nominee);
    if (t === p) return { type: 'vote', yes: false };
    const v = easy ? Math.random() * 2 : susScore(s, p, t);
    const base = living(s).length <= 4 ? .9 : 1.3;
    const rank = living(s).filter(q => q !== p && susScore(s, p, q) > v).length;
    let yes = knowsEvil(s, p) ? !isEvil(t) && Math.random() < .7
      : v > base || rank < Math.max(1, Math.floor(living(s).length / 4)) || Math.random() < .1;
    if (!p.alive && hard && v < base + .8 && !knowsEvil(s, p)) yes = false; // máy Khó giữ phiếu ma
    if (!p.alive && easy && Math.random() < .5) yes = false;
    return { type: 'vote', yes };
  }
  // --- Ban ngày ---
  if (s.phase === 'day' && p.alive) {
    if (!easy) learn(s, p);
    if (!p.claim || p.claim.day !== s.day) return { type: 'claim', ...claimText(s, p) };
    if (!s.noms.includes(pid)) {
      const cand = living(s).filter(q => q !== p && !s.nomd.includes(q.id))
        .sort((a, b) => (easy ? Math.random() - .5 : susScore(s, p, b) - susScore(s, p, a)))[0];
      const thresh = hard ? 1.0 : easy ? 2.2 : 1.4;
      if (cand && (susScore(s, p, cand) > thresh || (knowsEvil(s, p) && Math.random() < .3) || (!s.noms.length && Math.random() < .7) || (s.block == null && Math.random() < .35)))
        return { type: 'nominate', target: cand.id };
    }
    const face = p.role === 'drunk' ? p.fake : p.role;
    if (face === 'slayer' && !p.used && s.day >= 2 && Math.random() < (hard ? .7 : .5)) {
      const t = living(s).filter(q => q !== p).sort((a, b) => susScore(s, p, b) - susScore(s, p, a))[0];
      if (t) return { type: 'slay', target: t.id };
    }
    return { type: 'ready' };
  }
  return null;
}
