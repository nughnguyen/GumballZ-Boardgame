// 🤖 Bot Bộ Ba – chỉ dùng bài của chính nó + trí nhớ công khai (s.know) + lá đã lật lượt này.
// Mức Dễ hay quên (nhớ ~45% lá lật, thỉnh thoảng bỏ qua cả lá đã nhớ), Vừa nhớ ~80%, Khó nhớ hết.
import { openEnd, SHOW_MS } from './engine.js?v=2';
export const botDelay = s => (s.phase === 'swap' ? 1400 : s.step === 'shown' ? SHOW_MS + 300 : 1100 + Math.random() * 700);
const rndOf = a => a[Math.floor(Math.random() * a.length)];
export function botAction(s, pid) {
  const me = s.players.find(p => p.id === pid);
  if (!me) return null;
  const lv = s.opts.level || 2, K = s.know[pid] || { t: {}, lo: {}, hi: {} };
  if (s.phase === 'swap') {
    if (!s.swap || s.swap[pid] != null) return null;
    const cnt = {}; for (const x of me.hand) cnt[x] = (cnt[x] || 0) + 1;
    /* đưa lá lẻ nhất; bằng nhau thì đưa lá xa số 7 nhất (khó ghép liên kết Cay) */
    return { type: 'give', v: [...me.hand].sort((a, b) => cnt[a] - cnt[b] || Math.abs(b - 7) - Math.abs(a - 7))[0] };
  }
  if (s.phase !== 'play' || s.players[s.turn].id !== pid) return null;
  if (s.step === 'shown') return { type: 'ok' };
  const loIdx = end => openEnd(s, pid, end);
  const myLo = () => { const i = loIdx('lo'); return i < 0 ? null : me.hand[i]; };
  const myHi = () => { const i = loIdx('hi'); return i < 0 ? null : me.hand[i]; };
  const hiddenTable = s.table.map((t, i) => ({ t, i })).filter(({ t, i }) => !t.gone && !s.rev.some(x => x.k === 't' && x.i === i));
  /* mọi cách lật ra số x mà bot biết chắc (lá úp đã nhớ, đầu/cuối tay ai đó đã nhớ, đầu/cuối tay mình) */
  const knownFor = x => {
    const out = [];
    if (myLo() === x) out.push({ type: 'ask', pid, end: 'lo' });
    else if (myHi() === x) out.push({ type: 'ask', pid, end: 'hi' });
    for (const { i } of hiddenTable) if (K.t[i] === x) out.push({ type: 'flip', i });
    for (const p of s.players) {
      if (p.id === pid || !p.hand.length) continue;
      if (K.lo[p.id] === x && openEnd(s, p.id, 'lo') === 0) out.push({ type: 'ask', pid: p.id, end: 'lo' });
      else if (K.hi[p.id] === x && openEnd(s, p.id, 'hi') === p.hand.length - 1) out.push({ type: 'ask', pid: p.id, end: 'hi' });
    }
    return out;
  };
  /* mò: ưu tiên lá úp chưa từng thấy + đầu/cuối tay người khác chưa biết; đoán đầu nhỏ / cuối lớn theo số cần tìm */
  const explore = x => {
    const unseen = hiddenTable.filter(h => K.t[h.i] == null);
    const end = x == null ? (Math.random() < .5 ? 'lo' : 'hi') : x <= 6 ? 'lo' : 'hi';
    const targets = s.players.filter(p => p.id !== pid && p.hand.length &&
      (end === 'lo' ? openEnd(s, p.id, 'lo') === 0 && K.lo[p.id] == null : openEnd(s, p.id, 'hi') === p.hand.length - 1 && K.hi[p.id] == null));
    const flip = unseen.length ? { type: 'flip', i: rndOf(unseen).i } : null;
    const ask = targets.length ? { type: 'ask', pid: rndOf(targets).id, end } : null;
    if (flip && ask) return Math.random() < .5 ? flip : ask;
    if (flip || ask) return flip || ask;
    const any = [...hiddenTable.map(h => ({ type: 'flip', i: h.i })),
      ...s.players.filter(p => openEnd(s, p.id, 'lo') >= 0).flatMap(p => [{ type: 'ask', pid: p.id, end: 'lo' }, { type: 'ask', pid: p.id, end: 'hi' }])];
    return any.length ? rndOf(any) : null;
  };
  const useKnown = () => lv > 1 || Math.random() < .6; /* mức Dễ đôi khi "quên" cả điều đã nhớ */
  if (!s.rev.length) {
    /* lượt mới: chọn số có nhiều nguồn chắc nhất; số 7 cộng thêm nửa điểm vì thắng ngay */
    let best = null;
    for (let x = 1; x <= 12; x++) {
      const src = knownFor(x); let n = src.length;
      if (myLo() === x) n += me.hand.filter(y => y === x).length - 1;
      if (myHi() === x && myLo() !== x) n += me.hand.filter(y => y === x).length - 1;
      if (x === 7) n += .5;
      if (!best || n > best.n) best = { x, n, src };
    }
    if (best && best.n >= 1.5 && useKnown()) return best.src[0];
    const lo = myLo(), hi = myHi();
    if (lo != null) return Math.random() < .5 || hi == null ? { type: 'ask', pid, end: 'lo' } : { type: 'ask', pid, end: 'hi' };
    return explore(null);
  }
  const x = s.rev[0].v;
  const src = knownFor(x).filter(a => !(a.type === 'flip' && s.rev.some(r => r.k === 't' && r.i === a.i)));
  if (src.length && useKnown()) return src[0];
  return explore(x);
}
