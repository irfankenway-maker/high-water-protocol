// A steel target on the range: it takes hits like a man, falls over and stands up again.
import { Foe } from './foes.js';
export class Board extends Foe {
  constructor(sim, x, z, y, slide) { super(sim, 'target', x, z, y); this.board = 1; this.z0 = z; this.slide = slide || 0; this.x = x; this.z = z; this.y = y; this.yaw = -Math.PI / 2; this.up = 0; }
  say() {} choose() {}
  update(dt) { const S = this.sim; this.flinch = 0; this.stun = 0; this.supp = 0; this.vz = 0; if (this.dead) { if (S.t > this.up) { this.dead = false; this.hp = this.hpM; S.ev('boardup', { p: [this.x, this.y, this.z] }); } return; } if (this.slide) this.z = this.z0 + Math.sin(S.t * 0.9) * this.slide; if (S.t - this.hurtT > 6) this.hp = this.hpM; }
  die(h) { this.dead = true; this.hp = 0; this.up = this.sim.t + 2.4; this.sim.stat.steel = (this.sim.stat.steel || 0) + 1; this.sim.ev('board', { p: h.p }); }
}
