// Which controller button does what. Every button has one job, so giving a job another button swaps the two.
import { save, store } from './save.js';
import { B } from './pad.js';
export const JOBS = [['fire', 'Fire', B.RT], ['aim', 'Aim', B.LT], ['cover', 'Take cover. Hold: run to the marked cover', B.A], ['vault', 'Climb over', B.B], ['reload', 'Reload. Hold: use, help up, wear a find', B.X], ['swap', 'Next gun. Hold: your special weapon', B.Y], ['g1', 'First gadget', B.LB], ['g2', 'Second gadget', B.RB], ['heal', 'Armour kit', B.UP], ['sprint', 'Run', B.L3], ['side', 'Other shoulder', B.R3], ['gun1', 'Rifle', B.LEFT], ['gun2', 'Shotgun', B.DOWN], ['gun3', 'Marksman rifle', B.RIGHT], ['squad', 'Squad. Tap: focus or come back. Hold: orders', B.VIEW]];
const DECK = !!globalThis.window?.deck; export const NAMES = ['A', 'B', 'X', 'Y', ...(DECK ? ['L1', 'R1', 'L2', 'R2'] : ['LB', 'RB', 'LT', 'RT']), 'View', 'Menu', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right'];
const base = () => Object.fromEntries(JOBS.map(([k, , b]) => [k, b])), sane = (q) => { const L = base(); for (const k in L) if (Number.isInteger(q?.[k])) L[k] = q[k]; if (q && q.squad === undefined && Object.keys(q).some((k) => q[k] === L.squad)) L.squad = [...Array(16).keys()].find((b) => b !== B.MENU && !Object.values(L).includes(b)) ?? L.squad; const v = Object.values(L); return new Set(v).size === v.length && v.every((b) => b >= 0 && b < 16 && b !== B.MENU) ? L : base(); };
export let map = sane(save.set.pad);
export const buttonOf = (job) => NAMES[map[job]], changed = () => JOBS.some(([k, , b]) => map[k] !== b);
export function bind(job, b) { if (b === B.MENU || b < 0 || b > 15 || !(job in map)) return false; const other = Object.keys(map).find((k) => map[k] === b), was = map[job]; map = { ...map, [job]: b }; if (other && other !== job) map[other] = was; save.set.pad = map; store(); return true; }
export function unbind() { map = base(); save.set.pad = null; store(); }
