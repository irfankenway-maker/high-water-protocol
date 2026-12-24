// Where the sun stands in each place, its colour, and how far the evening has come. The size of the box of baked light.
const dir = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
export const SUNS = {
  block: { dir: dir(-0.62, 0.42, 0.66), col: [1, 0.74, 0.46], power: 4.6, dusk: 0 },
  stack: { dir: dir(0.72, 0.27, 0.64), col: [1, 0.5, 0.25], power: 5, dusk: 1 },
  lantern: { dir: dir(-0.8, 0.34, 0.3), col: [1, 0.56, 0.34], power: 4.4, dusk: 1 },
  port: { dir: dir(0.74, 0.4, 0.5), col: [1, 0.72, 0.46], power: 4.8, dusk: 0.45 },
  marina: { dir: dir(-0.5, 0.46, 0.74), col: [1, 0.78, 0.5], power: 5, dusk: 0.15 },
  moon: { dir: dir(-0.34, 0.62, 0.7), col: [0.45, 0.62, 1], power: 1.7, dusk: 0 },
  base: { dir: dir(0.2, 0.95, 0.24), col: [0, 0, 0], power: 0, dusk: 0, inside: 1 },
};
export const VOL = { size: [100, 12, 47], cell: [1, 0.95, 1], max: [2, 3] };
export const file = (map) => (map === 'block' ? 'data/light.bin' : `data/light-${map}.bin`);
