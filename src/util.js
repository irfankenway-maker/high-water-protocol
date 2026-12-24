export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
export const wrap = (a) => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
export const turn = (a, b, s) => { const d = wrap(b - a); return a + clamp(d, -s, s); };
export const ease = (k, dt) => 1 - Math.exp(-k * dt), smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
// Dice that always fall the same way for the same seed.
export function rng(seed) { let s = seed >>> 0 || 1; const n = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; n.range = (a, b) => a + (b - a) * n(); n.int = (a, b) => Math.floor(n.range(a, b + 1)); n.pick = (L) => L[Math.floor(n() * L.length)]; n.chance = (p) => n() < p; return n; }
