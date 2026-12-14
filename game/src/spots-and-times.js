// spots-and-times.js — the four casting spots, the day clock, and who bites where, when.
import { SPECIES, SPOT_TABLES } from './species-table.js';

export const DAY_START = 360;   // 06:00, first light
export const DAY_END = 1170;    // 19:30, last light — the harbour fee is due
export const CAST_MINUTES = 55; // every cast spends this much of the day
export const GOAL_SHELLS = 120;

export const SPOTS = [
  { id:'pier',   key:'1', name:'Pier End',    x:452,  spread:86,  depth:0.3,  blurb:'shallows · perch & darters' },
  { id:'kelp',   key:'2', name:'Kelp Bed',    x:668,  spread:92,  depth:0.62, blurb:'ribbonfish hide in the green' },
  { id:'buoy',   key:'3', name:'The Buoy',    x:884,  spread:92,  depth:0.5,  blurb:'mackerel run the open water' },
  { id:'trench', key:'4', name:'Trench Edge', x:1112, spread:84,  depth:0.92, blurb:'eel & lantern · needs Long Rod', needs:'rod' },
];

export const PHASES = [
  { id:'dawn',      name:'DAWN',      until:510,  sky:['#f7c873','#f2e3b3'], water:['#3f9db0','#14586e'], sun:0.16 },
  { id:'morning',   name:'MORNING',   until:720,  sky:['#8fd4e8','#e8f6ef'], water:['#2fa8b8','#0f5d78'], sun:0.45 },
  { id:'noon',      name:'NOON',      until:900,  sky:['#6fc7e8','#dff3ec'], water:['#25a3b5','#0b546e'], sun:0.72 },
  { id:'afternoon', name:'AFTERNOON', until:1050, sky:['#f2b879','#f7e3ba'], water:['#2f93a8','#114e68'], sun:0.9 },
  { id:'dusk',      name:'DUSK',      until:DAY_END + 1, sky:['#7a5a9e','#f2a56b'], water:['#2a6b8c','#0a2e4a'], sun:1.0 },
];
export function phaseAt(minutes) { return PHASES.find(p => minutes < p.until) || PHASES[PHASES.length - 1]; }
// The afternoon squall (13:00–16:00): rain, a pushing wind, and hungry fish.
// Casts drift downwind; bites come fast. A visible choice: fish it or wait it out.
export function weatherAt(minutes) {
  return (minutes >= 780 && minutes < 960)
    ? { id:'squall', name:'SQUALL', drift:46, biteMul:0.55 }
    : { id:'calm', name:'CALM', drift:0, biteMul:1 };
}
export function clockText(minutes) {
  const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
  return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
}

// Who is hungry: spot table bent by the hour and the bait on the hook.
export function biteWeights(spotId, phaseId, baitId) {
  const w = { ...SPOT_TABLES[spotId] };
  const mul = (id, f) => { if (w[id] != null) w[id] *= f; };
  if (phaseId === 'dawn') { mul('perch', 1.7); mul('darter', 1.5); mul('lantern', 0.15); }
  if (phaseId === 'noon') { mul('carp', 1.6); mul('mackerel', 1.3); mul('eel', 0.3); mul('lantern', 0.05); }
  if (phaseId === 'afternoon') { mul('ribbon', 1.5); mul('mackerel', 1.4); }
  if (phaseId === 'dusk') { mul('eel', 2.4); mul('lantern', 3.2); mul('perch', 0.4); mul('gullwater', 3.0); }
  if (baitId === 'shrimp') { mul('carp', 1.9); mul('mackerel', 1.8); mul('boot', 0.4); mul('kettle', 0.4); }
  if (baitId === 'glow') { mul('eel', 2.6); mul('lantern', 3.4); mul('ribbon', 1.5); mul('perch', 0.35); mul('boot', 0.5); mul('gullwater', 3.4); }
  if (baitId === 'crumb') { mul('perch', 1.5); mul('darter', 1.3); mul('lantern', 0.1); }
  return w;
}
// The two or three names the pier gossip swears by, shown before you cast.
export function bitingNow(spotId, phaseId, baitId) {
  const w = biteWeights(spotId, phaseId, baitId);
  return Object.entries(w).filter(([id]) => !SPECIES[id].junk)
    .sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => SPECIES[id].name);
}
