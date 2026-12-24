// Who says what, and when. Picks a line for each thing that happens, shows it as a subtitle and plays the recording.
import { VOICE, CALLS } from './sim/lines.js';
import { KINDS } from './sim/foes.js';
import { MATES } from './sim/mate.js';
const NAME = { ops: 'Ops', mei: 'Mei', dev: 'Dev', rask: 'Captain Rask', voss: 'Major Voss', ferry: 'The Ferryman', yard: 'Quay control' };
// Whose lines a captain speaks: his own, or those of his kind.
const lead = (f) => (f.kind === 'heavy' ? 'rask' : f.kind);
// Lines that only make sense once a mission is won.
const ONLY = { 'base.mei.2': 'block', 'base.mei.4': 'stack', 'base.mei.5': 'lantern', 'base.dev.4': 'lantern', 'base.mei.6': 'port', 'base.dev.5': 'port' };
export class Talk {
  constructor(hud, sound) { this.hud = hud; this.sound = sound; this.busy = 0; this.last = new Map(); this.t = 0; this.next = []; this.got = {}; }
  clear() { this.busy = 0; this.next = []; this.sound.quiet(); }
  // A story line: it goes before everything else and waits for its turn. after: seconds to wait, late: how late it may still come
  line(k, after = 0, late = 14) { if (!VOICE[k]) return; this.next.push({ k, at: this.t + after, late }); this.next.sort((a, b) => a.at - b.at); if (!after) this.turn(); }
  turn() { while (this.next.length && this.t > this.next[0].at + this.next[0].late) this.next.shift(); const q = this.next[0]; if (!q || q.at > this.t || (this.story && this.busy > this.t)) return; this.next.shift(); const L = VOICE[q.k], T = Math.max(1.8, (this.sound.long(q.k) || L[1].length * 0.062) + 0.5); this.busy = this.t + T; this.story = 1; this.hud.say(NAME[L[0]] || this.chief || 'Commander', L[1], T); this.sound.voice(q.k, { first: 1 }); }
  // Nobody else talks while a story line is being said or is about to come.
  get taken() { return this.t < this.busy || (this.next.length > 0 && this.next[0].at < this.t + 2); }
  // One of the recordings key.0, key.1 and so on, or the only one there is.
  pickOf(k) { const L = Object.keys(VOICE).filter((q) => q === k || (q.startsWith(k + '.') && /^\d+$/.test(q.slice(k.length + 1)))); if (!L.length) return k; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === this.last.get(k)) i = (i + 1) % L.length; this.last.set(k, i); return L[i]; }
  // One of several ways to say something, never the same twice in a row.
  call(who, k, o = {}) { const T = CALLS[who]?.[k]; if (!T) return null; const n = `${who}.${k}`; let i = Math.floor(Math.random() * T.length); if (T.length > 1 && i === this.last.get(n)) i = (i + 1) % T.length; this.last.set(n, i); void o; return [i, T[i]]; }
  mate(who, k) { if (this.taken && !['down', 'save'].includes(k)) return; const L = this.call(who, k); if (!L) return; this.told ||= new Map(); if (k !== 'ok' && this.t - (this.told.get(L[1]) ?? -99) < 20) return; this.told.set(L[1], this.t); this.hud.say(MATES[who].name.split(' ')[0], L[1], 2.2); this.sound.voice(`${who}.${k}.${L[0]}`, { g: 0.8 }); if (k !== 'ok' && this.t >= this.busy) { this.busy = this.t + 1.4; this.story = 0; } }
  // Runs with the fight: a pause holds the talking too.
  tick(dt) { this.t += dt; if (this.busy <= this.t) this.story = 0; this.turn(); }
  event(k, o, sim) {
    if (sim.M.calm && k !== 'chat') return; if (k === 'chat') { if (this.taken) return; const n = `${o.who}`, L = Object.keys(VOICE).filter((q) => q.startsWith(`base.${n}.`) && (!ONLY[q] || this.got[ONLY[q]])), i = ((this.last.get(n) ?? Math.floor(Math.random() * L.length)) + 1) % L.length; this.last.set(n, i); this.line(L[i]); return; }
    if (k === 'goal') { this.next = []; if (!(sim.mercy > 0)) this.line(sim.M.war ? this.pickOf(`war.${sim.M.steps[o.s]}`) : `${sim.mission}.${o.s}`, 2.3); if (sim.boss) return; } else if (k === 'radio') this.mate(o.who, o.k); else if (k === 'say') { const f = o.f, L = this.call(f.K.sea ? 'sea' : 'foe', o.k); if (!L) return; const d = Math.hypot(f.x - sim.me.x, f.z - sim.me.z); if (f.K.boss) return; if (d < 32 && !this.taken) this.hud.say(KINDS[f.kind].name, L[1], 2); this.sound.voice(`${f.K.sea ? 'r' : 's'}${1 + (f.id % 2)}.${o.k}.${L[0]}`, { at: [f.x, f.y + 1.6, f.z], g: 1.5 }); }
    else if (k === 'swell') { if (!sim.toldTide) { sim.toldTide = 1; this.line('surge', 0, 3); } } else if (k === 'gate') { if (o.left) this.line('gate1', 0.6); } else if (k === 'reach') { if (!(this.pull > this.t)) { this.pull = this.t + 25; this.line('ferry.trick', 0, 1); } }
    else if (k === 'crane') { if (o.left) this.line('crane1', 0.6); } else if (k === 'charge') { if (!sim.toldRam) { sim.toldRam = 1; this.line('hauler.trick', 0, 1); } } else if (k === 'vent') { if (!sim.toldVent) { sim.toldVent = 1; this.line('vents', 0, 2); } }
    else if (k === 'call') this.line(`${lead(o.f)}.call`, 0, 3); else if (k === 'salvo') { if (!sim.toldShell) { sim.toldShell = 1; this.line(`${lead(o.f)}.shell`, 0, 3); } else if (sim.mates.length && Math.random() < 0.4) this.mate(sim.mates[Math.random() < 0.5 ? 0 : 1].who, 'shells'); } else if (k === 'pumped') this.line('pumped'); else if (k === 'relay') { if (o.left) this.line('relay'); } else if (k === 'gen') this.line(o.left ? 'gen1' : 'gen0'); else if (k === 'bossin') { this.chief = o.f.name; if (o.f.big) this.line('boxes', 6.6); this.line(`${lead(o.f)}.in`, o.f.big ? 14 : 7.4); if (o.f.kind === 'ferry') this.line('chains', 13); } else if (k === 'store') { if (o.left) this.line('war.store', 0.4, 2); } else if (k === 'lit') this.line(this.pickOf('war.lit')); else if (k === 'shieldup' || k === 'swarm') this.line(`${lead(o.f)}.trick`, 0, 2); else if (k === 'bare') this.line('war.bare', 0, 2);
    else if (k === 'won') { const b = sim.boss; this.clear(); if (b) this.line(`${lead(b)}.die`); this.line(sim.M.war ? this.pickOf(`war.won${b ? '.boss' : sim.zone?.own ? '.held' : ''}`) : `${sim.mission}.won`, 2.6); } else if (k === 'dead') this.clear(); else if (k === 'again') this.line('again', 0.8); else if (k === 'armgone') { if (!this.taken && !(this.low > this.t)) { this.low = this.t + 70; this.line('low', 0, 2); } }
  }
}
