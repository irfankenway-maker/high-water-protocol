// The channels of the Barrage: a gate opens for a moment and a wall of water runs down its channel. Red marks and a siren come first.
import { GATES, HALF, DAM, END } from '../maps/marina.js';
export const WARN = 2.3, RUN = 1.75;
export const lane = (x) => GATES.findIndex((g) => Math.abs(g - x) < HALF);
export const near = (x) => GATES.reduce((b, g, i) => (Math.abs(g - x) < Math.abs(GATES[b] - x) ? i : b), 0);
// Is somebody standing where the water runs?
export const inLane = (p, i) => p.y < 0.24 && Math.abs(p.x - GATES[i]) < HALF && p.z < END;
// Where the front of the water is, t seconds after the gate opened.
export const front = (t) => DAM + (END - DAM + 2) * Math.min(1, t / RUN);
export function send(S, i) { if (S.floods.some((q) => q.i === i)) return; S.floods.push({ i, t: -WARN, hit: new Set() }); S.ev('siren', { i, x: GATES[i] }); }
export function floods(S, dt) {
  for (const q of S.floods) {
    const was = q.t; q.t += dt; if (was < 0 && q.t >= 0) S.ev('flood', { i: q.i, x: GATES[q.i] }); if (q.t < 0 || q.t > RUN) continue; if (S.over) continue; const z = front(q.t), x = GATES[q.i], me = S.me;
    const wet = (p) => !p.dead && p.y < 0.24 && !p.vault && Math.abs(p.x - x) < HALF && p.z < z + 0.6 && p.z > z - 5;
    for (const p of S.team) if (wet(p)) { if (p === me && me.cover) me.leave(); S.w.move(p, 0, 16 * dt, 0.3, 1.7); if (q.hit.has(p)) continue; q.hit.add(p); p.hurt(p === me ? 46 : 24, [p.x, 1, p.z - 3], { big: 1 }); S.ev('swept', { m: p }); }
    for (const f of S.foes) if (!f.big && !f.h && wet(f)) { S.w.move(f, 0, 16 * dt, 0.27, 1.7); if (q.hit.has(f)) continue; q.hit.add(f); S.stat.swept = (S.stat.swept || 0) + 1; if (f.K.boss) { f.stun = Math.max(f.stun, 3); f.hit({ p: [f.x, f.y + 1.2, f.z], part: 'torso', n: [0, 1, 0], d: 0 }, [0, 0.2, 1], f.hpM * 0.05, { me: 1, blast: 1, push: 3 }); S.ev('swept', { f }); } else f.hit({ p: [f.x, f.y + 1.2, f.z], part: 'torso', n: [0, 1, 0], d: 0 }, [0, 0.3, 1], 300000, { me: 1, blast: 1, push: 6 }); }
    for (const b of S.L.solids) if (b.hp && !b.gone && !b.gen && b.y0 < 0.2 && Math.abs((b.x0 + b.x1) / 2 - x) < HALF && Math.abs((b.z0 + b.z1) / 2 - z) < 0.6) S.crack(b, 1e6, [(b.x0 + b.x1) / 2, 0.5, b.z0], [0, 0.4, 1]);
  }
  S.floods = S.floods.filter((q) => q.t < RUN + 1.2);
}
