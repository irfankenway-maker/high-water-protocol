// People put together from parts: the agent you make yourself and those who go with you. One file of shapes for each sex, pictures only when somebody wears them.
import * as THREE from 'three';
import { named } from '../files.js';
import { Body } from './people.js';
import { dress, setTone } from './gearup.js';
import { SKIN, HAIRC, CLOTH, TALL, sane } from '../looks.js';
const SX = ['m', 'f'], V3 = THREE.Vector3;
export class Wardrobe {
  constructor(cast, stage, base) { Object.assign(this, { cast, stage, base }); this.packs = {}; this.hand = cast.J.bones.map((k) => /Hand|Grip|Thumb|Index|Ring|Pinky/.test(k)); this.pics = {}; this.flat = new THREE.DataTexture(new Uint8Array([128, 128, 128, 128]), 1, 1); this.flat.needsUpdate = true; }
  pack(s) { return (this.packs[s] ||= (async () => { const [J, B] = await Promise.all([fetch(this.base + named(`data/agent-${SX[s]}.json`)).then((r) => r.json()), fetch(this.base + named(`data/agent-${SX[s]}.bin`)).then((r) => r.arrayBuffer())]); const P = { J, B, rest: J.build.map((b) => this.cast.restOf(b)) }; this.packs[s].got = P; return P; })()); }
  pic(n) { return (this.pics[n] ||= this.stage.ktx.loadAsync(this.base + named(`tex/ag-${n}.ktx2`)).then((t) => (this.pics[n].got = this.cast.ready(t, n.endsWith('.nor'))))); }
  names(q) { const c = q.suit === 2 && q.sex ? 3 : q.suit; return { skin: `skin-${SX[q.sex]}${SKIN[q.skin][1]}.col`, cloth: `cloth-${c}.col`, clothn: `cloth-${c}.nor`, hair: 'hair.col' }; }
  // Loads what this person needs. Then make() gives it at once.
  async want(q) { q = sane(q); await Promise.all([this.pack(q.sex), ...Object.values(this.names(q)).map((n) => this.pic(n))]); return q; }
  ready(q) { q = sane(q); return !!this.packs[q.sex]?.got && Object.values(this.names(q)).every((n) => this.pics[n]?.got); }
  geo(P, name, q, eye) {
    const e = P.J.mesh[name], b = P.B, n = e.n, p = new Float32Array(n * 3), raw = new Int16Array(b, e.p[0], n * 3), s = e.p[1]; for (let i = 0; i < p.length; i++) p[i] = raw[i] * s; const add = (o) => { const d = new Int16Array(b, o, n * 3); for (let i = 0; i < p.length; i++) p[i] += d[i] * e.d; }; if (e.f[q.face] !== undefined) add(e.f[q.face]); if (q.build) add(e.g[q.build - 1]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const N = new Int8Array(b, e.nrm[Math.min(q.face, e.nrm.length - 1)], n * 4), t = new Int8Array(n * 3); for (let i = 0; i < n; i++) { t[i * 3] = N[i * 4]; t[i * 3 + 1] = N[i * 4 + 1]; t[i * 3 + 2] = N[i * 4 + 2]; } g.setAttribute('normal', new THREE.BufferAttribute(t, 3, true));
    const U = new Uint16Array(b, e.u, n * 2), K = new Uint8Array(b, e.k, n), u = new Float32Array(n * 2), k = new Float32Array(n); for (let i = 0; i < n; i++) { u[i * 2] = U[i * 2] / 65535; u[i * 2 + 1] = U[i * 2 + 1] / 65535; k[i] = K[i]; if (eye !== undefined && K[i] === 1) { u[i * 2] += ((eye % 2) * 256) / 1536; u[i * 2 + 1] += ((eye >> 1) * 256) / 1024; } } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('aPart', new THREE.BufferAttribute(k, 1));
    if (name.startsWith('skin')) { const bi = new Uint8Array(b, e.b, n * 4), w = new Uint8Array(b, e.w, n * 4), hd = new Uint8Array(n); for (let i = 0; i < n; i++) { let t = 0; for (let c = 0; c < 4; c++) { if (this.hand[bi[i * 4 + c]]) t += w[i * 4 + c]; } hd[i] = t; } g.setAttribute('aHand', new THREE.BufferAttribute(hd, 1, true)); }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(b, e.b, n * 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(b, e.w, n * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, e.i[0], e.i[1]), 1)); g.computeBoundingSphere(); return g;
  }
  // The parts of one person: [shape, surface, casts a shadow], and the places of the bones.
  make(q, own, o = {}) {
    q = sane(q); const P = this.packs[q.sex].got, n = this.names(q), T = (k) => this.pics[n[k]].got, col = (c) => ({ value: new V3(...c) }), hc = HAIRC[q.hairc][1], base = { uHot: own.uHot }, top = CLOTH[q.top][1], leg = CLOTH[q.leg][1];
    const W = o.worn || {}, G = W.gloves, gc = G ? setTone(G) : 0, gv = new THREE.Color(gc); const L = [[this.geo(P, `skin${q.suit}`, q, q.eye), this.stage.part('skin', T('skin'), this.flat, { ...base, uTint: col(SKIN[q.skin][2]), uHair: col(hc), uBeard: { value: q.sex ? 0 : [0, 0.42, 0.95][q.beard] }, uGlove: { value: new THREE.Vector4(gv.r, gv.g, gv.b, G ? 1 : 0) }, uScalp: { value: q.hair && q.hair !== 1 ? new THREE.Vector3(1, P.J.eye[1], P.J.eye[2]) : new THREE.Vector3() } }), 1], [this.geo(P, `cloth${q.suit}`, q), this.stage.part('cloth', T('cloth'), T('clothn'), { ...base, uTop: col(top), uLeg: col(leg), uCamo: { value: q.camo } }), 1]];
    const h = o.hood ? 0 : q.hair; if (h) L.push([this.geo(P, `hair${h - 1}`, q), this.stage.part('cut', T('hair'), this.flat, { ...base, uHair: col(hc) }), 1]); L.push([this.geo(P, `brow${q.face % 2}`, q), this.stage.part('cut', T('hair'), this.flat, { ...base, uHair: col(hc) }), 0]); const solid = L.slice(0, h ? 3 : 2).map(([g]) => [g.attributes.position.array, g.index.array, g.attributes.skinIndex.array, g.attributes.skinWeight.array]); const rest = P.rest[q.build], up = dress({ rest, solid, eye: P.J.eye }, W); if (up.g) L.push([up.g, this.stage.thing({ uniforms: base, key: 'worn', head: 'uniform float uHot;', glow: 'totalEmissiveRadiance += vec3(.5, .75, 1.) * uHot * .35;' }), 1]);
    return { L, bar: up.bar, rest: P.rest[q.build], tall: TALL[q.tall][1], eye: P.J.eye };
  }
  body(q, gun, o) { const hot = { value: 0 }, m = this.make(q, { uHot: hot }, o); m.hot = hot; return new Body(this.cast, m, gun); }
}
