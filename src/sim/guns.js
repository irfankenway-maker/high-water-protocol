// The weapons you carry. dmg per bullet (or per pellet), rpm, kick is how far the view climbs, hip and aim how wide shots go. Each shot opens the crosshair by bloom, up to most, and throws the aim off the middle by jump.
export const GUNS = {
  tembusu: { name: 'Tembusu 5', kind: 'Assault rifle', dmg: 5200, rpm: 640, mag: 32, spare: 224, reload: 2.1, auto: true, near: 26, far: 55, kick: 0.0078, side: 0.0046, hip: 0.034, aim: 0.0045, bloom: 0.003, most: 0.021, jump: 0.006, zoom: 1.45, head: 1.7, push: 1, snd: 'rifle', low: 0.9 },
  otter: { name: 'Otter 12', kind: 'Shotgun', dmg: 3700, pellets: 9, rpm: 200, mag: 8, spare: 48, reload: 2.5, auto: false, near: 7, far: 19, kick: 0.036, side: 0.008, hip: 0.052, aim: 0.036, bloom: 0.013, most: 0.03, jump: 0.015, zoom: 1.25, head: 1.3, push: 4, snd: 'shotgun', low: 0.8 },
  hornbill: { name: 'Hornbill 762', kind: 'Marksman rifle', dmg: 21500, rpm: 130, mag: 10, spare: 50, reload: 2.4, auto: false, near: 60, far: 90, kick: 0.034, side: 0.007, hip: 0.06, aim: 0.0008, bloom: 0.014, most: 0.026, jump: 0.013, zoom: 2.3, head: 2.4, push: 2.4, snd: 'battle', low: 0.84 },
};
export const ORDER = ['tembusu', 'otter', 'hornbill'];
export const GADGETS = { turret: { name: 'Sentry turret', wait: 34, life: 24, hp: 150, dmg: 2300, rpm: 420, range: 26 }, mine: { name: 'Shock mine', wait: 20, life: 60, reach: 2.4, burst: 4, water: 7, dmg: 26000, stun: 3.4 },
  aid: { name: 'Healing station', wait: 40, life: 16, hp: 1, r: 4.6, mend: 13 }, hunter: { name: 'Hunter drone', wait: 42, life: 26, dmg: 1500, rpm: 330, range: 27, sight: 24, mark: 0.25 } };
export const PICKS = ['turret', 'mine', 'aid', 'hunter'];
// The two you carry: always two different ones.
export const two = (a) => { const L = [...new Set((Array.isArray(a) ? a : []).filter((k) => PICKS.includes(k)))].slice(0, 2); for (const k of PICKS) if (L.length < 2 && !L.includes(k)) L.push(k); return L; };
// Damage falls off with distance.
export const fall = (g, d) => (d <= g.near ? 1 : d >= g.far ? 0.4 : 1 - (0.6 * (d - g.near)) / (g.far - g.near));
