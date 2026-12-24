// The Hauler: an unmanned carrier as tall as a house. It drives along one lane on four legs, shoots from the pod between them, and charges.
// After a charge its coolers stand open: that is the time to hurt it. A box dropped on its back stops it for longer.
import { Foe } from './foes.js';
import { clamp, turn, wrap, lerp } from '../util.js';
import { LANE } from '../maps/port.js';
import { WET } from '../plan.js';
const LEGS = [[-2.7, -3], [2.7, -3], [-2.7, 3], [2.7, 3]];
export class Hauler extends Foe {
  constructor(sim, kind, x, z, y, o) { super(sim, kind, x, z, y, o); Object.assign(this, { x, z: LANE.z, y: WET, h: 2.75, big: 1, mode: 'hold', mt: 0, next: 15, v: 0, dir: -1, roll: 0, open: 0, guard: 0.3, ram: 0, wait: 2.5, wind: 0, lob: 9 }); }
  // a cooler while they are open (from the side you stand on), else the pod
  target3(p) { return this.open > 0 && p && Math.abs(p[2] - this.z) > 4.6 ? [this.x + (p[0] < this.x ? -1.35 : 1.35), this.y + 6.1, this.z + Math.sign(p[2] - this.z) * 3.75] : [this.x, this.y + 4.4, this.z]; }
  say() {} wake() { this.calm = false; } post() {}
  eyeY() { return this.y + 4.5; } chest() { return [this.x, this.y + 4.4, this.z]; }
  muzzle() { const f = [Math.sin(this.yaw), Math.cos(this.yaw)], c = Math.cos(this.pitch); return [this.x + f[0] * 1.5 * c, this.y + 4.35 + Math.sin(this.pitch) * 1.5, this.z + f[1] * 1.5 * c]; }
  look() { const c = this.tg.chest(); return !this.tg.dead && this.w.clear(this.x, this.y + 4.3, this.z, c[0], c[1] + 0.25, c[2]); }
  // stops it, with the coolers open
  halt(t) { this.wind = 0; this.mode = 'hot'; this.mt = 0; this.hot = t; this.open = t; this.n = 0; this.ram = 0; }
  drive(want, k, dt) { this.v = lerp(this.v, want, Math.min(1, dt * k)); const X = clamp(this.x + this.v * dt, LANE.x0, LANE.x1); if (X !== this.x + this.v * dt) this.v = 0; this.roll += (X - this.x) / 0.62; this.x = X; }
  update(dt) {
    if (this.dead) return; const S = this.sim, K = this.K; if ((this.tgT = (this.tgT || 0) - dt) < 0) { this.tgT = 1.1; this.choose(); } const m = this.tg; this.flinch = Math.max(0, this.flinch - dt * 3); this.supp = 0; this.wait -= dt; this.mt += dt; this.firing = Math.max(0, this.firing - dt); this.open = Math.max(0, this.open - dt); this.guard = this.open > 0 ? 1 : 0.3; if (S.over || this.flee) return this.drive(0, 2, dt);
    if (this.stun > 0) { const t = this.stun; this.stun = 0; if (this.mode !== 'hot' && t > 0.8) this.halt(3); } if ((this.think -= dt) <= 0) { this.think = 0.15; this.sees = this.look() && S.t > (S.grace || 0); if (this.sees) this.seenAt = S.t; }
    const c = m.chest(), d = Math.hypot(m.x - this.x, m.z - this.z), face = Math.atan2(m.x - this.x, m.z - this.z); this.d = d; if (this.mode !== 'hot') { this.yaw = turn(this.yaw, face, dt * 2.4); this.pitch = lerp(this.pitch, Math.atan2(c[1] - this.y - 4.35, Math.max(2, d)), Math.min(1, dt * 6)); }
    if (this.mode === 'hold') {
      const gap = this.x - m.x, want = S.lifting ? 0 : Math.abs(gap) < 9 ? Math.sign(gap || 1) * 1.7 : Math.abs(gap) > 17 ? -Math.sign(gap) * 2.4 : 0; this.drive(want, 1.6, dt); this.next -= dt; if (this.sees && Math.abs(wrap(face - this.yaw)) < 0.3) { if (this.n > 0) this.shots(dt, 1); else if (this.wind > 0) { if ((this.wind -= dt) <= 0) this.start(1); } else if (this.wait < 0 && this.next > 2.4) { this.wind = 0.95; S.ev('spin', { f: this }); } } else { this.n = 0; this.wind = 0; }
      // whoever sits high up or out of its sight gets shells instead
      this.lob -= dt * (this.sees && S.me.y < 3 ? 0.25 : 1); if (this.lob < 0 && this.next > 2 && !S.me.dead && S.tm > 8) { this.lob = 8.5 / S.diff.brave; S.salvo(this); }
      if (this.next < 0 && this.n <= 0 && !S.lifting) { this.mode = 'warn'; this.mt = 0; this.dir = Math.sign(S.me.x - this.x) || 1; if (Math.abs(S.me.x - this.x) < 5) this.dir = this.x > 0 ? -1 : 1; this.to = clamp(S.me.x + this.dir * 9, LANE.x0, LANE.x1); if (Math.abs(this.to - this.x) < 16) this.to = clamp(this.x + this.dir * 20, LANE.x0, LANE.x1); S.ev('horn', { f: this }); }
    } else if (this.mode === 'warn') { this.drive(-this.dir * 0.9, 2, dt); if (this.mt > 1.9) { this.mode = 'ram'; this.mt = 0; this.hurtBy = new Set(); S.ev('charge', { f: this }); } }
    else if (this.mode === 'ram') {
      this.drive(this.dir * 14.5, 2.6, dt); this.ram = 1; for (const q of S.team) if (!q.dead && !this.hurtBy.has(q) && q.y < 2 && Math.abs(Math.abs(q.z - this.z) - LANE.leg) < 0.95 && Math.abs(q.x - this.x) < 3.7) { this.hurtBy.add(q); q.hurt(q === S.me ? 58 : 30, [this.x, 1, q.z], { big: 1 }); S.ev('rammed', { f: this, m: q }); } for (const f of S.foes) if (f !== this && !f.dead && !f.h && !this.hurtBy.has(f) && f.y < 2 && Math.abs(Math.abs(f.z - this.z) - LANE.leg) < 0.9 && Math.abs(f.x - this.x) < 3.5) { this.hurtBy.add(f); f.hit({ p: [f.x, f.y + 1, f.z], part: 'torso', n: [0, 1, 0], d: 0 }, [this.dir, 0.4, 0], 300000, { blast: 1, push: 8 }); }
      if ((this.to - this.x) * this.dir < 1.5 || this.mt > 7 || (this.mt > 0.8 && Math.abs(this.v) < 0.5)) { this.halt(6.2 / Math.sqrt(S.diff.brave)); S.ev('vent', { f: this }); }
    } else if (this.mode === 'hot') { this.drive(0, 3.2, dt); this.pitch = lerp(this.pitch, -0.9, Math.min(1, dt * 3)); if (this.mt > this.hot) { this.mode = 'hold'; this.mt = 0; this.wait = 0.8; this.next = (this.hp < this.hpM * 0.5 ? 7 : 9.5) / S.diff.brave; S.ev('shutoff', { f: this }); } }
  }
  // the parts a bullet can meet: legs, back, pod, and the two coolers while they are open
  hitBy(o, d, max) {
    let best = null; const X = this.x, Y = this.y, Z = this.z, slab = (x0, x1, y0, y1, z0, z1, part) => { let a = 0, b = max, ax = 0; const q = [[x0, x1], [y0, y1], [z0, z1]]; for (let i = 0; i < 3; i++) { const v = d[i] || 1e-9, p = (q[i][0] - o[i]) / v, r = (q[i][1] - o[i]) / v, lo = Math.min(p, r), hi = Math.max(p, r); if (lo > a) { a = lo; ax = i; } b = Math.min(b, hi); } if (a > b || a <= 0 || (best && a >= best.t)) return; const n = [0, 0, 0]; n[ax] = -Math.sign(d[ax]); best = { t: a, part, n }; };
    for (const [x, z] of LEGS) { slab(X + x - 0.42, X + x + 0.42, Y, Y + 6.1, Z + z - 0.4, Z + z + 0.4, 'leg'); } for (const s of [-3, 3]) slab(X - 3.9, X + 3.9, Y, Y + 1.35, Z + s - 0.45, Z + s + 0.45, 'leg'); slab(X - 3.6, X + 3.6, Y + 5.9, Y + 7.3, Z - 3.4, Z + 3.4, 'back'); slab(X - 0.95, X + 0.95, Y + 3.7, Y + 5.2, Z - 0.95, Z + 0.95, 'pod');
    if (this.open > 0) for (const s of [-1, 1]) { slab(X - 2.2, X - 0.5, Y + 5.2, Y + 7.1, Z + s * 3.75 - 0.45, Z + s * 3.75 + 0.45, 'cool'); slab(X + 0.5, X + 2.2, Y + 5.2, Y + 7.1, Z + s * 3.75 - 0.45, Z + s * 3.75 + 0.45, 'cool'); } return best;
  }
  hit(h, d, dmg, o = {}) { const p = h.part; return super.hit({ ...h, part: p === 'cool' ? 'pack' : p === 'leg' ? 'legs' : 'torso' }, d, dmg, { ...o, head: 1 }); }
}
