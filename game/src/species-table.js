// species-table.js — every fish (and junk) in Gullwater, its body, fight and price.
export const SPECIES = {
  perch:    { id:'perch',    name:'Puddle Perch',     kg:[0.3,0.9],  shellsPerKg:5,  fight:0.55, surgeEvery:[3.2,4.6], surgeLen:0.9, body:'#e8a13c', belly:'#f7d98a', fin:'#b96a1e', len:64,  depth:0.25, shape:'perch' },
  darter:   { id:'darter',   name:'Glassfin Darter',  kg:[0.5,1.6],  shellsPerKg:6.5, fight:0.8,  surgeEvery:[2.6,3.8], surgeLen:1.0, body:'#57c7c2', belly:'#d9f6ef', fin:'#2b8f96', len:82,  depth:0.35, shape:'darter' },
  carp:     { id:'carp',     name:'Coinback Carp',    kg:[1.2,3.4],  shellsPerKg:4.5,  fight:1.05, surgeEvery:[3.0,4.4], surgeLen:1.3, body:'#d9b84a', belly:'#f3e3a1', fin:'#a37c22', len:104, depth:0.55, shape:'carp' },
  ribbon:   { id:'ribbon',   name:'Kelp Ribbonfish',  kg:[0.8,2.2],  shellsPerKg:7, fight:0.95, surgeEvery:[2.4,3.4], surgeLen:1.1, body:'#5fae5a', belly:'#cfe8a8', fin:'#35703c', len:122, depth:0.6,  shape:'ribbon' },
  mackerel: { id:'mackerel', name:'Storm Mackerel',   kg:[1.0,2.8],  shellsPerKg:6.5, fight:1.25, surgeEvery:[2.0,3.0], surgeLen:1.2, body:'#4a7fb8', belly:'#dcecf7', fin:'#274d78', len:110, depth:0.45, shape:'mackerel' },
  eel:      { id:'eel',      name:'Dusk Eel',         kg:[1.4,3.8],  shellsPerKg:7.5, fight:1.35, surgeEvery:[2.2,3.2], surgeLen:1.5, body:'#6b4a8f', belly:'#c9aee0', fin:'#432a5e', len:138, depth:0.8,  shape:'eel' },
  lantern:  { id:'lantern',  name:'Trench Lantern',   kg:[2.0,4.6],  shellsPerKg:12, fight:1.6,  surgeEvery:[1.8,2.8], surgeLen:1.6, body:'#2e3a5c', belly:'#7fd8e8', fin:'#182238', len:126, depth:0.92, shape:'lantern', glow:true },
  // The pier legend: one golden elder under the trench. Rare, huge, day-making.
  gullwater:{ id:'gullwater',name:'OLD GULLWATER',    kg:[8.0,12.5], shellsPerKg:6.5,fight:1.9,  surgeEvery:[1.6,2.4], surgeLen:1.7, body:'#f2b93c', belly:'#fff0bc', fin:'#c47b16', len:172, depth:0.95, shape:'legend', glow:true, legend:true },
  boot:     { id:'boot',     name:'Old Boot',         kg:[0.8,0.8],  shellsPerKg:1,  fight:0.25, surgeEvery:[9,9],     surgeLen:0.5, body:'#7a5230', belly:'#9c6f42', fin:'#5a3a20', len:66,  depth:0.9,  shape:'boot', junk:true },
  kettle:   { id:'kettle',   name:'Tin Kettle',       kg:[1.1,1.1],  shellsPerKg:1,  fight:0.3,  surgeEvery:[9,9],     surgeLen:0.5, body:'#9aa3ab', belly:'#cfd6db', fin:'#6d767e', len:62,  depth:0.9,  shape:'kettle', junk:true },
};
export const BAITS = [
  { id:'crumb', name:'Crumb', cost:0, blurb:'free · small fish, honest work' },
  { id:'shrimp', name:'Shrimp', cost:2, blurb:'2 shells · carp & mackerel rise' },
  { id:'glow', name:'Glowworm', cost:4, blurb:'4 shells · deep & dusk hunters' },
];
// Weighted tables per spot; phase and bait multipliers applied in spots-and-times.js.
export const SPOT_TABLES = {
  pier:   { perch:34, darter:26, carp:12, boot:8, kettle:5, mackerel:6, ribbon:4 },
  kelp:   { ribbon:30, darter:22, perch:14, carp:16, eel:6, boot:4, mackerel:8 },
  buoy:   { mackerel:34, darter:20, carp:18, ribbon:10, eel:8, kettle:4, perch:6 },
  trench: { eel:30, lantern:10, carp:14, mackerel:14, ribbon:10, boot:6, kettle:6, gullwater:2 },
};
export function rollSpecies(rng, weights) {
  let total = 0; for (const k in weights) total += weights[k];
  let r = rng() * total;
  for (const k in weights) { r -= weights[k]; if (r <= 0) return SPECIES[k]; }
  return SPECIES.perch;
}
export function rollWeightKg(rng, sp) {
  const t = Math.pow(rng(), 0.72); // big ones are rarer than small ones
  return +(sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t).toFixed(1);
}
// Mrs. Brine's market board: one species is in demand each phase (+50% shells).
export const MARKET = { dawn:'darter', morning:'carp', noon:'mackerel', afternoon:'ribbon', dusk:'lantern' };
export function weightClass(sp, kg) {
  if (sp.junk) return 'JUNK';
  const f = (kg - sp.kg[0]) / Math.max(0.1, sp.kg[1] - sp.kg[0]);
  return f > 0.82 ? 'TROPHY' : f > 0.55 ? 'LARGE' : f > 0.28 ? 'FAIR' : 'SMALL';
}
// Rarity tiers: the pier reads a catch at a glance — colour, stars and a bonus.
export const RARITY = {
  COMMON:    { stars:'★',    color:'#cdeffd', bonus:0 },
  RARE:      { stars:'★★',   color:'#57c7c2', bonus:4 },
  EPIC:      { stars:'★★★',  color:'#c99aff', bonus:10 },
  LEGENDARY: { stars:'★★★★', color:'#ffd166', bonus:30 },
  JUNK:      { stars:'·',    color:'#9aa3ab', bonus:0 },
};
export function rarityOf(sp, kg) {
  if (sp.junk) return 'JUNK';
  if (sp.legend) return 'LEGENDARY';
  const cls = weightClass(sp, kg);
  if ((sp.id === 'lantern' || sp.id === 'eel') && (cls === 'TROPHY' || cls === 'LARGE')) return 'EPIC';
  if (cls === 'TROPHY' || sp.id === 'lantern' || sp.id === 'eel') return 'RARE';
  return 'COMMON';
}
export function shellsFor(sp, kg, creelBonus, phaseId = '', perfect = false, combo = 0) {
  if (sp.junk) return 1;
  let v = kg * sp.shellsPerKg;
  if (MARKET[phaseId] === sp.id) v *= 1.5;               // market demand
  if (weightClass(sp, kg) === 'TROPHY') v += 6;          // trophy bonus
  v += RARITY[rarityOf(sp, kg)].bonus;                   // rarity bonus
  if (perfect) v += 3;                                   // perfect strike
  v += Math.min(5, combo);                               // hot-streak combo
  return Math.max(2, Math.round(v) + (creelBonus ? 2 : 0));
}
