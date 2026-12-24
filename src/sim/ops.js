// The fights of the city war, made from an order {id, kind, hour, twist, chief, threat, seed}. They play in the places the missions use, around one spot each.
import { DRY, DECK, UP, WET } from '../plan.js';
// at: the middle of the place, r: how close counts as being there; start: where you come in; from: where more of them come from; name the way it stands in a sentence.
export const POSTS = {
  park: { map: 'block', name: 'Block 217 car park', at: [-22.6, 19, WET], r: 6, start: [0.5, 5, 1.9], from: [[-44, 4, DRY], [-41, 28, WET], [3, 25, DRY], [4, 2, DRY], [-38, -9, DECK]], perk: 'better finds', gives: 'Better finds' },
  hawker: { map: 'block', name: 'the hawker centre', at: [23.4, 16.4, DRY], r: 6, start: [-5, 27, 1.3], from: [[44, 20, DRY], [44.6, 9.5, DRY], [40, 26.5, DRY], [2, 5, DRY], [3, 26, DRY]], perk: 'one more armour kit', gives: 'One more armour kit', boat: 1 },
  pump: { map: 'block', name: 'the pump room', at: [0, -6.6, DECK], r: 5.5, start: [-28, 9.5, 2.3], from: [[-39, -9, DECK], [39, -9, DECK], [-41.5, -2.7, UP], [41, -2.7, UP], [26, 4, DRY], [-24, 4, DRY]], perk: '12% more armour', gives: '12% more armour' },
  gate: { map: 'stack', name: 'the signal gate', at: [-35.4, 15.6, DRY], r: 6, start: [-9, 12, -1.6], from: [[-46, 4.5, DRY], [-46, 28.5, DRY], [-10, -9, DRY], [-9, 20, DRY], [-2, 2, DRY]], perk: '8% more gun damage', gives: '8% more gun damage' },
  deck: { map: 'stack', name: 'the lower deck', at: [22.6, 5.6, DRY], r: 6, start: [-23, 18.6, 1.6], from: [[37, -4, DRY], [37, 18.4, DRY], [-8, -9, DRY], [-6, 21, DRY], [33.5, 10, DRY]], perk: 'gadgets ready 12% sooner', gives: 'Gadgets ready 12% sooner' },
  roof: { map: 'stack', name: 'the roof deck', at: [5, -1.6, UP], r: 6, start: [-22, 19.6, 1.9, UP], from: [[38, -9, UP], [36.6, 24, UP], [36, -4, UP], [-23, -4, UP], [30, 19, UP]], perk: '6% more critical hits', gives: '6% more critical hits' },
};
export const PLACES = Object.keys(POSTS), cap = (t) => t[0].toUpperCase() + t.slice(1);
// Commanders: how each one fights, and the advice that beats them. Their bodies and numbers stand in KINDS.
export const CHIEFS = {
  wall: { call: 'the Wall', text: 'Walks behind a heavy shield that mends itself. Get to the side, or use a mine.' },
  mortar: { call: 'the Mortar', text: 'Calls shells on wherever you stand still. Keep changing walls.' },
  keeper: { call: 'the Keeper', text: 'Drones shield him while they fly. Shoot them down, then him.' },
  hawk: { call: 'the Long Shot', text: 'Fires one heavy round from far away. Break his line of sight, then close in.' },
  blade: { call: 'the Knife', text: 'Fast, close and never on the side you look at. Keep your back to a wall.' },
};
export const TWISTS = { drones: ['Drone cover', 'More drones than usual'], plates: ['Heavy plates', 'Their armour takes half as much again'], eyes: ['Marksmen', 'Two marksmen watch the place'], rush: ['No patience', 'They come at you from the start'], lean: ['Thin lines', 'Fewer men, but every one hits harder'] };
export const HOUR = { day: 'Late sun', night: 'Night', storm: 'Storm' };
export const twistFor = (lv, R) => (lv > 1 && R() < 0.35 + Math.min(0.4, lv * 0.05) ? Object.keys(TWISTS)[Math.floor(R() * 5)] : null);
// An order's name, as it stands on the map.
export const headline = (k, n) => ({ take: `Take ${n}`, raid: `Raid ${n}`, hunt: `Hunt at ${n}`, defend: `Defend ${n}`, stand: `Last stand at ${n}` })[k];
export const TITLE = { take: 'Take', raid: 'Raid', hunt: 'Hunt', defend: 'Defend', stand: 'Last stand' };
const clamp01 = (k) => Math.max(0, Math.min(1, k));
const away = (S, L) => { const m = S.me, far = L.filter(([x, z]) => Math.hypot(x - m.x, z - m.z) > 13), Q = far.filter(([x, z, y]) => !S.w.clear(m.cam.x, m.cam.y, m.cam.z, x, y + 1.2, z)); return S.r.pick(Q.length ? Q : far.length ? far : L); };
// Places to stand around a spot, not on top of each other.
const around = (S, [x, z, y], a, b, n) => { const L = []; for (let i = 0; i < 160 && L.length < n; i++) { const t = S.r() * 6.283, r = a + S.r() * (b - a), c = S.w.stand(x + Math.sin(t) * r, z + Math.cos(t) * r, y); if (c < 0) continue; const q = S.w.spot(c); if (Math.abs(q.y - y) > 1.2 || Math.hypot(q.x - S.me.x, q.z - S.me.z) < 13 || L.some((p) => Math.hypot(p.x - q.x, p.z - q.z) < 3)) continue; L.push(q); } return L; };
export function op(o) {
  const P = POSTS[o.id], [X, Z, Y] = P.at, name = P.name, k = o.kind, chief = o.chief, who = chief ? `${chief.title} ${chief.name}` : '';
  const steps = { take: ['clear', 'hold'], raid: ['stores', 'hold'], hunt: ['clear', 'boss'], defend: ['guard', 'guard'], stand: ['guard', 'guard', 'boss'] }[k];
  const WHAT = { clear: [k === 'hunt' ? `Break the guard at ${name}` : `Clear ${name}`, k === 'hunt' ? `${who} is close. Take his men first.` : 'They have not seen you. Choose your wall, then your first shot.'], stores: [`Blow up their stores at ${name}`, 'Three marked piles. Set a charge on each, then step back.'], hold: ['Hold the beacon', 'Stay in the ring. It stops when one of them stands in it.'], guard: [`Keep ${name}`, 'Do not let them stand at the beacon.'], boss: [`Stop ${who}`, chief ? CHIEFS[chief.kind].text : ''] };
  const twist = o.twist, mix = (n, S) => { const L = []; for (let i = 0; i < n; i++) L.push(S.r.pick(o.threat > 2 ? ['rifle', 'rifle', 'flank', 'flank', 'drone', 'shield', 'sniper', 'rifle'] : ['rifle', 'rifle', 'flank', 'rifle', 'flank', 'drone'])); let sn = 0, sh = 0; return L.map((q) => (q === 'sniper' && ++sn > 1) || (q === 'shield' && ++sh > 1) ? 'rifle' : q); };
  const less = (n) => (twist === 'lean' ? Math.max(3, Math.round(n * 0.7)) : n), more = (S, dt, n, most, gap) => { S.wait -= dt; if (S.wait > 0 || !S.quota.length || n >= most) return; S.wait = gap; for (const q of S.quota.splice(0, 2)) { const [x, z, y] = away(S, P.from); S.spawn(q, x + S.r.range(-0.6, 0.6), z + S.r.range(-0.6, 0.6), y); } };
  const ours = (S) => { const m = S.me; return Math.hypot(m.x - X, m.z - Z) < P.r && Math.abs(m.y - Y) < 1.6; }, theirs = (S) => S.foes.filter((f) => !f.dead && !f.h && !(f.stun > 0) && Math.abs(f.y - Y) < 1.6 && Math.hypot(f.x - X, f.z - Z) < P.r).length;
  return {
    war: 1, par: { take: 1.25, raid: 1.05, hunt: 1.35, defend: 1, stand: 0.85 }[k], steps, name: headline(k, name), map: P.map, place: cap(name), text: '', done: k === 'defend' || k === 'stand' ? `${cap(name)} holds` : `${cap(name)} is ours`, won: '', boss: who, swing: `${chief?.name || 'He'} swings. Step back!`, subs: steps.map((q) => WHAT[q][1]), bar: steps.map((q, i) => (q === 'hold' || q === 'guard' ? i : -1)), start: { x: P.start[0], z: P.start[1], yaw: P.start[2], y: P.start[3] || 0 }, hour: o.hour, twist, pull: k === 'defend' || k === 'stand' ? 0.42 : 0.2,
    begin(S, s, n) {
      const q = steps[s], N = Math.min(6, n); S.goal = WHAT[q][0]; S.storm = o.hour === 'storm' ? 0.7 : 0; S.mark = { x: X, y: Y, z: Z }; S.zone = null; S.spots = []; S.leftN = 0;
      const guard = (L, a, b) => { const A = around(S, P.at, a, b, L.length); L.forEach((kind, i) => { const p = A[i] || A[0]; if (p) S.spawn(kind, p.x, p.z, p.y, twist === 'rush' ? {} : { calm: 1 }); }); };
      if (q === 'clear') { guard(['rifle', 'rifle', 'flank', ...mix(less(2 + N), S)], 1, 13); if (twist === 'eyes') guard(['sniper', 'sniper'], 6, 16); S.quota = less(4) > 3 ? ['rifle', 'flank'] : []; S.wait = 9; }
      if (q === 'stores') { const L = S.w.b.filter((b) => (b.crate || b.barrels || b.supply) && !b.gone && Math.abs(b.y0 - Y) < 1.2).map((b) => ({ b, x: (b.x0 + b.x1) / 2, z: (b.z0 + b.z1) / 2, y: b.y0 })).filter((p) => Math.hypot(p.x - X, p.z - Z) < 24 && S.w.stand(p.x, p.z, p.y) >= 0 && Math.hypot(p.x - S.me.x, p.z - S.me.z) > 7).sort((a, b) => Math.hypot(a.x - X, a.z - Z) - Math.hypot(b.x - X, b.z - Z)); for (const p of L) { if (S.spots.length > 2) break; if (S.spots.some((t) => Math.hypot(t.x - p.x, t.z - p.z) < 5)) continue; S.spots.push({ ...p, h: p.b.y1 - p.b.y0, t: -1 }); } guard(['rifle', 'flank', 'rifle', ...mix(less(2 + N), S)], 2, 14); if (twist === 'eyes') guard(['sniper'], 8, 18); S.quota = mix(less(4 + N), S); S.wait = 14; }
      if (q === 'hold') { S.zone = { x: X, y: Y, z: Z, r: P.r, k: 0 }; S.quota = ['rifle', 'flank', ...mix(less(6 + N * 2), S), ...(twist === 'eyes' ? ['sniper'] : [])]; S.wait = 2.5; }
      if (q === 'guard') { S.zone = { x: X, y: Y, z: Z, r: P.r, k: s ? 0.7 : 0.6, own: 1 }; S.quota = s ? ['shield', 'flank', 'rifle', ...mix(less(6 + N), S), 'flank', 'rifle'] : ['rifle', 'flank', 'rifle', ...mix(less(6 + N), S)]; if (twist === 'eyes') S.quota.splice(2, 0, 'sniper'); S.wait = s ? 5 : 9; S.total = S.quota.length; }
      if (q === 'boss') { const [x, z, y] = away(S, P.from); S.spawn(chief.kind, x, z, y, { name: who }); for (const e of chief.rank > 1 ? ['rifle', 'flank', 'rifle'] : ['rifle', 'flank']) { const c = away(S, P.from); S.spawn(e, c[0] + 0.7, c[1] + 0.7, c[2]); } S.quota = mix(less(3 + N), S); S.wait = 18; }
      if (twist === 'drones') S.quota.push('drone', 'drone', 'drone');
    },
    story(S, dt, n) {
      const q = steps[S.step], me = S.me, next = () => (S.step + 1 < steps.length ? S.begin(S.step + 1) : S.win());
      if (q === 'clear') { const loud = !S.foes.some((f) => !f.dead && f.calm); if (loud) more(S, dt, n, 6, 6); if (n <= 1 && !S.quota.length && S.tm > 4) next(); }
      else if (q === 'stores') {
        const L = S.spots, live = L.filter((p) => p.t < 0); let on = null; for (const p of live) if (Math.hypot(Math.max(Math.abs(p.x - me.x) - 0.6, 0), Math.max(Math.abs(p.z - me.z) - 0.6, 0)) < 1.35 && Math.abs(p.y - me.y) < 1.4) on = p; if (S.hold(dt, !!on, 'set a charge')) { on.t = 0; S.ev('fuse', { p: [on.x, on.y + on.h, on.z] }); if (S.foes.some((f) => f.calm)) for (const f of S.foes) f.wake?.(); S.wait = Math.min(S.wait, 1); }
        for (const p of L) if (p.t >= 0 && !p.done) { p.t += dt; if (p.t > 3.2) { p.done = 1; S.stat.stores = (S.stat.stores || 0) + 1; S.ev('store', { left: L.filter((z) => !z.done).length, p: [p.x, p.y + 0.6, p.z] }); S.blast([p.x, p.y + 0.5, p.z], 5, 60, { foes: 1.2, me: 1 }); const d = Math.hypot(me.x - p.x, me.z - p.z); if (d < 3.4) me.hurt(70 * (1 - d / 5), [p.x, p.y, p.z], { big: 1 }); if (p.b.crate) S.crack(p.b, 1e9, [p.x, p.y + 0.5, p.z], [0, 1, 0]); } }
        const near = live.sort((a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z))[0]; S.mark = near ? { x: near.x, y: near.y, z: near.z } : null; S.leftN = L.filter((p) => !p.done).length; if (!S.foes.some((f) => !f.dead && f.calm)) more(S, dt, n, 6, 6); if (!S.leftN) next();
      } else if (q === 'hold') {
        const z = S.zone, bad = theirs(S), me_ = ours(S); S.away = !me_; if (me_) z.been = 1; S.stopped = bad > 0; if (me_ && !bad) z.k = Math.min(1, z.k + dt / 55); z.bad = bad; S.barK = z.k; S.barT = !me_ ? (z.been ? 'Get back in the ring' : 'Go to the beacon and stand in its ring') : bad ? 'They are in the ring. Drive them out.' : `Beacon ${Math.round(z.k * 100)}%`; more(S, dt, n, 6 + Math.floor(S.threat / 3), 7); if (!S.quota.length && n < 2 && z.k < 0.85 && S.extra < 6) { S.quota.push('rifle', 'flank'); S.extra += 2; } if (z.k >= 1) { S.ev('lit', { p: [X, Y, Z] }); next(); }
      } else if (q === 'guard') {
        const z = S.zone, bad = theirs(S), me_ = ours(S) || S.mates.some((m) => !m.dead && Math.hypot(m.x - X, m.z - Z) < P.r); z.bad = bad; if (bad) z.k -= (dt / 24) * Math.min(3, bad) * (me_ ? 0.45 : 1); else if (z.k < 1) z.k = Math.min(1, z.k + dt / 45); S.away = false; S.barK = Math.max(0, z.k); const left = S.quota.length + n; S.barT = bad ? 'They are at the beacon. Drive them out.' : left ? `${left} still coming` : 'Quiet for now'; if (z.k <= 0) { S.why = 'post'; S.lose(); return; }
        more(S, dt, n, 6 + Math.floor(S.threat / 3), 7.5); if (P.boat && S.step === 0 && !S.sent && S.tm > 24 && S.quota.length > 3) { S.sent = 1; S.boat(...S.quota.splice(0, 3)); } if (!left && !S.boats.some((b) => !b.done) && S.tm > 14) { S.stat.light = (S.stat.light || 0) + clamp01(z.k); next(); }
      } else if (q === 'boss') {
        const b = S.last(); if (!b || b.dead) return; S.mark = null; more(S, dt, n, 4, 15); if (b.hp < b.hpM * 0.5 && !b.called) { b.called = 1; S.quota.push('flank', 'rifle'); S.wait = 0; S.ev('call', { f: b }); } S.trait(b, dt);
      }
    },
  };
}
