// 🤖 Máy chơi Huyết Nộ Viking: chỉ dùng tay bài của chính nó + những gì cả bàn thấy
// (quân trên bản đồ, vinh quang, thịnh nộ, chỉ số, nâng cấp của người khác). Không nhìn tay bài của ai.
import { PROV, FJORD, adj, STAT, CARD } from './cards.js?v=1';
import { viewFor, strOf, invadeCost, upCost, invadeSpots, present, room, isF } from './engine.js?v=1';

const UPV = {
  troll: 6, dwarf: 6, serpent: 3, hammers: 4, brothers: 5, lokidragons: 3, lokidomain: 4, charm: 4, thorsglory: 4, succor: 6, tyrsdomain: 3, lokiblessing: 4,
  valkyrie: 6, darkelf: 5, firegiant: 8, axeslord: 6, experts: 6, firedragons: 4, odininsp: 5, challenge: 3, protection: 4, eminence: 5, prowess: 4, thorsdomain: 4,
  frostgiant: 7, hel: 7, volur: 6, spears: 7, masters: 8, eternal: 4, friggadomain: 4, throne: 5, conquest: 6, sacrifice: 3, tyrswrath: 3, lokiwrath: 5,
};
const cardVal = (v, id, mi) => {
  const c = CARD(id);
  if (c.t === 'B') return c.str + ({ odinsmite: 2, sight: 3, grace: 2, trickery: 1, hammer: 2, tide: 1, backstab: 2, watch: 3, oath: 2, primacy: 2, ascension: 3, judgement: 2, poison: 2 }[c.k] || 0);
  if (c.t === 'U') return (UPV[c.k] || 4) - v.age * 0.3;
  return c.q === 'W' ? 4 : 3.5;
};
const myFigs = (v, mi) => v.figs.filter(f => f.cl === mi);
const vStr = (v, pi, list, pr) => strOf({ players: v.players.map(p => ({ ...p })) }, pi, list, pr);
const vPresent = (v, pr) => v.figs.filter(f => f.at === pr || (pr !== 0 && isF(f.at) && FJORD[+f.at.slice(1)].includes(pr)));
const vRoom = (v, pr) => v.dead.includes(pr) ? 0 : pr === 0 ? 99 : PROV[pr].v - v.figs.filter(f => f.at === pr).length;
const upCostV = (v, mi, c) => { const cd = CARD(c); if (cd.k === 'dwarf' || cd.k === 'hel') return 0; const p = v.players[mi]; return Math.max(0, cd.c - (p.ups.clan.includes('charm') ? 1 : 0)); };
const invadeCostV = (v, mi, f) => {
  const p = v.players[mi];
  if (f.at === 'V') return 1;
  if (f.k === 'L') return 0; if (f.k === 'S') return 2;
  if (f.k === 'W') return p.ups.war === 'experts' || p.ups.war === 'masters' ? 2 : 1;
  const c = CARD(f.m); return c.k === 'dwarf' || c.k === 'hel' ? 0 : c.c;
};
const invadeSpotsV = (v, mi, f) => {
  if (f.k === 'S' || (f.k === 'M' && CARD(f.m).k === 'serpent')) return FJORD.map((fj, i) => fj.some(p => !v.dead.includes(p)) ? 'f' + i : null).filter(Boolean);
  const out = []; for (let pr = 1; pr <= 8; pr++) if (vRoom(v, pr) > 0) out.push(pr);
  if (!v.dead.includes(0) && f.k === 'M' && CARD(f.m).k === 'darkelf') out.push(0);
  return out;
};
const pickSpot = (v, mi, spots) => {
  const doom = v.rag[v.age];
  const sc = sp => {
    if (typeof sp === 'string') { const fj = FJORD[+sp.slice(1)]; return Math.max(...fj.map(pr => v.pil.includes(pr) || v.dead.includes(pr) ? 0 : 2)) + Math.random(); }
    const list = vPresent(v, sp), mine = vStr(v, mi, list, sp), opp = Math.max(0, ...v.players.map((_, o) => o === mi ? 0 : vStr(v, o, list, sp)));
    return (v.pil.includes(sp) ? -2 : (v.tok[sp] === 'glory' ? 3 : 2)) + (mine > 0 ? 1.5 : 0) - opp * 0.4 + (sp === doom ? 1 : 0) + Math.random() * 1.5;
  };
  return spots.slice().sort((a, b) => sc(b) - sc(a))[0];
};
const questLikely = (v, mi, c) => {
  if (c.q === 'D') return v.figs.filter(f => f.cl === mi && f.at === 'V').length >= 2;
  if (c.q === 'W') return [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(pr => !v.dead.includes(pr) && (() => { const list = vPresent(v, pr), mine = vStr(v, mi, list, pr); return mine > 0 && mine >= Math.max(0, ...v.players.map((_, o) => o === mi ? 0 : vStr(v, o, list, pr))); })()).length >= 2;
  const provs = c.q === 'Y' ? [0] : [1, 2, 3, 4, 5, 6, 7, 8].filter(pr => PROV[pr].r === c.q && !v.dead.includes(pr));
  return provs.some(pr => { const list = vPresent(v, pr), mine = vStr(v, mi, list, pr); return mine > 0 && mine >= Math.max(0, ...v.players.map((_, o) => o === mi ? 0 : vStr(v, o, list, pr))); });
};

export function botAction(s, pid, _forced, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const v = viewFor(s, pid);
  return botView(v, s.opts.level || 2, rnd);
}
export function botView(v, lv = 2, rnd = Math.random) {
  if (typeof rnd !== 'function') rnd = Math.random;
  const mi = v.me;
  if (mi == null) return null;
  const me = v.players[mi], R = rnd;
  if (v.phase === 'draft') {
    if (me.picked) return null;
    const best = me.pack.slice().sort((a, b) => cardVal(v, b, mi) - cardVal(v, a, mi) + (lv === 1 ? (R() - 0.5) * 6 : 0))[0];
    return { type: 'draft', card: best };
  }
  if (v.phase === 'discard') {
    if (me.kept) return null;
    const best = me.hand.filter(c => CARD(c).t === 'B').sort((a, b) => CARD(b).str - CARD(a).str)[0];
    return { type: 'keep', card: best != null ? best : null };
  }
  if (v.phase !== 'action') return null;
  const pd = v.pend;
  if (pd && pd.pi === mi) {
    if (pd.k === 'call') {
      const b = v.battle, list = vPresent(v, b.prov), mine = vStr(v, mi, list, b.prov);
      const others = Math.max(0, ...v.players.map((_, o) => o === mi ? 0 : vStr(v, o, list, b.prov)));
      const want = b.by === mi || mine > 0 || (lv >= 2 && others > 0 && others <= 3);
      return { type: 'call', figs: want ? pd.opts.slice(0, pd.cap) : [] };
    }
    if (pd.k === 'place') { const f = v.figs[pd.f]; const spots = invadeSpotsV(v, mi, f); return { type: 'place', to: spots.length ? pickSpot(v, mi, spots) : null }; }
    if (pd.k === 'hammer') return { type: 'hammer', to: pd.opts[0] };
    if (pd.k === 'tdom') return { type: 'tdom', yes: true };
  }
  if (v.battle && v.battle.step === 'cards' && v.battle.parts.includes(mi) && !v.battle.done.includes(mi)) {
    const B = v.battle, pr = B.prov, list = vPresent(v, pr);
    const mine = vStr(v, mi, list, pr);
    const opp = Math.max(...B.parts.filter(o => o !== mi).map(o => vStr(v, o, list, pr) + 3));
    if (!me.hand.length) return { type: 'bcard', card: null };
    const bs = me.hand.filter(c => CARD(c).t === 'B').sort((a, b) => CARD(a).str - CARD(b).str);
    if (!bs.length) { const rest = me.hand.slice().sort((a, b) => cardVal(v, a, mi) - cardVal(v, b, mi)); return { type: 'bcard', card: rest.length ? rest[0] : null }; }
    const win = bs.find(c => mine + CARD(c).str > opp);
    if (win != null && lv >= 2) return { type: 'bcard', card: win };
    if (mine + CARD(bs[bs.length - 1]).str < opp - 4) {
      const junk = bs.find(c => ['trickery', 'backstab', 'poison'].includes(CARD(c).k));
      return { type: 'bcard', card: junk != null ? junk : bs[0] };
    }
    return { type: 'bcard', card: bs[bs.length - 1] };
  }
  if (v.battle || v.pend || v.turn !== mi || me.passed || me.rage <= 0) return null;
  /* 1) cướp bóc nơi mình mạnh */
  const alivePr = [1, 2, 3, 4, 5, 6, 7, 8, 0].filter(pr => !v.dead.includes(pr));
  const bestCard = Math.max(0, ...me.hand.filter(c => CARD(c).t === 'B').map(c => CARD(c).str));
  let pil = null, pv = -1e9;
  for (const pr of alivePr) {
    if (v.pil.includes(pr)) continue;
    const list = vPresent(v, pr), mine0 = vStr(v, mi, list, pr);
    if (!mine0 && !list.some(f => f.cl === mi)) continue;
    const opp = Math.max(0, ...v.players.map((_, o) => o === mi ? 0 : vStr(v, o, list, pr) + (v.figs.some(f => f.cl === o && typeof f.at === 'number' && f.at !== pr && adj(f.at, pr)) ? 2 : 0)));
    const edge = mine0 + bestCard - opp - (opp ? 3 : 0);
    const val = (v.tok[pr] === 'all' ? 6 : v.tok[pr] === 'glory' ? 5 : 3) + edge;
    if (edge > 0 && val > pv) { pv = val; pil = pr; }
  }
  if (pil != null && (R() < 0.85 || me.rage <= 1)) return { type: 'pillage', prov: pil };
  /* 2) nâng cấp */
  const ups = me.hand.filter(c => CARD(c).t === 'U' && upCostV(v, mi, c) <= me.rage - (me.rage > 3 ? 1 : 0)).sort((a, b) => cardVal(v, b, mi) - cardVal(v, a, mi));
  if (ups.length && R() < 0.8) return { type: 'upgrade', card: ups[0] };
  /* 3) xuất quân */
  const nOn = myFigs(v, mi).filter(f => typeof f.at === 'number' || isF(f.at)).length;
  if (nOn < STAT.horns[me.st.horns]) {
    const res = myFigs(v, mi).filter(f => f.at === 'R').map(f => ({ f, c: invadeCostV(v, mi, f) })).filter(x => x.c <= me.rage).sort((a, b) => (a.f.k === 'S') - (b.f.k === 'S') || a.c - b.c);
    for (const { f } of res) { const spots = invadeSpotsV(v, mi, f); if (spots.length) return { type: 'invade', fig: f.id, to: pickSpot(v, mi, spots) }; }
  }
  /* 4) nhiệm vụ */
  const q = me.hand.find(c => CARD(c).t === 'Q' && questLikely(v, mi, CARD(c)));
  if (q != null) return { type: 'quest', card: q };
  /* 5) hành quân: đưa quân từ tỉnh đã bị cướp sang tỉnh kề chưa cướp */
  const froms = [...new Set(myFigs(v, mi).filter(f => typeof f.at === 'number' && f.at !== 0).map(f => f.at))];
  for (const from of froms) {
    const tos = [1, 2, 3, 4, 5, 6, 7, 8, 0].filter(to => adj(from, to) && !v.dead.includes(to) && !v.pil.includes(to) && vRoom(v, to) > 0);
    if (!tos.length) continue;
    const ids = myFigs(v, mi).filter(f => f.at === from && f.k !== 'S').slice(0, Math.min(2, vRoom(v, tos[0]))).map(f => f.id);
    if (ids.length && me.rage >= 1) return { type: 'march', figs: ids, from, to: tos[0] };
  }
  return { type: 'pass' };
}
export const botDelay = () => 900 + Math.random() * 1200;
export { invadeCost, upCost, invadeSpots, present, room };
