// Lantern Street: a street of old shophouses in flooded Chinatown. The road is under water, the covered walks on both sides are not. Tide raiders live here now.
import { rng } from '../util.js';
import { plan, P, C, DRY, WET, UP } from '../plan.js';
export const X0 = -46, W = 6, N = 15, KERB = [2, 16], FRONT = [-0.6, 18.6], BACK = [-13.4, 30], EAVE = 10.6; // houses are six metres wide; the road lies between the kerbs
export const unit = (i) => X0 + i * W;
// What each house is on the ground: '' closed, 'shop' open to walk through, 'tea' part of the tea house, 'court' the temple's yard
export const NORTH = ['', '', '', 'shop', 'shop', '', '', 'tea', 'tea', 'tea', 'tea', '', '', '', ''], SOUTH = ['', '', '', '', 'court', 'court', '', '', '', '', 'shop', 'shop', 'shop', '', ''];
export const TERR = { n: [-4, 20], s: [8, 32] }; // where the upper storey is open to the sky
export const BRIDGE = { x0: 9.4, x1: 12.4 };
export const PASTEL = [0xe9b9a0, 0x8fc0b5, 0xecd9a6, 0xd98f86, 0x9db9cf, 0xf0e4cf, 0xb9c78e, 0xe7a765, 0xc9a7bf, 0x7fb0a8];
export function lantern() {
  const T = plan(), { ramps, lamps, signs, box, at, sand, crate, planter, car, barrier, drums } = T, r = rng(53);
  // ---- ground: the road ankle-deep, the walks and houses dry
  box(-50, 46, -3, WET, KERB[0], KERB[1], C.asphalt, P.asphalt, { floor: 1 }); box(-50, 46, -3, DRY, -15, KERB[0], 0xb0705a, P.floor, { floor: 1 }); box(-50, 46, -3, DRY, KERB[1], 31, 0xb0705a, P.floor, { floor: 1 });
  T.wall([[-50.4, -50, -15, 31], [46, 46.4, -15, 31]]);
  // ---- the ceilings, which are also the floors of the upper storeys. Holes for the two stairs
  const S1 = { x0: -3.3, x1: -1, z0: -11.6, z1: -2.6 }, S2 = { x0: 28.9, x1: 31.2, z0: 19.6, z1: 28.6 }, slab = (a, b, c, d) => box(a, b, UP - 0.32, UP, c, d, C.concrete, P.concrete, { floor: 1, slab: 1 });
  slab(-46, S1.x0, -14, KERB[0]); slab(S1.x1, 44, -14, KERB[0]); slab(S1.x0, S1.x1, -14, S1.z0); slab(S1.x0, S1.x1, S1.z1, KERB[0]);
  slab(-46, -22, KERB[1], 30.4); slab(-22, -10, 25.4, 30.4); slab(-10, S2.x0, KERB[1], 30.4); slab(S2.x1, 44, KERB[1], 30.4); slab(S2.x0, S2.x1, KERB[1], S2.z0); slab(S2.x0, S2.x1, S2.z1, 30.4);
  ramps.push({ ...S1, y0: UP, y1: DRY, axis: 'z' }); ramps.push({ ...S2, y0: DRY, y1: UP, axis: 'z' });
  for (let i = 0; i < 6; i++) { const w = 1.5, a = i / 6; box(S1.x1, S1.x1 + 0.12, DRY, UP - (UP - DRY) * a + 0.1, S1.z0 + i * w, S1.z0 + (i + 1) * w, C.cream, P.paint, { stairwall: 1 }); box(S2.x0 - 0.12, S2.x0, DRY, DRY + (UP - DRY) * ((i + 1) / 6) + 0.1, S2.z0 + i * w, S2.z0 + (i + 1) * w, C.cream, P.paint, { stairwall: 1 }); }
  // ---- the houses
  const row = (K, s) => {
    const f = s ? FRONT[1] : FRONT[0], b = s ? BACK[1] : BACK[0], lo = Math.min(f, b), hi = Math.max(f, b), px = s ? KERB[1] + 0.4 : KERB[0] - 0.4, [t0, t1] = s ? TERR.s : TERR.n;
    for (let i = 0; i < N; i++) { const a = unit(i), e = a + W, k = K[i], col = PASTEL[(i * 3 + (s ? 5 : 0)) % PASTEL.length]; if (!k) box(a, e, DRY, UP - 0.32, lo, hi, col, P.paint, { house: s ? 2 : 1, i }); }
    for (let i = 0; i <= N; i++) { const x = unit(i), c = K[i - 1], d = K[i]; if (!(c === 'court' && d === 'court')) at(x + (i ? i === N ? -0.25 : 0 : 0.25), px, DRY, 0.5, UP - 0.32 - DRY, 0.5, C.white, P.paint, { pillar: 1, post: 1 }); if (c && d && c !== 'court' && d !== 'court') { box(x - 0.12, x + 0.12, DRY, UP - 0.32, s ? 22.6 : -6.2, s ? 25 : -3.8, C.cream, P.paint, { party: 1 }); at(x, s ? 28.2 : -12.2, DRY, 0.24, UP - 0.32 - DRY, 2.6, C.cream, P.paint, { party: 1 }); } else if ((c === 'court') !== (d === 'court') && !(c && d)) box(x - 0.15, x + 0.15, DRY, UP - 0.32, FRONT[1], b, C.coral, P.paint, { party: 1 }); }
    let i = 0; while (i < N) { if (!K[i] || K[i] === 'court') { i++; continue; } let j = i; while (j < N && K[j] && K[j] !== 'court') j++; const a = unit(i), e = unit(j); box(a, e, DRY, UP - 0.32, s ? b : b - 0.3, s ? b + 0.3 : b, C.cream, P.paint, { back: 1 }); i = j; }
    // upper storeys stand everywhere but over the terraces and the yard
    const up = (a, e) => box(a, e, UP, EAVE, s ? KERB[1] + 0.1 : -14, s ? 30.4 : KERB[0] - 0.1, C.cream, P.paint, { upper: s ? 2 : 1 }); if (s) { up(-46, -22); up(-10, t0); up(t1, 44); } else { up(-46, t0); up(t1, 44); }
    for (const [a, e] of s ? [[t0, BRIDGE.x0 - 0.1], [BRIDGE.x1 + 0.1, t1]] : [[t0, BRIDGE.x0 - 0.1], [BRIDGE.x1 + 0.1, t1]]) box(a, e, UP, UP + 1.02, s ? KERB[1] : KERB[0] - 0.26, s ? KERB[1] + 0.26 : KERB[0], C.cream, P.paint, { parapet: 1, green: 1 }); box(t0, t1, UP, UP + 1.02, s ? 30.14 : -14, s ? 30.4 : -13.74, C.cream, P.paint, { parapet: 1 });
  }; row(NORTH, 0); row(SOUTH, 1);
  // the yard's own walls at the back and the small temple
  box(-22, -10, DRY, UP - 0.32, 29.6, 30, C.coral, P.paint, { back: 1 }); at(-16, 27.7, DRY, 5.6, 1.15, 1.2, 0x8f2f25, P.wood, { altar: 1, mat: 'wood' }); for (const x of [-20.2, -11.8]) at(x, 25.8, DRY, 0.55, UP - 0.32 - DRY, 0.55, 0xa8342a, P.paint, { pillar: 1, red: 1 }); at(-16, 21.6, DRY, 1.35, 1.15, 1.35, 0x6d5a34, P.metal, { urn: 1, mat: 'metal' }); for (const x of [-19.3, -12.7]) at(x, 18.4, DRY, 0.95, 1.55, 1.2, C.stone, P.concrete, { lion: x < -16 ? 1 : -1 }); planter(-20.4, 23, 1.2, 2.6); planter(-11.6, 23, 1.2, 2.6);
  // ---- the lantern bridge, planks on bamboo
  box(BRIDGE.x0, BRIDGE.x1, UP - 0.2, UP, KERB[0], KERB[1], C.wood, P.wood, { floor: 1, planks: 1, mat: 'wood' }); for (const x of [BRIDGE.x0 - 0.06, BRIDGE.x1]) box(x, x + 0.06, UP, UP + 1.02, KERB[0], KERB[1], C.wood, P.wood, { see: 1, rope: 1, mat: 'wood' }); for (const z of [5.6, 12.4]) for (const x of [BRIDGE.x0 + 0.1, BRIDGE.x1 - 0.1]) at(x, z, WET, 0.3, UP - 0.2 - WET, 0.3, C.wood, P.wood, { bamboo: 1, mat: 'wood' });
  // ---- on the road: the night market, boats that got stuck, what people left behind
  const stall = (x, z, i, a = 0) => at(x, z, WET, a ? 1.2 : 2.7, 1.2, a ? 2.7 : 1.2, [C.red, C.teal, C.yellow, C.blue][i % 4], P.wood, { hp: 42000, mat: 'wood', mstall: 1, i, turn: a }); [[-31, 6.2], [-24.6, 11.6], [-18.6, 6.4], [-5.2, 11.8], [1.4, 6], [16.2, 11.4], [22.6, 6.2], [30.4, 11.8]].forEach(([x, z], i) => stall(x, z, i, i === 3 || i === 6 ? 1 : 0));
  const sampan = (x, z, a, c) => at(x, z, WET - 0.1, a ? 5 : 1.6, 1.12, a ? 1.6 : 5, c, P.wood, { sampan: a ? 'x' : 'z', mat: 'wood' }); sampan(-36.8, 11.6, 0, C.teal); sampan(-12, 8.4, 1, C.coral); sampan(5.8, 11.2, 0, C.blue); sampan(26.8, 9.4, 1, C.green); sampan(38.4, 5.4, 0, C.red);
  car(-27.2, 14.6, 1, C.white); car(18.8, 3.6, 1, C.teal); car(35, 14.4, 1, C.yellow); sand(-41.4, 7.6, 0.9, 3, WET); sand(-31.4, 11.4, 0.9, 2.6, WET); sand(-7.4, 5, 0.9, 2.6, WET); sand(13.6, 6, 0.9, 2.8, WET); sand(33.4, 8.4, 0.9, 2.8, WET); barrier(-21.6, 3.2, 1, WET); barrier(-1.8, 14.2, 1, WET); barrier(23.4, 14, 0, WET); drums(-15.6, 13.2, WET); drums(9, 3.6, WET); drums(31, 4, WET); crate(-34.4, 3, WET); crate(-34.3, 14.7, WET); crate(20.2, 8.6, WET); crate(21.3, 8.7, WET, 0.95); crate(-2.2, 9, WET); crate(39.6, 11.2, WET);
  // ---- inside: the provision shop, the tea house, the medicine hall
  const shelf = (x, z, w, d, y = DRY, h = 2.1, o = {}) => at(x, z, y, w, h, d, 0x7a4f30, P.wood, { shelf: 1, mat: 'wood', ...o }); shelf(-25, -4.6, 2.8, 0.7); shelf(-19, -4.6, 2.8, 0.7); shelf(-25, -8.4, 0.7, 2.4); crate(-20, -8.6, DRY); crate(-20.1, -9.7, DRY, 0.95); crate(-17.2, -2, DRY); sand(-22, -1.6, 2.6, 0.85, DRY);
  for (const [x, z] of [[4.2, -3.2], [4.6, -8.6], [7.6, -6], [11, -3], [11, -8.8], [15.6, -2.8], [16.4, -6.4]]) T.stoneTable(x, z, DRY); at(15.4, -10.4, DRY, 5.4, 1.1, 0.8, 0x7a4f30, P.wood, { bar: 1, mat: 'wood' }); sand(-1.8 + 3, -1.4, 2.4, 0.8, DRY); crate(18.6, -8.8, DRY); drums(7.4, -11.6, DRY);
  shelf(17, 22, 2.6, 0.7); shelf(23, 22, 2.6, 0.7); shelf(17, 26.4, 2.6, 0.7); shelf(23.4, 26.6, 2.6, 0.7); crate(27.4, 27, DRY); crate(26.9, 21.4, DRY); sand(20.2, 19.5, 2.6, 0.85, DRY); at(20.2, 24.2, DRY, 2.6, 1.1, 0.8, 0x7a4f30, P.wood, { bar: 1, mat: 'wood' });
  // the two wheels that shut the flood gates
  const wheel = (x, z, f) => { at(x, z, DRY, 1.5, 1.5, 0.6, C.steel, P.metal, { wheel: 1, f, mat: 'metal' }); return { x, z: z + f * 1, y: DRY, f, wx: x, wz: z }; }, relays = [wheel(-22, -12.6, 1), wheel(40.6, 17.8, -1)];
  // ---- the terraces: tables, water tanks, washing, the medicine chest
  const Y = UP, tank = (x, z) => at(x, z, Y, 1.7, 1.75, 1.7, 0x3f7fa8, P.metal, { tank: 1, mat: 'metal' }); tank(1.6, -11.6); tank(18.2, -11.8); tank(10.6, 28.4); for (const [x, z] of [[2.6, -2.2], [6.6, -4.6], [15.8, -2.4], [17.4, -6]]) T.stoneTable(x, z, Y); sand(0.4, -5.4, 0.9, 2.8, Y); sand(7.4, -8.4, 2.8, 0.9, Y); sand(13.4, -5.6, 0.9, 2.8, Y); sand(14, 18.6, 0.9, 2.6, Y); sand(17.6, 22, 2.8, 0.9, Y); sand(24.4, 19.2, 0.9, 2.6, Y); sand(12.4, 23.4, 0.9, 2.8, Y); planter(10.6, -11, 3.4, 1.1, Y); planter(5, 0.4, 2.8, 1, Y); planter(16.4, 0.4, 2.8, 1, Y); planter(20.4, 17.4, 3, 1, Y); planter(27.4, 24.4, 1.1, 3.2, Y); crate(-2.2, -0.2, Y); crate(19, 0, Y); crate(9.4, 18, Y); crate(26.6, 17.6, Y); crate(26.5, 18.7, Y, 0.95); crate(16, 28.6, Y);
  const chest = at(22, 28.6, Y, 3.4, 1.9, 0.8, 0x8f2f25, P.wood, { chest: 1, mat: 'wood' });
  // three great signs over the road. Shot down, they fall on whoever stands below
  const drops = [[-9, 9], [18, 8.6], [31, 9]].map(([x, z], i) => { const b = at(x, z, 4.9, 0.42, 1.5, 3.6, [C.red, C.teal, C.amber][i], P.metal, { hp: 21000, drop: 1, i, mat: 'metal' }); return b; });
  // ---- light: lanterns in the walks, bulbs in the shops
  for (let i = 0; i < N; i++) { if (NORTH[i] || i % 2 === 0) lamps.push({ x: unit(i) + 3, y: 2.95, z: 0.6, on: r.chance(0.85), kind: 'more' }); if (SOUTH[i] !== 'court' && (SOUTH[i] || i % 2)) lamps.push({ x: unit(i) + 3, y: 2.95, z: 17.4, on: r.chance(0.85), kind: 'more' }); }
  for (const [x, z] of [[-25, -6.4], [-19, -10], [2, -7], [8, -8], [14, -7], [17, 24.4], [23, 24.4], [28, 24]]) lamps.push({ x, y: 2.75, z, on: true, kind: 'warm' }); for (const x of [-38, -26, -14, 0, 24, 36]) lamps.push({ x, y: 5.4, z: 9, on: true, kind: 'more' }); for (const [x, z] of [[-18.6, 27], [-13.4, 27]]) lamps.push({ x, y: 2.8, z, on: true, kind: 'more' }); for (const [x, y, z] of [[4, 6, -6], [14, 6, -6], [16, 6, 23], [26, 6, 23]]) lamps.push({ x, y, z, on: true, kind: 'more' });
  signs.push({ x: -45, y: 3, z: 1, w: 0.1, h: 0.1, face: 1, text: ' ', col: C.white, on: false });
  const boxes = T.supply([[-43.6, 1, DRY], [-17.4, -11.6, DRY], [9.4, -12, DRY], [15.2, 28.6, DRY], [4.4, -11.8, Y], [30.8, 17.4, Y], [-28.6, 17.6, DRY]]);
  return { id: 'lantern', tall: 2048, ...T, props: [], boxes, relays, gens: [], drops, chest, start: { x: -47.4, z: 9.6, yaw: Math.PI / 2 }, upper: [], roof: Y,
    far: [[43.6, 5, WET], [44, 9, WET], [43.4, 13, WET]], west: [[-48.4, 5, WET], [-48.6, 9, WET], [-48.2, 13, WET]], stairs: [[-3, -12.6, Y], [30, 29.4, Y], [18.6, -13, Y]], exit: [44, 9, 0], quay: null, rain: [[-46, 44, -14, 2], [-46, -22, 16, 30.4], [-10, 44, 16, 30.4]] };
}
