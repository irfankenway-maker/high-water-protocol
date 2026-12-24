// The missions: where each one plays, its parts, who comes when, and what is said. A part begins with begin() and is watched by story(); S is the fight.
import { DRY, DECK, UP } from '../plan.js';
import { VOICE } from './lines.js';
import { floods, send, near, lane } from './flood.js';
import { GATES } from '../maps/marina.js';
// Finds a place away from you, so nobody appears in front of your eyes.
const away = (S, L, d = 14) => { const m = S.me, Q = L.filter(([x, z, y]) => Math.hypot(x - m.x, z - m.z) > d && !(Math.hypot(x - m.x, z - m.z) < 30 && S.w.clear(m.cam.x, m.cam.y, m.cam.z, x, y + 1.2, z))); return S.r.pick(Q.length ? Q : L.filter(([x, z]) => Math.hypot(x - m.x, z - m.z) > d * 0.7).length ? L.filter(([x, z]) => Math.hypot(x - m.x, z - m.z) > d * 0.7) : L); };
// Pasir Quay: a crane picks its box up again after a while, never through the Hauler and never while it is about to run.
function relift(S) {
  const { drops, fallen } = S.L, me = S.me, B = S.boss && !S.boss.dead && S.boss.big ? S.boss : null; let busy = 0; drops.forEach((q, i) => {
    if (!q.gone || S.dropT[i] === undefined) return; const x = (q.x0 + q.x1) / 2; if (S.liftT[i]) { if (S.t - S.liftT[i] > 4) { q.gone = false; q.hp = q.full; S.dropT[i] = undefined; S.liftT[i] = 0; S.ev('mended', { b: q }); } else busy = 1; return; } if (S.t - S.dropT[i] < 26) return;
    if (B && (B.mode === 'ram' || B.mode === 'warn' || (B.mode === 'hot' && B.hot - B.mt < 4.2) || (B.mode === 'hold' && B.next < 0.2) || Math.abs(B.x - x) < 7.5)) return;
    S.liftT[i] = S.t; busy = 1; fallen[i].gone = true; S.w.plan(0, 0, 999, 999); S.w.covers(); for (const p of S.all) if (p.cov?.b === fallen[i]) p.cov = null; if (me.cover?.b === fallen[i]) me.leave(); S.ev('lift', { i });
  }); S.lifting = busy;
}
export const MISSIONS = {
  block: {
    name: 'Block 217', map: 'block', place: 'The flooded estate', text: 'Get to the pump under the block, start it, and keep it running.', won: 'The pump is yours. Water is leaving the estate, and people are coming back up the stairs.', done: 'Block 217 is ours', boss: 'Captain Rask', swing: 'Rask swings. Step back!',
    subs: ['They have not seen you. Take your first shot before they do.', 'Corvane holds it with a shield and a marksman upstairs.', 'The switch is on the pump itself.', 'Stay close. It stops when you walk away.', 'Break the pack on his back.'], bar: 3,
    begin(S, s, n) {
      if (s === 0) { for (const [k, x, z] of [['rifle', -29, 19.5], ['rifle', -22.5, 12.4], ['flank', -13.5, 18], ['rifle', -34.5, 11.2]]) S.spawn(k, x, z, 0, { calm: 1 }); if (n) S.spawn('rifle', -16, 25.5, 0, { calm: 1 }); S.goal = 'Take the car park'; }
      if (s === 1) { for (const [k, x, z] of [['rifle', 14, 15.5], ['rifle', 21, 22.6], ['shield', 9, 18.6]]) S.spawn(k, x, z, 0); S.spawn('sniper', 18, -2.4, UP); for (let i = 0; i < n; i++) S.spawn('flank', 36, 22, 0); S.quota = ['flank', 'rifle', 'rifle', 'flank', 'rifle']; S.goal = 'Clear the hawker centre'; }
      if (s === 2) { S.goal = 'Reach the pump in the void deck'; S.mark = { x: 0, y: DECK, z: -8.9 }; S.spawn('rifle', -8, -10.5, DECK); S.spawn('rifle', 9.6, -5, DECK); S.spawn('flank', 24, -10, DECK); }
      if (s === 3) { S.goal = 'Guard the pump until the water drops'; S.mark = { x: 0, y: DECK, z: -8.9 }; S.quota = ['rifle', 'rifle', 'flank', 'sniper', 'shield', 'rifle', 'flank', 'rifle', 'flank', 'rifle', ...Array(n).fill('rifle')]; S.wait = 3; }
      if (s === 4) { S.goal = 'Stop Captain Rask'; S.boat('heavy', 'rifle', 'flank'); } if (s < 3) S.pumpK = 0;
    },
    story(S, dt, n) {
      const me = S.me, { stairs, far } = S.L;
      if (S.step === 0 && n <= 1 && S.tm > 4) S.begin(1); // the next ones come before the last one falls
      else if (S.step === 1) { if (S.quota.length && n <= 5 && S.tm > 14 && (S.wait -= dt) <= 0) { S.wait = 2.5; const L = far.filter(([x, z]) => Math.hypot(x - me.x, z - me.z) > 14), [x, z, y] = S.r.pick(L.length ? L : far); S.spawn(S.quota.shift(), x, z, y); } if (!S.quota.length && n <= 1) S.begin(2); }
      else if (S.step === 2) { S.storm = Math.min(0.35, S.storm + dt * 0.02); if (S.hold(dt, Math.hypot(me.x, me.z + 8.9) < 3.2 && me.y < 1, 'start the pump')) { S.ev('pump', { p: [0, 1, -10] }); S.begin(3); } }
      else if (S.step === 3) {
        S.storm = Math.min(1, S.storm + dt * 0.03); const d = Math.hypot(me.x, me.z + 6); S.away = d > 24; if (!S.away) S.pumpK = Math.min(1, S.pumpK + dt / 85); S.wait -= dt; if (S.wait <= 0 && S.quota.length && n < 6 + Math.floor(S.threat / 3)) { S.wave++; S.wait = 9; if (S.wave % 3 === 2 && !S.boats.some((b) => !b.done)) { S.boat(...S.quota.splice(0, 3)); } else for (const k of S.quota.splice(0, 2)) { const [x, z, y] = k === 'shield' ? S.r.pick(far) : S.r.pick(stairs); S.spawn(k, x + S.r.range(-0.6, 0.6), z, y); } }
        if (!S.away && !S.quota.length && n < 2 && S.wait <= 0 && S.pumpK < 0.9 && S.extra < 8) { S.quota.push('rifle', 'flank'); S.extra += 2; } S.barK = S.pumpK; S.barT = S.away ? 'Too far from the pump. It has stopped.' : `Water down ${Math.round(S.pumpK * 100)}%`; if (S.pumpK >= 1) { S.ev('pumped', { p: [0, 1, -10] }); S.begin(4); }
      } else if (S.step === 4) { S.storm = Math.min(1, S.storm + dt * 0.05); const boss = S.last(); if (boss && !boss.dead && boss.hp < boss.hpM * 0.55 && !boss.called) { boss.called = 1; S.spawn('flank', ...S.r.pick(stairs)); S.spawn('rifle', ...S.r.pick(stairs)); S.ev('call', { f: boss }); } }
      S.pumping = S.step > 3 ? 1 : S.step === 3 ? S.pumpK : 0;
    },
  },
  stack: {
    name: 'Car Park 9', map: 'stack', place: 'The signal station', text: 'Two decks still stand above the water, and the army’s signal mast on top of them. Bring it down.', won: 'The mast is in the sea. Across the city, their radios have gone quiet.', done: 'The mast is down', boss: 'Major Voss', swing: 'Voss swings. Step back!',
    subs: ['The gate guards look the other way. Choose your wall first.', 'They stand under the deck, one at each end.', 'Take the car ramp, the stairs, or climb the fallen deck.', 'The charges need time. Do not let them reach the mast.', 'Two generators feed his shield. Break them first.'], bar: 3,
    begin(S, s, n) {
      const Y = UP; S.storm = Math.max(S.storm, [0, 0, 0.08, 0.2, 0.35][s]);
      if (s === 0) { for (const [k, x, z] of [['rifle', -31.8, 15.2], ['rifle', -33.6, 21], ['flank', -42, 10.4], ['rifle', -29, 8]]) S.spawn(k, x, z, 0, { calm: 1 }); if (n) S.spawn('rifle', -44, 17.4, 0, { calm: 1 }); S.goal = 'Get through the gate'; }
      if (s === 1) { S.goal = 'Switch off the two relays'; S.cut = [0, 0]; for (const [k, x, z] of [['rifle', -14.5, -5], ['rifle', -17, 17.6], ['shield', -6, 14.4], ['rifle', 5.4, -4], ['flank', 8, 17]]) S.spawn(k, x, z, DRY); for (let i = 0; i < n; i++) S.spawn('rifle', 24, i % 2 ? 18 : -3, DRY); S.quota = ['rifle', 'drone', 'flank', 'rifle', 'drone', 'rifle', 'flank']; S.wait = 16; }
      if (s === 2) { S.goal = 'Get up to the roof'; S.mark = { x: 31, y: Y, z: 11.4 }; for (const [k, x, z] of [['rifle', 0.6, -1], ['rifle', 12, 16], ['flank', -14, 14], ['sniper', 35, 6.6], ['rifle', 23, 11]]) S.spawn(k, x, z, Y); S.spawn('drone', 6, 3, Y); for (let i = 0; i < n; i++) S.spawn('rifle', 20, i % 2 ? 17 : -5, Y); }
      if (s === 3) { S.goal = 'Guard the charges'; S.mark = { x: 31, y: Y, z: 11.4 }; S.fuse = 0; S.quota = ['drone', 'drone', 'rifle', 'flank', 'rifle', 'shield', 'drone', 'rifle', 'flank', 'rifle', 'drone', 'flank', 'rifle', ...Array(n).fill('rifle')]; S.wait = 2; }
      if (s === 4) { S.goal = 'Stop Major Voss'; S.spawn('voss', 38, -9, Y); S.spawn('rifle', 36.6, -7, Y); S.spawn('rifle', 36.6, -10, Y); if (n > 1) S.spawn('flank', 38, -6, Y); S.quota = ['drone', 'flank', 'rifle', 'drone', 'rifle', 'flank']; S.wait = 20; S.shellAt = S.t + 15; for (const g of S.L.gens) if (g.gone || g.hp < g.full) { g.gone = false; g.hp = g.full; S.ev('mended', { b: g }); S.w.plan(0, 0, 999, 999); S.w.covers(); } }
      if (s < 4) S.mastK = 0; else S.mastK = 1;
    },
    story(S, dt, n) {
      const me = S.me, { stairs, far, relays } = S.L, up = me.y > 3;
      if (S.step === 0) { if (n <= 1 && S.tm > 4) S.begin(1); }
      else if (S.step === 1) {
        const i = relays.findIndex((q, k) => !S.cut[k] && Math.hypot(q.x - me.x, q.z - me.z) < 2.2 && me.y < 2); if (S.hold(dt, i >= 0, 'switch off the relay')) { S.cut[i] = 1; S.ev('relay', { p: [relays[i].x, 1.2, relays[i].z], f: null, left: S.cut.filter((c) => !c).length }); if (S.quota.length < 3) S.quota.push('rifle', 'drone'); S.wait = 0; S.fill(); }
        const L = relays.filter((q, k) => !S.cut[k]).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)); S.mark = L[0] ? { x: L[0].x, y: DRY, z: L[0].z } : null; if (S.quota.length && n <= 5 && (S.wait -= dt) <= 0) { S.wait = 4; S.spawn(S.quota.shift(), ...away(S, far)); } if (!L.length) S.begin(2);
      } else if (S.step === 2) { S.storm = Math.min(0.2, S.storm + dt * 0.004); const d = Math.hypot(me.x - 31, me.z - 14.4); if (S.hold(dt, up && d < 3.4, 'set the charges')) { S.ev('pump', { p: [31, 5, 14.4] }); S.begin(3); } }
      else if (S.step === 3) {
        S.storm = Math.min(0.35, S.storm + dt * 0.004); const d = Math.hypot(me.x - 31, me.z - 14.4), T = 70; S.away = !up || d > 30; const near = S.foes.some((f) => !f.dead && f.kind !== 'drone' && f.y > 3 && Math.hypot(f.x - 31, f.z - 14.4) < 4.2); S.stopped = near; if (!S.away && !near) S.fuse = Math.min(1, S.fuse + dt / T); S.barK = S.fuse; S.barT = S.away ? 'Too far from the mast. The countdown waits.' : near ? 'They are at the charges. Drive them off.' : `Ready in ${Math.ceil((1 - S.fuse) * T)} s`; S.wait -= dt;
        if (S.wait <= 0 && S.quota.length && n < 6 + Math.floor(S.threat / 3)) { S.wait = 7.5; for (const k of S.quota.splice(0, 2)) { const [x, z, y] = away(S, stairs, 12); S.spawn(k, x + S.r.range(-0.6, 0.6), z + S.r.range(-0.6, 0.6), y); } } if (!S.quota.length && n < 2 && S.fuse < 0.9 && S.extra < 8) { S.quota.push('rifle', 'drone'); S.extra += 2; } if (S.fuse >= 1) { S.ev('mast', { p: [31, UP + 1, 14.4] }); S.mastK = 0.001; S.begin(4); S.mastK = 0.001; for (const f of S.foes) if (!f.dead && !f.K.boss && Math.hypot(f.x - 31, f.z - 14.4) < 9) f.stun = 2.5; }
      } else if (S.step === 4) {
        S.storm = Math.min(0.5, S.storm + dt * 0.004); if (S.mastK < 1) S.mastK = Math.min(1, S.mastK + dt / 3.4); const boss = S.last(); if (!boss || boss.dead) return; const G = S.L.gens.filter((g) => !g.gone); if (boss.gens !== undefined && G.length < boss.gens) { S.ev('gen', { left: G.length, f: boss }); if (!G.length) boss.stun = 3; } boss.gens = G.length; boss.guard = G.length ? 0.12 : 1;
        if (!me.dead && S.t > S.shellAt && !boss.stun && S.tm > 6) { S.shellAt = S.t + (G.length ? 12 : 9) / S.diff.brave; S.salvo(boss); } if (S.quota.length && n < 5 && (S.wait -= dt) <= 0) { S.wait = 11; S.spawn(S.quota.shift(), ...away(S, stairs, 12)); } if (boss.hp < boss.hpM * 0.5 && !boss.called) { boss.called = 1; S.quota.push('drone', 'flank', 'drone'); S.wait = 0; S.ev('call', { f: boss }); }
      }
    },
  },
  lantern: {
    name: 'Lantern Street', map: 'lantern', place: 'Flooded Chinatown', text: 'Tide raiders hold the old quarter and open the flood gates when they please. Shut the gates and bring the medicine out.', won: 'The gates are shut and the medicine is on its way. Tonight the lanterns are lit for the people who live here.', done: 'Lantern Street is ours', boss: 'The Ferryman', swing: 'The Ferryman swings. Step back!',
    subs: ['No uniforms here. These are tide raiders, and they do not know you are coming.', 'They come up out of the water. Watch the road, not only the walls.', 'When the tide comes in, get off the road and onto the walks.', 'Stay on the roof while it is packed. They will use the stairs and the bridge.', 'His chains stop bullets. When he stands under a great sign, shoot it down.'], bar: 3,
    begin(S, s, n) {
      const Y = UP, up = (k, x, z) => S.surface(k, x, z); S.storm = Math.max(S.storm, [0, 0.02, 0.06, 0.12, 0.2][s]); S.pumping = 0;
      if (s === 0) { for (const [k, x, z, y] of [['raider', -33.4, 5, 0], ['raider', -31.6, 17.2, DRY], ['diver', -28.6, 9.6, 0], ['raider', -25.8, 1, DRY]]) S.spawn(k, x, z, y, { calm: 1 }); if (n) S.spawn('raider', -37, 1, DRY, { calm: 1 }); S.goal = 'Enter Lantern Street'; }
      if (s === 1) { S.goal = 'Clear the night market'; for (const [k, x, z, y] of [['raider', -13, 5, 0], ['raider', -8, 17.2, DRY], ['raider', -3, 0.8, DRY], ['harpoon', 10.9, 6, Y], ['raider', 3, 9, 0]]) S.spawn(k, x, z, y); for (let i = 0; i < n; i++) S.spawn('raider', 14, i % 2 ? 17.3 : 5, 0); S.quota = ['diver', 'diver', 'raider', 'diver', 'raider', 'diver']; S.wait = 9; }
      if (s === 2) { S.goal = 'Shut the two flood gates'; S.cut = [0, 0]; S.turned = [0, 0]; S.tide = 0; S.tideT = 9; for (const [k, x, z, y] of [['raider', -23, -9, DRY], ['raider', -17.4, -4.6, DRY], ['raider', 37, 17.4, DRY], ['raider', 33, 17.2, DRY], ['harpoon', 30, 12, 0]]) S.spawn(k, x, z, y); for (let i = 0; i < n; i++) S.spawn('raider', i % 2 ? 26 : -12, 17.3, DRY); S.quota = ['diver', 'raider', 'diver', 'harpoon', 'raider', 'diver', 'raider']; S.wait = 11; }
      if (s === 3) { S.goal = 'Hold the medicine hall roof'; S.mark = { x: 22, y: Y, z: 26.8 }; S.fuse = 0; S.quota = ['raider', 'diver', 'raider', 'harpoon', 'raider', 'diver', 'raider', 'diver', 'raider', 'raider', 'diver', ...Array(n).fill('raider')]; S.wait = 5; S.tide = 0; }
      if (s === 4) { S.goal = 'Stop the Ferryman'; S.dropT = S.dropT || []; for (const b of S.L.drops) if (b.gone || b.hp < b.full) { b.gone = false; b.hp = b.full; S.ev('mended', { b }); } S.dropT = []; const b = S.spawn('ferry', 42, 9, 0); b.hookT = 7; for (const [x, z] of [[39, 5], [39, 13]]) S.spawn('raider', x, z, 0); if (n > 1) S.spawn('raider', 41, 6.5, 0); S.quota = ['diver', 'raider', 'diver', 'raider', 'diver', 'raider']; S.wait = 16; void up; }
      if (s > 2) { S.cut = [1, 1]; S.turned = [1, 1]; } if (s < 4) S.dropT = [];
    },
    story(S, dt, n) {
      const me = S.me, { stairs, relays, drops } = S.L, wells = [[-37, 6], [-28.4, 6.6], [-20.6, 9.6], [-9, 13.6], [-3, 7], [3, 13.6], [13, 9.4], [20, 13.6], [24.4, 11.8], [31.6, 6.4], [39.6, 13.2]], come = () => { const k = S.quota.shift(), D = wells.map(([x, z]) => [Math.hypot(x - me.x, z - me.z), x, z]).filter((q) => q[0] > (k === 'diver' ? 6 : 10)).sort((a, b) => a[0] - b[0]), q = D[S.r.int(0, Math.min(3, D.length - 1))]; S.surface(k, q[1], q[2]); };
      if (S.step === 0) { if (n <= 1 && S.tm > 4) S.begin(1); }
      else if (S.step === 1) { if (S.quota.length && n <= 5 && (S.wait -= dt) <= 0) { S.wait = 4.5; come(); if (S.quota.length && n < 4) come(); } if (!S.quota.length && n <= 1) S.begin(2); }
      else if (S.step === 2) {
        const i = relays.findIndex((q, k) => !S.cut[k] && Math.hypot(q.x - me.x, q.z - me.z) < 1.9 && me.y < 2); if (S.hold(dt * 0.8, i >= 0, 'turn the wheel')) { S.cut[i] = 1; S.turned[i] = 1; S.ev('gate', { p: [relays[i].wx, 1.2, relays[i].wz], left: S.cut.filter((c) => !c).length }); S.quota.push('diver', 'raider'); S.wait = 1; S.fill(); } else for (let k = 0; k < 2; k++) if (!S.cut[k]) S.turned[k] = k === i ? S.useK / 1.4 : 0;
        const L = relays.filter((q, k) => !S.cut[k]).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)); S.mark = L[0] ? { x: L[0].x, y: DRY, z: L[0].z } : null; if (S.quota.length && n <= 5 && (S.wait -= dt) <= 0) { S.wait = 5; come(); }
        // the tide: in for a while, out for a while. It falls for good when both gates are shut
        if (!S.tide && !S.warned && S.tideT < 3.2) { S.warned = 1; S.ev('swell', {}); } if ((S.tideT -= dt) < 0) { S.tide = S.tide ? 0 : 1; S.tideT = S.tide ? 17 : 15; S.warned = 0; S.ev(S.tide ? 'surge' : 'ebb', {}); if (S.tide) for (let k = 0; k < 2 && S.quota.length && n < 7; k++) come(); } if (!L.length) S.begin(3);
      } else if (S.step === 3) {
        const d = Math.hypot(me.x - 22, me.z - 26), T = 62; S.away = me.y < 3 || d > 17; if (!S.away) S.fuse = Math.min(1, S.fuse + dt / T); S.barK = S.fuse; S.barT = S.away ? 'The packing waits for you. Get back to the roof.' : `Medicine packed ${Math.round(S.fuse * 100)}%`; S.wait -= dt;
        if (S.wait <= 0 && S.quota.length && n < 6 + Math.floor(S.threat / 3)) { S.wait = 7.5; for (const k of S.quota.splice(0, 2)) { const L = k === 'harpoon' ? [[0.4, 0.8, UP], [14, 0.6, UP]] : [stairs[1], [10.9, 1, UP], stairs[0], [10.4, 26, UP]], [x, z, y] = away(S, L, 10); S.spawn(k, x + S.r.range(-0.5, 0.5), z + S.r.range(-0.5, 0.5), y); } } if (!S.quota.length && n < 2 && S.fuse < 0.88 && S.extra < 8) { S.quota.push('raider', 'diver'); S.extra += 2; } if (S.fuse >= 1) { S.ev('packed', {}); S.begin(4); }
      } else if (S.step === 4) {
        S.storm = Math.min(0.4, S.storm + dt * 0.004); const b = S.last(); if (!b || b.dead) { S.pumping = 1; return; } const L = drops.filter((q) => !q.gone); b.open = Math.max(0, (b.open || 0) - dt); b.guard = b.open > 0 ? 1 : 0.1; for (const [i, q] of drops.entries()) if (q.gone && S.dropT[i] !== undefined && S.t - S.dropT[i] > 20 && !(b.open > 0)) { q.gone = false; q.hp = q.full; S.dropT[i] = undefined; S.ev('mended', { b: q }); }
        const t = L.map((q) => ({ q, x: (q.x0 + q.x1) / 2, z: (q.z0 + q.z1) / 2 })).sort((p, q) => Math.hypot(p.x - b.x, p.z - b.z) - Math.hypot(q.x - b.x, q.z - b.z))[0]; S.under = t && Math.hypot(t.x - b.x, t.z - b.z) < 3 ? t.q : null; S.sign = t && b.guard < 1 ? { x: t.x, y: t.q.y0, z: t.z, now: !!S.under } : null;
        // the anchor: he drags you to him when you keep your distance
        b.hookT -= dt; const e = Math.hypot(me.x - b.x, me.z - b.z), free = !(b.open > 0) && !(b.stun > 0) && !me.dead; if (!free || !L.includes(b.at)) b.at = null; if (free && !b.at && b.hookT < 4 && L.length) { const far = (q) => Math.abs(Math.hypot((q.x0 + q.x1) / 2 - me.x, (q.z0 + q.z1) / 2 - me.z) - 13) + 0.35 * Math.hypot((q.x0 + q.x1) / 2 - b.x, (q.z0 + q.z1) / 2 - b.z); b.at = [...L].sort((p, q) => far(p) - far(q))[0]; } if (b.at && !b.aimHook && b.hookT > 4 && b.hookT < b.hookN - 2.2) b.at = null; b.spot = b.at ? { x: (b.at.x0 + b.at.x1) / 2, z: (b.at.z0 + b.at.z1) / 2 } : null; const there = !b.spot || Math.hypot(b.spot.x - b.x, b.spot.z - b.z) < 0.9; if (free && b.hookT < 0 && there && b.sees && e > 3.5 && e < 32 && !(b.reload > 0) && !b.aimHook) { b.aimHook = 1.9; S.ev('reach', { f: b }); } if (b.hookT < -9) { b.hookT = 7; b.at = null; } if (b.aimHook > 0) { b.aimHook -= dt; b.n = 0; b.wait = 0.8; if (b.stun > 0) { b.aimHook = 0; b.hookT = 6; } else if (b.aimHook <= 0) { b.aimHook = 0; b.hookT = b.hookN = 10 / S.diff.brave; const was = b.tg_; b.tg_ = null; b.hook(34); b.tg_ = was; } }
        if (S.quota.length && n < 5 && (S.wait -= dt) <= 0) { S.wait = 10; come(); } if (b.hp < b.hpM * 0.5 && !b.called) { b.called = 1; S.quota.push('diver', 'harpoon', 'diver'); S.wait = 0; S.ev('call', { f: b }); }
      }
      if (S.step !== 4 || !S.over) S.pumping = S.step === 2 && S.tide ? -1 : 0;
    },
    // A great sign comes down: whoever stands below it is crushed or knocked flat.
    fell(S, b) {
      const i = S.L.drops.indexOf(b); if (i < 0) return; S.dropT[i] = S.t; const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; S.ev('signfall', { p: [x, b.y0, z] }); S.later = (S.later || []).concat({ t: S.t + 0.92, f: () => { S.ev('signdown', { p: [x, 0.2, z] }); for (const f of S.foes) { const d = Math.hypot(f.x - x, f.z - z); if (f.dead || d > 3 || f.y > 3) continue; if (f.K.boss) { f.open = 17; f.guard = 1; f.stun = 4; f.reload = 0; f.aimHook = 0; for (const k in f.plates) if (f.plates[k] > 0) { f.plates[k] = 0; S.stat.plates++; S.ev('plate', { f, mute: 1, part: k, p: [f.x, f.y + 1.4, f.z], d: [0, -1, 0] }); } f.hp -= f.hpM * 0.08; S.stat.signs = (S.stat.signs || 0) + 1; S.ev('crushed', { f }); } else f.hit({ p: [f.x, f.y + 1.3, f.z], part: 'torso', n: [0, 1, 0], d: 0 }, [0, -1, 0], 400000, { me: 1, blast: 1, push: 6 }); } if (Math.hypot(S.me.x - x, S.me.z - z) < 2.4 && S.me.y < 3) S.me.hurt(45, [x, 3, z], { big: 1 }); } });
    },
  },
  port: {
    name: 'Pasir Quay', map: 'port', place: 'The drowned port', text: 'Corvane sits on a ship full of rice while the blocks go hungry. Wake the cranes, load the boats, and send it home.', won: 'Four hundred tonnes of rice are on the water. The queue at the hawker centre will be short tomorrow.', done: 'The rice is on its way', boss: 'The Hauler', swing: 'The Hauler swings. Step back!',
    subs: ['Four guards, no alarm yet. The boxes hide you well.', 'See the boxes over the lane? Shoot one, and it falls on whoever is below.', 'One switch box on the wharf, one in the yard.', 'Stay on the ship while the cranes work. They will come up both gangways.', 'Stay off the red tracks. Then shoot its open coolers.'], bar: 3,
    begin(S, s, n) {
      const Y = UP; S.storm = Math.max(S.storm, [0, 0, 0.04, 0.1, 0.16][s]); S.crane = s > 2 ? 1 : 0;
      if (s === 0) { for (const [k, x, z, y] of [['rifle', -31, 17.6, DRY], ['rifle', -33.6, 6, 0], ['flank', -38, 25.6, DRY], ['rifle', -34.6, 3, DRY]]) S.spawn(k, x, z, y, { calm: 1 }); if (n) S.spawn('rifle', -26.6, 24, DRY, { calm: 1 }); S.goal = 'Clear the west gate'; }
      if (s === 1) { S.goal = 'Clear the lane under the boxes'; for (const [k, x, z, y] of [['rifle', -10.4, 7.6, 0], ['shield', -7.4, 9.8, 0], ['rifle', 4.6, 7.4, 0], ['flank', -12, 18, DRY], ['rifle', 6.6, 10.6, 0]]) S.spawn(k, x, z, y); S.spawn('sniper', 3.4, 24.6, Y); for (let i = 0; i < n; i++) S.spawn('rifle', 20, i % 2 ? 7.6 : 10.6, 0); S.quota = ['rifle', 'flank', 'drone', 'rifle', 'drone', 'rifle']; S.wait = 11; }
      if (s === 2) { S.goal = 'Switch on the two cranes'; S.cut = [0, 0]; for (const [k, x, z, y] of [['rifle', -16, 2, DRY], ['flank', -18.6, -1, DRY], ['rifle', 32, 21, DRY], ['shield', 30.6, 17.8, DRY], ['rifle', 12.4, 24.6, Y]]) S.spawn(k, x, z, y); for (let i = 0; i < n; i++) S.spawn('rifle', i % 2 ? 25 : -6, i % 2 ? 18 : 2, DRY); S.quota = ['drone', 'rifle', 'flank', 'rifle', 'drone', 'rifle', 'flank']; S.wait = 12; }
      if (s === 3) { S.goal = 'Hold the ship while the cranes work'; S.mark = { x: 7, y: Y, z: -9.4 }; S.fuse = 0; S.quota = ['rifle', 'flank', 'drone', 'rifle', 'shield', 'rifle', 'drone', 'flank', 'rifle', 'drone', 'rifle', 'flank', ...Array(n).fill('rifle')]; S.wait = 5; }
      if (s === 4) { S.goal = 'Stop the Hauler'; for (const b of S.L.drops) if (b.gone || b.hp < b.full) { b.gone = false; b.hp = b.full; S.ev('mended', { b }); } for (const b of S.L.fallen) b.gone = true; S.w.plan(0, 0, 999, 999); S.w.covers(); { const B = S.spawn('hauler', 36, 9, 0); if (S.mates.length) B.hp = B.hpM = B.hpM * 1.35; } S.quota = S.mates.length ? ['rifle', 'drone', 'flank', 'rifle', 'drone', 'flank'] : ['rifle', 'drone', 'rifle', 'drone']; S.wait = 20; }
      if (s > 2) S.cut = [1, 1]; if (s === 4 || !S.dropT) S.dropT = []; S.liftT = []; S.lifting = 0;
    },
    story(S, dt, n) {
      const me = S.me, { stairs, far, west, relays, drops } = S.L;
      relift(S);
      if (S.step === 0) { const L = S.foes.filter((f) => !f.dead).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)); S.mark = S.tm > 25 || n < 3 ? L[0] && { x: L[0].x, y: L[0].y + 0.8, z: L[0].z } : null; if ((n <= 1 && S.tm > 4) || me.x > -20) { for (const f of L) f.wake?.(); S.mark = null; S.begin(1); } }
      else if (S.step === 1) { if (S.quota.length && n <= 5 && (S.wait -= dt) <= 0) { S.wait = 4.5; S.spawn(S.quota.shift(), ...away(S, far)); } if (!S.quota.length && n <= 1) S.begin(2); }
      else if (S.step === 2) {
        const i = relays.findIndex((q, k) => !S.cut[k] && Math.hypot(q.x - me.x, q.z - me.z) < 1.9 && me.y < 2); if (S.hold(dt, i >= 0, 'switch on the crane')) { S.cut[i] = 1; S.ev('crane', { p: [relays[i].x, 1.6, relays[i].z], left: S.cut.filter((c) => !c).length }); if (S.quota.length < 3) S.quota.push('rifle', 'drone'); S.wait = 0; S.fill(); }
        const L = relays.filter((q, k) => !S.cut[k]).sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z)); S.mark = L[0] ? { x: L[0].x, y: DRY, z: L[0].z } : null; if (S.quota.length && n <= 5 && (S.wait -= dt) <= 0) { S.wait = 4.5; S.spawn(S.quota.shift(), ...away(S, me.x > 20 ? [...west, ...far] : far)); } if (!L.length) S.begin(3);
      } else if (S.step === 3) {
        S.crane = 1; S.away = me.y < 3 || me.z > -3.6; const T = 66; if (!S.away) S.fuse = Math.min(1, S.fuse + dt / T); S.barK = S.fuse; S.barT = S.away ? 'The cranes wait for you. Get back on the ship.' : `Rice loaded ${Math.round(S.fuse * 100)}%`; S.wait -= dt;
        if (S.wait <= 0 && S.quota.length && n < 6 + Math.floor(S.threat / 3)) { S.wait = 7.5; for (const k of S.quota.splice(0, 2)) { const [x, z, y] = away(S, [...stairs, [-15, 0.4, DRY], [24.6, -1, DRY]], 10); S.spawn(k, x + S.r.range(-0.5, 0.5), z + S.r.range(-0.4, 0.4), y); } } if (!S.quota.length && n < 2 && S.fuse < 0.88 && S.extra < 8) { S.quota.push('rifle', 'drone'); S.extra += 2; } if (S.fuse >= 1) { S.ev('riceout', {}); S.begin(4); }
      } else if (S.step === 4) {
        const b = S.last(); S.sign = S.under = null; if (!b || b.dead) return; const L = drops.filter((q) => !q.gone).map((q) => ({ q, x: (q.x0 + q.x1) / 2 })), t = L.sort((p, q) => Math.abs(p.x - b.x) - Math.abs(q.x - b.x))[0]; if (t && Math.abs(t.x - b.x) < 3.2 && b.mode !== 'ram') S.under = t.q; if (t && b.open <= 0) S.sign = { x: t.x, y: t.q.y0 + 1, z: 9, now: !!S.under, box: 1 };
        const pals = S.mates.length > 0; if (S.quota.length && n < (pals ? 5 : 3) && (S.wait -= dt) <= 0) { S.wait = pals ? 11 : 17; S.spawn(S.quota.shift(), ...away(S, [...far, ...west])); } if (b.hp < b.hpM * 0.5 && !b.called) { b.called = 1; S.quota.push(...(pals ? ['drone', 'rifle', 'drone', 'flank'] : ['drone', 'rifle'])); S.wait = 0; S.ev('call', { f: b }); }
      }
    },
    // A box comes down on the lane. It crushes whoever stands there, stays as a wall, and stops the Hauler.
    fell(S, b) {
      const i = S.L.drops.indexOf(b); if (i < 0) return; const x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2; S.dropT[i] = S.t; S.ev('signfall', { p: [x, b.y0, z], box: 1 }); S.later = (S.later || []).concat({ t: S.t + 1.32, f: () => {
        const B = S.boss, on = B && B.big && !B.dead && Math.abs(B.x - x) < 5.2, q = S.L.fallen[i]; S.ev('boxdown', { p: [x, on ? 7.2 : 0.2, z], on, i }); if (on) { S.stat.boxes = (S.stat.boxes || 0) + 1; B.halt(9); B.hit({ p: [x, B.y + 7.2, z], part: 'back', n: [0, 1, 0], d: 0 }, [0, -1, 0], B.hpM * 0.1, { me: 1, blast: 1, push: 6 }); S.ev('crushed', { f: B }); }
        for (const f of S.foes) { if (f.dead || f.big || f.y > 3 || Math.abs(f.x - x) > 3.5 || Math.abs(f.z - z) > 1.9) continue; S.stat.crush = (S.stat.crush || 0) + 1; f.hit({ p: [f.x, f.y + 1.3, f.z], part: 'torso', n: [0, 1, 0], d: 0 }, [0, -1, 0], 600000, { me: 1, blast: 1, push: 6 }); } for (const m of S.team) if (!m.dead && m.y < 2 && Math.abs(m.x - x) < 3.3 && Math.abs(m.z - z) < 1.6) { m.hurt(60, [x, 4, z], { big: 1 }); m.z = m.z < z ? z - 1.8 : z + 1.8; m.leave?.(); }
        if (!on) { q.gone = false; S.w.plan(0, 0, 999, 999); S.w.covers(); } } });
    },
  },
  // Not a fight: the command post. Things to use, targets to shoot, people to talk to.
  base: {
    name: 'Command post', map: 'base', place: 'Tasek Lama station, sealed since the flood', text: '', won: '', done: '', boss: '', swing: '', subs: ['', '', '', '', ''], bar: 9, calm: 1,
    begin(S) { S.goal = 'Command post'; S.storm = 0; for (const [x, z, k] of S.L.targets) S.board(x, z, DECK, k); },
    story(S, dt) { const m = S.me; let b = null; for (const q of S.L.spots) if (Math.hypot(q.x - m.x, q.z - m.z) < q.r) b = q; if (!S.use) S.let = 1; if (S.hold(dt * 4, !!b && !!S.let, b?.what)) { S.let = 0; S.ev('open', { k: b.k }); } },
  },
  marina: {
    name: 'The Barrage', map: 'marina', place: 'The last gate', text: 'Behind this wall the sea stands three metres high. Corvane keeps the marina dry and lets the water into everyone else’s street. End it.', won: 'Five gates stand open. The water is going down in Block 217, in Lantern Street, everywhere. The sun is up.', done: 'The gates are open', boss: 'Director Corvane', film: 7, swing: 'She swings. Step back!',
    subs: ['Guards in the garden, no alarm yet.', 'When a siren sounds, leave that channel. Let it take them instead.', 'Take the stairs up and fight west along the wall.', 'Four yellow locks on the wall. Shoot them to pieces.', 'Get off the red line when it dives. Then shoot its open engines.', 'She still has the water. Use it against her.'], bar: 3,
    begin(S, s, n) {
      const Y = UP; S.sky = [0.12, 0.3, 0.34, 0.26, 0.16, 0.04][s]; S.storm = s ? Math.max(S.storm, S.sky) : S.sky; S.floodT = 7; S.open = s > 3 ? [1, 1, 0, 1, 1] : [0, 0, 0, 0, 0]; S.pumping = s > 3 ? -0.6 : 0;
      for (const g of S.L.gens) { if (s > 3 && !g.gone) { g.gone = true; S.ev('unlock', { b: g, mute: 1 }); } else if (s < 4 && (g.gone || g.hp < g.full)) { g.gone = false; g.hp = g.full; S.ev('mended', { b: g }); } } if (s > 2) { S.w.plan(0, 0, 999, 999); S.w.covers(); }
      { let n = 0; for (const b of S.L.shutters) { const shut = s === 5 || (s < 3 && b.shutter < 0); if (b.gone === shut) { b.gone = !shut; n = 1; } } if (n) { S.w.plan(0, 0, 999, 999); S.w.trim(); S.w.covers(); } } S.toldDown = 0;
      if (s === 0) { for (const [k, x, z, y] of [['rifle', -40, 9.4, DRY], ['rifle', -36.8, 16.4, DRY], ['flank', -30, 24.6, DRY], ['rifle', -45, 13, DRY]]) S.spawn(k, x, z, y, { calm: 1 }); if (n) S.spawn('rifle', -36, 8, DRY, { calm: 1 }); S.goal = 'Clear the garden gate'; }
      if (s === 1) { S.goal = 'Cross the flood channels'; S.mark = { x: 26, y: DRY, z: 3.4 }; for (const [k, x, z, y] of [['rifle', -22, 11, DRY], ['rifle', -14, 13.6, 0], ['flank', -20.4, 4, DRY], ['shield', -5, 15.4, DRY], ['rifle', 9.4, 8, DRY]]) S.spawn(k, x, z, y); for (let i = 0; i < Math.min(2, n); i++) S.spawn('rifle', 17.4, i % 2 ? 3 : 12, 0); S.quota = ['rifle', 'flank', 'rifle', 'rifle', 'flank', 'shield'].slice(0, S.threat > 4 ? 4 : 6); S.wait = 16; }
      if (s === 2) { S.goal = 'Take the control room'; S.mark = { x: -34.7, y: Y, z: -11.4 }; for (const [k, x, z] of [['rifle', 20.6, -11], ['shield', 12.4, -11.4], ['rifle', 3, -10.4], ['flank', -4, -11.6], ['sniper', -30.6, -11.2], ['rifle', -16, -9.4]]) S.spawn(k, x, z, Y); S.spawn('drone', 8, -6, Y); for (let i = 0; i < Math.min(1, n); i++) S.spawn('rifle', i % 2 ? -12 : 6, -11.6, Y); S.quota = ['drone', 'rifle', 'flank', 'drone', 'rifle']; S.wait = 16; }
      if (s === 3) { S.goal = 'Break the four gate locks'; S.quota = ['rifle', 'flank', 'drone', 'rifle', 'shield', 'flank', 'rifle', 'drone', 'rifle', 'flank', 'rifle', ...Array(n).fill('rifle')].slice(0, 11); S.wait = 5; }
      if (s === 4) { S.goal = 'Bring down the Kestrel'; const b = S.spawn('kestrel', S.me.x > 0 ? -20 : 24, -34, 17); if (S.mates.length) b.hp = b.hpM *= 1.15; const pals = S.mates.length > 0; for (const [x, z] of pals ? [[-6, 6], [10, 9]] : [[10, 9]]) S.spawn('rifle', x, z, DRY); S.quota = pals ? ['rifle', 'flank', 'rifle', 'rifle', 'flank'] : ['rifle', 'flank', 'rifle']; S.wait = 22; }
      if (s === 5) { S.goal = 'Stop Director Corvane'; for (const p of S.mates) if (p.y > 2 && !p.dead) p.back(); const x = Math.abs(S.me.x - 2) > 13 ? 9.6 : S.me.x > 2 ? -21.6 : 26.4, b = S.spawn('director', x, 12.4, DRY); b.stage = 0; for (const q of [-1.6, 1.6]) S.spawn('rifle', x + q, 14, DRY); if (n > 1) S.spawn('flank', x, 17, DRY); S.quota = []; S.wait = 20; S.floodT = 11; }
    },
    // It is won: no new waves, the storm goes, and the water that runs may finish.
    after(S, dt) { S.floods = S.floods.filter((q) => q.t >= 0); floods(S, dt); S.storm = Math.max(0, S.storm - dt * 0.2); },
    story(S, dt, n) {
      const me = S.me, { stairs, far, west, mid, gens, relays } = S.L, Y = UP; S.storm += Math.sign(S.sky - S.storm) * Math.min(Math.abs(S.sky - S.storm), dt * 0.012); floods(S, dt);
      const come = (L, d = 13, y) => { const k = S.quota.shift(); let q = away(S, L, d); S.spawn(k, q[0] + S.r.range(-0.6, 0.6), q[1] + S.r.range(-0.6, 0.6), y ?? q[2]); };
      if (S.step === 0) { if (n <= 1 && S.tm > 4) S.begin(1); }
      else if (S.step === 1 || (S.step === 2 && me.y < 1)) {
        if ((S.floodT -= dt) < 0) { S.floodT = S.step === 2 ? 8 : 9.5; const L = GATES.map((x, i) => i).filter((i) => !S.floods.some((q) => q.i === i)), busy = L.filter((i) => S.foes.some((f) => !f.dead && Math.abs(f.x - GATES[i]) < 4 && f.y < 0.2)), c = near(me.x + Math.sin(me.yaw) * 6); send(S, L.includes(c) && S.r() < 0.6 ? c : S.r.pick(busy.length ? busy : L)); } if (S.step === 2) return;
        if (S.quota.length && n <= 5 && (S.wait -= dt) <= 0) { S.wait = 4; come(far); } if (Math.hypot(me.x - 26, me.z - 3.4) < 9 && n <= 5) S.quota.length = Math.min(S.quota.length, 1); if (me.x > 18 && n <= 2 && S.quota.length < 2) S.begin(2);
      } else if (S.step === 2) { if (S.quota.length && n <= 5 && (S.wait -= dt) <= 0) { S.wait = 5; come(stairs); } const r = relays[0]; if (S.hold(dt, me.y > 3 && Math.hypot(r.x - me.x, r.z - me.z) < 2, 'stop the gates')) { S.ev('desk', { p: [r.x, UP + 1.2, r.z - 1] }); S.begin(3); } }
      else if (S.step === 3) {
        const L = gens.filter((g) => !g.gone).sort((a, b) => Math.hypot(a.x0 - me.x, a.z0 - me.z) - Math.hypot(b.x0 - me.x, b.z0 - me.z)), g = L[0]; gens.forEach((q) => { if (q.gone && !S.open[q.gate]) { S.open[q.gate] = 1; S.pumping = -0.15 * S.open.filter(Boolean).length; S.sky -= 0.03; send(S, q.gate); S.ev('unlock', { b: q, left: L.length, x: GATES[q.gate] }); if (S.quota.length < 2) S.quota.push('rifle', 'flank'); S.wait = Math.min(S.wait, 2); } });
        S.mark = g ? { x: (g.x0 + g.x1) / 2, y: g.y0, z: (g.z0 + g.z1) / 2 } : S.mark; S.away = !!g; S.barK = (4 - L.reduce((a, q) => a + q.hp / q.full, 0)) / 4; S.barT = `Locks broken: ${4 - L.length} of 4`; if (S.quota.length && n < 5 + Math.floor(S.threat / 3) && (S.wait -= dt) <= 0) { S.wait = 7; come(stairs); if (S.quota.length && n < 3) come(stairs); } if (!g) { S.away = false; if ((S.gap = (S.gap || 0) + dt) > 2.6) { S.gap = 0; S.begin(4); } }
      } else if (S.step === 4) {
        const b = S.foes.find((f) => f.kind === 'kestrel'); S.boss = b; if (!b) return; if (!S.told) { S.told = 1; S.ev('bossin', { f: b }); } if (b.dead) { if (S.t - b.diedAt > 5.2) { S.boss = null; for (const f of S.foes) if (!f.dead) f.flee = 1; const s = S.L.shutters.reduce((a, q) => (Math.abs(q.shutter - me.x) < Math.abs(a.shutter - me.x) ? q : a)); if (me.y < 0.6 && !(me.z < 2.6 && Math.abs(me.x - s.shutter) < 1.8)) { S.told = 0; S.begin(5); } else { S.goal = 'Go down to the garden'; S.mark = { x: s.shutter, y: DRY, z: 4 }; if (!S.toldDown) { S.toldDown = 1; S.ev('godown', {}); } } } return; }
        if (S.quota.length && n < 5 && (S.wait -= dt) <= 0) { S.wait = 11; come(me.y > 3 ? stairs : [...far, ...west, ...mid]); } for (const k of [0.66, 0.33]) if (b.hp < b.hpM * k && !((b.stage || 0) >= 1 - k)) { b.stage = 1 - k; S.quota.push('rifle'); if (S.mates.length) S.quota.push('flank'); S.wait = 0; S.ev('call', { f: b }); }
      } else if (S.step === 5) {
        const b = S.last('director'); if (!b || b.dead) { S.open[2] = 1; S.pumping = -0.7; S.storm = 0; return; }
        if ((S.floodT -= dt) < 0) { S.floodT = 11 / S.diff.brave; const c = near(me.x), L = [0, 1, 2, 3, 4].filter((i) => i !== c && Math.abs(i - c) < 3); send(S, c); send(S, lane(b.x) >= 0 && S.r() < 0.7 && lane(b.x) !== c ? lane(b.x) : S.r.pick(L)); if (!S.toldWater) { S.toldWater = 1; S.ev('order5', { f: b }); } }
        // at two thirds and at one third of her life she goes up in smoke, comes back somewhere else with fresh plates, and calls guards
        const st = b.hp < b.hpM * 0.34 ? 2 : b.hp < b.hpM * 0.67 ? 1 : 0; if (st > b.stage && !b.gone_) { b.stage = st; b.gone_ = 1.1; b.guard = 0.1; b.stun = 0; S.ev('smoke', { p: [b.x, b.y, b.z], f: b }); S.ev('call', { f: b }); } if (b.gone_) { b.gone_ -= dt; b.n = 0; b.wait = 0.8; if (b.gone_ <= 0) { b.gone_ = 0; const [x, z, y] = away(S, [...mid, [-22, 6, DRY], [-6, 5.4, DRY], [10, 18, DRY], [26, 8, DRY], [-38, 8, DRY], [41, 9, DRY]], 14), c = S.w.stand(x, z, y); if (c >= 0) { const q = S.w.spot(c); b.x = q.x; b.z = q.z; b.y = S.w.ground(q.x, q.z, q.y + 0.6); } if (b.cov) b.cov.who = null; b.cov = null; b.path = null; b.state = 'pick'; b.plates.chest = b.plM.chest * 0.7; b.plates.head = b.plM.head * 0.7; b.guard = 1; S.ev('smoke', { p: [b.x, b.y, b.z], f: b }); for (const k of st > 1 ? ['flank', 'shield', 'rifle'] : ['rifle', 'flank']) S.quota.push(k); S.wait = 0; } }
        if (S.quota.length && n < 5 && (S.wait -= dt) <= 0) { S.wait = 3; come([...far, ...west, ...mid]); }
      }
    },
  },
};
export const ORDERM = ['block', 'stack', 'lantern', 'port', 'marina'];
export { VOICE };
