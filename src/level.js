// Block 217: one HDB block, its flooded car park and hawker centre.
import { rng } from './util.js';
import { plan, P, C, DRY, WET, DECK, UP } from './plan.js';
export * from './plan.js';
export function block() {
  const T = plan(), { solids, ramps, decor, signs, lamps, box, at, deco, stoneTable, sand, crate, planter, car, barrier } = T, props = [], r = rng(41);
  // ---- ground: a dry court, a sunken car park and the raised void deck
  box(-46, -4, -3, WET, 11, 29, C.asphalt, P.asphalt, { floor: 1 }); box(-4, 46, -3, DRY, 11, 29, C.stone, P.concrete, { floor: 1 }); box(-46, 46, -3, DRY, -3, 11, C.stone, P.concrete, { floor: 1 });
  box(-46, 46, -3, DECK, -15, -3, C.concrete, P.terrazzo, { floor: 1 }); box(-52, -46, -3, DRY, -8, 4, C.stone, P.concrete, { floor: 1 });
  box(-4.35, -4, WET, DRY + 0.02, 11, 29, C.yellow, P.concrete, { floor: 1 }); // painted kerb
  box(-46, -34, -3, DRY - 0.05, 26.5, 31, C.wood, P.wood, { floor: 1, mat: 'wood' }); // the jetty
  // the edges: nobody walks into deep water
  for (const [a, b, c, d] of [[-46.4, -46, 4, 31], [46, 46.4, -15, 29], [-46, -34, 31, 31.4], [-34, 46, 29, 29.4], [-52.4, -52, -8, 4], [-52, -46, 4, 4.4], [-52, -46, -8.4, -8], [-46.4, -46, -15, -8]]) box(a, b, -3, 12, c, d, 0, 0, { ghost: 1 });
  // ---- the block. Void deck: pillars, lift cores, a roof
  const F = 2.85, floors = 12;
  for (let x = -42; x <= 42; x += 6) for (const z of [-3.6, -13.9]) at(x, z, DECK, 0.6, 3.05, 0.6, C.cream, P.paint, { pillar: 1 });
  for (let x = -39; x <= 39; x += 6) if (Math.abs(Math.abs(x) - 17) > 4 && Math.abs(x) > 4) at(x, -8.8, DECK, 0.5, 3.05, 0.9, C.teal, P.paint, { pillar: 1 });
  for (const s of [-1, 1]) { box(s * 17 - 3, s * 17 + 3, DECK, 3.55, -12, -6.4, C.cream, P.paint); for (const k of [-1, 1]) deco(s * 17 + k * 1.3 - 0.55, s * 17 + k * 1.3 + 0.55, DECK, DECK + 2.15, -6.45, -6.36, C.steel, P.metal, { emit: 0 }); deco(s * 17 - 0.16, s * 17 + 0.16, 1.5, 1.85, -6.45, -6.34, C.amber, P.plain); }
  box(-43, 43, DECK, 3.55, -15, -14.6, C.cream, P.paint, { back: 1 });
  box(-43, 43, 3.55, UP, -15, -1.5, C.concrete, P.concrete, { floor: 1 }); // first storey floor, with the open corridor along the front
  for (let i = 0; i < 14; i++) { const x = -39 + i * 6; if (i % 2 === 0) lamps.push({ x, y: 3.46, z: -6, on: r.chance(0.8), kind: 'tube' }); if (i % 3 === 0) lamps.push({ x, y: 3.46, z: -11, on: r.chance(0.6), kind: 'tube' }); }
  // corridor walls and parapet of the first storey (you can walk here)
  box(-43, 43, UP, UP + 2.5, -4.2, -4, C.cream, P.paint, { back: 1 });
  const gaps = [-24, 0, 24]; let px = -42.6; for (const g of [...gaps, 99]) { const e = Math.min(g - 1.1, 42.6); box(px, e, UP, UP + 1.02, -1.7, -1.5, C.coral, P.paint, { parapet: 1 }); px = g + 1.1; if (g < 99) box(g - 1.1, g + 1.1, UP, UP + 1.02, -1.62, -1.56, C.steel, P.metal, { see: 1, rail: 1, mat: 'metal' }); }
  for (const x of [-33, -14, 10, 30]) at(x, -3.2, UP, 1, 1.15, 0.7, [C.blue, C.green, C.wood, C.white][Math.abs(x) % 4], P.wood, { mat: 'wood', cupboard: 1 }); // shoe cupboards and pots
  // stair towers at both ends
  for (const s of [-1, 1]) { const x0 = s < 0 ? -50 : 36.4, x1 = s < 0 ? -43 : 43; if (s < 0) { ramps.push({ x0, x1, z0: -3.7, z1: -1.7, y0: DRY, y1: UP }); box(x0, x1, DRY, 1.4, -1.7, -1.5, C.cream, P.paint, { stairwall: 1 }); box(x0 + 3, x1, DRY, 3.2, -4, -3.7, C.cream, P.paint, { back: 1 }); } }
  ramps.push({ x0: 43, x1: 46, z0: -3.7, z1: -1.7, y0: UP, y1: UP }); // landing
  ramps.push({ x0: 43.6, x1: 45.8, z0: -1.7, z1: 5.3, y0: UP, y1: DRY, axis: 'z' }); box(43.3, 43.6, DRY, 1.5, -1.5, 5.3, C.cream, P.paint, { stairwall: 1 }); box(43, 46, 3.55, UP - 0.01, -4, -1.7, C.concrete, P.concrete, { floor: 1 }); box(45.8, 46, DRY, UP + 1, -4, 5.3, C.cream, P.paint, { back: 1 });
  // ---- void deck furniture
  for (const [x, z] of [[-36, -7], [-30.5, -11], [-9.5, -5.7], [8.5, -11], [27, -6.5], [36, -10.5]]) stoneTable(x, z, DECK);
  box(-28.5, -24.5, DECK, 2.2, -13, -12.5, C.steel, P.metal, { mat: 'metal', mail: 1 }); box(24.5, 28.5, DECK, 2.2, -13, -12.5, C.steel, P.metal, { mat: 'metal', mail: 1 });
  sand(-5.5, -7.5, 0.9, 3.2, DECK); sand(5.5, -7.5, 0.9, 3.2, DECK); sand(0, -4.6, 3.4, 0.85, DECK); sand(-12, -2.2, 3.2, 0.85, DRY); sand(12, -2.2, 3.2, 0.85, DRY);
  const pump = at(0, -10.5, DECK, 3.2, 1.55, 1.7, C.teal, P.metal, { mat: 'metal', pump: 1 });
  crate(-22, -5, DECK); crate(-22.1, -6.2, DECK, 1); crate(22, -5.2, DECK); crate(11, -8, DECK); crate(-11.5, -11.5, DECK);
  // ---- the court between block and hawker centre
  planter(-28, 4.6, 5, 1.3); planter(-18, 4.6, 5, 1.3); planter(22, 3.2, 5.2, 1.3); planter(32, 3.2, 5.2, 1.3); planter(2, 4.8, 1.5, 4.4); planter(-8.5, 8.7, 4, 1.3);
  at(-37, 6.4, DRY, 2.6, 2.6, 6, C.blue, P.corr, { mat: 'metal', container: 1 }); // shipping container
  box(-3.4, -0.6, DRY, 2.9, 9.4, 10.4, C.white, P.tile, { mat: 'tile', arch: 1 });
  // playground: a mosaic hill with a slide
  at(-13.5, 7.4, DRY, 3, 1.25, 2.4, C.coral, P.tile, { mat: 'tile', play: 1 });
  // ---- the car park, ankle deep
  car(-40, 17.5, 0, C.white); car(-31.5, 15.5, 0, C.red); car(-28.8, 24.2, 1, C.yellow); car(-22, 17, 0, C.blue); car(-14.8, 22.6, 1, C.grey); car(-9.2, 15.4, 0, C.green);
  barrier(-36, 22.6, 1, WET); barrier(-34.8, 13, 1, WET); barrier(-25.6, 20.5, 0, WET); barrier(-18.4, 20.4, 0, WET); barrier(-18, 13.2, 1, WET); barrier(-10.5, 26, 1, WET); barrier(-24.5, 13, 1, WET);
  at(-5.8, 20.5, WET, 1.5, 1.05, 1.5, C.rust || 0x8a4b2c, P.rust, { barrels: 1, mat: 'metal' });
  // ---- the hawker centre
  const H = { x0: 6, x1: 41, z0: 9.5, z1: 27.5 }; for (let x = H.x0 + 1; x <= H.x1; x += 8.25) for (const z of [H.z0 + 0.6, 18.5, H.z1 - 0.6]) at(x, z, DRY, 0.5, 4.6, 0.5, C.white, P.paint, { pillar: 1 });
  deco(H.x0 - 1.2, H.x1 + 1.2, 4.95, 5.15, H.z0 - 1, H.z1 + 1, C.white, P.corr, { roof: 1 });
  const NAMES = ['CHICKEN RICE', 'LAKSA', 'KOPI & TEH', 'SATAY', 'ROTI PRATA', 'FISH SOUP', 'NASI LEMAK', 'SUGARCANE'], COL = [C.coral, C.teal, C.yellow, C.green, C.red, C.blue, C.amber, C.green];
  const stall = (x, z, dir, i) => { // counter in front, thin walls that break, a sign above
    const w = 3.7, z1 = z + dir * 1.6; at(x, z, DRY, w, 1.08, 0.7, C.steel, P.metal, { mat: 'metal', counter: 1 }); at(x, z + dir * 0.02, DRY + 1.08, w - 0.4, 0.62, 0.12, 0xbfe6ea, P.plain, { hp: 5000, mat: 'glass', glass: 1, see: 1 });
    for (const s of [-1, 1]) { const X = x + s * (w / 2 + 0.17); if (s < 0 || i % 4 === 3) box(X - 0.06, X + 0.06, DRY, 2.75, Math.min(z - dir * 0.3, z1 + dir * 1.2), Math.max(z - dir * 0.3, z1 + dir * 1.2), COL[i % 8], P.wood, { hp: 30000, mat: 'wood', panel: 1 }); }
    deco(x - w / 2, x + w / 2, 2.75, 3.45, z - 0.12, z + 0.12, COL[i % 8], P.paint); signs.push({ x, y: 3.1, z: z - dir * 0.14, w: w - 0.2, h: 0.62, face: -dir, text: NAMES[i % 8], col: COL[i % 8], on: i % 3 !== 1 }); lamps.push({ x, y: 2.7, z: z + dir * 0.9, on: i % 3 !== 1, kind: 'warm' }); };
  for (let i = 0; i < 4; i++) stall(11 + i * 8.25 - (i ? 1.2 : 0), 24.6, 1, i); for (let i = 0; i < 3; i++) stall(14.8 + i * 8.25, 12.4, -1, i + 4);
  const table = (x, z) => { at(x, z, DRY, 1.25, 0.8, 1.25, C.amber, P.plain, { hp: 15000, mat: 'wood', table: 'hawker' }); };
  for (const [x, z] of [[10, 15.6], [10, 20.4], [15.2, 17.2], [15.2, 21.2], [19.6, 15.6], [20.4, 20], [25, 17.4], [25.4, 21.4], [30, 15.8], [30, 20.2], [35, 17.6], [35, 21.4]]) table(x, z);
  crate(6.6, 14.2, DRY); crate(38.8, 13.2, DRY); crate(38.9, 14.4, DRY, 0.95); sand(5, 18.8, 0.9, 3.2, DRY); sand(22.8, 18.9, 0.9, 2.6, DRY); sand(38.6, 19.6, 0.9, 3, DRY); sand(16, 8, 3.2, 0.85, DRY); sand(27, 8, 3.2, 0.85, DRY);
  // quay on the east side, for boats
  crate(43.6, 11, DRY); barrier(42.6, 8, 1, DRY); barrier(42.6, 24, 1, DRY);
  const boxes = [[2.9, -9.2, DECK], [-30.4, 7, DRY], [22.8, 16.7, DRY], [-16.8, 12.4, WET]].map(([x, z, y]) => { at(x, z, y, 0.95, 0.5, 0.6, C.army, P.metal, { mat: 'metal', supply: 1 }); return { x, z, y, wait: 0 }; });
  return { id: 'block', upper: [{ x0: -43, x1: 43, y0: UP + 2.5, y1: 34, z0: -15, z1: -1.5, col: 0xd8cbb2, pat: 2 }], boxes, solids, ramps, decor, signs, lamps, props, pump, F, floors, H, start: { x: -40, z: 29.2, yaw: Math.PI * 0.86 },
    far: [[44, 20, DRY], [44.6, 9.5, DRY], [40, 26.5, DRY]], stairs: [[-41.5, -2.7, UP], [41, -2.7, UP]], exit: [44, 20, 0], quay: { from: [86, 52], to: [48.6, 17], land: [45.4, 15, DRY] }, rain: [[-43, 43, -15, -1.4], [4.8, 42.2, 8.2, 28.8], [-32.8, -27.2, 7.2, 10.4]] };
}
