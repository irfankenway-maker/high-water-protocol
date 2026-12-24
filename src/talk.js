// Who says what, and when. Picks a line for each thing that happens, shows it as a subtitle and plays the recording.
import { VOICE, CALLS } from './sim/lines.js';
import { KINDS } from './sim/foes.js';
import { MATES } from './sim/mate.js';
const NAME = { ops: 'Ops', mei: 'Mei', dev: 'Dev', rask: 'Captain Rask', voss: 'Major Voss' };
export class Talk {
  constructor(hud, sound) { this.hud = hud; this.sound = sound; this.busy = 0; this.last = new Map(); this.t = 0; }
  clear() { this.busy = 0; clearTimeout(this.wait); this.sound.quiet(); }
  // A story line: it goes before everything else. after: seconds to wait
  line(k, after = 0) { const L = VOICE[k]; if (!L) return; clearTimeout(this.wait); const go = () => { const T = Math.max(1.8, (this.sound.long(k) || L[1].length * 0.062) + 0.5); this.busy = this.t + T; this.hud.say(NAME[L[0]], L[1], T); this.sound.voice(k, { first: 1 }); }; if (after) { this.busy = this.t + after + 2; this.wait = setTimeout(go, after * 1000); } else go(); }
  // One of several ways to say something, never the same twice in a row.
  call(who, k, o = {}) { const T = CALLS[who]?.[k]; if (!T) return null; const n = `${who}.${k}`; let i = Math.floor(Math.random() * T.length); if (T.length > 1 && i === this.last.get(n)) i = (i + 1) % T.length; this.last.set(n, i); void o; return [i, T[i]]; }
  mate(who, k) { if (this.t < this.busy && !['down', 'save'].includes(k)) return; const L = this.call(who, k); if (!L) return; this.hud.say(MATES[who].name.split(' ')[0], L[1], 2.2); this.sound.voice(`${who}.${k}.${L[0]}`, { g: 0.8 }); if (k !== 'ok') this.busy = Math.max(this.busy, this.t + 1.4); }
  tick(dt) { this.t += dt; }
  event(k, o, sim) {
    if (sim.M.calm && k !== 'chat') return; if (k === 'chat') { if (this.t < this.busy) return; const n = `${o.who}`, i = ((this.last.get(n) ?? Math.floor(Math.random() * 4)) + 1) % 4; this.last.set(n, i); this.line(`base.${n}.${i}`); return; }
    if (k === 'goal') { this.clear(); if (!(sim.mercy > 0)) this.line(`${sim.mission}.${o.s}`, 2.3); if (sim.boss) return; } else if (k === 'radio') this.mate(o.who, o.k); else if (k === 'say') { const L = this.call('foe', o.k); if (!L) return; const f = o.f, d = Math.hypot(f.x - sim.me.x, f.z - sim.me.z); if (f.K.boss) return; if (d < 32 && this.t > this.busy) this.hud.say(KINDS[f.kind].name, L[1], 2); this.sound.voice(`s${1 + (f.id % 2)}.${o.k}.${L[0]}`, { at: [f.x, f.y + 1.6, f.z], g: 1.5 }); }
    else if (k === 'call') this.line(`${o.f.kind === 'voss' ? 'voss' : 'rask'}.call`); else if (k === 'salvo') { if (!sim.toldShell) { sim.toldShell = 1; this.line('voss.shell'); } else if (sim.mates.length && Math.random() < 0.4) this.mate(sim.mates[Math.random() < 0.5 ? 0 : 1].who, 'shells'); } else if (k === 'pumped') this.line('pumped'); else if (k === 'relay') { if (o.left) this.line('relay'); } else if (k === 'gen') this.line(o.left ? 'gen1' : 'gen0'); else if (k === 'bossin') this.line(`${o.f.kind === 'voss' ? 'voss' : 'rask'}.in`, 7.4);
    else if (k === 'won') { const b = sim.boss; this.clear(); if (b) this.line(b.kind === 'voss' ? 'voss.die' : 'rask.die'); setTimeout(() => this.line(`${sim.mission}.won`), 2600); } else if (k === 'dead') this.clear(); else if (k === 'again') this.line('again', 0.8); else if (k === 'armgone') { if (this.t > this.busy && !(this.low > this.t)) { this.low = this.t + 70; this.line('low'); } }
  }
}
