import test from 'node:test'; import assert from 'node:assert/strict';
import { play } from './bot.mjs'; import { Sim } from '../src/sim/sim.js';
test('a fair pretend player wins the whole fight', () => { const r = play({ seed: 3, skill: 0.6 }); assert.equal(r.over, 'won'); assert.ok(r.S.stat.kills > 15); });
test('threat 6 is hard but can be won', () => { const r = play({ seed: 3, skill: 0.6, threat: 6 }); assert.equal(r.over, 'won'); });
test('after going down you come back behind a wall, unseen at first', () => { const S = new Sim({ seed: 4 }); S.begin(1); S.lose(); S.again(); const m = S.me, c = S.w.cov.reduce((a, q) => Math.min(a, Math.hypot(q.x - m.x, q.z - m.z)), 99); assert.ok(c < 1); for (let i = 0; i < 90; i++) S.update(1 / 30, { mx: 0, my: 0 }); assert.equal(S.me.arm, S.me.armM); assert.ok(S.mercy > 0); });
test('deep water holds you at the edge', () => { const S = new Sim({ seed: 1 }), m = S.me; S.foes = []; for (const a of [0, 1.57, 3.14, 4.71]) { Object.assign(m, { x: S.saved.x, z: S.saved.z, y: S.saved.y }); m.yaw = a; for (let i = 0; i < 400; i++) S.update(1 / 30, { mx: 0, my: 1, sprint: true }); assert.ok(m.y > -0.65, `sank to ${m.y} at yaw ${a}`); } });
test('Free Play never runs out of ammunition', () => { const S = new Sim({ free: true, seed: 1 }); S.me.guns[0].left = 0; S.update(1 / 30, { mx: 0, my: 0 }); assert.ok(S.me.guns[0].left > 0); });
