// Car Park 9: two decks of a multi-storey car park still stand above the water. The army uses it as its signal station.
import { rng } from '../util.js';
import { plan, P, C, DRY, WET, UP } from '../plan.js';
export const B = { x0: -26, x1: 40, z0: -12, z1: 26 }; // the building
export const WELL = { x0: -6, x1: 18, z0: 4.5, z1: 9.5 }; // the open middle, where trees grow up through the floor
export function stack() {
  const T = plan(), { ramps, lamps, signs, box, at, deco, sand, crate, planter, car, barrier, drums } = T, r = rng(97), F = 2.85;
  // ---- ground: the forecourt in the west, the lower deck, the flooded well
  box(-50, -26, -3, DRY, 1, 26, C.asphalt, P.asphalt, { floor: 1 }); box(-50, -40, -3, DRY - 0.05, 26, 31, C.wood, P.wood, { floor: 1, mat: 'wood' });
  box(B.x0, B.x1, -3, DRY, B.z0, WELL.z0, C.concrete, P.concrete, { floor: 1 }); box(B.x0, B.x1, -3, DRY, WELL.z1, B.z1, C.concrete, P.concrete, { floor: 1 }); box(B.x0, WELL.x0, -3, DRY, WELL.z0, WELL.z1, C.concrete, P.concrete, { floor: 1 }); box(WELL.x1, B.x1, -3, DRY, WELL.z0, WELL.z1, C.concrete, P.concrete, { floor: 1 }); box(WELL.x0, WELL.x1, -3, WET, WELL.z0, WELL.z1, 0x4a4a38, P.grass, { floor: 1, mat: 'sand' });
  T.wall([[-50.4, -50, 1, 31], [-50, -26, 0.6, 1], [-50, -40, 31, 31.4], [-40, -39.6, 26, 31], [-40, B.x0, 26, 26.4], [B.x0 - 0.3, B.x0, B.z0, 1], [B.x1, B.x1 + 0.4, B.z0, B.z1], [B.x0, B.x1, B.z0 - 0.4, B.z0], [B.x0, B.x1, B.z1, B.z1 + 0.4]]);
  // ---- the upper deck, with holes for the car ramp, the stairs and the well
  const R1 = { x0: 21.5, x1: 36, z0: -11.6, z1: -6.4 }, R2 = { x0: -24.5, x1: -17.5, z0: 23.6, z1: 25.6 }, top = (a, b, c, d) => box(a, b, UP - 0.35, UP, c, d, C.concrete, P.concrete, { floor: 1, slab: 1 });
  top(B.x0, B.x1, B.z0, R1.z0); top(B.x0, R1.x0, R1.z0, R1.z1); top(R1.x1, B.x1, R1.z0, R1.z1); top(B.x0, B.x1, R1.z1, WELL.z0); top(B.x0, WELL.x0, WELL.z0, WELL.z1); top(WELL.x1, B.x1, WELL.z0, WELL.z1); top(B.x0, B.x1, WELL.z1, R2.z0); top(B.x0, R2.x0, R2.z0, R2.z1); top(R2.x1, B.x1, R2.z0, R2.z1); top(B.x0, B.x1, R2.z1, B.z1);
  ramps.push({ ...R1, y0: DRY, y1: UP, drive: 1 }); ramps.push({ ...R2, y0: UP, y1: DRY });
  const side = (R, z, n, y0, y1, lift) => { const w = (R.x1 - R.x0) / n; for (let i = 0; i < n; i++) { const a = (i + 1) / n, b = i / n, h = Math.max(y0 + (y1 - y0) * a, y0 + (y1 - y0) * b); box(R.x0 + i * w, R.x0 + (i + 1) * w, DRY, Math.min(UP + 1, h + lift), z - 0.12, z + 0.12, C.cream, P.paint, { stairwall: 1 }); } };
  side(R1, R1.z1 + 0.12, 7, DRY, UP, 0.95); side(R2, R2.z0 - 0.12, 7, UP, DRY, 0.95); box(R1.x1 - 0.2, R1.x1, DRY, UP - 0.36, R1.z0, R1.z1, C.cream, P.paint, { back: 1 }); box(R2.x0, R2.x0 + 0.2, DRY, UP - 0.36, R2.z0, R2.z1, C.cream, P.paint, { back: 1 });
  // a piece of the deck fell into the well: a third way up, over rubble
  ramps.push({ x0: 7.6, x1: WELL.x1, z0: 5.2, z1: 8.8, y0: WET, y1: UP, broken: 1 }); for (let i = 1; i < 8; i++) { const a = 7.6 + i * 1.3; box(a, a + 1.3, -1, WET + (UP - WET) * ((i * 1.3) / 10.4) - 0.42, 5.7, 8.3, C.concrete, P.concrete, { rubble: 1 }); }
  // ---- pillars on both sides of each lane, walls at the edge that hide a man who crouches
  const X = Array.from({ length: 9 }, (_, i) => -25.4 + i * 8.1), Z = [-11.5, -5.9, 4.2, 9.8, 15, 25.5]; X.forEach((x, i) => { for (const z of Z) { if (z === -5.9 && x > R1.x0 - 1 && x < R1.x1 + 1) continue; if (z === -11.5 && x > R1.x0 && x < R1.x1) continue; at(x, z, DRY, 0.62, UP - 0.35 - DRY, 0.62, C.white, P.paint, { pillar: 1, num: i + 1 }); } });
  const low = (x0, x1, z0, z1, y = DRY) => box(x0, x1, y, y + 1.02, z0, z1, C.cream, P.paint, { parapet: 1 });
  low(B.x0, B.x1, B.z0, B.z0 + 0.26); low(B.x0, B.x1, B.z1 - 0.26, B.z1); low(B.x1 - 0.26, B.x1, B.z0 + 0.26, B.z1 - 0.26); low(B.x0, B.x0 + 0.26, B.z0 + 0.26, -5); low(B.x0, B.x0 + 0.26, 0.5, 11.5); low(B.x0, B.x0 + 0.26, 21, 23.4); low(B.x0, B.x0 + 0.26, 23.4, B.z1 - 0.26);
  low(B.x0, B.x1, B.z0, B.z0 + 0.26, UP); low(B.x0, B.x1, B.z1 - 0.26, B.z1, UP); low(B.x1 - 0.26, B.x1, B.z0 + 0.26, B.z1 - 0.26, UP); low(B.x0, B.x0 + 0.26, B.z0 + 0.26, B.z1 - 0.26, UP);
  // rails round the holes
  const rail = (x0, x1, z0, z1) => box(x0, x1, UP, UP + 1.02, z0, z1, C.steel, P.metal, { see: 1, rail: 1, mat: 'metal' }); low(WELL.x0 - 0.24, 6.8, WELL.z0 - 0.24, WELL.z0, UP); low(WELL.x0 - 0.24, 6.8, WELL.z1, WELL.z1 + 0.24, UP); low(WELL.x0 - 0.24, WELL.x0, WELL.z0, WELL.z1, UP); rail(6.8, 17.4, WELL.z0 - 0.06, WELL.z0); rail(6.8, 17.4, WELL.z1, WELL.z1 + 0.06); low(R2.x0 - 0.2, R2.x0, 0, 0, UP);
  T.solids.pop();
  // ---- the forecourt: a stranded bus, a guard hut, the boom, sandbags
  at(-37.5, 8.2, DRY, 11, 2.95, 2.5, C.teal, P.paint, { bus: 1, mat: 'metal' }); at(-28.6, 4.2, DRY, 2.2, 2.5, 2.4, C.white, P.metal, { hut: 1, mat: 'metal' }); at(-45.6, 13.6, DRY, 2.5, 2.6, 6, C.army, P.corr, { mat: 'metal', container: 1 });
  sand(-30, 13.2, 0.9, 3, DRY); sand(-30, 19.6, 0.9, 3, DRY); sand(-35.8, 16.4, 0.9, 2.8, DRY); barrier(-40.8, 20.8, 1, DRY); barrier(-33, 23.8, 1, DRY); barrier(-41, 16.2, 0, DRY); barrier(-34, 11.6, 1, DRY); crate(-46.8, 22, DRY); crate(-45.7, 22.1, DRY, 0.95); planter(-38.6, 24.6, 4.6, 1.2); drums(-31.5, 9.6, DRY); car(-39.6, 12.4, 1, C.red, DRY); car(-47.2, 5, 0, C.grey, DRY);
  // ---- the lower deck: cars where people left them, the army's stores between
  const paint = [C.white, C.red, C.blue, C.grey, C.green, C.yellow, 0x2e3a44, 0xb9b2a2]; const cars = [[-21.4, -9.3], [-16, -9.2], [-5.3, -9.3], [2.8, -9.3], [13.5, -9.2], [-22, 1.6], [-13.2, 1.7], [-3.4, 1.6], [4.8, 1.7], [13.2, 1.5], [27.8, 1.6], [36, 1.6], [-21.5, 12.2], [-12.8, 12.4], [3.4, 12.3], [11.6, 12.3], [22, 12.2], [29.4, 12.4], [-11.2, 23], [-2.7, 23.1], [5.6, 23], [19.4, 23], [36, 23]]; cars.forEach(([x, z], i) => { if (i % 5 !== 3) car(x, z, 0, paint[(i * 5 + 3) % 8], DRY); });
  sand(-20, 18, 0.9, 3, DRY); sand(-7, -3, 0.9, 2.8, DRY); sand(9.4, -3.4, 0.9, 2.8, DRY); sand(3.5, 18, 0.9, 2.8, DRY); sand(23, 18, 0.9, 2.8, DRY); sand(33.6, 6.6, 3, 0.9, DRY); sand(20.6, -1, 0.9, 2.8, DRY);
  crate(-15, -3.8, DRY); crate(-14.9, -2.7, DRY, 0.95); crate(-5.2, 17, DRY); crate(-5.2, 18.1, DRY, 0.95); crate(13, 19.2, DRY); crate(31, 16.2, DRY); crate(31, 17.3, DRY, 0.95); crate(26.4, -2.8, DRY); drums(34.6, 13.4, DRY); drums(-11.6, 6.6, DRY); barrier(16.4, -5, 0, DRY); barrier(-22.4, 6.4, 1, DRY); barrier(10.4, 15.6, 1, DRY);
  // two relays that feed the mast
  const relay = (x, z, f) => { at(x, z, DRY, 1.9, 2.15, 0.8, C.army, P.metal, { relay: 1, mat: 'metal' }); return { x, z: z + f * 1.1, y: DRY, f }; }; const relays = [relay(-9.4, -10.9, 1), relay(27.8, 24.9, -1)];
  // ---- the roof: cars, containers, the mast in the south-east, two generators that feed the major's shield
  const Y = UP; car(-22, -9.2, 0, C.yellow, Y); car(-13.6, -9.3, 0, C.white, Y); car(3, -9.2, 0, C.red, Y); car(12.5, -9.2, 0, C.grey, Y); car(-21, 13.6, 0, C.blue, Y); car(3.4, 23.2, 0, C.green, Y); car(11, 23.2, 0, C.white, Y); car(24.6, 1.5, 1, C.teal, Y); at(-14.5, 21.6, Y, 6, 2.6, 2.5, C.blue, P.corr, { mat: 'metal', container: 1 }); at(37, 2.5, Y, 2.5, 2.6, 6, C.army, P.corr, { mat: 'metal', container: 1 });
  sand(-12, 2.6, 0.9, 3, Y); sand(-12, 12.4, 0.9, 3, Y); sand(-2, 0.4, 3.2, 0.9, Y); sand(0, 13.8, 3.2, 0.9, Y); sand(9.6, 0.4, 3.2, 0.9, Y); sand(11.4, 14, 3.2, 0.9, Y); sand(21.4, 6.8, 0.9, 3.4, Y); sand(21.4, 15.2, 0.9, 3, Y); sand(18, -4, 0.9, 3, Y); barrier(-5, 17.8, 1, Y); barrier(5.6, 18, 0, Y); barrier(17, 20, 1, Y); barrier(-19.6, 6.4, 0, Y); barrier(6, -4.4, 0, Y); barrier(-6, -5.2, 1, Y); barrier(29.6, 7, 1, Y); crate(-20.4, -2, Y); crate(-20.3, -0.9, Y, 0.95); crate(16.4, 11.4, Y); crate(27, 21.6, Y); crate(28.1, 21.7, Y, 0.95); drums(34.4, 21.4, Y); drums(-3.6, -9.6, Y);
  const mast = at(31, 14.4, Y, 3.4, 1.15, 3.4, C.concrete, P.concrete, { mast: 1 }), gens = [at(16.4, 3, Y, 2.4, 1.35, 1.3, C.amber, P.metal, { hp: 130000, gen: 1, mat: 'metal' }), at(24.6, 22.6, Y, 2.4, 1.35, 1.3, C.amber, P.metal, { hp: 130000, gen: 1, mat: 'metal' })];
  // ---- light: tubes along the lanes below, floodlights above
  for (let i = 0; i < 8; i++) for (const z of [-3.2, 18]) lamps.push({ x: -21.4 + i * 8.1, y: 3.2, z, on: r.chance(0.78), kind: 'tube' }); for (const [x, z] of [[-13, 7], [24, 7], [33, -3]]) lamps.push({ x, y: 3.2, z, on: true, kind: 'tube' });
  signs.push({ x: -21, y: 2.9, z: B.z1 - 0.62, w: 0.1, h: 0.1, face: 1, text: ' ', col: C.white, on: false });
  void deco; void F;
  const boxes = T.supply([[-46.2, 18.6, DRY], [-24.4, 9, DRY], [18.8, 21.6, DRY], [19.2, 2.4, DRY], [-9, -0.6, Y], [19.6, 23, Y]]);
  return { id: 'stack', ...T, props: [], boxes, relays, gens, mast, start: { x: -45, z: 28.8, yaw: Math.PI * 0.9 }, upper: [], roof: Y,
    far: [[36, -3.4, DRY], [37, 18.4, DRY], [33, 9.4, DRY]], stairs: [[38, -9, Y], [-22.8, 20.6, Y], [36.6, 24, Y]], exit: [38, -3, 0], quay: null, rain: [[B.x0, WELL.x0, B.z0, B.z1], [WELL.x1, B.x1, B.z0, B.z1], [WELL.x0, WELL.x1, B.z0, WELL.z0]] };
}
