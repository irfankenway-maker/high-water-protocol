// The world as the game feels it: what blocks bodies, bullets and sight, how high the ground is, where people can walk and take cover.
import { EDGE, UP, WET } from './plan.js';
import { clamp } from './util.js';
const S = 2, W = Math.ceil((EDGE.x1 - EDGE.x0) / S) + 1, D = Math.ceil((EDGE.z1 - EDGE.z0) / S) + 1; // buckets
export const CELL = 0.5, NX = Math.ceil((EDGE.x1 - EDGE.x0) / CELL), NZ = Math.ceil((EDGE.z1 - EDGE.z0) / CELL), N = NX * NZ;
export const HIGH = UP - 0.6;
export class World {
  constructor(L) { this.L = L; this.b = L.solids; for (const b of this.b) { b.full = b.hp || 0; b.gone = !!b.later; } this.grid = Array.from({ length: W * D }, () => []); for (const b of this.b) this.cells(b, (g) => g.push(b)); this.stamp = 0; this.mark = new Int32Array(this.b.length); this.G = new Float32Array(N * 2); this.plan(0, 0, NX - 1, NZ - 1); this.trim(); }
  // Squares nobody can walk to (on top of a bus, under a ramp) do not count.
  trim() { const s = this.stand(this.L.start.x, this.L.start.z, 0); if (s < 0) return; const seen = new Uint8Array(N * 2), Q = [s]; seen[s] = 1; for (let i = 0; i < Q.length; i++) this.out(Q[i], (m) => { if (!seen[m]) { seen[m] = 1; Q.push(m); } }); this.lost = seen; for (let i = 0; i < N * 2; i++) if (!seen[i]) this.G[i] = -9; }
  cells(b, fn) { const x0 = clamp(Math.floor((b.x0 - EDGE.x0) / S), 0, W - 1), x1 = clamp(Math.floor((b.x1 - EDGE.x0) / S), 0, W - 1), z0 = clamp(Math.floor((b.z0 - EDGE.z0) / S), 0, D - 1), z1 = clamp(Math.floor((b.z1 - EDGE.z0) / S), 0, D - 1); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) fn(this.grid[z * W + x]); }
  // everything solid that touches this box
  near(x0, y0, z0, x1, y1, z1, fn) { const k = ++this.stamp; this.cells({ x0, x1, z0, z1 }, (g) => { for (const b of g) { if (this.mark[b.id] === k) continue; this.mark[b.id] = k; if (b.gone || b.x0 > x1 || b.x1 < x0 || b.y0 > y1 || b.y1 < y0 || b.z0 > z1 || b.z1 < z0) continue; fn(b); } }); if (this.L.ramps) for (const r of this.L.ramps) if (r.x0 < x1 && r.x1 > x0 && r.z0 < z1 && r.z1 > z0) { const y = this.slope(r, (x0 + x1) / 2, (z0 + z1) / 2); if (y0 < y && y1 > y - 0.4) fn({ x0: r.x0, x1: r.x1, y0: y - 0.4, y1: y, z0: r.z0, z1: r.z1, ramp: 1, mat: 'stone' }); } }
  slope(r, x, z) { const t = r.axis === 'z' ? (z - r.z0) / (r.z1 - r.z0) : (x - r.x0) / (r.x1 - r.x0); return r.y0 + (r.y1 - r.y0) * clamp(t); }
  // the floor under a point, for somebody standing at height y
  ground(x, z, y = 9, step = 0.52) { let g = -3; const k = ++this.stamp; this.cells({ x0: x, x1: x, z0: z, z1: z }, (c) => { for (const b of c) { if (b.gone || b.ghost || this.mark[b.id] === k) continue; this.mark[b.id] = k; if (x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1 && b.y1 <= y + step && b.y1 > g) g = b.y1; } }); for (const r of this.L.ramps) if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) { const h = this.slope(r, x, z); if (h <= y + step && h > g) g = h; } return g; }
  // First thing a line meets. see: glass and railings don't count. Returns distance along, or Infinity, and fills this.hit.
  ray(x, y, z, dx, dy, dz, max, see = false) {
    let best = max; this.hit = null; let nx = 0, ny = 0, nz = 0; const k = ++this.stamp; const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9);
    const test = (b) => { if (b.gone || b.ghost || (see && b.see)) return; let a = (b.x0 - x) * ix, c = (b.x1 - x) * ix, t0 = Math.min(a, c), t1 = Math.max(a, c), ax = 0; a = (b.y0 - y) * iy; c = (b.y1 - y) * iy; let q = Math.min(a, c); if (q > t0) { t0 = q; ax = 1; } t1 = Math.min(t1, Math.max(a, c)); a = (b.z0 - z) * iz; c = (b.z1 - z) * iz; q = Math.min(a, c); if (q > t0) { t0 = q; ax = 2; } t1 = Math.min(t1, Math.max(a, c)); if (t0 > t1 || t0 < 0 || t0 >= best) return; best = t0; this.hit = b; nx = ax === 0 ? -Math.sign(dx) : 0; ny = ax === 1 ? -Math.sign(dy) : 0; nz = ax === 2 ? -Math.sign(dz) : 0; };
    // walk through the buckets along the line
    let cx = Math.floor((x - EDGE.x0) / S), cz = Math.floor((z - EDGE.z0) / S), t = 0; const sx = Math.sign(dx) || 1, sz = Math.sign(dz) || 1, tx = Math.abs(S * ix), tz = Math.abs(S * iz); let mx = ((cx + (sx > 0 ? 1 : 0)) * S + EDGE.x0 - x) * ix, mz = ((cz + (sz > 0 ? 1 : 0)) * S + EDGE.z0 - z) * iz;
    for (let i = 0; i < 160 && t <= best; i++) { if (cx >= 0 && cz >= 0 && cx < W && cz < D) for (const b of this.grid[cz * W + cx]) { if (this.mark[b.id] === k) continue; this.mark[b.id] = k; test(b); } if (mx < mz) { t = mx; mx += tx; cx += sx; } else { t = mz; mz += tz; cz += sz; } if ((cx < -9 && sx < 0) || (cz < -9 && sz < 0) || (cx > W + 9 && sx > 0) || (cz > D + 9 && sz > 0)) break; }
    for (const r of this.L.ramps) { // slopes: small steps are fine here
      const X = x + dx * best, Z = z + dz * best; if (Math.max(x, X) < r.x0 || Math.min(x, X) > r.x1 || Math.max(z, Z) < r.z0 || Math.min(z, Z) > r.z1) continue; for (let s = 0; s < best; s += 0.15) { const a = x + dx * s, c = z + dz * s; if (a < r.x0 || a > r.x1 || c < r.z0 || c > r.z1) continue; const h = this.slope(r, a, c), b = y + dy * s; if (b < h && b > h - 0.4) { best = s; this.hit = { ramp: 1, mat: 'stone', col: 0xa9a59b }; nx = 0; ny = 1; nz = 0; break; } } }
    this.n = [nx, ny, nz]; return this.hit ? best : Infinity;
  }
  clear(ax, ay, az, bx, by, bz, see = true) { const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1e-6; return this.ray(ax, ay, az, dx / l, dy / l, dz / l, l - 0.02, see) === Infinity; }
  // Moves a body (a post with radius r) and slides along whatever it meets.
  move(o, dx, dz, r = 0.32, tall = 1.7) {
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.2)); dx /= n; dz /= n; for (let i = 0; i < n; i++) { o.x += dx; o.z += dz; for (let k = 0; k < 2; k++) this.near(o.x - r, o.y + 0.54, o.z - r, o.x + r, o.y + tall, o.z + r, (b) => { if (b.ramp) return; const cx = clamp(o.x, b.x0, b.x1), cz = clamp(o.z, b.z0, b.z1), ex = o.x - cx, ez = o.z - cz, d = Math.hypot(ex, ez); if (d >= r) return; if (d > 1e-5) { o.x = cx + (ex / d) * r; o.z = cz + (ez / d) * r; } else { const q = [[o.x - b.x0, -1, 0], [b.x1 - o.x, 1, 0], [o.z - b.z0, 0, -1], [b.z1 - o.z, 0, 1]].sort((a, c) => a[0] - c[0])[0]; o.x += q[1] * (q[0] + r); o.z += q[2] * (q[0] + r); } }); }
  }
  // ---- walking map: two storeys of half-metre squares. G is the floor height, or -9 where nobody can stand
  plan(x0, z0, x1, z1) {
    for (let k = 0; k < 2; k++) for (let j = Math.max(0, z0); j <= Math.min(NZ - 1, z1); j++) for (let i = Math.max(0, x0); i <= Math.min(NX - 1, x1); i++) {
      const x = EDGE.x0 + (i + 0.5) * CELL, z = EDGE.z0 + (j + 0.5) * CELL, up = k ? UP : 0.6; let g = this.ground(x, z, k ? UP + 0.1 : 3.2, 0); if (!k && g > 0.6 && !this.ramp(x, z)) g = this.ground(x, z, 0.6, 0); if (k && g < HIGH) g = -9; if (!k && g >= HIGH) g = -9; void up;
      if (g > -1) { let free = true; this.near(x - 0.29, g + 0.54, z - 0.29, x + 0.29, g + 1.7, z + 0.29, (b) => { if (!b.ramp) free = false; }); if (!free) g = -9; } else g = -9; this.G[k * N + j * NX + i] = g;
    }
  }
  ramp(x, z) { return this.L.ramps.some((r) => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1); }
  cell(x, z, y = 0) { const i = clamp(Math.floor((x - EDGE.x0) / CELL), 0, NX - 1), j = clamp(Math.floor((z - EDGE.z0) / CELL), 0, NZ - 1); const n = j * NX + i; if (y > 2.2 && y < 4.4 && this.G) { const a = this.G[n], b = this.G[n + N]; if (a > -5 && b > -5) return Math.abs(b - y) < Math.abs(a - y) ? n + N : n; if (b > -5 && Math.abs(b - y) < 0.9) return n + N; if (a > -5 && Math.abs(a - y) < 0.9) return n; } return (y > HIGH ? N : 0) + n; }
  spot(c) { const k = c >= N ? 1 : 0, q = c - k * N; return { x: EDGE.x0 + ((q % NX) + 0.5) * CELL, z: EDGE.z0 + (Math.floor(q / NX) + 0.5) * CELL, y: this.G[c], up: k }; }
  // the nearest square one can stand on
  stand(x, z, y = 0) { const c = this.cell(x, z, y); if (this.G[c] > -5) return c; let best = -1, bd = 1e9; const k = c >= N ? N : 0, q = c - k, i = q % NX, j = Math.floor(q / NX); for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= NX || J >= NZ) continue; const m = k + J * NX + I, d = a * a + b * b; if (this.G[m] > -5 && d < bd) { bd = d; best = m; } } return best; }
  // steps out of a square: eight ways on the same storey, and up or down where a stair crosses
  out(c, fn) { const k = c >= N ? N : 0, q = c - k, i = q % NX, j = (q / NX) | 0, G = this.G, g = G[c]; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= NX || J >= NZ) continue; const o = J * NX + I; for (const m of [k + o, N - k + o]) { if (G[m] < -5 || Math.abs(G[m] - g) > 0.56) continue; if (a && b && (G[k + j * NX + I] < -5 || G[k + J * NX + i] < -5)) continue; fn(m, a && b ? 1.414 : 1); break; } } }
  // Way from one square to another. cost(c): extra price of a square. Returns points, or null.
  path(from, to, cost = null, limit = 9000) {
    if (from < 0 || to < 0) return null; if (from === to) return [this.spot(to)]; const A = this.A || (this.A = { g: new Float32Array(N * 2), p: new Int32Array(N * 2), s: new Int32Array(N * 2), n: 0 }), id = ++A.n, h = (c) => { const p = c % N, q = to % N; return Math.hypot((p % NX) - (q % NX), ((p / NX) | 0) - ((q / NX) | 0)) + (c >= N !== to >= N ? 8 : 0); };
    const H = [], F = [], push = (c, f) => { let i = H.length; H.push(c); F.push(f); while (i) { const p = (i - 1) >> 1; if (F[p] <= f) break; H[i] = H[p]; F[i] = F[p]; i = p; } H[i] = c; F[i] = f; }, pop = () => { const r = H[0], c = H.pop(), f = F.pop(); if (H.length) { let i = 0; for (;;) { let m = i * 2 + 1; if (m >= H.length) break; if (m + 1 < H.length && F[m + 1] < F[m]) m++; if (F[m] >= f) break; H[i] = H[m]; F[i] = F[m]; i = m; } H[i] = c; F[i] = f; } return r; };
    A.g[from] = 0; A.p[from] = -1; A.s[from] = id; push(from, h(from)); const done = this.dn || (this.dn = new Int32Array(N * 2)); let n = 0; while (H.length) { const c = pop(); if (done[c] === id) continue; done[c] = id; if (c === to) { const L = []; let q = c; while (q >= 0) { L.push(q); q = A.p[q]; } return this.pull(L.reverse()); } if (++n > limit) return null; this.out(c, (m, w) => { if (done[m] === id) return; const g = A.g[c] + w + (cost ? cost(m) : 0); if (A.s[m] !== id || g < A.g[m]) { A.s[m] = id; A.g[m] = g; A.p[m] = c; push(m, g + h(m)); } }); } return null;
  }
  // straightens a way: skips squares one can walk past in a straight line
  pull(L) { const R = []; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 24); while (j > i + 1 && !this.straight(L[i], L[j])) j--; R.push(this.spot(L[j])); i = j; } return R; }
  straight(a, b) { if (a >= N !== b >= N) return false; const p = this.spot(a), q = this.spot(b), n = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / 0.2); let g = p.y; for (let i = 1; i <= n; i++) { const t = i / n, c = this.cell(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t, p.y), h = this.G[c]; if (h < -5 || Math.abs(h - g) > 0.56) return false; g = h; } return true; }
  // ---- cover: every spot right beside something solid. n points away from the wall; high: taller than a man; l and r: open on that side, for leaning out
  covers() {
    const out = [], G = this.G, DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]]; for (let c = 0; c < N * 2; c++) { if (G[c] < -5) continue; const p = this.spot(c); for (const [dx, dz] of DIR) { const q = this.wall(p.x, p.y, p.z, dx, dz, 0.62); if (q) out.push({ c, x: p.x, y: p.y, z: p.z, nx: -dx, nz: -dz, high: q.high, l: q.l, r: q.r, b: q.b, who: null }); } } return (this.cov = out);
  }
  // Is there a wall this way? Low ones hide you while you crouch.
  wall(x, y, z, dx, dz, reach) {
    const d = this.ray(x, y + 0.72, z, dx, 0, dz, reach, true); if (d === Infinity) return null; const b = this.hit; if (b.ramp || b.y1 - b.y0 < 0.5) return null; const high = b.y1 - y > 1.55 && this.ray(x, y + 1.5, z, dx, 0, dz, reach + 0.1, true) < Infinity, side = (s) => { const X = x - dz * s * 0.85, Z = z + dx * s * 0.85, c = this.cell(X, Z, y); return this.G[c] > -5 && this.ray(X, y + 1.35, Z, dx, 0, dz, 1.6, true) === Infinity; }; return { d, b, high, l: side(-1), r: side(1) };
  }
  // Something breaks: the way through opens. Returns true when it goes.
  damage(b, n) { if (!b.hp || b.gone) return false; b.hp -= n; if (b.hp > 0) return false; b.gone = true; this.plan(Math.floor((b.x0 - EDGE.x0) / CELL) - 2, Math.floor((b.z0 - EDGE.z0) / CELL) - 2, Math.ceil((b.x1 - EDGE.x0) / CELL) + 2, Math.ceil((b.z1 - EDGE.z0) / CELL) + 2); this.stale = true; return true; }
  // Puts everything that broke back.
  mend() { let n = 0; for (const b of this.b) if (b.later) { if (!b.gone) n++; b.gone = true; } else if (b.hp && (b.gone || b.hp < b.full)) { if (b.gone) n++; b.gone = false; b.hp = b.full; } if (n) { this.plan(0, 0, NX - 1, NZ - 1); this.trim(); this.covers(); } }
  // Water over the feet: the flood stands at 0, lower while pumps run, higher when the tide comes in.
  wet(x, z, y) { const top = -(this.low || 0); return y < top + 0.05 && this.ground(x, z, y + 0.1) < top - 0.08; }
}
