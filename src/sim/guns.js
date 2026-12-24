// The weapons you carry. dmg per bullet (or per pellet), rpm, kick is how far the view climbs, cone how wide shots go from the hip and while aiming.
export const GUNS = {
  tembusu: { name: 'Tembusu 5', kind: 'Assault rifle', dmg: 4300, rpm: 640, mag: 32, spare: 224, reload: 2.1, auto: true, near: 26, far: 55, kick: 0.0058, side: 0.0032, hip: 0.034, aim: 0.0045, zoom: 1.45, head: 1.7, push: 1, snd: 'rifle', low: 0.9 },
  otter: { name: 'Otter 12', kind: 'Shotgun', dmg: 3700, pellets: 9, rpm: 200, mag: 8, spare: 48, reload: 2.5, auto: false, near: 7, far: 19, kick: 0.034, side: 0.006, hip: 0.052, aim: 0.036, zoom: 1.25, head: 1.3, push: 4, snd: 'shotgun', low: 0.8 },
  hornbill: { name: 'Hornbill 762', kind: 'Marksman rifle', dmg: 21500, rpm: 220, mag: 12, spare: 72, reload: 2.4, auto: false, near: 60, far: 90, kick: 0.021, side: 0.004, hip: 0.06, aim: 0.0008, zoom: 2.3, head: 2.4, push: 2.4, snd: 'battle', low: 0.84 },
};
export const ORDER = ['tembusu', 'otter', 'hornbill'];
export const GADGETS = { turret: { name: 'Sentry turret', wait: 34, life: 24, hp: 150, dmg: 2300, rpm: 420, range: 26 }, mine: { name: 'Shock mine', wait: 20, life: 60, reach: 2.4, burst: 4, water: 7, dmg: 26000, stun: 3.4 } };
// Damage falls off with distance.
export const fall = (g, d) => (d <= g.near ? 1 : d >= g.far ? 0.4 : 1 - (0.6 * (d - g.near)) / (g.far - g.near));
