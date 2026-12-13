// shots.js — ?shot= staging: deterministic frames of the real game for screenshots.
// Each frame is a true state the player can reach, frozen at its most readable second.
import { SPECIES } from './species-table.js';

const LEDGER_SEED = [
  ['perch', 0.7, 4], ['darter', 1.2, 8], ['carp', 2.1, 9], ['ribbon', 1.5, 11],
  ['darter', 0.9, 6], ['mackerel', 1.8, 12], ['carp', 1.4, 6], ['eel', 2.6, 20],
  ['mackerel', 2.4, 16],
];
function seedLedger(G, count) {
  G.ledger = LEDGER_SEED.slice(0, count).map(([id, kg, shells], i) =>
    ({ n: i + 1, id, name: SPECIES[id].name, kg, shells }));
  G.catches = count;
  G.earned = G.ledger.reduce((s, e) => s + e.shells, 0);
  G.purse = 14 + G.earned;
}
export function applyShot(G, name) {
  G.shotFrozen = true;
  if (name === 'cover') {           // reel-fight climax, surge telegraphed
    seedLedger(G, 9); G.minutes = 965; G.spot = 2; G.bait = 1; G.combo = 4; G.perfects = 2;
    G.gear.line = true; G.purse = 31;
    G.mode = 'fight';
    G.fight = { sp: SPECIES.mackerel, kg: 2.7, x: 852, y: 238, stamina: 34, tension: 78, perfect: true,
      dist: 0.6, surgeIn: 3, surgePhase: 'surge', surgeT: 0.55, vx: 0, flash: 0.8, reelClick: 0, creakT: 9 };
    G.hint = 'SURGE — ease off, then reel!';
    G.banner = null;
  } else if (name === 'bite') {     // cast preview + STRIKE ring over the kelp
    seedLedger(G, 3); G.minutes = 555; G.spot = 1; G.bait = 1; G.aimX = 668; G.combo = 2;
    G.mode = 'bite';
    G.bobber = { x: 668, biteAt: 0, sp: SPECIES.ribbon, kg: 1.6, keen: true };
    G.bite = { t: 0.42, window: 1.05 };
    G.hint = 'STRIKE! Space / click inside the ring!';
    G.risingFish = { sp: SPECIES.ribbon, x: 640, y: 282 };
  } else if (name === 'catch') {    // landed, counted, in the ledger
    seedLedger(G, 6); G.minutes = 795; G.spot = 1; G.bait = 1; G.combo = 3;
    const sp = SPECIES.carp;
    G.ledger.push({ n: 7, id: sp.id, name: sp.name, kg: 3.2, shells: 24 });
    G.catches = 7; G.earned += 24; G.purse += 24;
    G.mode = 'caught'; G.caughtT = 0.9;
    G.caught = { sp, kg: 3.2, shells: 24, n: 7, cls: 'TROPHY', perfect: true };
    G.showLedger = true;
    G.hint = 'S shop · L ledger · cast again!';
  } else if (name === 'shop') {     // dusk at Mrs. Brine's stall
    seedLedger(G, 9); G.minutes = 1105; G.spot = 3; G.bait = 2;
    G.gear.line = true; G.gear.rod = true; G.purse = 38; G.combo = 5;
    G.mode = 'caught'; G.caughtT = 0.9; G.showShop = true; G.aimX = 1112;
    G.caught = { sp: SPECIES.lantern, kg: 4.2, shells: 38, n: 9, cls: 'TROPHY' };
    G.hint = 'Dusk soon — one more cast?';
  }
}
