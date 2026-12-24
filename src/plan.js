// What every place is made of: heights, surface numbers, colours, and the small helpers that put things down. Only a plan (boxes, slopes, props), no drawing.
// Metres. x is east, z is south, y is up. The water stands at y = 0. Every place fits in the same box (EDGE), so the light box, the floor picture and the walking map are the same size everywhere.
export const DRY = 0.35, WET = -0.14, DECK = 0.5, UP = 3.85, EDGE = { x0: -52, x1: 47, z0: -15, z1: 31 };
// pattern numbers used by the surface shader
export const P = { plain: 0, concrete: 1, paint: 2, tile: 3, metal: 4, wood: 5, asphalt: 6, brick: 7, floor: 8, leaf: 9, sand: 10, grass: 11, rust: 12, cloth: 13, terrazzo: 14, corr: 15 };
export const C = { cream: 0xe9dcc3, teal: 0x2f8f8d, coral: 0xe0694c, white: 0xe8e6df, grey: 0x9a9c98, dark: 0x3c4348, concrete: 0xa9a59b, asphalt: 0x565a5c, steel: 0x87919a, army: 0x2b3036, amber: 0xf0a63a, wood: 0x9c6b41, sand: 0xb09a72, leaf: 0x4f7a34, tile: 0xb35d43, stone: 0xbdb6a6, blue: 0x3c6fa8, red: 0xb83a32, green: 0x3f7d58, yellow: 0xe4b63f };
export function plan() {
  const solids = [], ramps = [], decor = [], signs = [], lamps = [];
  // a box you can bump into. o: {pat, hp: breaks, kind: what it is made of for sound and splinters, deco: extra shapes, see: bullets pass, floor}
  const box = (x0, x1, y0, y1, z0, z1, col, pat = 1, o = {}) => { const b = { x0, x1, y0, y1, z0, z1, col, pat, id: solids.length, mat: 'stone', ...o }; solids.push(b); return b; };
  const at = (x, z, y, w, h, d, col, pat, o) => box(x - w / 2, x + w / 2, y, y + h, z - d / 2, z + d / 2, col, pat, o);
  const deco = (x0, x1, y0, y1, z0, z1, col, pat = 1, o = {}) => decor.push({ x0, x1, y0, y1, z0, z1, col, pat, ...o });
  const stoneTable = (x, z, y) => at(x, z, y, 1.15, 0.78, 1.15, C.stone, P.terrazzo, { table: 'round', mat: 'stone' });
  const sand = (x, z, w, d, y) => at(x, z, y, w, 1.02, d, C.sand, P.sand, { bags: 1, mat: 'sand' });
  const crate = (x, z, y, s = 1.05, h = s) => at(x, z, y, s, h, s, C.wood, P.wood, { hp: 26000, mat: 'wood', crate: 1 });
  const planter = (x, z, w, d, y = DRY) => at(x, z, y, w, 0.95, d, C.tile, P.brick, { planter: 1 });
  const car = (x, z, a, c, y = WET - 0.25) => at(x, z, y, a ? 4.3 : 1.85, 1.42, a ? 1.85 : 4.3, c, P.paint, { car: a ? 'x' : 'z', mat: 'metal' });
  const barrier = (x, z, a, y) => at(x, z, y, a ? 3 : 0.55, 0.98, a ? 0.55 : 3, C.white, P.concrete, { barrier: 1 });
  const drums = (x, z, y) => at(x, z, y, 1.5, 1.05, 1.5, 0x8a4b2c, P.rust, { barrels: 1, mat: 'metal' });
  const supply = (L) => L.map(([x, z, y]) => { at(x, z, y, 0.95, 0.5, 0.6, C.army, P.metal, { mat: 'metal', supply: 1 }); return { x, z, y, wait: 0 }; });
  const wall = (L) => { for (const [a, b, c, d] of L) box(a, b, -3, 12, c, d, 0, 0, { ghost: 1 }); }; // nobody walks past these
  return { solids, ramps, decor, signs, lamps, box, at, deco, stoneTable, sand, crate, planter, car, barrier, drums, supply, wall };
}
