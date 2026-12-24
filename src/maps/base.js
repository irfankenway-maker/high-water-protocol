// The command post: Tasek Lama station, sealed when the water came. One platform, a stranded train, a flooded track with your boat, and a firing range in the old staff tunnel.
import { plan, P, C, DECK } from '../plan.js';
export const H = { x0: -40, x1: 42, z0: -1, z1: 23, a: 5, b: 17, top: 4.7, split: 14 }; // the hall; the platform lies between a and b, the range begins at split
export function base() {
  const T = plan(), { lamps, box, at, crate } = T, Y = DECK, W = 0x8f9a98;
  // ---- floor, the two trenches, walls and roof
  box(H.x0, H.x1, -3, Y, H.a, H.b, 0x85827a, P.terrazzo, { floor: 1 }); box(H.x0, H.x1, -3, -0.9, H.z0, H.a, 0x4b4f4c, P.concrete, { floor: 1 }); box(H.x0, H.x1, -3, -0.9, H.b, H.z1, 0x4b4f4c, P.concrete, { floor: 1 });
  box(H.x0 - 1, H.x1 + 1, H.top, H.top + 1, H.z0 - 1, H.z1 + 1, 0x7e8482, P.concrete, { roof: 1 }); box(H.x0 - 1, H.x1 + 1, -3, H.top, H.z0 - 1, H.z0, W, P.tile, { hall: 1 }); box(H.x0 - 1, H.x1 + 1, -3, H.top, H.z1, H.z1 + 1, W, P.tile, { hall: 1 }); box(H.x0 - 1, H.x0, -3, H.top, H.z0, H.z1, W, P.concrete, { hall: 1 }); box(H.x1, H.x1 + 1, -3, H.top, H.z0, H.z1, W, P.concrete, { hall: 1 });
  // ---- the edge: glass gates like in every station here, with one open place for the boat
  const gate = (x0, x1, z) => box(x0, x1, Y, Y + 1.35, z - 0.06, z + 0.06, C.steel, P.metal, { see: 1, gate: 1, mat: 'glass' }); gate(H.x0, -23, H.a); gate(-18, H.split, H.a); gate(H.x0, H.split, H.b); T.wall([[-23, -18, H.a - 0.2, H.a]]);
  // ---- pillars
  for (const x of [-34, -26, -18, -10, -2, 6]) for (const z of [7, 15]) at(x, z, Y, 0.8, H.top - Y, 0.8, C.cream, P.tile, { post: 1 });
  // ---- the range: walls on both sides, a wall with a wide opening, a counter, sandbags at the end
  box(H.split, H.x1, Y, H.top, H.a, H.a + 0.3, 0x6c7472, P.concrete, { hall: 1 }); box(H.split, H.x1, Y, H.top, H.b - 0.3, H.b, 0x6c7472, P.concrete, { hall: 1 }); box(H.split, H.split + 0.35, Y, H.top, H.a + 0.3, 7.6, C.teal, P.paint, { jamb: 1 }); box(H.split, H.split + 0.35, Y, H.top, 14.4, H.b - 0.3, C.teal, P.paint, { jamb: 1 }); box(H.split, H.split + 0.35, 3.3, H.top, 7.6, 14.4, C.teal, P.paint, { jamb: 1 });
  box(18.4, 19.1, Y, Y + 1.02, 6.2, 9, C.dark, P.metal, { counter: 1 }); box(18.4, 19.1, Y, Y + 1.02, 9.9, 12.1, C.dark, P.metal, { counter: 1 }); box(18.4, 19.1, Y, Y + 1.02, 13, 15.8, C.dark, P.metal, { counter: 1 }); T.wall([[19.05, 19.3, 5, 17]]);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) at(41.2, 6.8 + i * 2.8, Y + k * 1.02, 1.1, 1.02, 2.8, C.sand, P.sand, { bags: 1, mat: 'sand' });
  // ---- things to bump into
  at(-8, 11, Y, 3.8, 0.92, 2.3, C.dark, P.metal, { war: 1 }); at(-8, 6.1, Y, 5.6, 2.6, 0.5, C.army, P.metal, { screens: 1 }); at(-4.2, 13.6, Y, 1.6, 0.76, 0.75, C.wood, P.wood, { desk: 1 });
  at(-39.4, 11, Y, 0.6, 2.6, 6.4, C.dark, P.metal, { rack: 1 }); at(-31, 11, Y, 3.4, 0.95, 1.3, C.wood, P.wood, { bench: 1 }); for (let i = 0; i < 5; i++) at(-30.4 + i * 0.66, 16.2, Y, 0.64, 2.05, 0.56, C.teal, P.metal, { locker: 1 }); crate(-37.6, 15.8, Y); crate(-36.5, 15.9, Y, 0.95); crate(-37.4, 6.1, Y); at(-22.6, 16.1, Y, 1, 2.2, 0.35, C.steel, P.metal, { mirror: 1 });
  at(3, 15.9, Y, 2.1, 1.75, 0.95, C.steel, P.metal, { bunk: 1 }); at(9.4, 15.9, Y, 2.1, 1.75, 0.95, C.steel, P.metal, { bunk: 1 }); at(9.2, 6.3, Y, 3.2, 0.9, 0.7, C.wood, P.wood, { kitchen: 1 }); T.stoneTable(8.6, 10.6, Y); T.planter(1.6, 6.2, 2.6, 0.8, Y); T.planter(-14.6, 16.1, 3.4, 0.8, Y);
  box(-33, 9, -0.6, 3.4, 18, 21, C.white, P.metal, { train: 1, mat: 'metal' });
  // ---- light: two rows over the platform, one in each trench, spots over the range
  for (let i = 0; i < 11; i++) for (const z of [9, 13]) { const x = -37.5 + i * 4.8, on = !(i === 4 && z === 13) && !(i === 9 && z === 9); lamps.push({ x, y: H.top - 0.12, z, on, kind: 'tube' }); }
  for (const x of [-36, -28, -20, -12, -4, 4, 11]) { lamps.push({ x, y: 3.7, z: 0.5, on: x !== -4, kind: 'tube' }, { x: x + 2, y: 3, z: 2.2, on: true, kind: 'more' }, { x, y: 3.9, z: 17.5, on: true, kind: 'more' }); } for (const x of [22, 27, 32, 37, 40]) for (const z of [8, 14]) { lamps.push({ x, y: H.top - 0.12, z, on: true, kind: 'tube' }, { x: x - 1.5, y: 3.4, z, on: true, kind: 'more' }); } for (const x of [-28, -16, -4, 6]) lamps.push({ x, y: 2.2, z: 17.6, on: true, kind: 'more' }); for (const [x, z] of [[-8, 11], [-31, 11], [-38, 9], [-38, 11], [-38, 13], [8.6, 10.6]]) lamps.push({ x, y: 3.1, z, on: true, kind: 'more' });
  const boxes = T.supply([[16.2, 6.2, Y]]);
  return { id: 'base', ...T, props: [], boxes, relays: [], gens: [], start: { x: -16, z: 11, yaw: Math.PI / 2 }, upper: [], roof: 99, far: [[-8, 13.6, Y]], stairs: [], exit: [-20, 6, Y], quay: null, inside: 1, tall: 2048, rain: [],
    spots: [{ k: 'war', x: -8, z: 11, r: 3.1, what: 'open the war map' }, { k: 'arm', x: -38.6, z: 11, r: 3.4, what: 'open the armoury' }, { k: 'bench', x: -31, z: 11, r: 2.5, what: 'choose your gadgets' }, { k: 'look', x: -22.6, z: 15.8, r: 2, what: 'change your looks' }],
    seats: { mei: [-5.2, 11.9, -Math.PI / 2 + 0.2], dev: [-31.2, 9.5, 0.1] }, targets: [[27, 8, 0], [27.6, 13.4, 0], [32, 10.8, 2.4], [36.5, 7.4, 0], [37.5, 13.6, 0]], range: H.split };
}
