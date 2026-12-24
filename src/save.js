// What is remembered between visits: settings, and two separate records, one for the war and one for Free Play.
import { clean } from './gear.js';
import { BASE as BASE_LOOK, sane } from './looks.js';
import { sane as whole } from './war.js';
const KEY = 'high-water-protocol', REC = () => ({ wins: 0, runs: 0, kills: 0, heads: 0, plates: 0, flanks: 0, best: {}, time: {}, open: 1, threat: 1, mission: 'block', city: null, done: {}, medals: {}, bag: [], worn: {}, ones: [], gads: ['turret', 'mine'], spec: 'breacher', sxp: {}, nid: 0, dry: 0 });
const BASE = () => ({ set: { level: 'agent', quality: 'auto', limit: 60, vol: 0.8, mus: 0.5, voice: 0.9, look: 1, aimLook: 1, help: 1, invert: false, aimHold: true, touchAim: true, numbers: true, shake: 1, bright: 1, fov: 0, buzz: true, squad: true, autowear: false, pad: null, thumbs: {}, lefty: false, subs: true }, mode: 'war', agent: { ...BASE_LOOK }, made: 0, war: REC(), free: { ...REC(), open: 30 }, tips: {}, parts: { war: null, free: null, cwar: null, cfree: null } });
const ok = (p) => (p?.step > 0 && p.at ? p : null), city = (r) => { r.city = whole(r.city); return r; };
export function upgrade(q) { const B = BASE(); return { ...B, set: { ...B.set, ...q.set }, mode: q.mode === 'free' ? 'free' : 'war', agent: sane(q.agent), made: q.made ? 1 : 0, war: city(clean({ ...B.war, ...q.war })), free: city(clean({ ...B.free, ...q.free, open: 30 })), tips: { ...q.tips }, parts: { war: ok(q.parts?.war) || (q.part?.mode !== 'free' && ok(q.part)) || null, free: ok(q.parts?.free) || (q.part?.mode === 'free' && ok(q.part)) || null, cwar: ok(q.parts?.cwar), cfree: ok(q.parts?.cfree) } }; }
let q = {}; try { q = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') || {}; } catch { q = {}; }
export const save = upgrade(q), rec = () => save[save.mode]; let t = 0;
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window */ } };
export const store = () => { clearTimeout(t); t = setTimeout(write, 200); }; globalThis.addEventListener?.('pagehide', write);
// Clears both records, everything found and the hints. Settings and your agent's looks stay.
export function wipe() { const B = BASE(); save.war = B.war; save.free = B.free; save.tips = {}; save.parts = B.parts; save.mode = 'war'; write(); }
