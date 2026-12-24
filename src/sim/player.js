// You: walking, cover, running from wall to wall, climbing over, aiming, shooting, gadgets.
import { clamp, lerp, wrap, turn, ease, smooth } from '../util.js';
import { GUNS, ORDER, GADGETS, fall, two } from './guns.js';
import { NONE } from '../gear.js';
import { SPECS, SPEC } from './specs.js';
const WALK = 3.4, SPRINT = 6.1, AIMWALK = 1.9, COVERWALK = 2.5, DASH = 6.7, R = 0.33;
export class Player {
  constructor(sim, s) {
    this.sim = sim; this.w = sim.w; Object.assign(this, { x: s.x, z: s.z, y: 0, yaw: s.yaw, pitch: -0.04, face: s.yaw, vx: 0, vz: 0, vy: 0, side: 1, sideK: 1, hp: 100, arm: 100, hpM: 100, armM: 100, kits: 4, kit: 0, dead: false, cover: null, mode: 'free', aimK: 0, crouch: 0, lean: 0, rise: 0, moving: 0, spread: 0, offA: 0, offB: 0, dueP: 0, dueA: 0, dueB: 0, blindK: 0, recoil: 0, recoilY: 0, hurtAt: -99, shotAt: -99, sprint: false, blind: false, target: null, held: 0 });
    const sp = sim.o.spec; this.spec = { k: SPEC.includes(sp?.k) ? sp.k : 'breacher', rank: sim.o.free ? 4 : sp?.rank || 0 }; this.charge = 0; this.out = false; this.gi = 0; this.buffs = {}; this.hitsN = 0; this.fit(sim.o.build || NONE()); this.wait = 0; this.load = 0; this.swap = 0;  this.y = this.w.ground(s.x, s.z, 3); this.cam = { x: 0, y: 0, z: 0, d: 2.6, h: 1.5, s: 0.55 }; this.look();
  }
  get gun() { return this.out ? this.sig : this.guns[this.gi]; }
  // ---- the weapon of your specialty: it charges while you fight, comes out with one button and goes away when it is empty
  has(k, n = 0) { return this.spec.k === k && this.spec.rank >= n; }
  gain(n) { if (this.out || this.dead || this.sim.M.calm || this.sig.n > 0 && this.charge >= 1) return; const was = this.charge; this.charge = Math.min(1, this.charge + n * (this.spec.rank > 3 ? 1.33 : 1) * (this.sim.o.free ? 2.5 : 1)); if (this.charge >= 1 && was < 1) { this.sig.n = this.sig.mag; this.sim.ev('sigready', { k: this.spec.k }); } }
  draw() { const S = this.sim; if (this.out) return this.stow(); if (this.charge < 1 || this.kit || S.M.calm) { S.ev('no', { t: `${this.sig.name}: ${Math.round(this.charge * 100)}% charged` }); return; } this.out = true; this.load = 0; this.swap = 0.5; S.ev('sig', { k: this.sig.k, name: this.sig.name }); }
  stow() { if (!this.out) return; this.out = false; this.swap = 0.35; if (this.sig.n <= 0) this.charge = 0; this.sim.ev('swap', { k: this.gun.k, sig: 1 }); }
  // Puts on what you wear: also in the middle of a fight, when a find goes straight on.
  fit(B) {
    const had = this.guns, a = this.arm / this.armM; this.B = B; this.armM = 100 + B.arm; this.arm = had ? a * this.armM : this.armM; this.guns = ORDER.map((k, i) => { const g = GUNS[k], b = B.gb[i], mag = Math.max(1, Math.round(g.mag * (1 + B.mag + (b.mag || 0)))), o = had?.[i]; return { k, ...g, t: B.gt[i], dmg: g.dmg * B.guns[i], mag, spare: Math.round((g.spare * mag) / g.mag), reload: g.reload / (1 + B.reload + (b.reload || 0)), head: g.head * (1 + B.head + (b.head || 0)), plate: 1 + B.plate + (b.plate || 0), crit: Math.min(1, B.crit + (b.crit || 0)), critd: B.critd + (b.critd || 0), n: o ? Math.min(mag, o.n) : mag, left: o ? o.left : Math.round((g.spare * mag) / g.mag) }; });
    { const Q = SPECS[this.spec.k], g = Q.gun, up = this.sig, mag = g.mag + (this.spec.rank > 0 ? (this.spec.k === 'storm' ? 3 : 1) : 0); if (this.has('marksman')) for (const q of this.guns) q.head *= 1.1; this.sig = { ...g, sig: 1, mag, dmg: g.dmg * (B.guns[0] + B.guns[1] + B.guns[2]) / 3 * (1 + B.gad * 0.5), crit: 0, critd: 0, plate: 3, reload: 1, left: 0, n: up ? up.n : 0 }; } const most = B.T.boat ? 2 : 1, was = this.gad; this.gad = two(this.sim.o.gads).map((k) => { const o = was?.find((g) => g.k === k) || (was && { t: this.gadWait(k), c: this.gadWait(k), n: 0 }); return { k, t: o?.t || 0, c: o?.c || 0, max: most, n: o ? Math.min(most, o.n) : most }; }); const kits = (B.T.pockets ? 6 : 4) + (this.sim.o.kits || 0); if (!had) this.kits = kits; else this.kits = Math.min(this.kits, kits + 2); this.kitM = kits;
  }
  gadWait(k) { return this.sim.o.free ? 5 : GADGETS[k].wait * Math.max(0.35, 1 - this.B.wait) * (this.has('storm') ? 0.85 : 1); }
  // How much a shot does on top of the gun itself, and whether it is a critical hit.
  deal(G, H) {
    const B = this.B, T = B.T, S = this.sim, f = H.foe; let m = 1 + B.gun; const crit = !!f && Math.random() < G.crit; if (crit) m *= 1 + G.critd; for (const k in this.buffs) if (this.buffs[k] > S.t) m *= 1.25; const low = this.arm / this.armM; if (T.grit && low < 1 / 3) m *= 1.3; if (T.lantern) m *= 1 + 0.6 * (1 - low);
    if (G.t === 'still' && this.cover) m *= 1.15; if (G.t === 'streak') m *= 1 + Math.min(20, this.row || 0) * 0.01; if (G.hot > 0) m *= 1.5; if (f) { if (G.t === 'opener' && f.hp >= f.hpM && f.kind !== 'heavy') m *= 1.35; if (G.t === 'close' && H.d < 12) m *= 1.2; if (T.set_blockwatch && H.d < 14) m *= 1.25; if (T.spark && f.stun > 0) m *= 1.3; if (S.focus === f) m *= 1.15; } return { m, crit };
  }
  buff(k, s) { this.buffs[k] = this.sim.t + s; this.sim.ev('buff', { k, s }); }
  // Armour given back, by a kill, a kit or a friend.
  mend(n) { if (this.dead) return; const a = this.arm; this.arm = Math.min(this.armM, this.arm + n); if (this.arm - a > 1) this.sim.ev('mend', { n: this.arm - a }); }
  // How much of all your ammo is left, 0 to 1.
  stock() { let s = 0; for (const g of this.guns) s += (g.n + g.left) / (g.mag + g.spare); return s / this.guns.length; }
  pick(n) { if (this.out) this.stow(); if (n === this.gi) return; if (this.B.T.relay) { const g = this.gun, q = Math.min(Math.ceil(g.mag / 2), g.mag - g.n, g.left); g.n += q; g.left -= q; } this.gi = n; this.swap = 0.42; this.load = 0; this.sim.ev('swap', { k: this.gun.k }); }
  eye() { return this.y + lerp(1.6, 1.12, this.crouch); }
  tall() { return lerp(1.8, 1.2, this.crouch); }
  chest() { return [this.x + this.offX(), this.y + lerp(1.25, 0.8, this.crouch), this.z + this.offZ()]; }
  leanX() { return this.cover ? -this.cover.nz * -this.lean : 0; }
  leanZ() { return this.cover ? this.cover.nx * -this.lean : 0; }
  // Where the body is drawn and hit: leaning out, or still sliding into cover
  offX() { return this.leanX() + (this.glide ? this.glide.x * this.glide.k : 0); }
  offZ() { return this.leanZ() + (this.glide ? this.glide.z * this.glide.k : 0); }
  // Is a wall close enough to take cover at, the way you are pushing or looking?
  reach(mx, my) { if (this.cover || this.vault || this.run || this.dead) return false; const f = [Math.sin(this.yaw), Math.cos(this.yaw)], w = Math.hypot(mx, my) > 0.2; return !!this.find(w ? f[0] * my - f[1] * mx : f[0], w ? f[1] * my + f[0] * mx : f[1]); }
  update(dt, inp) {
    const S = this.sim; if (this.down) { this.down.t += dt; this.crouch = lerp(this.crouch, 1, ease(6, dt)); this.vx = this.vz = this.moving = 0; this.aimK = lerp(this.aimK, 0, ease(8, dt)); this.look(dt); return; } if (this.dead) { this.look(dt); return; }
    if (this.glide) { const q = this.glide; q.t += dt; q.k = 1 - smooth(Math.min(1, q.t / q.T)); if (q.t >= q.T) { this.glide = null; S.ev('cover', {}); } }
    this.wait -= dt; for (const g of this.gad) { if (g.n < g.max && (g.c -= dt) <= 0) { g.n++; g.c = g.n < g.max ? this.gadWait(g.k) : 0; } g.t = g.n > 0 ? 0 : g.c; } if (this.vault) return this.over(dt);
    const f = [Math.sin(this.yaw), Math.cos(this.yaw)], r = [-f[1], f[0]]; let mx = inp.mx, my = inp.my; const ml = Math.min(1, Math.hypot(mx, my)); let wx = f[0] * my + r[0] * mx, wz = f[1] * my + r[1] * mx;
    let aim = inp.aim && this.swap <= 0 && !this.run, fire = inp.fire && !this.run; if (!inp.fire) this.mute = 0; if (this.mute) fire = false;
    // the kit: stand still or walk, but no shooting
    if (inp.heal && !this.kit) { if (this.kits <= 0) S.ev('no', { t: 'No armour kits left' }); else if (this.arm + this.hp >= this.armM + this.hpM - 1) S.ev('no', { t: 'Armour is already full' }); else { this.kit = this.kitT = 1.5 / (1 + this.B.kit); this.mute = 1; fire = false; S.ev('kit', {}); } } if (this.kit) { this.kit -= dt; if (this.kit <= 0) { this.kit = 0; this.kits--; this.arm = this.armM; this.hp = Math.min(this.hpM, this.hp + 60); if (this.B.T.dose) this.buff('dose', 8); if (this.B.T.set_firstlight) for (const q of S.mates) q.mend(80); S.ev('kitdone', {}); } if (fire) this.kit = 0; }
    this.seek(inp, dt);
    // ---- cover button
    if (inp.cover) { if (this.run) this.run = null; else if (this.cover) this.leave(); else { const c = this.find(ml > 0.2 ? wx : f[0], ml > 0.2 ? wz : f[1]); if (c) this.enter(c); else if (this.target) inp.coverHold = true; } }
    if (inp.coverHold && this.target && !this.run) { const p = this.w.path(this.w.stand(this.x, this.z, this.y), this.target.c, null, 6000); if (p) { this.leave(); this.run = { p, i: 0, to: this.target, t: 0, a: inp.aim, f: inp.fire }; this.target = null; aim = fire = false; S.ev('dash', {}); } else S.ev('no', { t: 'No way there' }); }
    this.aiming = aim;
    if (inp.vault && !this.run) { const v = this.canVault(ml > 0.3 ? wx / ml : f[0], ml > 0.3 ? wz / ml : f[1]); if (v) { this.leave(); this.vault = v; S.ev('vault', {}); return; } }
    let sp = 0, dx = 0, dz = 0;
    if (this.run) { // from wall to wall by itself; pushing the stick back stops it
      const q = this.run, a = q.p[q.i]; q.t += dt; const ex = a.x - this.x, ez = a.z - this.z, l = Math.hypot(ex, ez); if (l < 0.35) { q.i++; if (q.i >= q.p.length) { this.run = null; const c = this.find(-q.to.nx, -q.to.nz, 1.3); if (c) this.enter(c); if (this.B.T.heron) this.mend(25); if (this.B.T.rush) this.buff('rush', 6); } } if (l > 0.01) { dx = ex / l; dz = ez / l; } sp = DASH; if ((ml > 0.6 && dx * wx + dz * wz < -0.35) || q.t > 9 || (inp.fire && !q.f) || (inp.aim && !q.a)) this.run = null; q.f &&= inp.fire; q.a &&= inp.aim; if (q.t > 0.4 && Math.hypot(this.x - (q.lx ?? 1e9), this.z - (q.lz ?? 1e9)) < 0.004) { q.stuck = (q.stuck || 0) + dt; if (q.stuck > 0.4) this.run = null; } q.lx = this.x; q.lz = this.z; this.face = turn(this.face, Math.atan2(dx, dz), dt * 12);
    } else if (this.cover) {
      const c = this.cover, tx = -c.nz, tz = c.nx, along = wx * tx + wz * tz, out = wx * c.nx + wz * c.nz; this.pull = out > 0.55 && !aim ? (this.pull || 0) + dt : 0; if (this.pull > 0.16 || (inp.sprint && ml > 0.5 && out > -0.35)) this.leave(); else if (!aim || !c.high) { const pace = aim ? 1.25 : COVERWALK, s = Math.abs(along) > 0.25 ? along : 0; if (s) { const st = Math.sign(s) * pace * dt * Math.min(1, Math.abs(s)); this.slide(st); if (!aim) this.sideFor(Math.sign(s)); sp = Math.abs(s) * pace; dx = tx * Math.sign(s); dz = tz * Math.sign(s); } }
      if (this.cover) { const k = this.at(this.x, this.z); if (!k) this.leave(); else { this.cover.l = k.l; this.cover.r = k.r; this.cover.high = k.high; this.cover.b = k.b; } }
      const want = sp > 0.1 && !aim ? Math.atan2(dx, dz) : aim || fire ? this.yaw : Math.atan2(-c.nx, -c.nz) + this.side * 0.5; this.face = turn(this.face, want, dt * 14);
    } else {
      this.sprint = (inp.sprint || this.sprint) && my > 0.35 && ml > 0.5 && !aim && !fire && !this.load; sp = (aim ? AIMWALK : this.sprint ? SPRINT : WALK) * ml * (this.kit ? 0.6 : 1); if (ml > 0.05) { dx = wx / ml; dz = wz / ml; } const want = aim || fire || S.t - this.shotAt < 0.7 ? this.yaw : ml > 0.1 ? Math.atan2(dx, dz) : this.face; this.face = turn(this.face, want, dt * 11);
    }
    const wet = this.w.wet(this.x, this.z, this.y); this.wet = wet; if (wet && !this.B.T.heron) sp *= 0.88;
    const k = ease(this.cover ? 20 : 11, dt); this.vx = lerp(this.vx, dx * sp, k); this.vz = lerp(this.vz, dz * sp, k); if (this.glide) { this.vx = -this.glide.x / this.glide.T; this.vz = -this.glide.z / this.glide.T; } if (!this.cover) this.tread(this.vx * dt, this.vz * dt); this.moving = Math.hypot(this.vx, this.vz);
    // ground
    const g = this.w.ground(this.x, this.z, this.y + 0.05); if (g < this.y - 0.6) { this.vy -= 14 * dt; this.y = Math.max(g, this.y + this.vy * dt); } else { this.vy = 0; this.y += (g - this.y) * ease(16, dt); }
    // ---- posture
    const inLow = this.cover && !this.cover.high, up = aim && this.cover; this.popped = up ? 1 : 0; const lowNow = this.cover ? (inLow ? !aim : 0.45) : 0; this.crouch = lerp(this.crouch, +lowNow, ease(aim ? 15 : 10, dt)); let lean = 0; if (this.cover?.high && (aim || (fire && !aim))) { const s = this.edge(); lean = s * 0.62; if (s) this.side = -s * this.flip(); } this.lean = lerp(this.lean, lean, ease(14, dt)); this.blind = !!(this.cover && fire && !aim);
    // ---- hands
    if (inp.sig && !this.kit && !this.run) this.draw(); if (this.out && this.sig.n <= 0 && this.wait < -0.25) this.stow(); if (inp.swap === 10 && this.out || inp.swap === 11 && this.out) this.stow(); else if (inp.swap && !this.kit) { const n = inp.swap > 0 && inp.swap < 9 ? inp.swap - 1 : (this.gi + (inp.swap === 10 ? 1 : 2)) % 3; if (this.guns[n]) this.pick(n); } if (this.swap > 0) this.swap -= dt;
    const G = this.gun; if (!G.sig && inp.reload && G.left <= 0 && G.n < G.mag) S.ev('no', { t: 'No ammo left for this gun' }); if ((inp.reload || (G.n === 0 && fire)) && !this.load && G.n < G.mag && G.left > 0) { this.load = this.loadT = G.reload * (G.n === 0 && this.B.T.clock ? 0.5 : 1); if (G.n === 0 && this.B.T.clock) G.warm = 1; S.ev('reload', { k: G.k, t: this.load }); } if (this.load) { this.load -= dt; if (this.load <= 0) { this.load = 0; const n = Math.min(G.mag - G.n, G.left); G.n += n; G.left -= n; if (G.warm) { G.warm = 0; G.hot = 5; } S.ev('loaded', {}); } }
    this.aimK = lerp(this.aimK, aim ? 1 : 0, ease(13, dt)); { const rest = S.t - this.shotAt; if (rest > 0.14) this.spread *= Math.exp(-dt * 6.5); if (this.spread < 1e-4) this.spread = 0; const q = Math.exp(-dt * (rest > 0.12 ? 11 : 6)); this.offA *= q; this.offB *= q; const e = ease(38, dt); let n = this.dueP * e; this.dueP -= n; this.pitch = clamp(this.pitch + n, -1.1, 1.1); this.recoil += n; n = this.dueA * e; this.dueA -= n; this.offA = clamp(this.offA + n, -0.02, 0.02); n = this.dueB * e; this.dueB -= n; this.offB = Math.min(0.04, this.offB + n); } this.blindK = lerp(this.blindK, this.cover && !aim ? 1 : 0, ease(14, dt)); if (this.blindK < 0.002) this.blindK = 0; const back = this.recoil * ease(7, dt); this.recoil -= back; this.pitch -= back * 0.75;
    if (fire && !this.load && this.swap <= 0 && !this.kit && this.wait <= 0 && (G.auto || !this.was)) { if (G.n > 0) this.shoot(); else if (!this.was) S.ev('dry', {}); } this.was = fire; if (fire && !this.run) this.sprint = false;
    if (inp.side && !this.cover?.high) this.side = -this.side; if (inp.g1) this.gadget(0); if (inp.g2) this.gadget(1);
    // armour comes back slowly when nobody has hit you for a while, up to the next third
    if (S.t - this.hurtAt > (this.cover && this.B.T.set_breakwater ? 2 : 5)) { const top = Math.ceil((this.arm + 0.01) / (this.armM / 3)) * (this.armM / 3); this.arm = Math.min(Math.max(this.arm, Math.min(top, this.armM)), this.arm + dt * 0.09 * this.armM * (this.B.T.set_breakwater ? 1.6 : 1)); this.hp = Math.min(this.hpM, this.hp + dt * 14); }
    // footsteps
    if (this.moving > 0.8) { this.st = (this.st || 0) + this.moving * dt; if (this.st > (this.moving > 4 ? 1.5 : 0.85)) { this.st = 0; S.ev('step', { me: 1, x: this.x, y: this.y, z: this.z, wet, loud: this.moving / 6 }); } }
    this.look(dt);
  }
  // One step. Deep water is no place to walk, so the edge holds you.
  tread(dx, dz) { const w = this.w, ox = this.x, oz = this.z, deep = () => w.ground(this.x, this.z, this.y + 0.05) < -0.6; w.move(this, dx, dz, R, 1.75); if (!deep()) return; this.x = ox; this.z = oz; w.move(this, dx, 0, R, 1.75); if (deep()) { this.x = ox; this.z = oz; } const x = this.x, z = this.z; w.move(this, 0, dz, R, 1.75); if (deep()) { this.x = x; this.z = z; } }
  // ---- cover
  flip() { const c = this.cover, r = [-Math.cos(this.yaw), Math.sin(this.yaw)]; return -c.nz * r[0] + c.nx * r[1] > 0 ? -1 : 1; } // is the wall's left the view's left?
  // which end of a tall wall is free: along (-nz, nx) is +1
  edge() { const c = this.cover, a = c.r, b = c.l; if (a && b) { const s = this.last || 1; return s; } return a ? 1 : b ? -1 : 0; }
  sideFor(s) { this.last = s; this.side = -s * this.flip(); }
  at(x, z) { const c = this.cover, k = this.w.wall(x, this.y, z, -c.nx, -c.nz, 0.9); if (!k) return null; return { ...k, l: k.r, r: k.l }; }
  find(dx, dz, reach = 2.1) { const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; let best = null; for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = this.w.wall(this.x, this.y, this.z, nx, nz, reach); if (!k) continue; const s = nx * dx + nz * dz - k.d * 0.4; if (!best || s > best.s) best = { s, nx: -nx, nz: -nz, d: k.d, high: k.high, l: k.r, r: k.l, b: k.b }; } return best && best.s > -0.55 ? best : null; }
  enter(c) { this.cover = { nx: c.nx, nz: c.nz, high: c.high, l: c.l, r: c.r, b: c.b }; const m = c.d - 0.42, ox = this.x + this.offX(), oz = this.z + this.offZ(); this.lean = 0; this.glide = null; this.w.move(this, -c.nx * m, -c.nz * m, 0.3, 1.2); const gl = Math.hypot(ox - this.x, oz - this.z); const d = [Math.sin(this.yaw), Math.cos(this.yaw)], s = d[0] * -c.nz + d[1] * c.nx; this.last = s >= 0 ? 1 : -1; if (c.l !== c.r) this.last = c.r ? 1 : -1; this.side = -this.last * this.flip(); this.sprint = false; this.pull = 0; if (gl > 0.12) { this.glide = { x: ox - this.x, z: oz - this.z, k: 1, t: 0, T: 0.13 + gl * 0.075 }; this.sim.ev('slide', {}); } else this.sim.ev('cover', {}); }
  leave() { if (!this.cover) return; if (Math.abs(this.lean) > 0.1) this.w.move(this, this.leanX(), this.leanZ(), 0.3, 1.2); this.cover = null; this.lean = 0; }
  slide(s) { const c = this.cover, tx = -c.nz, tz = c.nx, ox = this.x, oz = this.z; this.w.move(this, tx * s, tz * s, 0.3, 1.2); if (!this.at(this.x, this.z)) { // around an outer corner if you keep pushing, otherwise stop at the edge
      this.x = ox; this.z = oz; } }
  // The wall the crosshair points at, for the long run
  seek(inp, dt) {
    this.sk = (this.sk || 0) - dt; if (this.sk > 0) return; this.sk = 0.1; if (this.run || this.vault) { this.target = null; return; } const c = this.cam, d = this.dir(), w = this.w; let t = w.ray(c.x, c.y, c.z, ...d, 30); if (t === Infinity) { this.target = null; return; } let b = w.hit, X = c.x + d[0] * t, Z = c.z + d[2] * t, best = null, bs = 1e9; if (!w.cov) return;
    for (const q of w.cov) { const e = Math.hypot(q.x - X, q.z - Z); if (e > 2.6) continue; const me = Math.hypot(q.x - this.x, q.z - this.z); if (me < 2.4 || me > 24 || (this.y > 3 !== q.y > 3)) continue; const s = e + (q.b === b ? 0 : 1.2) - (q.nx * -d[0] + q.nz * -d[2]) * 1.1 + me * 0.02; if (s < bs) { bs = s; best = q; } } this.target = best && !(best.b?.gone) ? best : null;
  }
  canVault(dx, dz) { const w = this.w, c = this.cover; if (c) { dx = -c.nx; dz = -c.nz; } else if (Math.abs(dx) > Math.abs(dz)) { dx = Math.sign(dx); dz = 0; } else { dz = Math.sign(dz); dx = 0; } const d = w.ray(this.x, this.y + 0.6, this.z, dx, 0, dz, 1.3, false); if (d === Infinity) return null; const b = w.hit; if (b.ramp || b.y1 - this.y > 1.35) return null; const deep = dx ? b.x1 - b.x0 : b.z1 - b.z0; if (deep > 2.2) return null; const L = d + deep + 0.5, x = this.x + dx * L, z = this.z + dz * L, y = w.ground(x, z, this.y + 0.3), cell = w.cell(x, z, this.y); if (w.G[cell] < -5) return null; return { t: 0, T: 0.5 + deep * 0.12, x0: this.x, z0: this.z, y0: this.y, x1: x, z1: z, y1: y, top: b.y1, face: Math.atan2(dx, dz) }; }
  over(dt) { const v = this.vault; v.t += dt / v.T; const t = Math.min(1, v.t), s = smooth(t); this.x = lerp(v.x0, v.x1, s); this.z = lerp(v.z0, v.z1, s); this.y = lerp(v.y0, v.y1, s) + Math.sin(t * Math.PI) * (v.top - v.y0) * 0.72; this.face = turn(this.face, v.face, dt * 14); this.crouch = lerp(this.crouch, Math.sin(t * Math.PI) * 0.9, ease(14, dt)); this.moving = 3; if (t >= 1) { this.vault = null; this.y = v.y1; this.vx = Math.sin(v.face) * 3; this.vz = Math.cos(v.face) * 3; this.sim.ev('land', {}); } this.look(dt); }
  // A squadmate gets you up again.
  getup(k = 0.45) { this.down = null; this.dead = false; this.hp = this.hpM * 0.7; this.arm = this.armM * k; this.hurtAt = this.sim.t; this.sim.ev('up', {}); }
  // ---- the view over the shoulder
  dir() { const c = Math.cos(this.pitch); return [Math.sin(this.yaw) * c, Math.sin(this.pitch), Math.cos(this.yaw) * c]; }
  look(dt = 1) {
    const w = this.w, c = this.cam, k = ease(10, dt), d = this.dir(), r = [-Math.cos(this.yaw), Math.sin(this.yaw)]; this.sideK = lerp(this.sideK, this.side, ease(9, dt)); c.h = lerp(c.h, this.dead ? 0.9 : lerp(1.58, 1.28, this.crouch) - (this.down ? 0.2 : 0), k); c.s = lerp(c.s, lerp(0.64, 0.86, this.aimK), k); const want = this.dead ? 3.6 : lerp(this.sprint || this.run ? 3.1 : 2.65, 1.95, this.aimK);
    const px = this.x + this.offX(), pz = this.z + this.offZ(), py = (this.camY = lerp(this.camY ?? this.y, this.y, ease(this.vault ? 7 : 14, dt))) + c.h; let s = c.s * this.sideK; const a = w.ray(px, py, pz, r[0] * Math.sign(s), 0, r[1] * Math.sign(s), Math.abs(s) + 0.2); if (a < Infinity) s = Math.sign(s) * Math.max(0, a - 0.2); const ox = px + r[0] * s, oz = pz + r[1] * s, b = w.ray(ox, py, oz, -d[0], -d[1], -d[2], want + 0.22), go = Math.max(0.35, b === Infinity ? want : b - 0.22); c.d = go < c.d ? lerp(c.d, go, ease(24, dt)) : lerp(c.d, go, ease(6, dt)); if (c.d > go) c.d = Math.min(c.d, go + 0.05); c.x = ox - d[0] * c.d; c.y = py - d[1] * c.d; c.z = oz - d[2] * c.d;
  }
  // How wide shots go now, and where the gun really points: both drawn as the crosshair.
  cone() { const G = this.gun; return lerp(lerp(G.hip, G.aim, this.aimK), 0.075, this.blindK) + this.spread + (this.moving > 1 ? 0.008 : 0) * (1 - this.aimK * 0.6); }
  line() { const p = this.pitch + this.offB, y = this.yaw + this.offA, c = Math.cos(p); return [Math.sin(y) * c, Math.sin(p), Math.cos(y) * c]; }
  // ---- shooting: the crosshair says where, the muzzle says whether the way is free
  muzzle() { const f = [Math.sin(this.yaw), Math.cos(this.yaw)], r = [-f[1], f[0]], h = this.blind ? (this.cover.high ? 1.35 : 1.32) : lerp(1.42, 0.98, this.crouch), s = this.blind && this.cover.high ? 0 : 0.16 * this.side; return [this.x + this.offX() + f[0] * 0.45 + r[0] * s, this.y + h, this.z + this.offZ() + f[1] * 0.45 + r[1] * s]; }
  shoot() {
    const S = this.sim, G = this.gun, c = this.cam; if (G.sig) return this.big(G); G.n--; this.wait = 60 / G.rpm; this.shotAt = S.t; S.stat.shots++; const cone = this.cone(), m = this.gunAt || this.muzzle(), d = this.line(), n = G.pellets || 1, ends = []; let any = false, hitF = null;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * cone, rx = -Math.cos(this.yaw), rz = Math.sin(this.yaw), ux = -Math.sin(this.yaw) * Math.sin(this.pitch), uy = Math.cos(this.pitch), uz = -Math.cos(this.yaw) * Math.sin(this.pitch), ca = Math.cos(a) * q, sa = Math.sin(a) * q, D = [d[0] + rx * ca + ux * sa, d[1] + uy * sa, d[2] + rz * ca + uz * sa], l = Math.hypot(...D); D[0] /= l; D[1] /= l; D[2] /= l;
      const skip = c.d + 0.25, o = [c.x + D[0] * skip, c.y + D[1] * skip, c.z + D[2] * skip], h = S.trace(o, D, 120, this), P = h.p, mm = this.muzzle(), e = [P[0] - mm[0], P[1] - mm[1], P[2] - mm[2]], L = Math.hypot(...e) || 1; e[0] /= L; e[1] /= L; e[2] /= L; const h2 = h.foe ? S.trace(mm, e, L + 0.6, this) : S.trace(mm, e, L + 0.05, this), H = h2.foe || (h2.b && h2.d < L - 0.4) ? h2 : h; ends.push(H.p); const Q = this.deal(G, H); if (S.strike(H, e, G.dmg * Q.m * fall(G, H.d) * (0.94 + Math.random() * 0.12), { me: 1, head: G.head, plate: G.plate, crit: Q.crit, pierce: G.t === 'ferry', gun: G, push: G.push, pellet: n > 1 })) { any = true; hitF = H.foe; } }
    if (G.hot > 0) G.hot--; this.row = any ? (this.row || 0) + 1 : 0; if (any) { S.stat.hits++; if (G.t === 'lamplighter' && ++this.hitsN >= 10) { this.hitsN = 0; S.lightning(hitF, 15000 * this.B.guns[this.gi]); } } const K = this.blind ? 1.5 : 1; this.spread = Math.min(G.most, this.spread + G.bloom * (1.5 - this.aimK * 0.5)); this.dueB += G.jump * (0.6 + Math.random() * 0.6); this.dueA += (Math.random() - 0.5) * G.jump * 1.7; this.dueP += G.kick * K; this.yaw += (Math.random() - 0.45) * G.side * 2 * K; S.ev('shot', { me: 1, k: G.k, from: m, ends, blind: this.blind }); S.noise(this.x, this.z);
  }
  // One shot of the special weapon.
  big(G) {
    const S = this.sim, c = this.cam; G.n--; this.wait = 60 / G.rpm; this.shotAt = S.t; const m = this.muzzle(), d = this.line(), cone = this.cone() * 0.7, j = () => (Math.random() - 0.5) * 2 * cone; d[0] += j(); d[1] += j(); d[2] += j(); { const l = Math.hypot(...d); d[0] /= l; d[1] /= l; d[2] /= l; } const skip = c.d + 0.25, o = [c.x + d[0] * skip, c.y + d[1] * skip, c.z + d[2] * skip], far = G.k === 'coil' ? 34 : G.k === 'drum' ? 55 : 130, h = S.trace(o, d, far, this), e = [h.p[0] - m[0], h.p[1] - m[1], h.p[2] - m[2]], L = Math.hypot(...e) || 1; e[0] /= L; e[1] /= L; e[2] /= L; let ends = [h.p];
    if (G.k === 'drum') S.lob(m, h.p, G, this.has('breacher', 2) ? 1.33 : 1, this.has('breacher', 3) ? 2 : 0);
    else if (G.k === 'lance') { ends = [S.lance(m, e, G, this)]; }
    else { const q = S.trace(m, e, L + 0.5, this), H = q.foe || q.b ? q : h; ends = [H.p]; S.jump(m, H, e, G, this.has('storm', 2) ? 5 : 3, this.has('storm', 3)); }
    this.spread = Math.min(G.most, this.spread + G.bloom); this.dueB += G.jump; this.dueA += (Math.random() - 0.5) * G.jump * 1.7; this.dueP += G.kick; this.yaw += (Math.random() - 0.5) * G.side * 2; S.ev('shot', { me: 1, k: G.k, sig: 1, from: m, ends, blind: this.blind }); S.noise(this.x, this.z);
  }
  // ---- gadgets land where you look, a throw away
  gadget(i) { const g = this.gad[i], S = this.sim; if (g.t > 0 || this.run) { S.ev('no', {}); return; } const used = () => { if (g.n === g.max) g.c = this.gadWait(g.k); g.n--; g.t = g.n > 0 ? 0 : g.c; }; if (g.k === 'hunter') { used(); S.release(this); return; } const c = this.cam, d = this.dir(); let t = Math.min(this.w.ray(c.x, c.y, c.z, ...d, 14), 14); const X = c.x + d[0] * Math.max(c.d + 0.6, t - 0.5), Z = c.z + d[2] * Math.max(c.d + 0.6, t - 0.5), s = this.w.stand(X, Z, this.y + (d[1] > 0.12 && this.y > 3 ? 1 : 0)); if (s < 0) { S.ev('no', {}); return; } const p = this.w.spot(s); used(); S.throw(g.k, this.muzzle(), [p.x, p.y, p.z]); }
  hurt(n, from, o = {}) { if (this.dead || this.sim.over) return; const S = this.sim; if (this.vault || this.run) n *= 0.55; if (this.cover && this.B.T.bulwark) n *= 0.8; if (o.big && this.has('breacher')) n *= 0.5; n *= S.diff.dmg * (S.o.free ? 0.3 : 1) * (1 - (S.mercy || 0)); this.hurtAt = S.t; if (this.kit > 0.3 && n > 25) this.kit = 0; const a = Math.min(this.arm, n); const had = this.arm; this.arm -= a; n -= a; if (had > 0 && this.arm <= 0) S.ev('armgone', {}); this.hp -= n; S.ev('hurt', { n: a + n, a: Math.atan2(from[0] - this.x, from[2] - this.z), big: o.big }); S.stat.took += a + n; if (this.hp <= 0) { this.hp = 0; if (this.B.T.lives && S.livesUsed !== S.step) { S.livesUsed = S.step; this.hp = this.hpM; this.arm = this.armM * 0.6; this.hurtAt = S.t; S.ev('lives', {}); S.lightning(this, 20000, 5); return; } this.dead = true; this.leave(); this.run = null; this.kit = this.load = 0; if (S.lifts < 2 && S.mates.some((q) => !q.dead)) { this.down = { t: 0, k: 0 }; S.stat.down++; S.stat.sd = (S.stat.sd || 0) + 1; S.ev('down', { from }); } else { S.stat.down++; S.ev('dead', { from }); S.lose(); } } }
}
export { wrap };
