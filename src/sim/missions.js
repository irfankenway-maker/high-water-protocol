// The missions: where each one plays, its parts, who comes when, and what is said. A part begins with begin() and is watched by story(); S is the fight.
import { DRY, DECK, UP } from '../plan.js';
import { VOICE } from './lines.js';
// Finds a place away from you, so nobody appears in front of your eyes.
const away = (S, L, d = 14) => { const m = S.me, Q = L.filter(([x, z, y]) => Math.hypot(x - m.x, z - m.z) > d && !(Math.hypot(x - m.x, z - m.z) < 30 && S.w.clear(m.cam.x, m.cam.y, m.cam.z, x, y + 1.2, z))); return S.r.pick(Q.length ? Q : L.filter(([x, z]) => Math.hypot(x - m.x, z - m.z) > d * 0.7).length ? L.filter(([x, z]) => Math.hypot(x - m.x, z - m.z) > d * 0.7) : L); };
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
  // Not a fight: the command post. Things to use, targets to shoot, people to talk to.
  base: {
    name: 'Command post', map: 'base', place: 'Tasek Lama station, sealed since the flood', text: '', won: '', done: '', boss: '', swing: '', subs: ['', '', '', '', ''], bar: 9, calm: 1,
    begin(S) { S.goal = 'Command post'; S.storm = 0; for (const [x, z, k] of S.L.targets) S.board(x, z, DECK, k); },
    story(S, dt) { const m = S.me; let b = null; for (const q of S.L.spots) if (Math.hypot(q.x - m.x, q.z - m.z) < q.r) b = q; if (!S.use) S.let = 1; if (S.hold(dt * 4, !!b && !!S.let, b?.what)) { S.let = 0; S.ev('open', { k: b.k }); } },
  },
};
export const ORDERM = ['block', 'stack'];
export { VOICE };
