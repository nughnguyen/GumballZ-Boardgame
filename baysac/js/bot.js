// 🤖 Máy Bảy Sắc – chỉ dùng tay bài của chính nó + những gì ngửa trên bàn.
// Mức 1 (Dễ): đi bừa trong các lượt thắng được · Mức 2 (Vừa): chấm điểm rồi chọn lượt tốt
// Mức 3 (Khó): chấm điểm kỹ hơn, ít ngẫu nhiên, ưu tiên giữ thế dẫn đầu bền.
import { viewFor, winningMoves, keyOf, num, pow } from './engine.js?v=1';
export function botAction(s, pid) {
  if (s.phase === 'scored') return { type: 'next' };
  if (s.phase !== 'play' || s.players[s.turn].id !== pid) return null;
  const v = viewFor(s, pid), lv = s.opts.level || 2;
  return chooseMove(v, lv);
}
export function chooseMove(v, lv = 2) {
  const me = v.players.find(p => p.id === v.me); if (!me || !me.hand) return null;
  const ms = winningMoves(v, me.id);
  if (!ms.length) return { type: 'fold' };
  if (lv === 1) { const m = ms[Math.floor(Math.random() * ms.length)].mv; return { type: 'move', ...m }; }
  const score = ({ mv, r }) => {
    const after = r.players.find(p => p.id === me.id);
    const used = (mv.play != null ? 1 : 0) + (mv.canvas != null ? 1 : 0) + (mv.act && mv.act.k === 5 ? 1 : 0) - (mv.act && mv.act.k === 3 ? 0.8 : 0);
    const mine = keyOf(after.pal, r.rule);
    const second = Math.max(0, ...r.players.filter(p => !p.out && p.id !== me.id).map(p => keyOf(p.pal, r.rule)));
    const spent = [mv.play, mv.canvas, mv.act && mv.act.c2].filter(c => c != null).reduce((a, c) => a + pow(c), 0) / 56;
    let sc = -used * 3 + Math.min(4, (mine - second) / 100) - spent * 0.6 + (mv.play != null ? 0.4 : 0);
    if (lv >= 3) sc += 0.3 * Math.floor(mine / 100); /* Khó: thích bảng màu dày lá, khó bị lật */
    if (mv.canvas != null && v.opts.adv && num(mv.canvas) > after.pal.length) sc += 0.8; /* đổi luật mà được rút thêm */
    return sc + Math.random() * (lv === 2 ? 0.6 : 0.2);
  };
  const best = ms.reduce((b, x) => { const k = score(x); return !b || k > b.k ? { k, x } : b; }, null).x.mv;
  return { type: 'move', ...best };
}
export const botDelay = s => (s.phase === 'scored' ? 2000 : 900 + Math.random() * 1100);
