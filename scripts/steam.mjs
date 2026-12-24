// The four pictures for the Steam library, drawn by the game itself: node scripts/steam.mjs [url]   Writes desktop/art/*.png
import { createRequire } from 'node:module'; import { writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'), url = process.argv[2] || 'http://localhost:4173/', only = process.argv[3]; mkdirSync('desktop/art', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// cam: where it stands, where it looks, how wide; you, mates: x, z, yaw of the three agents
const SCENE = { you: [-22, 23, 0.35], mates: [[-20.6, 22.2, 0.75], [-23.45, 22.1, -0.25]] };
const L = [
  { n: 'hero', w: 3840, h: 1240, cam: [-20.2, 0.85, 27.3, -19.3, 1.95, 20, 38] },
  { n: 'capsule', w: 600, h: 900, cam: [-21.6, 0.7, 26.9, -22.05, 2.3, 20, 60], title: [300, 92, 128, 'center'] },
  { n: 'wide-capsule', w: 920, h: 430, cam: [-22.9, 0.85, 26.9, -23.9, 1.75, 20, 42], title: [42, 74, 92, 'left'] },
];
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.log('ERR', e.stack?.slice(0, 500))); await p.goto(url + '?step=1'); await p.waitForFunction(() => window.game?.ready, null, { timeout: 90000 });
  await p.evaluate(async (Q) => { const g = window.game; g.save.made = 1; g.save.set.quality = 'high'; g.quality(); Object.assign(g.save.agent, { sex: 1 }); await g.start('block'); const S = g.sim, D = g.view.draw; g.view.draw = () => {}; const put = () => { S.foes = []; const m = S.me; [m.x, m.z, m.yaw] = Q.you; m.face = m.yaw; m.pitch = 0; S.mates.forEach((q, i) => { [q.x, q.z, q.yaw] = Q.mates[i]; q.path = null; q.vx = q.vz = q.move = 0; }); }; for (let i = 0; i < 40; i++) { put(); g.step(1 / 30); } put(); g.view.draw = D; }, SCENE);
  for (const q of L) { if (only && only !== q.n) continue; const d = await p.evaluate(async (q) => {
    const g = window.game, st = g.st, c = st.cam, k = Math.max(1, q.w / 1920); st.scale = 1; st.size(q.w / k, q.h / k, k * (q.w < 1000 ? 2 : 1)); c.position.set(...q.cam.slice(0, 3)); c.fov = q.cam[6]; c.aspect = q.w / q.h; c.lookAt(...q.cam.slice(3, 6)); c.updateProjectionMatrix(); c.updateMatrixWorld(); st.u.uPeek.value.w = 0; if (g.view.crew.you) g.view.crew.you.b.g.visible = true; g.view.draw(); const o = document.createElement('canvas'); o.width = q.w; o.height = q.h; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(st.r.domElement, 0, 0, q.w, q.h);
    if (q.title) { const [X, Y, s, al] = q.title, G = x.createLinearGradient(0, 0, 0, s * 2.7); G.addColorStop(0, 'rgba(8,24,29,.86)'); G.addColorStop(1, 'rgba(8,24,29,0)'); x.fillStyle = G; x.fillRect(0, 0, q.w, s * 2.7); x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = '#f1f4ea'; x.font = `800 ${s}px "Saira Condensed"`; x.fillText('High Water', X, Y); x.fillStyle = '#ffcf2e'; x.fillText('Protocol', X, Y + s * 0.9); } return o.toDataURL('image/png'); }, q); writeFileSync(`desktop/art/${q.n}.png`, Buffer.from(d.split(',')[1], 'base64')); console.log(q.n); }
  if (!only || only === 'logo') { const d = await p.evaluate(() => { const o = document.createElement('canvas'); o.width = 1200; o.height = 520; const x = o.getContext('2d'); x.textBaseline = 'middle'; x.shadowColor = 'rgba(4,14,18,.7)'; x.shadowBlur = 26; x.font = '800 270px "Saira Condensed"'; x.fillStyle = '#f1f4ea'; x.fillText('High Water', 40, 150); x.fillStyle = '#ffcf2e'; x.fillText('Protocol', 40, 380); return o.toDataURL('image/png'); }); writeFileSync('desktop/art/logo.png', Buffer.from(d.split(',')[1], 'base64')); console.log('logo'); }
} finally { await b.close(); }
