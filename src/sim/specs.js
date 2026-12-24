// Specialties: what you are best at. Each has a weapon of its own that charges while you fight, and four steps that open one after another.
export const SPECS = {
  breacher: { name: 'Breacher', what: 'Opens walls and crowds. Shoot at the ground between them.', start: 'Blasts take half as much of your armour.',
    gun: { k: 'drum', name: 'Drumfire 40', kind: 'Grenade launcher', mag: 4, rpm: 78, dmg: 82000, r: 4.2, near: 60, far: 90, kick: 0.05, side: 0.01, hip: 0.02, aim: 0.004, bloom: 0.02, most: 0.03, jump: 0.012, zoom: 1.3, head: 1, push: 4, auto: false, snd: 'shotgun' },
    steps: ['A fifth grenade in the drum', 'Blasts reach a third further', 'Whoever is caught in a blast is stunned for 2 seconds', 'Charges a third faster'] },
  marksman: { name: 'Marksman', what: 'One shot goes through armour, shields, thin walls and everyone behind them.', start: 'Hits to the head do 10% more, with every gun.',
    gun: { k: 'lance', name: 'Longest Night', kind: 'Heavy rifle', mag: 5, rpm: 62, dmg: 128000, near: 90, far: 140, kick: 0.055, side: 0.008, hip: 0.05, aim: 0.0002, bloom: 0.02, most: 0.03, jump: 0.014, zoom: 3, head: 2.2, push: 6, auto: false, snd: 'battle' },
    steps: ['A sixth round', 'A kill by a hit to the head gives the round back', 'Whoever it hits is marked for 8 seconds and takes 25% more damage', 'Charges a third faster'] },
  storm: { name: 'Storm engineer', what: 'Lightning that jumps from one to the next and stuns. In water it reaches much further.', start: 'Gadgets are ready 15% sooner.',
    gun: { k: 'coil', name: 'Kilat coil', kind: 'Arc gun', mag: 9, rpm: 150, dmg: 27000, near: 24, far: 40, kick: 0.012, side: 0.006, hip: 0.02, aim: 0.006, bloom: 0.004, most: 0.02, jump: 0.006, zoom: 1.35, head: 1.4, push: 1.5, auto: true, snd: 'rifle' },
    steps: ['Three more bolts', 'Lightning jumps to five, not three', 'Everyone it hits gives you 4% of your armour', 'Charges a third faster'] },
};
export const SPEC = Object.keys(SPECS);
// How many points open each step. Your own takedowns count one, those with the special weapon three.
export const STEPS = [30, 90, 200, 360];
export const rank = (xp = 0) => STEPS.filter((n) => xp >= n).length;
