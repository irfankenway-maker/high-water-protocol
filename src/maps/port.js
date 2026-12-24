// Pasir Quay: a drowned container port. A cargo ship still lies at the wharf, the cranes still hold boxes over the lane, and an unmanned carrier drives up and down between them.
import { rng } from '../util.js';
import { plan, P, C, DRY, WET, UP } from '../plan.js';
export const LANE = { z: 9, half: 3.9, leg: 3, x0: -37, x1: 38 }; // the carrier drives here; its legs run 3 m left and right of the middle
export const SHIP = { x0: -25, x1: 45, z0: -14.6, z1: -4.2 };
export const RACK = { x0: -12, x1: 26, z0: 23, z1: 27.8 };
export const CRANES = [-24, -9, 5.6, 20]; // where the quay cranes stand, astride the lane
export const HANG = 9.6; // how high the boxes hang
export const LINER = [0x2f6d8a, 0xb8452f, 0x3f7d58, 0xd9962f, 0x9c5a45, 0xd8d3c4, 0x35557a, 0xb07a3a];
export function port() {
  const T = plan(), { ramps, lamps, signs, box, at, sand, crate, car, barrier, drums } = T, r = rng(41), Y = UP;
  // ---- ground: the wharf, the lane where the water stands, the yard
  box(-49, 45, -3, DRY, SHIP.z1, 5, C.concrete, P.concrete, { floor: 1 }); box(-49, 45, -3, WET, 5, 13, C.asphalt, P.asphalt, { floor: 1 }); box(-49, 45, -3, DRY, 13, 30.6, C.asphalt, P.asphalt, { floor: 1 });
  T.wall([[-49.4, -49, SHIP.z1, 31], [45, 45.4, -15, 31], [-49, 45, 30.6, 31], [-49, SHIP.x0, SHIP.z1 - 0.3, SHIP.z1]]);
  // ---- the ship: hull, deck, bulwark with two openings for the gangways, the house at the stern
  box(SHIP.x0, SHIP.x1, -3, Y - 0.3, SHIP.z0, SHIP.z1, 0x7c2f26, P.metal, { hull: 1, mat: 'metal' }); box(SHIP.x0, SHIP.x1, Y - 0.3, Y, SHIP.z0, SHIP.z1, 0x6b4038, P.metal, { floor: 1, deck: 1, mat: 'metal' });
  const G1 = { x0: -17, x1: -7 }, G2 = { x0: 12.2, x1: 22.2 }, gz = [SHIP.z1, SHIP.z1 + 1.7], bul = (x0, x1, z0, z1) => box(x0, x1, Y, Y + 1.04, z0, z1, 0x8a3b30, P.metal, { bulwark: 1, mat: 'metal' });
  bul(SHIP.x0, -6.8, SHIP.z1 - 0.24, SHIP.z1); bul(-4.8, 9.9, SHIP.z1 - 0.24, SHIP.z1); bul(11.9, SHIP.x1, SHIP.z1 - 0.24, SHIP.z1); bul(SHIP.x0, SHIP.x1, SHIP.z0, SHIP.z0 + 0.24); bul(SHIP.x0, SHIP.x0 + 0.24, SHIP.z0, SHIP.z1);
  ramps.push({ ...G1, z0: gz[0], z1: gz[1], y0: DRY, y1: Y, gang: 1 }); ramps.push({ ...G2, z0: gz[0], z1: gz[1], y0: Y, y1: DRY, gang: 1 }); for (const [a, b] of [[-7, -4.6], [9.7, 12.2]]) { box(a, b, Y - 0.2, Y, gz[0], gz[1], C.steel, P.metal, { floor: 1, landing: 1, mat: 'metal' }); box(a, b, Y, Y + 1.04, gz[1] - 0.06, gz[1], C.steel, P.metal, { see: 1, rail: 1, mat: 'metal' }); }
  box(33, 44.4, Y, Y + 11.4, -14, -6.4, C.white, P.paint, { house: 1, mat: 'metal' });
  // on deck: hatch covers low enough to shoot over, boxes, winches, vents
  const hatch = (x0, x1) => box(x0, x1, Y, Y + 0.98, -12.3, -7.2, 0x5b6f63, P.metal, { hatch: 1, mat: 'metal' }); hatch(-19.5, -12.6); hatch(-3.4, 1.6); hatch(18.4, 25.4);
  const cont = (x, z, y, n = 1, o = {}) => { for (let i = 0; i < n; i++) at(x, z, y + i * 2.6, o.a ? 2.44 : 6.1, 2.6, o.a ? 6.1 : 2.44, LINER[(Math.abs(Math.round(x * 3 + z * 7)) + i * 3) % LINER.length], P.corr, { cont: o.a ? 'z' : 'x', mat: 'metal', ...(o.open ? { open: 1 } : {}) }); };
  cont(5.6, -12.6, Y); cont(-9, -12.6, Y); cont(28.6, -6.4 - 0.6, Y, 1); const winch = (x, z) => at(x, z, Y, 1.9, 1.15, 1.3, 0xc9962f, P.metal, { winch: 1, mat: 'metal' }); winch(-21.8, -7); winch(8.4, -6.2); winch(29.4, -12.4); winch(-5.8, -8.4); for (const [x, z] of [[14.4, -7.6], [-10.6, -6.6]]) at(x, z, Y, 1.05, 1.6, 1.05, 0xd8d3c4, P.metal, { vent: 1, mat: 'metal' }); crate(8.4, -9.2, Y); crate(12, -11.8, Y); crate(12, -10.7, Y, 0.95); crate(27, -10.4, Y); crate(27.1, -9.3, Y, 0.95); sand(15.4, -10.8, 0.9, 2.8, Y); sand(-8.2, -9, 0.9, 2.4, Y); sand(30.6, -8.8 - 0.6, 0.9, 2.4, Y);
  // ---- the feet of the quay cranes, and the switch boxes that wake them
  for (const x of CRANES) for (const dx of [-5.4, 5.4]) { at(x + dx, 1.2, DRY, 1.4, 6.2, 1.4, 0xd9962f, P.metal, { cleg: 1, mat: 'metal' }); at(x + dx, 13.55, DRY, 1.1, 6.2, 0.86, 0xd9962f, P.metal, { cleg: 1, mat: 'metal' }); }
  const relay = (x, z, f) => { at(x, z, DRY, 1.7, 2.1, 0.8, C.army, P.metal, { panel: 1, f, mat: 'metal' }); return { x, z: z + f * 1.05, y: DRY, f }; }, relays = [relay(-21.6, -2.9, 1), relay(33.6, 17.6, 1)];
  // ---- the wharf: bollards, forklift, stores
  for (const x of [-44, -31, -2, 5.4, 27.6, 40]) at(x, -3.3, DRY, 0.62, 0.62, 0.62, 0x22282b, P.metal, { bollard: 1, mat: 'metal' }); cont(-38, 0.8, DRY, 2); cont(5, 1.4, DRY); cont(35.6, 0.6, DRY, 2); sand(-32.6, 2.4, 0.9, 3, DRY); sand(-21.2, 3.4, 2.8, 0.9, DRY); sand(-1.4, -0.6, 0.9, 2.6, DRY); sand(12.6, 3, 0.9, 2.6, DRY); sand(28.6, 1.6, 0.9, 2.8, DRY); barrier(-25.6, 3.6, 1, DRY); barrier(0.8, 3.8, 1, DRY); barrier(23.2, -1, 0, DRY); crate(-12, 3, DRY); crate(-10.9, 3.1, DRY, 0.95); crate(17, 3.4, DRY); crate(41, 3.2, DRY); drums(-33.6, -1.6, DRY); drums(8.6, -2.4, DRY); at(-26.6, -1.2, DRY, 3.1, 2.2, 1.5, 0xe4b63f, P.metal, { fork: 1, mat: 'metal' });
  // ---- the lane: only things narrow enough for the carrier to drive over
  const Zm = LANE.z; car(-31.4, Zm, 1, C.white); car(14.6, Zm, 1, C.red); car(33.6, Zm - 0.2, 1, C.grey); sand(-40.6, Zm, 0.9, 3, WET); sand(-18.8, Zm, 0.9, 3, WET); sand(-3.4, Zm, 0.9, 3, WET); sand(10.2, Zm, 0.9, 3, WET); sand(27, Zm, 0.9, 3, WET); barrier(-14.6, Zm - 0.8, 1, WET); barrier(0.6, Zm + 0.8, 1, WET); barrier(24.6, Zm + 0.7, 1, WET); crate(-35.8, Zm - 0.6, WET); crate(-35.7, Zm + 0.6, WET, 0.95); crate(-0.8, Zm - 1, WET); drums(40.4, Zm, WET);
  // ---- the yard: boxes in rows, one or two high, with alleys between them
  for (const [x, n] of [[-35, 2], [-24.6, 1], [-14, 2], [-3.6, 1], [6.8, 2], [17.2, 1], [27.6, 2], [39.4, 1]]) cont(x, 15.6, DRY, n); for (const [x, n] of [[-30, 1], [-19.6, 2], [-9, 1], [1.6, 2], [12.4, 1], [22.6, 2], [40, 2]]) cont(x, 20.2, DRY, n); for (const [x, n] of [[-43, 2], [-28, 2]]) cont(x, 28.6, DRY, n);
  cont(-46.6, 21, DRY, 1, { a: 1 }); cont(43.4, 26.4, DRY, 2, { a: 1 }); at(-40.4, 22.6, DRY, 2.4, 2.6, 5.2, C.white, P.metal, { cabin: 1, mat: 'metal' });
  sand(-40, 17.8, 0.9, 2.6, DRY); sand(-30.6, 17.9, 2.6, 0.9, DRY); sand(-9, 17.9, 2.6, 0.9, DRY); sand(12, 17.9, 2.6, 0.9, DRY); sand(35.6, 21.6, 0.9, 2.6, DRY); barrier(-24.6, 18, 1, DRY); barrier(1.6, 18, 1, DRY); barrier(23, 18, 1, DRY); crate(-35.4, 24.4, DRY); crate(-34.3, 24.5, DRY, 0.95); crate(-14.6, 20.4, DRY); crate(17.6, 20.2, DRY); crate(31.4, 21, DRY); drums(-24.4, 21.8, DRY); drums(7, 20.6, DRY); drums(38, 17.4, DRY); car(-34.4, 28.8, 1, C.teal, DRY); barrier(36.8, 28.6, 1, DRY); crate(30, 28.8, DRY);
  // ---- the cold rack: a steel gallery over the boxes, with stairs at both ends
  box(RACK.x0, RACK.x1, Y - 0.22, Y, RACK.z0, RACK.z1, C.steel, P.metal, { floor: 1, grate: 1, mat: 'metal' }); ramps.push({ x0: RACK.x0 - 9, x1: RACK.x0, z0: 24.2, z1: 26, y0: DRY, y1: Y, gang: 1 }); ramps.push({ x0: RACK.x1, x1: RACK.x1 + 9, z0: 24.2, z1: 26, y0: Y, y1: DRY, gang: 1 });
  for (const x of [-11.8, -2.3, 7, 16.3, 25.8]) for (const z of [RACK.z0 + 0.16, RACK.z1 - 0.16]) at(x, z, DRY, 0.32, Y - 0.22 - DRY, 0.32, 0x4d6a72, P.metal, { post: 1, mat: 'metal' }); const rl = (x0, x1, z) => box(x0, x1, Y, Y + 1.02, z, z + 0.06, C.steel, P.metal, { see: 1, rail: 1, mat: 'metal' }); rl(RACK.x0, RACK.x1, RACK.z1); for (const [a, b] of [[-12, -7], [-4.4, 4], [6.6, 14.6], [17.2, 26]]) box(a, b, Y, Y + 1.02, RACK.z0, RACK.z0 + 0.2, 0x4d6a72, P.metal, { board: 1, mat: 'metal' }); for (const [a, b] of [[-7, -4.4], [4, 6.6], [14.6, 17.2]]) rl(a, b, RACK.z0);
  for (const x of [-6.6, 2, 11.4, 21]) at(x, 25.8, DRY, 6.1, 2.6, 2.44, 0xd8d3c4, P.corr, { cont: 'x', cold: 1, mat: 'metal' }); for (const [x, z, a] of [[-7.6, 25.6, 0], [2.6, 25.4, 0], [12.2, 25.6, 0], [20.6, 25.4, 0]]) sand(x, z, a ? 2.6 : 0.9, a ? 0.9 : 2.4, Y); crate(-2.4, 26.8, Y); crate(7.2, 24, Y); crate(17, 26.8, Y); for (const x of [-10.4, 24]) at(x, 26.9, Y, 1.5, 1.7, 0.9, 0x59636a, P.metal, { chill: 1, mat: 'metal' });
  // ---- boxes that hang over the lane. Shot loose they fall, crush whoever stands below, and lie there as a wall
  const drops = [-24, -9, 5.6, 20].map((x, i) => at(x, Zm, HANG, 6.1, 2.6, 2.44, [0xd9962f, 0xb8452f, 0x2f6d8a, 0x3f7d58][i], P.corr, { hp: 24000, drop: 1, i, mat: 'metal' })); const fallen = drops.map((b) => box(b.x0, b.x1, WET, WET + 2.6, b.z0, b.z1, b.col, P.corr, { hp: 1e9, later: 1, i: b.i, mat: 'metal' }));
  // ---- light
  for (const x of [-42, -26, -10, 6, 22, 38]) lamps.push({ x, y: 7.4, z: 3.6, on: r.chance(0.75), kind: 'flood' }); for (const x of [-8, 2, 12, 22]) lamps.push({ x, y: 3.3, z: 23.6, on: true, kind: 'tube' }); for (const x of [-16, 2, 20, 31.5]) lamps.push({ x, y: 7, z: -6, on: true, kind: 'more' });
  signs.push({ x: -45, y: 3, z: 1, w: 0.1, h: 0.1, face: 1, text: ' ', col: C.white, on: false });
  const boxes = T.supply([[-45, 25.4, DRY], [-15.6, -1, DRY], [19.6, -2.8, DRY], [36.6, 25.2, DRY], [-3.4, -13.4, Y], [16.6, -13.4, Y], [9.6, 27, Y]]);
  return { id: 'port', tall: 2048, ...T, props: [], boxes, relays, gens: [], drops, fallen, start: { x: -47.2, z: 14.2, yaw: 1.78 }, upper: [], roof: Y,
    far: [[43, -1, DRY], [43, 9, WET], [43.4, 18, DRY], [30, 24, DRY]], west: [[-47, 0, DRY], [-47, 10, WET], [-46.6, 27, DRY]], stairs: [[-22.6, -12.4, Y], [31.4, -13.4, Y], [31.2, -5.2, Y]], exit: [43, 9, 0], quay: null, rain: [] };
}
