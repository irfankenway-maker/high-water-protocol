// Plays the real game loop on made-up screens and limiters: how even are the pictures, how evenly does the fight move, does the sharpness stay? node scripts/rate.mjs [url]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), url = process.argv[2] || 'http://localhost:4173/', b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// [what, refreshes the browser believes in, pictures the screen shows, limit in the game, the Deck's window tells: hz, limit]
const CASES = [['60 Hz, 60 in the game', 60, 60, 60], ['OLED 90, 60 in the game', 90, 90, 60, 90, 0], ['OLED, 60 on both, told', 90, 60, 60, 60, 60], ['OLED, 60 on both, not told', 90, 60, 60], ['OLED, 60 on the Deck, 90 in the game', 90, 60, 90, 60, 60], ['OLED, 45 on the Deck', 90, 45, 60, 90, 45], ['LCD, 40 on both', 60, 40, 60, 40, 40], ['LCD, 30 on the Deck', 60, 30, 60, 60, 30], ['phone 120, 60 in the game', 120, 120, 60], ['phone 120, 90 in the game', 120, 120, 90], ['phone 120, 120', 120, 120, 120], ['30 in the game', 90, 90, 30, 90, 0]];
let bad = 0; try {
  const p = await b.newPage({ viewport: { width: 640, height: 400 } }); p.on('pageerror', (e) => { bad++; console.log('ERR', e.message); }); await p.goto(url + '?step=1'); await p.waitForFunction(() => window.game?.ready, null, { timeout: 70000 });
  for (const c of CASES) {
    const r = await p.evaluate(async ([, ticks, shows, limit, told, lim]) => {
      const g = game; g.save.set.limit = limit; g.save.set.squad = false; await g.start('block'); g.sim.grace = 1e9; g.sim.foes.length = 0; g.view.draw = () => {}; g.pace = new g.pace.constructor(); g.st.scale = 1; g.sharpness?.reset(); window.deck = told || shows < ticks ? {} : undefined; g.gauge = { ms: 6, start() {}, stop() {}, clear() {} }; if (told) g.pace.told?.(told, lim); g.pace.ask?.();
      const now = performance.now.bind(performance); let t = 1000, free = 0, pop = 3.3, k = 7; g.last = t; performance.now = () => t; const row = [], shown = [], D = 1000 / shows, G = 1000 / ticks, rnd = () => (k = (k * 16807) % 2147483647) / 2147483647, until = (to) => { for (; pop <= to; pop += D) if (row.length && row[0][0] <= pop - 1) shown.push([pop, ...row.shift()]); };
      while (t < 15000) { let n = Math.ceil(Math.max(t + 0.01, free) / G - 1e-6) * G; if (n <= t) n += G; until(n); while (row.length >= 3) { n = pop + 0.3; until(n); } t = n + rnd() * 0.3; free = t; if (g.pace.wants(t, limit, { busy: 6, chip: true, deck: !!window.deck })) { g.tick(t); row.push([t, g.sim.t]); free = t + 4; } }
      performance.now = now; const L = shown.filter((s) => s[0] > 5000), h = L.slice(1).map((s, i) => Math.round((s[0] - L[i][0]) / D)), v = L.slice(1).map((s, i) => (s[2] - L[i][2]) / ((s[0] - L[i][0]) / 1000)), m = v.reduce((a, x) => a + x, 0) / v.length;
      return { fps: +((1000 * v.length) / (L.at(-1)[0] - L[0][0])).toFixed(1), uneven: Math.round((100 * h.filter((x) => x !== h[0]).length) / h.length), shake: Math.round((100 * Math.sqrt(v.reduce((a, x) => a + (x - m) ** 2, 0) / v.length)) / m), speed: +m.toFixed(2), wait: Math.round(L.reduce((a, s) => a + s[0] - s[1], 0) / L.length), sharp: Math.round(g.st.scale * 100) };
    }, c); const ok = r.uneven < 3 && r.shake < 8 && r.sharp === 100 && Math.abs(r.speed - 1) < 0.03; if (!ok) bad++;
    console.log(ok ? 'fine' : 'BAD ', c[0].padEnd(38), `${r.fps} a second, ${r.uneven}% held unevenly, motion shakes ${r.shake}%, speed ${r.speed}, ${r.wait} ms waiting, sharpness ${r.sharp}%`);
  }
} finally { await b.close(); }
console.log(bad ? `${bad} not good` : 'all fine'); process.exit(bad ? 1 : 0);
