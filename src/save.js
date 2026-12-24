// What is remembered between visits: settings, and two separate records, one for the war and one for Free Play.
const KEY = 'high-water-protocol', REC = () => ({ wins: 0, runs: 0, kills: 0, heads: 0, plates: 0, flanks: 0, best: {}, time: {}, open: 1, threat: 1, medals: {} });
const BASE = () => ({ set: { level: 'agent', quality: 'auto', limit: 60, vol: 0.8, mus: 0.5, look: 1, aimLook: 1, help: 1, invert: false, aimHold: true, touchAim: true, numbers: true, shake: 1, bright: 1, fov: 0, buzz: true, pad: null, thumbs: {}, lefty: false, subs: true }, mode: 'war', war: REC(), free: { ...REC(), open: 30 }, tips: {}, part: null });
export function upgrade(q) { const B = BASE(); return { ...B, set: { ...B.set, ...q.set }, mode: q.mode === 'free' ? 'free' : 'war', war: { ...B.war, ...q.war }, free: { ...B.free, ...q.free, open: 30 }, tips: { ...q.tips }, part: q.part?.step > 0 && q.part.at ? q.part : null }; }
let q = {}; try { q = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') || {}; } catch { q = {}; }
export const save = upgrade(q), rec = () => save[save.mode]; let t = 0;
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private window */ } };
export const store = () => { clearTimeout(t); t = setTimeout(write, 200); }; globalThis.addEventListener?.('pagehide', write);
// Clears both records and the hints. Settings stay.
export function wipe() { const B = BASE(); save.war = B.war; save.free = B.free; save.tips = {}; save.part = null; save.mode = 'war'; write(); }
