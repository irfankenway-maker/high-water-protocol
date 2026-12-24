// A drone: it finds its way like a man on foot, but the machine itself hangs a little above everybody's head.
import { Foe } from './foes.js';
import { clamp, wrap, turn, ease, lerp } from '../util.js';
export class Drone extends Foe {
  constructor(sim, kind, x, z, y, o) { super(sim, kind, x, z, y, o); this.h = 1.15; this.bob = Math.random() * 6; this.wait = 1 + Math.random(); this.state = 'fly'; this.rise = 3; }
  // the middle of the machine
  mid() { return this.y + 2.2 + Math.sin(this.sim.t * 2.3 + this.bob) * 0.1 + this.rise * 0.9; }
  eyeY() { return this.y + 2.15; } chest() { return [this.x, this.y + 2.1, this.z]; } say() {}
  muzzle() { const f = [Math.sin(this.yaw), Math.cos(this.yaw)]; return [this.x + f[0] * 0.42, this.mid() - 0.16, this.z + f[1] * 0.42]; }
  // Somewhere round you with a free line of sight.
  spot() { const m = this.tg, w = this.w; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, r = lerp(this.K.near, this.K.far - 2, Math.random()), c = w.stand(m.x + Math.sin(a) * r, m.z + Math.cos(a) * r, m.y); if (c < 0) continue; const s = w.spot(c), e = m.chest(); if (i < 7 && !w.clear(s.x, s.y + 2.1, s.z, e[0], e[1] + 0.2, e[2])) continue; if (this.goto(s.x, s.z, s.y)) return true; } return false; }
  update(dt) {
    if (this.dead) return; const S = this.sim, K = this.K; this.rise = Math.max(0, this.rise - dt * 2.2); if ((this.tgT = (this.tgT || Math.random()) - dt) < 0) { this.tgT = 0.9; this.choose(); } const m = this.tg; this.flinch = Math.max(0, this.flinch - dt * 4); this.supp = 0; this.wait -= dt; this.st += dt; this.firing = Math.max(0, this.firing - dt); this.aim = 1; this.lowT = 0;
    if (this.stun > 0) { this.stun -= dt; this.vx *= 0.9; this.vz *= 0.9; this.yaw += dt * 7; this.n = 0; if (this.stun > 0.8) this.crash(); return this.post(dt); } if (this.flee || S.over) { this.rise += dt * 6; if (this.rise > 14) { this.dead = true; this.diedAt = S.t - 99; } return; }
    if ((this.think -= dt) <= 0) { this.think = 0.2; this.sees = this.look() && S.t > (S.grace || 0); if (this.sees) this.seenAt = S.t; } this.d = Math.hypot(m.x - this.x, m.z - this.z); if (!this.path || this.pi >= this.path.length || this.st > 7) { this.vx *= 0.94; this.vz *= 0.94; this.move = Math.hypot(this.vx, this.vz); if (this.st > 1.6 + this.bob * 0.25) { this.st = 0; this.spot(); } } else this.walk(dt, this.d > 16 ? K.run : K.walk, true); this.stp = 0;
    this.yaw = turn(this.yaw, Math.atan2(m.x - this.x, m.z - this.z), dt * 5); if (this.sees && this.rise < 0.2) { if (this.n > 0) this.shots(dt, 0.9); else if (this.wait < 0 && this.free()) this.start(1); } else this.n = 0; this.post(dt);
  }
  // Water and lightning are bad for small machines: a shock brings it down.
  crash() { this.hp = Math.min(this.hp, 1); this.die({ p: [this.x, this.mid(), this.z], part: 'torso', n: [0, 1, 0], d: 0 }, [0, -1, 0], 'body', { me: 1, shock: 1 }); }
  hitBy(o, d, max) { const r = 0.46, x = o[0] - this.x, y = o[1] - this.mid(), z = o[2] - this.z, b = x * d[0] + y * d[1] + z * d[2], q = b * b - (x * x + y * y + z * z - r * r); if (q < 0) return null; const t = -b - Math.sqrt(q); return t < 0 || t > max ? null : { t, part: 'torso', n: [-d[0], -d[1], -d[2]] }; }
}
void clamp; void wrap; void ease;
