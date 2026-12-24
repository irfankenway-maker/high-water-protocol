// The fight: everybody in it, bullets, grenades, gadgets and what happens next. No drawing here; ev() tells the rest of the game.
import { build, DRY, DECK, UP, WET } from '../level.js';
import { World } from '../world.js';
import { rng, clamp } from '../util.js';
import { Player } from './player.js';
import { Foe, KINDS } from './foes.js';
import { Mate } from './mate.js';
import { roll } from '../gear.js';
import { GADGETS } from './guns.js';
export const LEVELS = { story: { name: 'Story', dmg: 0.45, hp: 0.8, brave: 0.7 }, agent: { name: 'Agent', dmg: 1, hp: 1, brave: 1 }, veteran: { name: 'Veteran', dmg: 1.45, hp: 1.2, brave: 1.25 } };
// who stands where when you arrive: kind, x, z, and what they do until they notice you
const FIRST = [['rifle', -29, 19.5], ['rifle', -22.5, 12.4], ['flank', -13.5, 18], ['rifle', -34.5, 11.2]];
export class Sim {
  constructor(o = {}) { this.o = o; this.diff = LEVELS[o.level || 'agent']; this.threat = o.threat || 1; this.r = rng(o.seed || (Math.random() * 1e9) | 0); this.L = build(); this.w = new World(this.L); this.w.covers(); this.events = []; this.t = 0; this.foes = []; this.bombs = []; this.kit = []; this.drops = []; this.flying = []; this.boats = []; this.over = null; this.step = -1; this.mates = []; this.loot = []; this.finds = []; this.stat = { shots: 0, hits: 0, heads: 0, plates: 0, flank: 0, kills: 0, took: 0, broke: 0, down: 0, time: 0 }; this.me = new Player(this, this.L.start); this.lastSeen = { x: 0, z: 0, y: 0, t: -99 }; this.nadeAt = 14; this.storm = 0; this.pumpK = 0; this.low = 0; if (o.stat) this.stat = { ...this.stat, ...o.stat }; if (o.at) { const m = this.me; m.x = o.at.x; m.z = o.at.z; m.y = this.w.ground(m.x, m.z, o.at.y + 0.6); } if (o.squad) this.mates = [new Mate(this, 'mei'), new Mate(this, 'dev')]; this.begin(o.from || 0); }
  get team() { return this.mates.length ? [this.me, ...this.mates] : [this.me]; }
  get all() { return this.mates.length ? [...this.foes, ...this.mates] : this.foes; }
  ev(k, o = {}) { this.events.push([k, o]); }
  spawn(kind, x, z, y = 0, o = {}) { const f = new Foe(this, kind, x, z, y, o); this.foes.push(f); return f; }
  get alive() { return this.foes.filter((f) => !f.dead).length; }
  // ---- the story of the fight, step by step
  begin(s) {
    this.step = s; this.lifts = 0; const n = Math.floor((this.threat - 1) / 3) + (this.mates.length ? 2 : 0), me = this.me; this.mark = null; this.quota = []; this.wave = 0; this.tm = 0; this.wait = 0;
    if (s === 0) { FIRST.forEach(([k, x, z]) => this.spawn(k, x, z, 0, { calm: 1 })); if (n) this.spawn('rifle', -16, 25.5, 0, { calm: 1 }); this.goal = 'Take the car park'; }
    if (s === 1) { for (const [k, x, z] of [['rifle', 14, 15.5], ['rifle', 21, 22.6], ['shield', 9, 18.6]]) this.spawn(k, x, z, 0); this.spawn('sniper', 18, -2.4, UP); for (let i = 0; i < n; i++) this.spawn('flank', 36, 22, 0); this.quota = ['flank', 'rifle', 'rifle', 'flank', 'rifle']; this.goal = 'Clear the hawker centre'; }
    if (s === 2) { this.goal = 'Reach the pump in the void deck'; this.mark = { x: 0, y: DECK, z: -8.9 }; this.spawn('rifle', -8, -10.5, DECK); this.spawn('rifle', 9.6, -5, DECK); this.spawn('flank', 24, -10, DECK); }
    if (s === 3) { this.goal = 'Guard the pump until the water drops'; this.mark = { x: 0, y: DECK, z: -8.9 }; this.quota = ['rifle', 'rifle', 'flank', 'sniper', 'shield', 'rifle', 'flank', 'rifle', 'flank', 'rifle', ...Array(n).fill('rifle')]; this.wait = 3; }
    if (s === 4) { this.goal = 'Stop Captain Rask'; this.boat('heavy', 'rifle', 'flank'); this.quota = []; }
    this.mercy = 0; this.fill(); this.saved = { step: s, x: me.x, z: me.z, y: me.y, stat: { ...this.stat } }; if (s < 3) this.pumpK = 0; this.ev('goal', { s, text: this.goal });
  }
  story(dt) {
    const n = this.alive, me = this.me; this.tm += dt; if (this.over || me.dead) return;
    const stairs = [[-41.5, -2.7, UP], [41, -2.7, UP]], far = [[44, 20, DRY], [44.6, 9.5, DRY], [40, 26.5, DRY]];
    if (this.step === 0 && n <= 1 && this.tm > 4) this.begin(1); // the next ones come before the last one falls
    else if (this.step === 1) { if (this.quota.length && n <= 5 && this.tm > 14 && (this.wait -= dt) <= 0) { this.wait = 2.5; const L = far.filter(([x, z]) => Math.hypot(x - me.x, z - me.z) > 14), [x, z, y] = this.r.pick(L.length ? L : far); this.spawn(this.quota.shift(), x, z, y); } if (!this.quota.length && n <= 1) this.begin(2); }
    else if (this.step === 2) { this.storm = Math.min(0.35, this.storm + dt * 0.02); const d = Math.hypot(me.x, me.z + 8.9); this.near = d < 3.2 && me.y < 1; if (this.near && this.use) { this.useK = (this.useK || 0) + dt; if (this.useK > 1.4) { this.useK = 0; this.near = false; this.ev('pump', {}); this.begin(3); } } else this.useK = 0; }
    else if (this.step === 3) {
      this.storm = Math.min(1, this.storm + dt * 0.03); const d = Math.hypot(me.x, me.z + 6); this.away = d > 24; if (!this.away) this.pumpK = Math.min(1, this.pumpK + dt / 85); this.wait -= dt; if (this.wait <= 0 && this.quota.length && n < 6 + Math.floor(this.threat / 3)) { this.wave++; this.wait = 9; if (this.wave % 3 === 2 && !this.boats.some((b) => !b.done)) { this.boat(...this.quota.splice(0, 3)); } else for (const k of this.quota.splice(0, 2)) { const [x, z, y] = k === 'shield' || k === 'heavy' ? this.r.pick(far) : this.r.pick(stairs); this.spawn(k, x + this.r.range(-0.6, 0.6), z, y); } }
      if (!this.away && !this.quota.length && n < 2 && this.wait <= 0 && this.pumpK < 0.9) this.quota.push('rifle', 'flank'); if (this.pumpK >= 1) { this.ev('pumped', {}); this.begin(4); }
    } else if (this.step === 4) { this.storm = Math.min(1, this.storm + dt * 0.05); const boss = this.foes.find((f) => f.kind === 'heavy'); this.boss = boss || null; if (boss?.dead) { this.over = 'won'; this.overAt = this.t; for (const f of this.foes) if (!f.dead) f.flee = 1; this.ev('won', {}); } else if (boss && boss.hp < boss.hpM * 0.55 && !boss.called) { boss.called = 1; this.spawn('flank', ...this.r.pick(stairs)); this.spawn('rifle', ...this.r.pick(stairs)); this.ev('call', { f: boss }); } }
  }
  lose() { this.over = 'lost'; this.overAt = this.t; this.ev('lost', {}); }
  // Back to where this part began.
  again() { const s = this.saved; this.foes = []; this.bombs = []; this.kit = []; this.flying = []; this.boats = []; this.drops = []; this.over = null; this.focus = null; this.livesUsed = -1; this.lifts = 0; const old = this.me; this.me = new Player(this, { x: s.x, z: s.z, yaw: old.yaw }); this.me.y = s.y; this.pumpK = 0; this.useK = 0; this.nadeAt = this.t + 14; this.lastSeen.t = -99; this.boss = null; this.w.mend(); const st = { ...s.stat, time: this.stat.time, down: this.stat.down, sd: this.stat.sd }; for (const q of this.mates) q.back(); this.begin(s.step); this.stat = st; this.saved = { ...s, tries: (s.tries || 0) + 1 }; this.shelter(); this.grace = this.t + 6; this.mercy = Math.min(0.4, this.saved.tries * 0.1); this.ev('again', {}); }
  // You come back behind a low wall that faces them. They have lost you for a few seconds, and each new try hurts a little less.
  shelter() { const m = this.me, F = this.foes; let x = 0, z = 6; if (F.length) { x = F.reduce((a, f) => a + f.x, 0) / F.length; z = F.reduce((a, f) => a + f.z, 0) / F.length; } let best = null, b = 15; for (const c of this.w.cov) { if (c.high || Math.abs(c.y - m.y) > 0.8) continue; const d = Math.hypot(c.x - m.x, c.z - m.z), l = Math.hypot(x - c.x, z - c.z) || 1; if (d >= b || l < 9 || -(c.nx * (x - c.x) + c.nz * (z - c.z)) / l < 0.6 || F.some((f) => Math.hypot(f.x - c.x, f.z - c.z) < 9)) continue; b = d; best = c; } if (best) { m.x = best.x; m.z = best.z; m.y = this.w.ground(best.x, best.z, best.y + 0.6); } m.yaw = m.face = Math.atan2(x - m.x, z - m.z); for (const q of this.mates) q.back(); }
  // full pockets at the start of every part
  // Every gun empty must never end the fight: after a few seconds you find one more magazine.
  spare(dt) { const m = this.me; if (m.dead || m.stock() > 0) { this.dryT = 0; return; } this.dryT = (this.dryT || 0) + dt; if (this.dryT > 5) { this.dryT = 0; m.guns[0].left = m.guns[0].mag; m.pick(0); this.ev('no', { t: 'You find one last magazine' }); } }
  fill() { const m = this.me; m.kits = Math.max(m.kitM, m.kits); for (const g of m.guns) g.left = g.spare; }
  // A patrol boat brings some of them to the east quay.
  boat(...who) { const b = { t: 0, who: who.filter(Boolean), x: 78, z: 40, yaw: 0, done: 0, id: Math.random() }; this.boats.push(b); this.ev('boat', { b }); }
  sail(dt) { for (const b of this.boats) { b.t += dt; const T = 6.5, k = clamp(b.t / T), e = 1 - Math.pow(1 - k, 2.2); if (b.done !== 2) { const x = 86 - (86 - 48.6) * e, z = 52 - (52 - 17) * Math.pow(e, 0.7); b.yaw = Math.atan2(x - b.x, z - b.z) || b.yaw; b.v = Math.hypot(x - b.x, z - b.z) / Math.max(dt, 1e-3); b.x = x; b.z = z; } if (k >= 1 && !b.done) { b.done = 1; b.next = b.t; } if (b.done === 1 && b.t >= b.next) { const w = b.who.shift(); if (!w) { b.done = 2; b.gone = b.t; } else { const f = this.spawn(w, 45.4, 15 + this.r.range(0, 5), DRY); f.hop = 0.6; b.next = b.t + 0.8; } } if (b.done === 2) { const q = b.t - b.gone; b.x = 48.6 + q * q * 1.4; b.z = 17 - q * 3; b.yaw = Math.PI / 2 + 0.3; b.v = q * 3; } } this.boats = this.boats.filter((b) => !(b.done === 2 && b.t - b.gone > 9)); }
  noise(x, z) { for (const f of this.foes) if (f.calm && Math.hypot(f.x - x, f.z - z) < 40) this.alert(f); }
  alert(f) { for (const g of this.foes) if (g.calm && Math.hypot(f.x - g.x, f.z - g.z) < 26) g.wake(); f.wake(); }
  // ---- a line through the world. Bodies first, then walls.
  trace(o, d, max, who) {
    let t = this.w.ray(...o, ...d, max), b = this.w.hit, n = this.w.n, foe = null, part = null; if (t === Infinity) { t = max; b = null; }
    for (const f of this.foes) { if (f.dead || f === who) continue; const ex = f.x - o[0], ey = f.y + 0.9 - o[1], ez = f.z - o[2], s = ex * d[0] + ey * d[1] + ez * d[2]; if (s < -1 || s > t + 1.4) continue; const q = ex * ex + ey * ey + ez * ez - s * s; if (q > 2) continue; const h = f.hitBy(o, d, t); if (h && h.t < t) { t = h.t; foe = f; part = h.part; b = null; n = h.n; } }
    return { p: [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t], d: t, b, n, foe, part };
  }
  // A bullet arrives. True when it hurt somebody.
  strike(h, d, dmg, o = {}) {
    if (h.foe) return h.foe.hit(h, d, dmg, o); if (o.me || o.mate) for (const f of this.foes) if (!f.dead) { const e = Math.hypot(f.x - h.p[0], f.z - h.p[2]); if (e < 2.2) f.supp = Math.min(1.6, f.supp + 0.13 * (2.4 - e)); }
    if (h.b) { this.ev('spark', { p: h.p, n: h.n, mat: h.b.mat, col: h.b.col, pellet: o.pellet, wet: h.b.floor && this.w.wet(h.p[0], h.p[2], -0.1) }); if (h.b.hp) this.crack(h.b, dmg, h.p, d); } return false;
  }
  crack(b, dmg, p, d) { if (b.gone) return; if (this.w.damage(b, dmg)) { this.stat.broke++; this.ev('break', { b, p, d }); this.w.covers(); for (const f of this.foes) if (f.cov?.b === b) f.cov = null; if (this.me.cover?.b === b) this.me.leave(); } else this.ev('crack', { b, p, k: 1 - b.hp / b.full }); }
  // ---- thrown things and blasts
  throw(k, from, to, mate) { const l = Math.hypot(to[0] - from[0], to[2] - from[2]), T = clamp(l / 13, 0.35, 0.95), v = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + 4.9 * T, (to[2] - from[2]) / T]; this.flying.push({ k, p: [...from], v, T, t: 0, to, mate }); this.ev('toss', { k }); }
  nade(f, to) { const from = [f.x, f.y + 1.7, f.z], l = Math.hypot(to[0] - from[0], to[2] - from[2]), T = clamp(l / 11, 0.6, 1.5), v = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + 4.9 * T, (to[2] - from[2]) / T]; this.bombs.push({ p: from, v, T, t: 0, fuse: T + 1.7, to }); this.ev('nade', { f, to }); }
  blast(p, r, dmg, o = {}) {
    this.ev('blast', { p, r, ...o }); const hit = (x, y, z) => { const d = Math.hypot(x - p[0], y - p[1], z - p[2]); return d > r ? 0 : this.w.clear(p[0], p[1] + 0.35, p[2], x, y, z) ? 1 - (d / r) * 0.65 : 0.12; };
    for (const f of this.foes) if (!f.dead) { const k = hit(f.x, f.y + 0.9, f.z); if (k) f.hit({ p: [f.x, f.y + 1, f.z], part: 'torso', n: [0, 1, 0], d: 0, blast: 1 }, [f.x - p[0], 1, f.z - p[2]], dmg * k * 1000 * (o.foes ?? 1), { push: 9, blast: 1, me: o.me }); } if (!o.me) for (const q of this.mates) if (!q.dead) { const k = hit(q.x, q.y + 0.9, q.z); if (k > 0.05) q.hurt(dmg * k * 0.6, p); }
    const m = this.me; if (!o.me) { const c = m.chest(), k = hit(...c); if (k > 0.05) m.hurt(dmg * k, p, { big: 1 }); } for (const b of this.L.solids) if (b.hp && !b.gone) { const x = clamp(p[0], b.x0, b.x1), z = clamp(p[2], b.z0, b.z1); if (Math.hypot(x - p[0], z - p[2]) < r * 0.75 && Math.abs(b.y0 - p[1]) < 3) this.crack(b, 40000, [x, (b.y0 + b.y1) / 2, z], [x - p[0], 0.5, z - p[2]]); }
  }
  shock(p, wet) {
    const D = GADGETS.mine, r = wet ? D.water : D.burst; this.ev('shock', { p, r, wet }); let n = 0; for (const f of this.foes) { if (f.dead) continue; const d = Math.hypot(f.x - p[0], f.z - p[2]); if (d > r || Math.abs(f.y - p[1]) > 1.6 || (wet && d > D.burst && !this.w.wet(f.x, f.z, f.y))) continue; n++; f.stun = D.stun * (f.kind === 'heavy' ? 0.5 : 1); f.hit({ p: [f.x, f.y + 1, f.z], part: 'torso', n: [0, 1, 0], d: 0, blast: 1 }, [0, 1, 0], D.dmg * (wet ? 1.3 : 1) * (1 + this.me.B.gad) * this.lift, { me: 1, shock: 1, push: 1 }); this.ev('arc', { a: p, b: [f.x, f.y + 1, f.z], f }); } this.stat.shock = Math.max(this.stat.shock || 0, n); return n;
  }
  // How strong your guns are for their level: gadgets and the squad keep up with it.
  get lift() { const g = this.me.B.guns; return (g[0] + g[1] + g[2]) / 3; }
  // Lightning from one place into those nearby.
  lightning(from, dmg, most = 3) { const L = this.foes.filter((f) => !f.dead && f !== from && Math.hypot(f.x - from.x, f.z - from.z) < 10).sort((a, b) => Math.hypot(a.x - from.x, a.z - from.z) - Math.hypot(b.x - from.x, b.z - from.z)).slice(0, most); if (from !== this.me && from.hit && !from.dead) L.push(from); for (const f of L) { this.ev('arc', { a: [from.x, from.y + 1.2, from.z], b: [f.x, f.y + 1, f.z], f }); f.stun = Math.max(f.stun, 0.6); f.hit({ p: [f.x, f.y + 1.1, f.z], part: 'torso', n: [0, 1, 0], d: 0, blast: 1 }, [0, 1, 0], dmg, { me: 1, shock: 1, push: 1 }); } this.ev('zap', { p: [from.x, from.y + 1.2, from.z], n: L.length }); }
  // A plate cracked.
  broke(o) { if (o.gun?.t === 'cracker' && o.me) { const g = o.gun, n = Math.min(10, g.mag - g.n); g.n += Math.max(0, n); } }
  // Somebody fell: talents, and perhaps something to find.
  killed(f, o, head) {
    const m = this.me, T = m.B.T; if (f === this.focus) this.focus = null; if (o.me) { if (T.breath) m.mend(9); if (T.set_firstlight) m.mend(6); if (T.cell) for (const g of m.gad) g.c = Math.max(0.01, g.c - 3); if (T.set_corridor && head) m.buff('corridor', 8); const g = o.gun; if (g?.t === 'monsoon' && !this.burst) { this.burst = 1; this.blast([f.x, f.y + 0.9, f.z], 4, 26 * m.B.guns[1], { foes: 1, me: 1 }); this.burst = 0; } if (g?.t === 'ferry' && head && g.n < g.mag) g.n++; }
    if (this.o.noloot) return; const luck = (this.o.luck || 0) + (this.o.level === 'veteran' ? 0.5 : this.o.level === 'story' ? -0.3 : 0), boss = f.kind === 'heavy', n = boss ? 3 : Math.random() < (f.kind === 'rifle' || f.kind === 'flank' ? 0.2 : 0.55) || (this.stat.kills > 2 && !this.finds.length && !this.loot.length) ? 1 : 0;
    for (let i = 0; i < n; i++) { const it = roll(Math.random, this.threat, { boss: boss && !i, sure: boss && !i && this.o.sure, luck, have: this.o.have || [] }), a = Math.random() * 6.28; if (it.r === 3) (this.o.have ||= []).push(it.t); let x = f.x + Math.sin(a) * 0.9, z = f.z + Math.cos(a) * 0.9; const c = this.w.stand(x, z, f.y); if (c >= 0) { const s = this.w.spot(c); x = s.x; z = s.z; } this.loot.push({ it, x, y: this.w.ground(x, z, f.y + 0.6), z, t: 0, p: [f.x, f.y + 1, f.z] }); this.ev('loot', { it, p: [x, f.y, z] }); }
  }
  take(q) { q.done = 1; this.finds.push(q.it); this.ev('find', { it: q.it, p: [q.x, q.y, q.z] }); }
  // ---- orders for the squad
  order(k) {
    const m = this.me, d = m.dir(), c = m.cam; if (!this.mates.length || m.dead) return; let b = null, bs = 0.12; for (const f of this.foes) { if (f.dead) continue; const x = f.x - c.x, y = f.y + 1 - c.y, z = f.z - c.z, l = Math.hypot(x, y, z), a = Math.acos(clamp((x * d[0] + y * d[1] + z * d[2]) / l, -1, 1)); if (a < bs + 0.5 / l) { bs = a; b = f; } }
    if (k === 'quick') k = b ? 'focus' : 'regroup'; if (k === 'focus' && !b) { b = this.foes.filter((f) => !f.dead).sort((p, q) => Math.hypot(p.x - m.x, p.z - m.z) - Math.hypot(q.x - m.x, q.z - m.z))[0]; if (!b) k = 'regroup'; } let at = null; if (k === 'hold') { const t = Math.min(28, this.w.ray(c.x, c.y, c.z, ...d, 28)), s = this.w.stand(c.x + d[0] * (t - 0.6), c.z + d[2] * (t - 0.6), m.y); at = s >= 0 ? this.w.spot(s) : { x: m.x, y: m.y, z: m.z }; } if (k === 'focus') { this.focus = b; this.focusT = this.t; } this.orders = k; let any = false; this.mates.forEach((q, i) => { if (q.told(k, b, at, i)) any = true; }); this.ev('order', { k, f: b, at, any }); if (b?.calm) this.alert(b);
  }
  things(dt) {
    for (const q of this.loot) { q.t += dt; const m = this.me; if (q.t > 0.7 && !m.dead && Math.hypot(q.x - m.x, q.z - m.z) < 2 && Math.abs(q.y - m.y) < 1.5) this.take(q); } if (this.over === 'won' && this.t - this.overAt > 2.2) for (const q of this.loot) if (!q.done) this.take(q); this.loot = this.loot.filter((q) => !q.done);
    for (const q of this.flying) { q.t += dt; q.v[1] -= 9.8 * dt; for (let i = 0; i < 3; i++) q.p[i] += q.v[i] * dt; if (q.t >= q.T) { q.done = 1; const D = GADGETS[q.k]; this.kit.push({ k: q.k, x: q.to[0], y: q.to[1], z: q.to[2], t: 0, hp: D.hp || 1, yaw: this.me.yaw, pitch: 0, wait: 0.7, mate: q.mate, D, wet: this.w.wet(q.to[0], q.to[2], q.to[1]) }); this.ev('planted', { k: q.k, p: q.to }); } } this.flying = this.flying.filter((q) => !q.done);
    for (const b of this.bombs) { b.t += dt; if (b.t < b.T) { b.v[1] -= 9.8 * dt; for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt; } else if (!b.down) { b.down = 1; b.p = [...b.to]; this.ev('clink', { p: b.p }); } if (b.t > b.fuse) { b.done = 1; this.blast(b.p, 4.4, 85, { foes: 0.35 }); } } this.bombs = this.bombs.filter((b) => !b.done);
    for (const g of this.kit) {
      g.t += dt; const D = g.D; if (g.t > D.life || g.hp <= 0) { g.done = 1; this.ev('kitgone', { g }); continue; }
      if (g.k === 'mine') { if (g.t > 0.6) for (const f of this.foes) if (!f.dead && Math.abs(f.y - g.y) < 1.6 && Math.hypot(f.x - g.x, f.z - g.z) < D.reach + (g.wet && this.w.wet(f.x, f.z, f.y) ? 1.6 : 0)) { g.done = 1; this.shock([g.x, g.y + 0.15, g.z], g.wet); break; } }
      else { let best = null, bd = D.range; for (const f of this.foes) { if (f.dead) continue; const d = Math.hypot(f.x - g.x, f.z - g.z); if (d < bd && this.w.clear(g.x, g.y + 0.75, g.z, f.x, f.y + (f.low > 0.5 ? 0.95 : 1.35), f.z)) { bd = d; best = f; } } g.foe = best; g.wait -= dt; if (best) { const ty = Math.atan2(best.x - g.x, best.z - g.z), tp = Math.atan2(best.y + (best.low > 0.5 ? 0.85 : 1.2) - g.y - 0.75, bd); let e = ty - g.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); g.yaw += clamp(e, -dt * 5, dt * 5); g.pitch += clamp(tp - g.pitch, -dt * 3, dt * 3); if (g.wait <= 0 && Math.abs(e) < 0.12) { g.wait = 60 / D.rpm; g.burst = (g.burst || 0) + 1; if (g.burst > 9) { g.burst = 0; g.wait = 0.5; } const s = 0.018, a = g.yaw + (Math.random() - 0.5) * s * 2, p = g.pitch + (Math.random() - 0.5) * s * 2, d = [Math.sin(a) * Math.cos(p), Math.sin(p), Math.cos(a) * Math.cos(p)], o = [g.x + d[0] * 0.4, g.y + 0.75, g.z + d[2] * 0.4], h = this.trace(o, d, 60); this.strike(h, d, D.dmg * (g.mate ? 0.8 : 1 + this.me.B.gad) * this.lift, { me: 1, turret: 1, head: 1.3, push: 0.4 }); this.ev('shot', { turret: g, from: o, ends: [h.p] }); } } else g.yaw += Math.sin(g.t * 0.8) * dt * 0.5; }
    } this.kit = this.kit.filter((g) => !g.done);
    for (const b of this.L.boxes) { const m = this.me; if (b.wait > 0) b.wait -= dt; else if (Math.hypot(b.x - m.x, b.z - m.z) < 1.9 && Math.abs(b.y - m.y) < 1.5 && !m.dead && (m.kits < m.kitM || m.guns.some((g) => g.left < g.spare * 0.7))) { this.fill(); b.wait = 45; this.ev('box', { b }); } }
    for (const q of this.drops) { q.t += dt; const m = this.me, d = Math.hypot(q.x - m.x, q.z - m.z); if (d < 2.6 && Math.abs(q.y - m.y) < 1.5 && !m.dead && q.t > 0.5) { q.done = 1; if (q.k === 'kit') m.kits = Math.min(m.kitM + 2, m.kits + 1); else for (const g of m.guns) g.left = Math.min(g.spare, g.left + Math.ceil(g.mag * 1.5)); this.ev('pick', { k: q.k }); } } this.drops = this.drops.filter((q) => !q.done && q.t < 60);
  }
  update(dt, inp) {
    this.t += dt; { const to = this.step > 3 ? 1 : this.step === 3 ? this.pumpK : 0; this.low += (to * 0.3 - this.low) * Math.min(1, dt * 0.8); this.w.low = this.low; } if (!this.over) this.stat.time += dt; this.use = inp.use; const me = this.me; me.update(dt, inp); if (this.o.free) for (const g of me.guns) g.left = g.spare; else this.spare(dt); this.sail(dt); this.tokens = Math.round((2 + this.threat * 0.16 + (this.mates.length ? 2 : 0)) * this.diff.brave); let busy = 0; for (const f of this.foes) if (f.firing > 0) busy++; this.busy = busy; for (const f of this.foes) f.update(dt); this.squad(dt, inp); this.things(dt); this.story(dt);
    // one grenade now and then, when you stay in the same place
    const mv = Math.hypot(me.x - (this.px ?? me.x), me.z - (this.pz ?? me.z)); if (mv > 3) { this.px = me.x; this.pz = me.z; this.sat = 0; } else { this.px ??= me.x; this.pz ??= me.z; this.sat = (this.sat || 0) + dt; }
    if (this.t > this.nadeAt && this.sat > 6 && !this.over && !me.dead) { const L = this.foes.filter((f) => !f.dead && !f.calm && f.kind !== 'shield' && f.kind !== 'sniper' && !(f.stun > 0) && f.sees && Math.hypot(f.x - me.x, f.z - me.z) < 24 && Math.hypot(f.x - me.x, f.z - me.z) > 6 && Math.abs(f.y - me.y) < 5); if (L.length) { const f = this.r.pick(L), a = Math.random() * 6.28; this.nade(f, [me.x + Math.sin(a) * 1.1, me.y + 0.08, me.z + Math.cos(a) * 1.1]); f.tossT = 0.7; f.say('nade'); this.nadeAt = this.t + (15 + Math.random() * 8) / this.diff.brave; } else this.nadeAt = this.t + 1.5; }
    if (this.foes.length > 26) { const i = this.foes.findIndex((f) => f.dead && this.t - f.diedAt > 12); if (i >= 0) this.foes.splice(i, 1); }
  }
  // You and your squad look after each other.
  squad(dt, inp) {
    if (!this.mates.length) return; const m = this.me; if (inp.order) this.order(inp.order); if (this.focus && (this.focus.dead || this.t - this.focusT > 14)) this.focus = null; for (const q of this.mates) q.update(dt);
    if (m.down && !this.over) { if (!this.mates.some((q) => !q.dead) || m.down.t > 16) { m.down = null; this.ev('dead', { from: [m.x, m.y, m.z + 1] }); this.lose(); } }
    this.help = null; if (!m.dead && !this.near) for (const q of this.mates) if (q.dead && Math.hypot(q.x - m.x, q.z - m.z) < 2.1 && Math.abs(q.y - m.y) < 1.2) { this.help = q; if (inp.use) { q.lift = (q.lift || 0) + dt; if (q.lift > 1.6) { q.getup(0.7); this.help = null; } } else q.lift = 0; }
  }
  // Letters for the last page.
  score() { const s = this.stat, acc = s.shots ? s.hits / s.shots : 0, pts = Math.round({ story: 0.8, agent: 1, veteran: 1.4 }[this.o.level || 'agent'] * ((s.kills - (s.mk || 0) * 0.6) * 100 + s.heads * 60 + s.plates * 35 + s.flank * 80 + acc * 1500 + Math.max(0, 900 - s.time) * 2 - (s.took * 150) / this.me.armM - s.down * 600)); return { ...s, acc, pts: Math.max(0, pts), grade: pts > 9000 ? 'S' : pts > 7200 ? 'A' : pts > 5000 ? 'B' : pts > 3000 ? 'C' : 'D' }; }
}
export { KINDS, WET };
