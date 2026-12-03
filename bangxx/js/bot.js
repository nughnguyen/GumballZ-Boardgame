// 🤖 Bot CÀ ĐÙNG! Xúc Xắc – 3 độ khó. Bot chỉ biết vai của mình + Cảnh sát trưởng
// (lộ mặt) + vai người đã chết + ai đã bắn ai (lịch sử công khai s.hurt).
// Dễ: gần như ngẫu nhiên. Vừa: theo heuristic. Khó: nhắm đúng phe + giữ súng máy + né thuốc nổ.
import { shootable, pendingDice, canReroll, maxRolls, gatNeed } from './engine.js?v=1';

export const botDelay = s => s.phase === 'resolve' ? 900 + Math.random() * 700 : 1100 + Math.random() * 1100;
const rnd = a => a[Math.floor(Math.random() * a.length)];
const alive = s => s.players.filter(p => p.alive);
const H = (s, a, b) => s.hurt[a.id + '>' + b.id] || 0;

/** Điểm "đáng bắn" của q theo góc nhìn của p (càng cao càng nên bắn). */
function enemyScore(s, p, q, lv) {
  if (q === p) return -99;
  const sh = s.players.find(x => x.role === 'sheriff');
  const shotSheriff = H(s, q, sh), shotMe = H(s, q, p);
  if (p.role === 'outlaw') return q === sh ? 10 : 1 + shotMe - (shotSheriff > 0 ? 2 : 0);
  if (p.role === 'sheriff' || p.role === 'deputy') {
    if (q === sh) return -99;
    return 1 + 2 * shotSheriff + shotMe;
  }
  // Kẻ hai mặt: còn đông thì giúp phe luật, cuối ván (≤ 2 người) mới hạ Cảnh sát trưởng.
  if (q === sh) return alive(s).length <= 2 ? 10 : -3;
  return 1 + 2 * shotSheriff + shotMe;
}

/** Có nên mời bia cho q không (q còn sống, chưa đầy máu). */
function friendly(s, p, q) {
  if (q === p) return true;
  const sh = s.players.find(x => x.role === 'sheriff');
  if (p.role === 'deputy' || p.role === 'sheriff') return q === sh;
  if (p.role === 'renegade') return q === sh && alive(s).length > 2;
  return false; // tội phạm không mời bia cho ai khác
}

function pickTarget(s, p, f, lv) {
  const opts = shootable(s, p, f).map(id => s.players.find(x => x.id === id));
  if (!opts.length) return null;
  if (lv === 1) return rnd(opts);
  opts.sort((a, b) => enemyScore(s, p, b, lv) - enemyScore(s, p, a) || a.hp - b.hp);
  // Khó: tội phạm ưu tiên bắn Cảnh sát trưởng thấp máu; phe luật tránh bắn nhầm người chưa lộ.
  if (lv === 3 && p.role === 'outlaw') {
    const sh = opts.find(q => q.role === 'sheriff');
    if (sh && enemyScore(s, p, sh, lv) >= 10) return sh;
  }
  return opts[0];
}

function pickBeerTarget(s, p, lv) {
  const cands = alive(s).filter(q => q.hp < q.max && friendly(s, p, q));
  if (!cands.length) return p;
  if (lv === 1) return rnd(cands);
  cands.sort((a, b) => a.hp - b.hp);
  return cands[0];
}

export function botAction(s, pid) {
  const p = s.players.find(x => x.id === pid);
  if (!p || s.phase === 'ended' || s.players[s.turn] !== p) return null;
  const lv = s.opts.level || 2;

  if (s.phase === 'sid') {
    const sh = s.players.find(x => x.role === 'sheriff');
    const t = p.hp < p.max ? p : (friendly(s, p, sh) && sh.hp < sh.max ? sh : p);
    return { type: 'sid', to: t.id };
  }

  if (s.phase === 'roll') {
    if (!s.rolls) return { type: 'roll' };
    const dyn = s.dice.filter(d => d === 'dyn').length, g = s.dice.filter(d => d === 'gat').length, need = gatNeed(p);
    if (lv === 1) {
      // Dễ: đổ lại ngẫu nhiên, thỉnh thoảng dừng sớm.
      if (Math.random() < .25) return { type: 'stop' };
      const idx = s.dice.map((d, i) => i).filter(i => canReroll(s, p, i) && Math.random() < .5);
      return idx.length ? { type: 'roll', idx } : { type: 'stop' };
    }
    const goodShot = f => shootable(s, p, f).some(id => enemyScore(s, p, s.players.find(x => x.id === id), lv) > 0);
    const keep = s.dice.map((d, i) => {
      if (!canReroll(s, p, i)) return true;
      if (d === 'beer' && p.hp < p.max) return true;
      if ((d === 'one' || d === 'two') && goodShot(d)) return true;
      if (d === 'gat' && g >= Math.min(2, need - 1)) return true; // giữ súng máy khi sắp đủ bộ
      if (d === 'arrow') return true; // giữ mũi tên đã ra – đổ lại có thể ra thêm mũi tên
      return false;
    });
    // Khó: 2 thuốc nổ thì dừng luôn (trừ Black Jack), tránh nổ.
    if (lv === 3 && dyn >= 2 && p.ch !== 'blackjack') return { type: 'stop' };
    if (lv === 2 && dyn >= 2 && Math.random() < .6) return { type: 'stop' };
    const idx = keep.map((k, i) => k ? -1 : i).filter(i => i >= 0);
    if (!idx.length) return { type: 'stop' };
    return { type: 'roll', idx };
  }

  if (s.phase === 'resolve') {
    const i = pendingDice(s)[0], f = s.dice[i];
    if (f === 'beer') return { type: 'use', i, to: pickBeerTarget(s, p, lv).id };
    const t = pickTarget(s, p, f, lv);
    if (!t) return null;
    let dbl = false;
    if (lv >= 2 && p.ch === 'slabthekiller' && !s.slabUsed && enemyScore(s, p, t, lv) > 0) {
      const hasBeer = s.dice.some((d, j) => d === 'beer' && !s.used.includes(j));
      dbl = hasBeer && (lv === 3 ? t.hp <= 2 : p.hp >= p.max - 1);
    }
    return { type: 'use', i, to: t.id, ...(dbl ? { dbl: true } : {}) };
  }
  return null;
}
