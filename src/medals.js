// Things to aim for. Each one is checked when a fight ends.
export const MEDALS = [
  ['first', 'First pump', 'Win the fight for block 217', (s, r) => r.won && r.mission !== 'stack'],
  ['mast', 'Radio silence', 'Bring down the mast on Car Park 9', (s, r) => r.won && r.mission === 'stack'],
  ['plates', 'Plate breaker', 'Crack 25 armour plates in one fight', (s) => s.plates >= 25],
  ['flank', 'From the side', 'Catch 8 soldiers from the side in one fight', (s) => s.flank >= 8],
  ['heads', 'Clear eye', 'Land 40 hits to the head in one fight', (s) => s.heads >= 40],
  ['shock', 'Live water', 'Stun 3 soldiers with one shock mine', (s) => s.shock >= 3],
  ['still', 'Still standing', 'Win without going down', (s, r) => r.won && !s.down],
  ['fast', 'Ebb tide', 'Win in under 5 minutes', (s, r) => r.won && s.time < 300],
  ['sharp', 'Every round counts', 'Win with 45% of your shots on target', (s, r) => r.won && s.acc >= 0.45],
  ['vet', 'Veteran', 'Win on Veteran', (s, r) => r.won && r.level === 'veteran'],
  ['five', 'High tide', 'Win at threat 5', (s, r) => r.won && r.threat >= 5],
  ['ten', 'Flood warning', 'Win at threat 10', (s, r) => r.won && r.threat >= 10],
  ['alone', 'On your own', 'Win without a squad', (s, r) => r.won && !r.squad],
  ['all', 'Three went in', 'Win with your squad and nobody ever going down', (s, r) => r.won && r.squad && !r.sd],
  ['set', 'Dressed for it', 'Win wearing four of one set', (s, r) => r.won && Object.values(r.sets || {}).some((n) => n >= 4)],
  ['one', 'One of a kind', 'Find something there is only one of', (s, r) => r.ones > 0],
  ['nine', 'All nine', 'Find every one-of-a-kind item', (s, r) => r.ones >= 9],
  ['s', 'Top grade', 'Earn an S on Agent or Veteran', (s, r) => r.won && s.grade === 'S' && r.level !== 'story'],
];
// Gives back the new ones.
export function award(rec, s, r) { const L = []; for (const [k, name, , ok] of MEDALS) if (!rec.medals[k] && ok(s, r)) { rec.medals[k] = 1; L.push(name); } return L; }
