// What an agent can look like. Everything here is a number in the saved agent, so an old save always fits.
export const SKIN = [['Porcelain', 1, [0.9, 0.84, 0.82]], ['Fair', 1, [0.8, 0.69, 0.63]], ['Light', 0, [0.86, 0.78, 0.7]], ['Tan', 0, [0.7, 0.6, 0.5]], ['Brown', 0, [0.52, 0.42, 0.34]], ['Deep brown', 2, [1.35, 1.3, 1.25]], ['Dark', 2, [0.98, 0.95, 0.95]]];
export const HAIR = ['Bald', 'Slicked back', 'Tousled', 'Short crop', 'Swept', 'Tight curls', 'Bob', 'Side braid', 'Ponytail', 'Long'];
export const HAIRC = [['Black', [0.045, 0.038, 0.036]], ['Dark brown', [0.13, 0.075, 0.045]], ['Brown', [0.28, 0.16, 0.085]], ['Copper', [0.5, 0.18, 0.06]], ['Blond', [0.75, 0.55, 0.3]], ['Grey', [0.42, 0.42, 0.42]], ['White', [0.9, 0.88, 0.85]], ['Sea green', [0.04, 0.42, 0.38]], ['Coral', [0.8, 0.13, 0.09]]];
export const EYES = ['Brown', 'Hazel', 'Grey', 'Green'], BEARD = ['None', 'Stubble', 'Full'], SUITS = ['Field shirt', 'Blazer', 'T-shirt'], BUILDS = ['Medium', 'Lean', 'Strong'];
export const CLOTH = [['Charcoal', [0.05, 0.056, 0.062]], ['Olive', [0.14, 0.145, 0.075]], ['Sand', [0.42, 0.33, 0.2]], ['Navy', [0.035, 0.06, 0.12]], ['Slate', [0.17, 0.2, 0.22]], ['Teal', [0.025, 0.17, 0.17]], ['Rust', [0.33, 0.1, 0.045]], ['Bone', [0.62, 0.58, 0.48]], ['Mustard', [0.5, 0.31, 0.05]], ['Maroon', [0.17, 0.025, 0.035]]];
export const CAMO = ['Plain', 'Leaf', 'Tide lines', 'Blocks'], TALL = [['Short', 0.95], ['Average', 1], ['Tall', 1.045]];
export const BASE = { sex: 1, face: 0, skin: 3, hair: 8, hairc: 1, eye: 0, beard: 0, build: 0, tall: 1, suit: 0, top: 4, leg: 0, camo: 1 };
const N = { sex: 2, face: 6, skin: SKIN.length, hair: HAIR.length, hairc: HAIRC.length, eye: 4, beard: 3, build: 3, tall: 3, suit: 3, top: CLOTH.length, leg: CLOTH.length, camo: CAMO.length };
export const sane = (q) => Object.fromEntries(Object.keys(BASE).map((k) => [k, Number.isInteger(q?.[k]) && q[k] >= 0 && q[k] < N[k] ? q[k] : BASE[k]]));
export const chance = () => { const r = (n) => Math.floor(Math.random() * n), sex = r(2); return { sex, face: r(6), skin: r(7), hair: sex ? 1 + r(9) : r(6), hairc: r(10) < 7 ? r(4) : r(9), eye: r(4), beard: sex ? 0 : r(3), build: r(3), tall: r(3), suit: r(3), top: r(10), leg: r(10), camo: r(4) }; };
// Two who go with you, and people of the estate: the same parts, chosen once.
export const CAST = { mei: { sex: 1, face: 0, skin: 2, hair: 6, hairc: 0, eye: 0, beard: 0, build: 0, tall: 0, suit: 1, top: 5, leg: 0, camo: 0 }, dev: { sex: 0, face: 1, skin: 4, hair: 3, hairc: 0, eye: 0, beard: 2, build: 2, tall: 2, suit: 0, top: 8, leg: 1, camo: 0 } };
