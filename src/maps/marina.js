// The Barrage: a wall of five gates between the sea and the dry marina. The sea stands three metres higher than the garden below. Whoever moves the gates decides which streets drown.
import { plan, P, C, DRY, WET, UP } from '../plan.js';
export const GATES = [-30, -14, 2, 18, 34]; // the middle of each gate, and of the channel that runs from it through the garden
export const HALF = 4; // a channel is 8 m wide
export const DAM = -7.5; // the face of the wall
export const END = 23; // where the channels go under the promenade
export const SEA = 3.1; // how high the sea stands behind the wall
export const TREES = [[-41.6, 12.4], [-22, 15.6], [-6, 9.4], [10, 15.4], [26, 10.4], [42, 14]];
export function marina() {
  const T = plan(), { ramps, lamps, signs, box, at, sand, crate, planter, barrier, drums } = T, Y = UP;
  // ---- ground: quays, the channels between them, the promenade in the south
  const Q = [[-49, -34], [-26, -18], [-10, -2], [6, 14], [22, 30], [38, 45]]; for (const [a, b] of Q) box(a, b, -3, DRY, DAM, END, 0xa89c86, P.terrazzo, { floor: 1, quay: 1 }); for (const x of GATES) box(x - HALF, x + HALF, -3, WET, DAM, END, 0x7d8078, P.concrete, { floor: 1, chan: 1 }); box(-49, 45, -3, DRY, END, 30.6, 0xb0a48c, P.terrazzo, { floor: 1, prom: 1 });
  T.wall([[-49.4, -49, -15, 31], [45, 45.4, -15, 31], [-49, 45, 30.6, 31], [-49, 45, -15.4, -14.8]]);
  // ---- the wall itself: piers and gates below, a road on top
  box(-49, 45, -3, Y - 0.3, -14.8, DAM, 0x9c9a90, P.concrete, { dam: 1 }); box(-49, 45, Y - 0.3, Y, -14.8, DAM, 0x8b8f8c, P.concrete, { floor: 1, road: 1 });
  const par = (x0, x1, z0, z1) => box(x0, x1, Y, Y + 1.04, z0, z1, 0xc9c5b8, P.concrete, { bulwark: 1 }); par(-49, 45, -14.8, -14.5); const S = [-41, -22, 10, 26], hw = 1.25; let x = -49; for (const s of S) { par(x, s - hw, DAM - 0.28, DAM); x = s + hw; } par(x, 45, DAM - 0.28, DAM);
  for (const s of S) ramps.push({ x0: s - hw, x1: s + hw, z0: DAM, z1: 1.6, y0: Y, y1: DRY, axis: 'z', gang: 1 });
  // walls along the stairs, in steps, so that nobody climbs on from the side
  for (const s of S) for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const z = DAM + i * 1.4, top = Y - ((Y - DRY) * i) / 6.5 + 0.42; box(s + e * (hw + 0.09) - 0.09, s + e * (hw + 0.09) + 0.09, DRY, top, z, z + 1.4, 0xb9b4a6, P.concrete, { string: 1 }); }
  // steel shutters at the foot of the stairs: they shut the way up, or the way back
  const shutters = S.map((s) => box(s - hw, s + hw, DRY, DRY + 2.5, 1.62, 1.8, 0x3d575a, P.metal, { hp: 1e9, later: 1, shutter: s, mat: 'metal' }));
  // the control room in the west, the pump hall in the east
  box(-48.8, -36.6, Y, Y + 5.6, -14.5, -10.2, 0xd9d6cc, P.paint, { house: 1 }); box(39.6, 44.8, Y, Y + 3.8, -14.5, -9.4, 0xcac6ba, P.paint, { hall: 1 });
  const relays = [{ x: -34.7, z: -11.4, y: Y, f: 1 }]; at(-34.7, -12.6, Y, 1.9, 1.25, 0.9, C.army, P.metal, { desk: 1, mat: 'metal' });
  // the gate locks: four of them hold four gates shut; the middle gate has none
  const gens = [0, 1, 3, 4].map((g, i) => at(GATES[g] + [2.2, -2.4, 2.2, -2.2][i], [-12.9, -9.6, -12.9, -9.8][i], Y, 2, 1.7, 1.3, 0xe0a52e, P.metal, { gen: 1, lock: 1, gate: g, hp: 120000, mat: 'metal' }));
  // on the road: things to hide behind, always a way past them
  const house = (px) => at(px, -13.5, Y, 3.2, 2.5, 1.8, 0xb9b4a6, P.paint, { motor: 1 }); for (const px of [-22, -6, 10, 26]) house(px);
  for (const [px, z, w, d] of [[-26, -10.6, 0.9, 2.6], [-17.6, -12.6, 0.9, 2.4], [-8.4, -9.8, 0.9, 2.6], [-1, -12.4, 0.9, 2.6], [4.6, -9.6, 0.9, 2.6], [14.6, -11.2, 0.9, 2.6], [22, -9.4, 0.9, 2.4], [30.4, -12.6, 0.9, 2.4], [36, -9.8, 0.9, 2.6]]) sand(px, z, w, d, Y); barrier(-29.6, -9.2, 0, Y); barrier(1.8, -10.6, 0, Y); barrier(18.4, -9.6, 0, Y); barrier(33, -11.2, 0, Y); crate(-11.4, -13.4, Y); crate(-3, -9.4, Y); crate(7.4, -12.8, Y); crate(23.6, -13.6, Y); crate(24.8, -13.4, Y, 0.95); crate(37.4, -13.2, Y); drums(-33, -8.9, Y); drums(12.4, -8.9 - 0.2, Y);
  // ---- the garden: trees of steel that catch rain, beds, benches, soldiers' walls
  for (const [tx, tz] of TREES) at(tx, tz, DRY, 1.7, 7, 1.7, 0x6b5a78, P.metal, { trunk: 1, mat: 'metal' });
  const bed = (px, z, w, d) => planter(px, z, w, d, DRY); bed(-46.6, 18.6, 1.6, 6); bed(-37, 20.4, 3.6, 1.5); bed(-44.2, 5, 4.6, 1.5); bed(-36, 4.6, 1.5, 4.4); bed(-19.4, 9.6, 1.5, 4.6); bed(-24.6, 19.6, 1.5, 4.2); bed(-24.7, 6.6, 1.4, 4); bed(-8.6, 17.2, 1.5, 4.6); bed(-3.6, 19.4, 1.5, 4); bed(-3.4, 1.8, 1.5, 4.4); bed(7.6, 6.4, 1.5, 4); bed(12.6, 9, 1.5, 4.4); bed(7.4, 20, 1.5, 3.8); bed(28.6, 5, 1.5, 4.6); bed(23.4, 17.6, 1.5, 4.4); bed(39.6, 19.6, 1.5, 4.2); bed(43.8, 7, 1.5, 5); bed(39.4, 4, 1.4, 4);
  for (const [px, z, w, d] of [[-39.4, 15.4, 0.9, 2.6], [-35.6, 11.6, 0.9, 2.8], [-45, 0.6, 2.8, 0.9], [-19, 1.6, 0.9, 2.8], [-25, 12.4, 0.9, 2.6], [-20, 20.6, 0.9, 2.6], [-9, 4.8, 0.9, 2.8], [-9, -3, 2.4, 0.9], [-3, 12.6, 0.9, 2.6], [7, 12.4, 0.9, 2.8], [13, 2, 0.9, 2.6], [13, 19.4, 0.9, 2.6], [23, 3.4, 0.9, 2.8], [29, 12.4, 0.9, 2.6], [23.2, 11.8, 0.9, 2.4], [39, 11.4, 0.9, 2.8], [41.6, -3, 2.8, 0.9]]) sand(px, z, w, d, DRY);
  barrier(-36, -1.4, 0, DRY); barrier(-19, -4.6, 1, DRY); barrier(-4, -4.4, 1, DRY); barrier(12.8, -4.8, 1, DRY); barrier(28.6, -2.6, 0, DRY); barrier(39.2, -1.6 + 0.2, 0, DRY); crate(-46.8, 9.4, DRY); crate(-46.7, 10.5, DRY, 0.95); crate(-8.6, 13.2, DRY); crate(12.6, 14, DRY); crate(28.4, 16.6, DRY); crate(28.5, 17.7, DRY, 0.95); crate(43.6, 18, DRY); drums(-38, -5.4, DRY); drums(-24.8, -1.4, DRY); drums(7.2, 0.6, DRY); drums(42.6, 1.2, DRY);
  // yachts that were left in the channels: a low bow to shoot over, a cabin to hide behind
  const boat = (px, z, f) => { at(px, z, WET - 0.2, 2.7, 1.22, 8.4, 0xe9e6dc, P.paint, { yacht: f, mat: 'metal' }); at(px, z - f * 1.4, WET + 1.0, 2.1, 1.35, 3.4, 0xe9e6dc, P.paint, { cabin: 1, mat: 'metal' }); }; boat(-30.8, 14.2, 1); boat(2.9, 5.6, -1); boat(2.2, 18, 1); boat(33.4, 9.4, 1); for (const [px, z] of [[-14.8, 6], [-13, 17], [17.2, 5.4], [19, 15.4]]) barrier(px, z, 1, WET); crate(-14.6, 11.6, WET); crate(18.2, 10.4, WET);
  // the promenade: ticket kiosks, benches, posts of the old rail
  for (const px of [-22, 10, 33.6]) at(px, 28.6, DRY, 4.2, 2.9, 2.2, 0x2f8f8d, P.paint, { kiosk: 1 }); for (const [px, w, d] of [[-41, 0.9, 2.6], [-31.4, 0.9, 2.6], [-15, 0.9, 2.6], [-7, 2.6, 0.9], [2.4, 0.9, 2.6], [17.6, 0.9, 2.6], [25.4, 2.6, 0.9], [40, 0.9, 2.6]]) sand(px, 26.6, w, d, DRY); bed(-35.6, 29.4, 5, 1.4); bed(-3, 29.6, 5, 1.2); bed(19.6, 29.6, 5, 1.2); crate(-27, 25, DRY); crate(5, 28.4, DRY); crate(29.6, 25.4, DRY);
  // ---- light
  for (const px of [-38, -22, -6, 10, 26, 41]) lamps.push({ x: px, y: 7.6, z: -8.4, on: true, kind: 'flood' }); for (const [tx, tz] of TREES) lamps.push({ x: tx + 0.2, y: 6.6, z: tz + 1.6, on: true, kind: 'more' }); for (const px of [-22, 10, 33.6]) lamps.push({ x: px, y: 2.7, z: 27, on: true, kind: 'tube' });
  signs.push({ x: -45, y: 3, z: 1, w: 0.1, h: 0.1, face: 1, text: ' ', col: C.white, on: false });
  const boxes = T.supply([[-42.4, 25.2, DRY], [-19.4, 13.4, DRY], [-7.6, 0.6, DRY], [28.8, 8.6, DRY], [13.2, 23.6, DRY], [-20, -9, Y], [3.2, -13.6, Y], [28.4, -9, Y], [-33.4, -13.6, Y]]);
  return { id: 'marina', tall: 2048, ...T, props: [], boxes, relays, gens, shutters, start: { x: -46.4, z: 27.4, yaw: 2.4 }, upper: [], roof: 0,
    far: [[43.4, 24.6, DRY], [43.6, -5, DRY], [36, -4.6, WET], [40.6, 28.8, DRY], [27.8, 25, DRY]], west: [[-47, 24.8, DRY], [-47.4, -5.4, DRY], [-31, -5.4, WET], [-29, 25, DRY]], stairs: [[-41, -9.2, Y], [-22, -9.4, Y], [10, -9.4, Y], [26, -9.4, Y], [38.2, -11.4, Y], [-35.4, -8.6, Y]], mid: [[-14, 25, DRY], [2, 25, DRY], [18, 25, DRY], [-6, 21.6, DRY], [10, 11.6, DRY]], exit: [43, 9, 0], quay: null, rain: [] };
}
