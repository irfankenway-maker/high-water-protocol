// The Kestrel, the director's gunship. It circles, shoots from the nose, then dives along a red line. After a dive its engines stand open.
import { Foe } from './foes.js';
import { clamp, turn, wrap, lerp } from '../util.js';
import { GATES } from '../maps/marina.js';
const HI = 12.4, LO = 6.6;
export class Gunship extends Foe {
  constructor(sim, kind, x, z, y, o) { super(sim, kind, x, z, 0, o); Object.assign(this, { x, z, y: y || HI, h: 0, big: 1, fly: 1, mode: 'hold', mt: 0, next: 13, open: 0, guard: 0.3, wait: 3, wind: 0, lob: 11, tx: x, tz: z, sp: 0, roll: 0, nose: 0, turnT: 0 }); }
  say() {} wake() { this.calm = false; } post() {}
  // a point of the ship in the world: r to its right, u up, f ahead
  at(r, u, f) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); return [this.x - c * r + s * f, this.y + u, this.z + s * r + c * f]; }
  target3(p) { if (this.open > 0) { const a = this.at(3.3, 1.5, -0.4), b = this.at(-3.3, 1.5, -0.4); return p && Math.hypot(a[0] - p[0], a[2] - p[2]) < Math.hypot(b[0] - p[0], b[2] - p[2]) ? a : b; } return this.at(0, 1.2, 0); }
  eyeY() { return this.y + 0.6; } chest() { return this.at(0, 1.2, 0); } muzzle() { return this.at(0, 0.1, 3.9); }
  look() { const c = this.tg.chest(), m = this.at(0, 0, 3.9); return !this.tg.dead && this.w.clear(...m, c[0], c[1] + 0.25, c[2]); }
  halt(t) { this.wind = 0; this.mode = 'hot'; this.mt = 0; this.hot = t; this.open = t; this.n = 0; const i = GATES.reduce((b, g) => (Math.abs(g - this.x) < Math.abs(b - this.x) ? g : b), 0); this.tx = i; this.tz = clamp(this.z, -2, 20); }
  // flies towards tx, tz at height want
  glide(dt, v, want, k = 1.4) { const ex = this.tx - this.x, ez = this.tz - this.z, l = Math.hypot(ex, ez), s = Math.min(v, l * 1.2); this.vx = lerp(this.vx, l > 0.1 ? (ex / l) * s : 0, Math.min(1, dt * k)); this.vz = lerp(this.vz, l > 0.1 ? (ez / l) * s : 0, Math.min(1, dt * k)); this.x += this.vx * dt; this.z += this.vz * dt; this.y = lerp(this.y, want + Math.sin(this.sim.t * 1.1) * 0.22, Math.min(1, dt * 1.5)); this.move = Math.hypot(this.vx, this.vz); }
  update(dt) {
    if (this.dead) return; const S = this.sim, K = this.K; if ((this.tgT = (this.tgT || 0) - dt) < 0) { this.tgT = 1.1; this.choose(); } const m = this.tg, me = S.me; this.flinch = Math.max(0, this.flinch - dt * 3); this.supp = 0; this.wait -= dt; this.mt += dt; this.firing = Math.max(0, this.firing - dt); this.open = Math.max(0, this.open - dt); this.guard = this.open > 0 ? 1 : 0.3; if (S.over || this.flee) { this.tz = 70; return this.glide(dt, 12, 20); }
    if (this.stun > 0) { const t = this.stun; this.stun = 0; if (this.mode !== 'hot' && t > 0.8) this.halt(3); } if ((this.think -= dt) <= 0) { this.think = 0.15; this.sees = this.look() && S.t > (S.grace || 0); if (this.sees) this.seenAt = S.t; }
    const c = m.chest(), d = Math.hypot(m.x - this.x, m.z - this.z), face = Math.atan2(m.x - this.x, m.z - this.z), M = this.muzzle(); this.d = d; if (this.mode !== 'run') this.pitch = lerp(this.pitch, Math.atan2(c[1] - M[1], Math.max(2, d - 3.9)), Math.min(1, dt * 6));
    if (this.mode === 'hold') {
      if ((this.turnT -= dt) < 0) { this.turnT = 5 + Math.random() * 3; const a = Math.atan2(this.x - m.x, this.z - m.z) + (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.6); this.tx = clamp(m.x + Math.sin(a) * 17, -40, 38); this.tz = clamp(m.z + Math.cos(a) * 17, -20, 34); } this.glide(dt, 6.2, HI); this.yaw = turn(this.yaw, face, dt * 1.7); this.next -= dt;
      if (this.sees && Math.abs(wrap(face - this.yaw)) < 0.3) { if (this.n > 0) this.shots(dt, 1); else if (this.wind > 0) { if ((this.wind -= dt) <= 0) this.start(1); } else if (this.wait < 0 && this.next > 2) { this.wind = 0.95; S.ev('spin', { f: this }); } } else { this.n = 0; this.wind = 0; }
      this.lob -= dt * (this.sees ? 0.35 : 1); if (this.lob < 0 && this.next > 2 && !me.dead) { this.lob = 10 / S.diff.brave; S.salvo(this); }
      if (this.next < 0 && this.n <= 0 && !me.dead) { this.mode = 'warn'; this.mt = 0; const a = Math.atan2(me.x + me.vx * 0.4 - this.x, me.z + me.vz * 0.4 - this.z), X = Math.sin(a), Z = Math.cos(a), px = me.x + me.vx * 0.3, pz = me.z + me.vz * 0.3; this.run = { a, X, Z, x0: px - X * 14, z0: pz - Z * 14, l: 23, y: me.y }; S.ev('horn', { f: this }); S.ev('dive', { f: this }); }
    } else if (this.mode === 'warn') { const q = this.run; this.tx = q.x0 - q.X * 9; this.tz = q.z0 - q.Z * 9; this.glide(dt, 9, HI - 1); this.yaw = turn(this.yaw, q.a, dt * 4); if (this.mt > 1.9) { this.mode = 'run'; this.mt = 0; this.k = 0; this.hurtBy = new Set(); this.sx = this.x; this.sz = this.z; S.ev('charge', { f: this }); } }
    else if (this.mode === 'run') {
      const q = this.run, T = 1.9, k = clamp(this.mt / T), ex = clamp(q.x0 + q.X * (q.l + 2), -44, 40), ez = clamp(q.z0 + q.Z * (q.l + 2), -10, 29); this.yaw = turn(this.yaw, q.a, dt * 6); this.vx = (ex - this.sx) / T; this.vz = (ez - this.sz) / T; this.x = lerp(this.sx, ex, k); this.z = lerp(this.sz, ez, k); this.y = lerp(this.y, 8.6, Math.min(1, dt * 2.4)); this.pitch = lerp(this.pitch, -0.7, Math.min(1, dt * 8)); this.firing = 0.2; this.k = q.l * clamp((this.mt - 0.15) / (T - 0.3));
      while ((this.mark2 = this.mark2 ?? 0) < this.k) { const l = this.mark2, s = Math.random() - 0.5, x = q.x0 + q.X * l + q.Z * s * 2, z = q.z0 + q.Z * l - q.X * s * 2; this.mark2 += 0.85; S.ev('strafe', { p: [x, Math.max(0, S.w.ground(x, z, q.y + 1.2)), z], from: this.muzzle() }); }
      const on = (p) => { const ax = p.x - q.x0, az = p.z - q.z0, l = ax * q.X + az * q.Z, w = Math.abs(ax * q.Z - az * q.X); return w < 1.75 && l < this.k && l > this.k - 3.4; }; for (const p of S.team) if (!p.dead && !this.hurtBy.has(p) && on(p)) { this.hurtBy.add(p); p.hurt(p === me ? 52 : 26, [this.x, this.y, this.z], { big: 1 }); } for (const f of S.foes) if (f !== this && !f.dead && !f.h && !this.hurtBy.has(f) && on(f)) { this.hurtBy.add(f); f.hit({ p: [f.x, f.y + 1, f.z], part: 'torso', n: [0, 1, 0], d: 0 }, [q.X, 0.3, q.Z], 120000, { blast: 1, push: 5 }); }
      for (const b of S.L.solids) if (b.hp && !b.gone && !b.gen && on({ x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2 }) && Math.abs(b.y0 - q.y) < 1.5) S.crack(b, 60000, [(b.x0 + b.x1) / 2, b.y1, (b.z0 + b.z1) / 2], [q.X, 0.5, q.Z]);
      if (k >= 1) { this.mark2 = 0; this.halt(6 / Math.sqrt(S.diff.brave) + 1); S.ev('vent', { f: this }); }
    } else if (this.mode === 'hot') { this.glide(dt, 7, this.mt > this.hot - 0.8 ? HI : LO, 1.8); this.yaw = turn(this.yaw, face, dt * 0.5); if (this.mt > this.hot) { this.mode = 'hold'; this.mt = 0; this.turnT = 0; this.wait = 0.8; this.next = (this.hp < this.hpM * 0.5 ? 7 : 9.5) / S.diff.brave; S.ev('shutoff', { f: this }); } }
  }
  // body, wings, tail and the two engines, in the ship's own directions
  hitBy(o, d, max) {
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), X = o[0] - this.x, Z = o[2] - this.z, p = [-c * X + s * Z, o[1] - this.y, s * X + c * Z], v = [-c * d[0] + s * d[2], d[1], s * d[0] + c * d[2]]; let best = null;
    const slab = (x0, x1, y0, y1, z0, z1, part) => { let a = 0, b = max, ax = 0; const q = [[x0, x1], [y0, y1], [z0, z1]]; for (let i = 0; i < 3; i++) { const w = v[i] || 1e-9, e = (q[i][0] - p[i]) / w, r = (q[i][1] - p[i]) / w, lo = Math.min(e, r), hi = Math.max(e, r); if (lo > a) { a = lo; ax = i; } b = Math.min(b, hi); } if (a > b || a <= 0 || (best && a >= best.t)) return; const n = [0, 0, 0]; n[ax] = -Math.sign(v[ax]); best = { t: a, part, n: [-c * n[0] + s * n[2], n[1], s * n[0] + c * n[2]] }; };
    slab(-1.1, 1.1, 0.1, 2.5, -2.6, 4, 'hull'); slab(-0.5, 0.5, 1.1, 2.3, -7, -2.6, 'hull'); slab(-3.6, 3.6, 1.7, 2.1, -1.2, 0.6, 'hull'); for (const e of [-3.3, 3.3]) slab(e - 0.95, e + 0.95, 0.5, 2.5, -1.7, 1.1, this.open > 0 ? 'cool' : 'hull'); return best;
  }
  hit(h, d, dmg, o = {}) { return super.hit({ ...h, part: h.part === 'cool' ? 'pack' : 'torso' }, d, dmg, { ...o, head: 1 }); }
}
