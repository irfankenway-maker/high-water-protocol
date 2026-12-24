// Where the sun stands, and the flats above the part you can reach (only light and drawing need them).
import { UP } from './level.js';
const d = [-0.62, 0.42, 0.66], l = Math.hypot(...d);
export const SUN = { dir: d.map((v) => v / l), col: [1, 0.74, 0.46], power: 4.6 };
export const UPPER = [{ x0: -43, x1: 43, y0: UP + 2.5, y1: 34, z0: -15, z1: -1.5, col: 0xd8cbb2, pat: 2 }];
export const VOL = { size: [100, 12, 47], cell: [1, 0.95, 1], max: [2, 3] };
