// Your two squadmates. They fight the way the soldiers do, from wall to wall, but stay near you, listen to orders and get each other up.
import { Foe } from './foes.js';
import { clamp, wrap, turn, lerp } from '../util.js';
export const MATES = {
  mei: { name: 'Mei Koh', role: 'Marksman and medic', gun: 'hornbill', gadget: 'Healing burst', near: 12, far: 34, walk: 2.6, run: 5.9, dmg: 8600, rpm: 105, burst: [2, 3], gap: [1.1, 2], acc: 0.72, head: 0.22, snd: 'battle', arm: 130 },
  dev: { name: 'Dev Raj', role: 'Rifleman with a turret', gun: 'tembusu', gadget: 'Sentry turret', near: 6, far: 20, walk: 2.6, run: 5.9, dmg: 2300, rpm: 600, burst: [5, 8], gap: [0.8, 1.5], acc: 0.5, head: 0.08, snd: 'rifle', arm: 170 },
};
export class Mate extends Foe {
  constructor(sim, who) { super(sim, 'rifle', sim.me.x, sim.me.z, sim.me.y, {}); this.who = who; this.K = MATES[who]; this.kind = 'mate'; this.n_ = who === 'mei' ? 0 : 1; this.plates = {}; this.plM = {}; this.back(); }
  // Next to you, on their feet.
  back() { const S = this.sim, m = S.me, w = this.w, s = this.n_ ? 1 : -1; if (this.cov) this.cov.who = null; let c = -1; for (const [a, b] of [[2.9, 0.4], [2.7, -0.9], [2, -1.6], [-2.4, -0.8], [0, -2.2], [2.4, -2.8]]) { const x = m.x + Math.cos(m.yaw) * a * -s + Math.sin(m.yaw) * b, z = m.z + Math.sin(m.yaw) * a * s + Math.cos(m.yaw) * b; c = w.stand(x, z, m.y); if (c >= 0 && !S.mates.some((q) => q !== this && Math.hypot(q.x - w.spot(c).x, q.z - w.spot(c).z) < 0.7)) break; } const p = c >= 0 ? w.spot(c) : m; Object.assign(this, { x: p.x, z: p.z, y: w.ground(p.x, p.z, m.y + 0.6), yaw: m.yaw, armM: this.K.arm + m.B.arm * 0.6, dead: false, cov: null, path: null, state: 'near', st: 0, wait: 0.5 + Math.random(), n: 0, stun: 0, supp: 0, low: 0, foe: null, downT: 0, gadT: 6 + Math.random() * 6, hurtAt: -99, shotAt: -99, sel: 0, order: null, at: null, save: null, lift: 0 }); this.arm = this.armM; this.hp = this.hpM = 60; }
  get tg() { return this.foe && !this.foe.dead ? this.foe : this.sim.me; }
  choose() {
    const S = this.sim; if (this.order?.k === 'focus' && this.order.f && !this.order.f.dead) { this.foe = this.order.f; return; } if (this.order?.k === 'focus') this.order = null; const quiet = S.t - S.me.shotAt > 3 && !S.foes.some((f) => !f.dead && !f.calm); let b = null, bs = 1e9; for (const f of S.foes) { if (f.dead || f.flee || (f.calm && quiet)) continue; const d = Math.hypot(f.x - this.x, f.z - this.z); if (d > 48) continue; const s = d + (this.w.clear(this.x, this.eyeY(), this.z, f.x, f.y + 1.2, f.z) ? 0 : 9) - (f === this.foe ? 4 : 0) - (S.mates.some((q) => q !== this && q.foe === f) ? 0 : 2); if (s < bs) { bs = s; b = f; } } this.foe = b;
  }
  // Without a number: is this one hurt? With a number: a bullet or a blast arrives.
  hurt(n) {
    if (n === undefined) return this.arm < this.armM * 0.4; if (this.dead || this.sim.over) return false; const S = this.sim; n *= S.diff.dmg * 1.15 * (S.o.free ? 0.4 : 1); this.hurtAt = S.t; this.supp = Math.min(1.2, this.supp + 0.12); this.flinch = Math.min(1, this.flinch + 0.2); this.arm -= n; if (this.arm < 0) { this.hp += this.arm; this.arm = 0; }
    if (this.hp <= 0) { this.hp = 0; this.dead = true; this.downT = 0; this.n = 0; this.path = null; this.save = null; if (this.cov) { this.cov.who = null; this.cov = null; } S.ev('matedown', { mate: this }); S.stat.sd = (S.stat.sd || 0) + 1; this.radio('down'); } return true;
  }
  free() { return true; }
  say(k) { this.radio(k); }
  radio(k) { const S = this.sim; if (S.t - (S.radioAt ?? -9) < 3.2 && !['down', 'save', 'up', 'ok'].includes(k)) return; S.radioAt = S.t; S.ev('radio', { who: this.who, k }); }
  // Walls near you, or near the place you gave, or round the side of the one you pointed at.
  bias(c) { const m = this.sim.me, a = this.at || m, d = Math.hypot(c.x - a.x, c.z - a.z), o = this.order; let s = this.at ? d * 1.6 : Math.max(0, d - 7) * 0.8; if (Math.hypot(c.x - m.x, c.z - m.z) < 1.4) s += 30; if (this.sim.target && c === this.sim.target) s += 5; if (m.target?.c === c) s += 4; if (o?.k === 'flank' && this.foe) { const f = this.foe, q = Math.abs(wrap(Math.atan2(c.x - f.x, c.z - f.z) - f.yaw)); s = Math.max(0, d - 22) - Math.min(q, 2.2) * 9; } return s; }
  told(k, f, at) { if (this.dead) return false; this.at = null; if (k === 'gadget') return this.gadget(true); this.order = { k, f, t: this.sim.t }; if (k === 'hold') this.at = at; if (k === 'regroup') { this.order = null; this.foe = null; this.state = 'near'; this.path = null; } else { this.choose(); this.state = 'pick'; this.wait = 0.05; } if (this.cov) { this.cov.who = null; this.cov = null; } this.n = 0; if (!this.n_ || k !== 'flank') this.radio('ok'); else this.radio('flank'); return true; }
  // Mei gives armour back to everybody near; Dev puts a turret down.
  gadget(told) {
    const S = this.sim, m = S.me; if (this.gadT > 0 || this.dead) return false; if (this.who === 'mei') { const L = S.team.filter((q) => !q.dead && Math.hypot(q.x - this.x, q.z - this.z) < 11); if (!told && !L.some((q) => q.arm < q.armM * 0.45)) return false; if (!told && !L.includes(m) && !this.hurt()) return false; this.gadT = 26; S.ev('heal', { p: [this.x, this.y + 0.1, this.z], r: 11 }); for (const q of L) q.mend(q.armM * 0.5); this.radio('heal'); return true; }
    const f = this.foe; if (!f) return false; const d = Math.hypot(f.x - this.x, f.z - this.z), k = Math.min(3.2, d * 0.3), c = this.w.stand(this.x + ((f.x - this.x) / d) * k, this.z + ((f.z - this.z) / d) * k, this.y); if (c < 0) return false; const p = this.w.spot(c); this.gadT = 38; S.throw('turret', this.muzzle(), [p.x, p.y, p.z], 1); this.radio('turret'); return true;
  }
  // At the command post: stands at their place and looks up when you come near.
  idle(dt) { const S = this.sim, m = S.me, q = S.L.seats[this.who], d = Math.hypot(m.x - this.x, m.z - this.z), near = d < 3.6; this.x = q[0]; this.z = q[1]; this.y = this.w.ground(q[0], q[1], 1.2); this.vx = this.vz = this.move = 0; this.aim = 0; this.low = 0; this.foe = null; this.yaw += Math.atan2(Math.sin((near ? Math.atan2(m.x - this.x, m.z - this.z) : q[2]) - this.yaw), Math.cos((near ? Math.atan2(m.x - this.x, m.z - this.z) : q[2]) - this.yaw)) * Math.min(1, dt * 3); if (near && !this.met && S.t > 3) { this.met = 1; S.ev('chat', { who: this.who }); } if (d > 9) this.met = 0; }
  mend(n) { this.arm = Math.min(this.armM, this.arm + n); }
  update(dt) {
    if (this.sim.M.calm) return this.idle(dt);
    const S = this.sim, m = S.me; this.gadT -= dt; if (this.dead) { this.downT += dt; this.vx = this.vz = this.move = 0; this.aim = 0; this.lowT = 1; this.post(dt); if (this.downT > 22) this.getup(0.5); return; }
    this.supp = Math.max(0, this.supp - dt * 0.7); this.flinch = Math.max(0, this.flinch - dt * 4); this.wait -= dt; this.st += dt; if (S.t - this.hurtAt > 5) this.arm = Math.min(this.armM, this.arm + dt * 8);
    if ((this.think -= dt) <= 0) { this.think = 0.2; this.sel -= 0.2; if (this.sel <= 0 || !this.foe || this.foe.dead) { this.sel = 1.2; this.choose(); } this.sees = !!this.foe && this.look(); if (this.sees) this.seenAt = S.t; if (this.gadT <= 0 && (this.who === 'mei' || (this.sees && S.alive > 2))) this.gadget(false); if (this.order && this.order.k === 'flank' && S.t - this.order.t > 20) this.order = null; }
    // somebody is down: you first
    const F = m.down ? m : S.mates.find((q) => q !== this && q.dead && q.downT > 1.5) || null, mine = F && (!S.mates.some((q) => q !== this && !q.dead && Math.hypot(q.x - F.x, q.z - F.z) < Math.hypot(this.x - F.x, this.z - F.z)) || S.mates.some((q) => q !== this && q.save === F) === false);
    if (F && (mine || this.save === F)) { if (this.save !== F) { this.save = F; this.goto(F.x, F.z, F.y); this.radio('save'); this.lift = 0; } const d = Math.hypot(F.x - this.x, F.z - this.z), off = Math.abs(F.y - this.y) > 1.2; this.n = 0; if (d > 1.15 || off) { this.lift = 0; this.lowT = 0; this.aim = 0; if (this.walk(dt, 6.4) || !this.path) { if (!this.goto(F.x, F.z, F.y)) { this.move = 0; this.vx = this.vz = 0; if ((this.lostT = (this.lostT || 0) + dt) > 3 && F === m) { this.lostT = 0; this.back(); } else if (!off && d < 2.2) this.slip(F.x, F.z, dt, 5); } } } else { this.move = 0; this.vx = this.vz = 0; this.lowT = 1; this.aim = 0; this.yaw = turn(this.yaw, Math.atan2(F.x - this.x, F.z - this.z), dt * 8); this.lift += dt; if (F.down) F.down.k = this.lift / 2.4; if (this.lift > 2.4) { if (F === m) S.lifts++; F.getup(F === m ? 0.35 : 0.6); this.save = null; this.lift = 0; this.radio('up'); this.state = 'pick'; } } this.post(dt); return; } this.save = null;
    const far = Math.hypot(m.x - this.x, m.z - this.z), lost = !this.at && this.order?.k !== 'flank' && far > (this.foe ? 19 : 7);
    if (this.foe && !lost) { if (this.state === 'near') { this.state = 'pick'; this.wait = 0.1; } this.d = Math.hypot(this.foe.x - this.x, this.foe.z - this.z); this.fight(dt, this.d); }
    else { if (this.state !== 'near') { this.state = 'near'; this.path = null; this.n = 0; this.re = 0; if (this.cov) { this.cov.who = null; this.cov = null; } } this.follow(dt, far); } this.post(dt);
  }
  // Nothing to shoot at: walk with you, a little to the side.
  follow(dt, far) { const m = this.sim.me; this.aim = 0; this.lowT = m.crouch > 0.6 && far < 6 ? 0.8 : 0; this.re = (this.re || 0) - dt; const a = this.at || m, d = this.at ? Math.hypot(a.x - this.x, a.z - this.z) : far; if (d > (this.at ? 1 : 3.6) && this.re < 0) { this.re = 0.7; const s = this.n_ ? 1.7 : -1.7; if (!this.at) this.goto(m.x - Math.cos(m.yaw) * s - Math.sin(m.yaw) * 1.4, m.z + Math.sin(m.yaw) * s - Math.cos(m.yaw) * 1.4, m.y) || this.goto(m.x, m.z, m.y); else this.goto(a.x, a.z, a.y); if (!this.path && far > 40) this.back(); } if (this.path && this.pi < this.path.length) { this.walk(dt, d > 6 ? this.K.run : 3.1); if (d < 2.2 && !this.at) this.path = null; } else { this.move = 0; this.vx = this.vz = 0; this.yaw = turn(this.yaw, m.yaw + (this.n_ ? -0.5 : 0.5), dt * 3); } }
  // One of their bullets: a real line through the world, at where they aim.
  bullet() {
    const S = this.sim, K = this.K, f = this.foe; if (!f) return; this.shotAt = S.t; const o = this.muzzle(), d = Math.hypot(f.x - o[0], f.z - o[2]), hit = Math.random() < K.acc * clamp(1.2 - d / 60, 0.45, 1) * (1 - Math.min(0.5, this.supp * 0.3)) * clamp(1.1 - f.move * 0.06, 0.6, 1), hd = hit && Math.random() < K.head, ty = f.y + (hd ? lerp(1.64, 1.12, f.low) : lerp(1.15, 0.78, f.low)), s = hit ? 0.06 : 0.5 + Math.random() * 0.6, a = Math.random() * 6.283, v = [f.x + Math.sin(a) * s - o[0], ty + Math.cos(a) * s * 0.7 - o[1], f.z + Math.sin(a * 1.7) * s - o[2]], l = Math.hypot(...v); v[0] /= l; v[1] /= l; v[2] /= l;
    const h = S.trace(o, v, 90, this); S.strike(h, v, K.dmg * S.lift * (S.focus === h.foe ? 1.15 : 1) * (0.9 + Math.random() * 0.2), { mate: this, head: 1.6, push: this.n_ ? 0.6 : 1.8 }); S.ev('shot', { f: this, mate: 1, k: K.snd, from: o, ends: [h.p] });
  }
  hit() { return false; }
  getup(k) { this.dead = false; this.downT = 0; this.arm = this.armM * k; this.hp = 60; this.lift = 0; this.hurtAt = this.sim.t; this.state = 'pick'; this.wait = 0.3; this.sim.ev('up', { mate: this }); }
}
