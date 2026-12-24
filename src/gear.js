// What you wear and carry: finds, sets, talents, and which of two finds is better and why. No drawing and no saving here.
export const SLOTS = ['mask', 'vest', 'pack', 'gloves', 'holster', 'knees', 'g0', 'g1', 'g2'];
export const SLOT = { mask: 'Mask', vest: 'Vest', pack: 'Backpack', gloves: 'Gloves', holster: 'Holster', knees: 'Knee pads', g0: 'Assault rifle', g1: 'Shotgun', g2: 'Marksman rifle' };
const GUNK = { g0: ['Tembusu 5', 'Tembusu 5S', 'Tembusu 5K'], g1: ['Otter 12', 'Otter 12T', 'Otter 12M'], g2: ['Hornbill 762', 'Hornbill 762L', 'Hornbill 762X'] };
export const RARE = [{ name: 'Common', col: '#b9c6c4', hex: 0xb9c6c4 }, { name: 'Fine', col: '#4fe0cb', hex: 0x4fe0cb }, { name: 'Rare', col: '#ffcf2e', hex: 0xffcf2e }, { name: 'One of a kind', col: '#ff6a52', hex: 0xff5b47 }];
// What a find can add. [words for one line, smallest and largest at full strength, short word for comparing]
export const STATS = {
  gun: { name: 'gun damage', lo: 0.03, hi: 0.08 }, head: { name: 'damage to the head', lo: 0.05, hi: 0.13 }, plate: { name: 'damage to plates', lo: 0.05, hi: 0.13 }, crit: { name: 'critical hit chance', lo: 0.03, hi: 0.07 }, critd: { name: 'critical hit damage', lo: 0.06, hi: 0.16 }, reload: { name: 'reload speed', lo: 0.05, hi: 0.13 }, mag: { name: 'rounds in the magazine', lo: 0.05, hi: 0.14 }, kit: { name: 'armour kit speed', lo: 0.08, hi: 0.18 }, gad: { name: 'gadget power', lo: 0.06, hi: 0.16 }, wait: { name: 'faster gadgets', lo: 0.04, hi: 0.09 }, tough: { name: 'armour', lo: 0.04, hi: 0.1 },
};
const POOL = { mask: ['head', 'crit', 'critd', 'gad', 'kit'], vest: ['tough', 'kit', 'gun', 'plate', 'critd'], pack: ['gad', 'wait', 'kit', 'mag', 'tough'], gloves: ['gun', 'crit', 'critd', 'reload', 'head'], holster: ['gun', 'reload', 'mag', 'plate', 'wait'], knees: ['tough', 'crit', 'gun', 'wait', 'plate'], g0: ['crit', 'critd', 'mag', 'reload', 'head', 'plate'], g1: ['plate', 'crit', 'critd', 'mag', 'reload'], g2: ['head', 'critd', 'mag', 'reload', 'plate'] };
const ARM = { mask: 5, vest: 10, pack: 8, gloves: 4, holster: 5, knees: 6 };
export const SETS = {
  breakwater: { name: 'Breakwater', col: 0x3f6b7d, trim: 0xb8d3d8, two: '30 more armour', four: 'In cover, armour comes back after 2 seconds', word: 'Holds the wall' },
  kingtide: { name: 'Kingtide', col: 0x7c2f3a, trim: 0xe0a13c, two: '10% more critical hit chance', four: 'Critical hits do 45% more', word: 'Big critical hits' },
  stormglass: { name: 'Stormglass', col: 0x3a4a86, trim: 0x7fe0ff, two: 'Gadgets are ready 20% sooner', four: 'Gadgets are 60% stronger', word: 'Gadgets first' },
  corridor: { name: 'Long Corridor', col: 0x8a8264, trim: 0x2e3b37, two: '15% more damage to the head', four: 'A kill with a hit to the head: 25% more damage for 8 seconds', word: 'Hits to the head' },
  blockwatch: { name: 'Block Watch', col: 0xb5542f, trim: 0x22282b, two: '20% more damage to plates', four: '25% more damage within 12 metres', word: 'Close and heavy' },
  firstlight: { name: 'First Light', col: 0xd9d3c0, trim: 0x3aa57c, two: 'Armour kits work 40% faster', four: 'A kit also helps your squad, and every kill gives back 6 armour', word: 'Stays standing' },
};
const SK = Object.keys(SETS);
// Talents change how you play. w: how much one is worth when finds are compared.
export const TALENTS = {
  streak: { on: 'gun', name: 'On a run', text: 'Each hit in a row adds 1% damage, up to 20%. A miss starts again.', w: 0.1 }, opener: { on: 'gun', name: 'First word', text: '35% more damage to a soldier nobody has hurt yet.', w: 0.08 }, cracker: { on: 'gun', name: 'Shell and all', text: 'Breaking a plate puts 10 rounds back in the magazine.', w: 0.08 }, close: { on: 'gun', name: 'Elbow room', text: '20% more damage within 10 metres.', w: 0.08 }, still: { on: 'gun', name: 'Brick and mortar', text: '15% more damage from cover.', w: 0.12 },
  bulwark: { on: 'vest', name: 'Bulwark', text: 'You take 20% less damage in cover.', w: 0.12 }, rush: { on: 'vest', name: 'Next wall', text: 'After running from cover to cover: 25% more damage for 6 seconds.', w: 0.1 }, breath: { on: 'vest', name: 'Second breath', text: 'Every kill gives back 9 armour.', w: 0.1 }, grit: { on: 'vest', name: 'Grit', text: '30% more damage while your armour is under a third.', w: 0.07 },
  cell: { on: 'pack', name: 'Storm cell', text: 'Every kill makes gadgets ready 3 seconds sooner.', w: 0.09 }, spark: { on: 'pack', name: 'Live wire', text: '30% more damage to stunned soldiers.', w: 0.08 }, dose: { on: 'pack', name: 'Strong dose', text: 'After an armour kit: 25% more damage for 8 seconds.', w: 0.08 }, pockets: { on: 'pack', name: 'Deep pockets', text: 'Two more armour kits.', w: 0.08 },
  lamplighter: { name: 'Lamplighter', slot: 'g0', text: 'Every tenth hit sends lightning into three soldiers nearby.', w: 0.3, one: 1, lore: 'It was built from the ballast of the last street lamp on Bedok North.' },
  monsoon: { name: 'Monsoon Door', slot: 'g1', text: 'Soldiers it kills burst and throw back everybody around them.', w: 0.3, one: 1, lore: 'Slam it once. The whole corridor hears the weather change.' },
  ferry: { name: 'Last Ferry', slot: 'g2', text: 'Goes straight through plates and shields. A kill to the head gives the round back.', w: 0.3, one: 1, lore: 'It left the pier with one passenger and never came back for the rest.' },
  lives: { name: 'Nine Lives', slot: 'mask', text: 'Once in every part, you get straight up again instead of going down.', w: 0.3, one: 1, lore: 'The void deck cats made it through the flood. So will you.' },
  lantern: { name: 'Red Lantern', slot: 'vest', text: 'The lower your armour, the more damage you do, up to 60%.', w: 0.3, one: 1, lore: 'It glows when things go wrong. It glows often.' },
  boat: { name: 'Paper Boat', slot: 'pack', text: 'Both gadgets hold two uses.', w: 0.3, one: 1, lore: 'Folded by a child on the ninth floor, and it still floats.' },
  clock: { name: "Watchmaker's Hands", slot: 'gloves', text: 'Loading an empty gun takes half the time, and the first 5 rounds do 50% more.', w: 0.28, one: 1, lore: 'People\'s Park Complex, unit 3-17. The clocks still run.' },
  relay: { name: 'Night Relay', slot: 'holster', text: 'Changing guns loads half of the magazine of the one you put away.', w: 0.28, one: 1, lore: 'Four runners, one torch, no moon.' },
  heron: { name: "Heron's Knees", slot: 'knees', text: 'Water never slows you, and running from cover to cover gives 25 armour.', w: 0.28, one: 1, lore: 'Stand still long enough and the water forgets you.' },
};
export const ONES = Object.keys(TALENTS).filter((k) => TALENTS[k].one);
export const isGun = (s) => s[0] === 'g' && s.length === 2;
export const gunLift = (lv) => 1 + 0.09 * (lv - 1);
const armOf = (it, lv) => (ARM[it.s] || 0) * (0.55 + 0.17 * lv) * (1 + it.r * 0.12);
export const name = (it) => (it.r === 3 ? TALENTS[it.t].name : isGun(it.s) ? GUNK[it.s][it.r] : it.set ? `${SETS[it.set].name} ${SLOT[it.s].toLowerCase()}` : `Plain ${SLOT[it.s].toLowerCase()}`);
// ---- making a find. R gives numbers from 0 to 1.
export function make(R, s, lv, r, o = {}) {
  const it = { s, lv: Math.max(1, Math.round(lv)), r, b: {} }; if (r === 3) { it.t = o.t || ONES.find((k) => TALENTS[k].slot === s); it.s = TALENTS[it.t].slot; }
  if (!isGun(it.s) && r > 0) it.set = o.set || SK[Math.floor(R() * SK.length)]; const pool = [...POOL[it.s]], n = [1, 2, 3, 3][r]; for (let i = 0; i < n; i++) { const k = pool.splice(Math.floor(R() * pool.length), 1)[0], S = STATS[k]; it.b[k] = +(S.lo + (S.hi - S.lo) * (0.25 * r + R() * (1 - 0.25 * r))).toFixed(3); }
  if (r === 2 && (isGun(it.s) || it.s === 'vest' || it.s === 'pack')) { const on = isGun(it.s) ? 'gun' : it.s, L = Object.keys(TALENTS).filter((k) => TALENTS[k].on === on); it.t = o.t || L[Math.floor(R() * L.length)]; } return it;
}
// One find. luck pushes towards rarer ones; boss: at least rare; sure: a one-of-a-kind for certain.
export function roll(R, threat, o = {}) { const L = (o.luck || 0) + Math.min(0.5, threat * 0.02), q = R(), one = (o.boss ? 0.14 : 0.012) * (1 + L), rare = o.boss ? 1 : 0.13 * (1 + L * 1.5), fine = 0.4 * (1 + L * 0.5), r = o.sure || q < one ? 3 : q < one + rare ? 2 : q < one + rare + fine ? 1 : 0, lv = Math.max(1, threat + Math.floor(R() * 3) - 1 + (o.boss ? 1 : 0)); if (r === 3) { const have = o.have || [], L2 = ONES.filter((k) => !have.includes(k)), t = (L2.length ? L2 : ONES)[Math.floor(R() * (L2.length || ONES.length))]; return make(R, TALENTS[t].slot, lv + (o.boss ? 0 : 1), 3, { t }); } return make(R, o.slot || SLOTS[Math.floor(R() * SLOTS.length)], lv, r); }
// ---- everything you wear, added up
export const NONE = () => ({ gun: 0, head: 0, plate: 0, crit: 0.05, critd: 0.5, reload: 0, mag: 0, kit: 0, gad: 0, wait: 0, arm: 0, tough: 0, guns: [1, 1, 1], gb: [{}, {}, {}], gt: [null, null, null], T: {}, sets: {}, lv: 1 });
export function sum(worn, free = 0) {
  const B = NONE(); let lv = 0; for (const s of SLOTS) { const it = worn[s]; if (!it) { lv += 1; continue; } const l = free || it.lv; lv += l; if (isGun(s)) { const i = +s[1]; B.guns[i] = gunLift(l) * (1 + it.r * 0.03); B.gb[i] = it.b; B.gt[i] = it.t || null; continue; } B.arm += armOf(it, l); for (const k in it.b) B[k] += it.b[k]; if (it.t) B.T[it.t] = 1; if (it.set) B.sets[it.set] = (B.sets[it.set] || 0) + 1; }
  const S = B.sets, on = (k, n) => (S[k] || 0) >= n; if (on('breakwater', 2)) B.arm += 30; if (on('kingtide', 2)) B.crit += 0.1; if (on('kingtide', 4)) B.critd += 0.45; if (on('stormglass', 2)) B.wait += 0.2; if (on('stormglass', 4)) B.gad += 0.6; if (on('corridor', 2)) B.head += 0.15; if (on('blockwatch', 2)) B.plate += 0.2; if (on('firstlight', 2)) B.kit += 0.4; for (const k in S) if (S[k] >= 4) B.T['set_' + k] = 1; B.arm = Math.round(B.arm * (1 + B.tough) + 100 * B.tough); B.lv = Math.max(1, Math.round(lv / SLOTS.length)); return B;
}
// ---- one number for how strong it all is, only for comparing
const SETW = { breakwater: 0.1, kingtide: 0, stormglass: 0, corridor: 0.12, blockwatch: 0.12, firstlight: 0.1 };
export function parts(B) { const t = (g) => { const b = B.gb[g], q = (k) => B[k] + (b[k] || 0); return B.guns[g] * (1 + B.gun) * (1 + Math.min(1, q('crit')) * q('critd')) * (1 + q('head') * 0.35) * (1 + q('plate') * 0.35) * (1 + q('reload') * 0.25) * (1 + q('mag') * 0.18) * (1 + (B.gt[g] ? TALENTS[B.gt[g]].w : 0)); }; let w = 1; for (const k in B.T) w *= 1 + (TALENTS[k]?.w ?? SETW[k.slice(4)] ?? 0); return { G: [t(0), t(1), t(2)], arm: 100 + B.arm, gad: (1 + B.gad) / Math.max(0.3, 1 - B.wait), kit: 1 + B.kit, w }; }
const power = (P) => Math.pow((P.G[0] + P.G[1] + P.G[2]) / 3, 0.62) * Math.pow(P.arm / 100, 0.38) * Math.pow(P.gad, 0.12) * Math.pow(P.kit, 0.06) * P.w;
export const might = (worn, free) => Math.round(power(parts(sum(worn, free))) * 100);
// Is it better than what you wear, by how much, and why: two short reasons at most.
export function judge(it, worn, free) {
  const was = parts(sum(worn, free)), W = { ...worn, [it.s]: it }, now = parts(sum(W, free)), pct = (power(now) / power(was) - 1) * 100, L = [], g = isGun(it.s) ? +it.s[1] : -1, add = (v, say) => { if (Math.abs(v) >= 0.5) L.push([Math.abs(v), say(Math.round(Math.abs(v)), v > 0), v > 0]); };
  const d = g >= 0 ? now.G[g] / was.G[g] : now.G[0] / was.G[0]; add((d - 1) * 100, (n, up) => `${n}% ${up ? 'more' : 'less'} ${g >= 0 ? 'damage' : 'gun damage'}`); if (g < 0) { add(now.arm - was.arm, (n, up) => `${n} ${up ? 'more' : 'less'} armour`); add((now.gad / was.gad - 1) * 100, (n, up) => `gadgets ${n}% ${up ? 'stronger' : 'weaker'}`); add((now.kit / was.kit - 1) * 100, (n, up) => `armour kits ${n}% ${up ? 'faster' : 'slower'}`); } const old = worn[it.s], S = sum(W, free).sets, S0 = sum(worn, free).sets; for (const k in SETS) for (const n of [2, 4]) { if ((S[k] || 0) >= n && (S0[k] || 0) < n) L.push([40, `completes ${n} of ${SETS[k].name}`, true]); if ((S[k] || 0) < n && (S0[k] || 0) >= n) L.push([39, `breaks up ${SETS[k].name}`, false]); }
  if (it.r === 3 && old?.t !== it.t) L.push([60, `it has its own power`, true]); else if (it.t && !old?.t) L.push([18, `adds ${TALENTS[it.t].name}`, true]); if (old?.t && !it.t) L.push([17, `loses ${TALENTS[old.t].name}`, false]);
  const good = pct > 0.5, bad = pct < -0.5; L.sort((a, b) => (b[2] === good) - (a[2] === good) || b[0] - a[0]); const why = L.slice(0, 2).map((q) => q[1]); return { pct, good, bad, word: good ? 'Better' : bad ? 'Weaker' : 'About the same', why: why.join(', ') };
}
// The strongest mix from everything you have.
export function best(bag, worn, free) { const W = { ...worn }; for (let n = 0; n < 3; n++) for (const s of SLOTS) { let b = null, p = -1; for (const it of [W[s], ...bag.filter((q) => q.s === s)]) { const v = power(parts(sum({ ...W, [s]: it || undefined }, free))); if (v > p + 1e-9) { p = v; b = it; } } if (b) W[s] = b; } return W; }
export const statLine = (k, v) => (k === 'wait' ? `Gadgets ready ${Math.round(v * 100)}% sooner` : `+${Math.round(v * 100)}% ${STATS[k].name}`);
export const armLine = (it, free) => Math.round(armOf(it, free || it.lv));
// ---- the bag: room for 40. Common ones make way first, then the lowest levels; one of a kind never does
export const ROOM = 40;
export function stow(rec, it) { it.id = rec.nid = (rec.nid || 0) + 1; it.new = 1; rec.bag.push(it); if (it.r === 3 && !rec.ones.includes(it.t)) rec.ones.push(it.t); const on = new Set(Object.values(rec.worn)); let out = 0; while (rec.bag.length > ROOM + on.size) { let w = -1, v = 1e9; rec.bag.forEach((q, i) => { if (on.has(q.id) || q.r === 3 || q === it) return; const p = q.r * 1000 + q.lv; if (p < v) { v = p; w = i; } }); if (w < 0) break; rec.bag.splice(w, 1); out++; } return out; }
export const wornOf = (rec) => { const W = {}; for (const s of SLOTS) { const it = rec.bag.find((q) => q.id === rec.worn[s]); if (it) W[s] = it; } return W; };
export const wear = (rec, it) => { if (it) { rec.worn[it.s] = it.id; delete it.new; } };
// The bag Free Play starts with: every one-of-a-kind find and all six sets.
export function gift(rec) { if (rec.bag.length) return; let a = 7; const R = () => ((a = (a * 16807) % 2147483647) / 2147483647); for (const t of ONES) stow(rec, make(R, TALENTS[t].slot, 30, 3, { t })); for (const k of SK) for (const s of ['mask', 'vest', 'pack', 'gloves', 'holster', 'knees']) { rec.bag.push({ ...make(R, s, 30, 2, { set: k }), id: ++rec.nid }); } for (const q of rec.bag) delete q.new; const W = best(rec.bag, {}, 30); for (const s in W) rec.worn[s] = W[s].id; }
export const clean = (r) => { r.bag = (Array.isArray(r.bag) ? r.bag : []).filter((q) => q && SLOTS.includes(q.s) && q.r >= 0 && q.r < 4 && q.b && (!q.set || SETS[q.set]) && (!q.t || TALENTS[q.t])); r.worn = r.worn && typeof r.worn === 'object' ? { ...r.worn } : {}; for (const s in r.worn) if (!r.bag.some((q) => q.id === r.worn[s] && q.s === s)) delete r.worn[s]; r.ones = Array.isArray(r.ones) ? r.ones.filter((k) => TALENTS[k]) : []; r.nid = Math.max(r.nid || 0, ...r.bag.map((q) => q.id || 0)); return r; };
