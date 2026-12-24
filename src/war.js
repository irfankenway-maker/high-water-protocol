// The city war: six places that change hands. This file only keeps score of it (who holds what, who attacks, who commands); src/sim/ops.js makes a fight out of an order. No drawing.
import { PLACES, POSTS, cap, CHIEFS, twistFor } from './sim/ops.js';
const RANKS = ['Lieutenant', 'Captain', 'Major'], LAST = ['Harrow', 'Vey', 'Brandt', 'Kessler', 'Dray', 'Stroud', 'Varga', 'Lund', 'Ansel', 'Crane', 'Roth', 'Mercer', 'Holt', 'Sabine', 'Tarn', 'Quill'];
const pick = (R, L) => L[Math.floor(R() * L.length)], HOURS = ['day', 'day', 'night', 'night', 'storm'];
export const chiefName = (c) => `${RANKS[Math.min(2, c.rank)]} ${c.name}`;
function chief(w, R) { const on = PLACES.map((k) => w.at[k].op?.chief).filter(Boolean), names = LAST.filter((n) => !on.some((c) => c.name === n) && !w.fallen.includes(n)), kinds = Object.keys(CHIEFS).filter((k) => !on.some((c) => c.kind === k)); return { name: pick(R, names.length ? names : LAST), kind: pick(R, kinds.length ? kinds : Object.keys(CHIEFS)), rank: Math.min(1, Math.floor((w.lv - 1) / 4)), age: 0 }; }
// An order for one place: what has to be done there.
function order(w, id, kind, R) { const op = { kind, hour: pick(R, HOURS), twist: twistFor(w.lv, R), seed: 1 + Math.floor(R() * 1e6) }; if (kind === 'hunt' || kind === 'stand') op.chief = chief(w, R); if (kind === 'defend') op.left = 2; return op; }
const take = (R) => (R() < 0.5 ? 'raid' : 'take');
export function fresh(lv = 1, R = Math.random) {
  const w = { v: 1, lv, heat: 0, round: 1, tide: 0, wins: 0, held: 0, fallen: [], at: {}, news: [] }; for (const k of PLACES) w.at[k] = { own: 0, op: null }; w.at.park.own = 1; w.at.deck.own = 1;
  const L = PLACES.filter((k) => !w.at[k].own).sort(() => R() - 0.5); L.forEach((k, i) => { w.at[k].op = order(w, k, i < 1 + (lv > 3) ? 'hunt' : take(R), R); }); return w;
}
// What came out of storage may be old or broken.
export function sane(w) { if (!w || w.v !== 1 || !w.at) return null; for (const k of PLACES) { const p = w.at[k]; if (!p) return null; const o = p.op; if (o && (!['take', 'raid', 'hunt', 'defend', 'stand'].includes(o.kind) || (o.chief && !CHIEFS[o.chief.kind]))) return null; if (!p.own && !o) return null; } w.fallen = Array.isArray(w.fallen) ? w.fallen : []; w.news = Array.isArray(w.news) ? w.news : []; w.lv = Math.max(1, w.lv | 0); return w; }
export const owned = (w) => PLACES.filter((k) => w.at[k].own);
export const threatOf = (w, id) => { const o = w.at[id].op; return w.lv + (o?.kind === 'stand' ? 1 : 0) + (o?.chief?.rank > 1 ? 1 : 0); };
// Falling so many times in one fight loses it.
export const tries = (level) => (level === 'story' ? 5 : 3);
export const NEED = 4; // so many wins raise the threat by one
// The whole order the fight is made from.
export const brief = (w, id) => { const o = w.at[id].op; return { id, ...o, ...(o.chief && { chief: { ...o.chief, title: RANKS[Math.min(2, o.chief.rank)] } }), threat: threatOf(w, id) }; };
// A fight is over. The place changes hands, then the army makes its move. Gives back what to tell you: [kind, text].
export function after(w, id, won, R = Math.random) {
  const p = w.at[id], o = p.op, P = cap(POSTS[id].name), news = []; if (!o) return news; w.tide++; const say = (k, t) => news.push([k, t]);
  if (won) {
    w.wins++; w.low = 0; if (o.chief) { w.fallen = [...w.fallen, o.chief.name].slice(-10); say('good', `${chiefName(o.chief)} is out of the war.`); } if (!p.own) say('good', `${P} is ours: ${POSTS[id].perk}.`); else say('good', `${P} still stands.`); p.own = 1; p.op = null;
    if (o.kind === 'stand') { const lv = w.lv + 1, n = w.round, nw = fresh(lv, R); say('big', `The estate is free, for the ${nth(n)} time.`); say('bad', `Corvane lands again with more men. Threat ${lv}.`); Object.assign(w, nw, { round: n + 1, tide: w.tide, wins: w.wins, fallen: w.fallen, held: n }); w.news = news.slice(-4); return news; }
    if (++w.heat >= NEED) { w.heat = 0; w.lv++; say('bad', `They are angry now. Threat ${w.lv}, and better finds.`); }
  } else if (p.own) { p.own = 0; p.op = order(w, id, take(R), R); say('bad', `${P} is lost.`); } else { o.falls = 0; say('bad', `${P} stays in their hands.`); }
  // two defeats in a row, and they send some of their men home
  if (!won && (w.low = (w.low || 0) + 1) >= 2 && w.lv > 1) { w.low = 0; w.heat = 0; w.lv--; say('good', `They think you are beaten and send men home. Threat ${w.lv}.`); }
  // places left alone too long fall
  for (const k of PLACES) { const q = w.at[k]; if (k === id || !q.own || q.op?.kind !== 'defend') continue; if (--q.op.left <= 0) { q.own = 0; q.op = order(w, k, R() < 0.5 && !PLACES.some((j) => w.at[j].op?.kind === 'hunt') ? 'hunt' : take(R), R); say('bad', `Nobody came to ${POSTS[k].name}. They took it.`); } }
  // commanders who live get promoted
  for (const k of PLACES) { const c = w.at[k].op?.chief; if (c && k !== id && ++c.age % 4 === 0 && c.rank < 2) { c.rank++; say('bad', `${chiefName(c)} was promoted for holding ${POSTS[k].name}.`); } }
  const O = owned(w), hit = O.filter((k) => w.at[k].op); if (O.length === PLACES.length) { if (!hit.length) { const k = pick(R, PLACES.filter((j) => j !== id)); w.at[k].op = order(w, k, 'stand', R); w.at[k].op.chief.rank = 2; say('big', `All six are ours. ${chiefName(w.at[k].op.chief)} throws everything at ${POSTS[k].name}.`); } } else { const free = O.filter((k) => !w.at[k].op && k !== id); if (free.length > 0 && O.length > 2 && hit.length < (w.lv > 5 ? 2 : 1) && R() < 0.3 + O.length * 0.08) { const k = pick(R, free); w.at[k].op = order(w, k, 'defend', R); say('bad', `They are moving on ${POSTS[k].name}.`); } }
  w.news = news.slice(-4); return news;
}
const nth = (n) => (n < 4 ? ['', 'first', 'second', 'third'][n] : `${n}th`);
// What the places you hold give you, laid over what you wear.
export function perks(w, B) { const h = (k) => w.at[k].own; if (h('pump')) B.arm = Math.round(B.arm + (100 + B.arm) * 0.12); if (h('gate')) B.gun += 0.08; if (h('deck')) B.wait += 0.12; if (h('roof')) B.crit += 0.06; return { kits: h('hawker') ? 1 : 0, luck: h('park') ? 0.5 : 0 }; }
