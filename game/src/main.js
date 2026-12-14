// main.js — Salt & Ledger: one day at Gullwater Pier. State, input and the frame loop.
import { SPOTS, DAY_START, DAY_END, GOAL_SHELLS, phaseAt, weatherAt } from './spots-and-times.js';
import { BAITS, shellsFor, weightClass, rarityOf, RARITY } from './species-table.js';
import { drawScene, drawAmbientFish, W, H, SURFACE_Y } from './water-render.js';
import { drawAngler, drawCreel, drawFish, ANGLER_X, PIER_DECK_Y } from './angler-render.js';
import { drawTopBar, drawBottomBar, drawBitingNow, drawBanner, drawHelp, drawDayEnd, SPOT_BTN, BAIT_BTN, text } from './hud.js';
import { startCharge, updateCharge, releaseCast, updateCast, updateWaiting, strike, drawCastPreview, drawBobberAndRing } from './cast-and-bite.js';
import { startFight, updateFight, drawFight } from './reel-fight.js';
import { GEAR, drawLedger, drawShop, shopButtonAt } from './ledger-shop.js';
import { applyShot } from './shots.js';
import { sfx, toggleMute, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const status = document.getElementById('status');

// Seeded rng so a ?seed= day replays identically (play-tests rely on it).
function mulberry(seed) { let a = seed >>> 0; return () => {
  a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const params = new URLSearchParams(location.search);

const G = {};
function newDay() {
  Object.assign(G, {
    mode: 'idle', minutes: DAY_START, spot: 0, bait: 0, aimX: SPOTS[0].x,
    purse: 14, earned: 0, catches: 0, ledger: [],
    gear: { line: false, rod: false, lure: false, creel: false },
    power: 0, powerDir: 1, cast: null, bobber: null, bite: null, fight: null,
    caught: null, caughtT: 0, banner: null, bannerT: 0, particles: [],
    showShop: false, showLedger: false, showHelp: false, paused: false,
    shake: 0, rodTip: { x: ANGLER_X + 168, y: PIER_DECK_Y - 196 },
    hint: 'Aim, then hold SPACE / mouse and release to cast',
    rng: mulberry(params.has('seed') ? +params.get('seed') : (Math.random() * 1e9) | 0),
    shotFrozen: false, risingFish: null, casts: 0, snaps: 0, spooks: 0, combo: 0, perfects: 0, bestKg: 0,
    rival: 0, // Captain Wren, fishing the far pier: earns on every cast you spend
  });
  G.phase = phaseAt(G.minutes);
}
newDay();
if (params.get('shot')) applyShot(G, params.get('shot'));
G.phase = phaseAt(G.minutes);

function spawnParticles(x, y, n, color) {
  for (let i = 0; i < n; i++) G.particles.push({
    x, y, vx: (Math.random() - 0.5) * 190, vy: -60 - Math.random() * 150,
    life: 0.55 + Math.random() * 0.4, color, r: 2 + Math.random() * 3.4 });
}
function say(title, sub, color) { G.banner = { title, sub, color }; G.bannerT = 2.6;
  status.textContent = title + (sub ? ' ' + sub : ''); }

function canCast() {
  const s = SPOTS[G.spot];
  if (s.needs && !G.gear[s.needs]) { say('TOO FAR FOR THIS ROD', 'The Trench Edge needs the Long Rod — Mrs. Brine sells one (S).', '#ff9a7a'); sfx.denied(); return false; }
  if (G.purse < BAITS[G.bait].cost) { say('NOT ENOUGH SHELLS FOR THAT BAIT', 'Crumb is free, and perch are honest.', '#ff9a7a'); sfx.denied(); return false; }
  return true;
}
function pressAction() {
  if (G.showHelp || G.showShop || G.paused) return;
  if (G.mode === 'idle') { if (canCast()) startCharge(G); }
  else if (G.mode === 'bite') {
    const verdict = strike(G);
    if (verdict === 'hooked' || verdict === 'perfect') { G.purse -= BAITS[G.bait].cost; startFight(G);
      if (verdict === 'perfect') { G.perfects++; G.fight.perfect = true;
        G.fight.stamina = Math.round((G.fight.maxStamina || 100) * 0.78);
        say('PERFECT STRIKE!', 'Gold zone — +3 shells and the fish starts winded.', '#ffd166'); } }
    else {
      G.spooks++; G.combo = 0; sfx.spook();
      say(verdict === 'early' ? 'TOO EAGER — IT SPOOKED' : 'TOO LATE — IT SLIPPED AWAY',
        'Strike when the ring closes onto the white circle.', '#ff9a7a');
      G.purse -= BAITS[G.bait].cost; endCast();
    }
  }
}
function releaseAction() {
  if (G.mode === 'charging') { G.casts++;
    G.rival += 5 + Math.floor(G.rng() * 6); // Wren lands one while you cast
    releaseCast(G, tNow); }
}
function endCast() {
  G.mode = 'idle'; G.bobber = null; G.bite = null; G.fight = null;
  G.phase = phaseAt(G.minutes);
  if (G.minutes >= DAY_END) { G.mode = 'dayend'; G.earned >= GOAL_SHELLS ? sfx.win() : sfx.lose(); }
  else G.hint = 'Aim, then hold SPACE / mouse and release to cast';
}
function landFish() {
  const { sp, kg } = G.fight;
  const shells = shellsFor(sp, kg, G.gear.creel, G.phase.id, !!G.fight.perfect, G.combo);
  G.combo = sp.junk ? 0 : G.combo + 1; G.bestKg = Math.max(G.bestKg, kg);
  G.catches++; G.earned += shells; G.purse += shells;
  const rarity = rarityOf(sp, kg);
  G.ledger.push({ n: G.catches, id: sp.id, name: sp.name, kg, shells, rarity });
  G.caught = { sp, kg, shells, n: G.catches, cls: weightClass(sp, kg), rarity, perfect: !!G.fight.perfect };
  G.caughtT = 0; G.mode = 'caught';
  spawnParticles(ANGLER_X + 70, PIER_DECK_Y - 60, 26, '#ffd166');
  sfx.catchJingle(!!sp.glow); sfx.coin();
  status.textContent = `Caught ${sp.name}, ${kg} kg, ${shells} shells. Catch ${G.catches} counted.`;
}
function snapLine() {
  G.snaps++; G.combo = 0; G.shake = 12; sfx.snap();
  say('THE LINE SNAPPED!', `${G.fight.sp.name} keeps the ${BAITS[G.bait].name.toLowerCase()}. Ease off on the surge.`, '#ff6b4a');
  endCast();
}
function buyGear(i) {
  const g = GEAR[i]; if (!g || G.gear[g.id]) return;
  if (G.purse < g.price) { sfx.denied(); say('NOT ENOUGH SHELLS', `${g.name} costs ${g.price}; purse holds ${G.purse}.`, '#ff9a7a'); return; }
  G.purse -= g.price; G.gear[g.id] = true; sfx.coin();
  say(`${g.name.toUpperCase()} — YOURS`, g.blurb, '#8ff0b3');
}

// ---- input: keyboard + mouse, both first-class ----
let holding = false, tNow = 0;
const keys = new Set();
addEventListener('keydown', e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  keys.add(k);
  if (k === ' ') { e.preventDefault(); if (!holding) { holding = true; pressAction(); } }
  else if (k >= '1' && k <= '4' && !G.showShop) selectSpot(+k - 1);
  else if (k >= '5' && k <= '8' && G.showShop) buyGear(+k - 5);
  else if (k === 'q') cycleBait(-1);
  else if (k === 'e') cycleBait(1);
  else if (k === 's') { G.showShop = !G.showShop; G.showLedger = false; }
  else if (k === 'l') { G.showLedger = !G.showLedger; G.showShop = false; }
  else if (k === 'h') G.showHelp = !G.showHelp;
  else if (k === 'p') G.paused = !G.paused;
  else if (k === 'm') say(isMuted() ? 'SOUND ON' : 'SOUND OFF', '', '#cdeffd'), toggleMute();
  else if (k === 'r') { newDay(); say('A NEW DAY AT GULLWATER', '120 shells by dusk. The perch are waiting.', '#ffd166'); }
  else if (k === 'escape') { G.showShop = G.showLedger = G.showHelp = false; }
});
addEventListener('keyup', e => {
  const k = e.key.toLowerCase(); keys.delete(k);
  if (k === ' ') { holding = false; releaseAction(); }
});
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
canvas.addEventListener('mousemove', e => { G.aimX = canvasPos(e).x; });
canvas.addEventListener('mousedown', e => {
  const p = canvasPos(e); G.aimX = p.x;
  if (G.showShop) { const i = shopButtonAt(p.x, p.y); if (i >= 0) buyGear(i); return; }
  for (let i = 0; i < 4; i++) { const b = SPOT_BTN(i);
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { selectSpot(i); return; } }
  for (let i = 0; i < 3; i++) { const b = BAIT_BTN(i);
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { G.bait = i; return; } }
  holding = true; pressAction();
});
addEventListener('mouseup', () => { if (holding) { holding = false; releaseAction(); } });
function selectSpot(i) {
  G.spot = i; G.aimX = SPOTS[i].x;
  if (SPOTS[i].needs && !G.gear[SPOTS[i].needs])
    G.hint = 'Trench Edge needs the Long Rod (S — Mrs. Brine)';
}
function cycleBait(d) { G.bait = (G.bait + d + BAITS.length) % BAITS.length; }

// ---- update ----
function update(dt) {
  if (G.paused || G.showHelp || G.shotFrozen) return;
  G.phase = phaseAt(G.minutes);
  G.shake = Math.max(0, G.shake - dt * 26);
  if (G.bannerT > 0) G.bannerT -= dt;
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt; }
  G.particles = G.particles.filter(p => p.life > 0);
  if (G.mode === 'charging') updateCharge(G, dt);
  else if (G.mode === 'casting') updateCast(G, dt, spawnParticles);
  else if (G.mode === 'waiting') updateWaiting(G, dt);
  else if (G.mode === 'bite') {
    G.bite.t += dt;
    if (G.bite.t >= G.bite.window) {
      G.spooks++; sfx.spook();
      say('IT TOOK THE BAIT AND LEFT', 'Strike inside the closing ring.', '#ff9a7a');
      G.purse -= BAITS[G.bait].cost; endCast();
    }
  } else if (G.mode === 'fight') {
    const result = updateFight(G, dt, holding, spawnParticles);
    if (result === 'landed') landFish();
    else if (result === 'snapped') snapLine();
  } else if (G.mode === 'caught') {
    G.caughtT += dt;
    if (G.caughtT > 2.8) { G.caught = null; endCast(); }
  }
}

// ---- draw ----
function draw(t) {
  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, t, G.phase, G.shake, weatherAt(G.minutes));
  drawAmbientFish(ctx, t, G.phase.id);
  if (G.risingFish) drawFish(ctx, G.risingFish.sp, G.risingFish.x, G.risingFish.y, 2.05, 1, t * 6);
  if (G.mode === 'waiting' && G.bobber) { // the interested fish, rising to the bobber
    const f = Math.max(0, 1 - G.bobber.biteAt / 3);
    drawFish(ctx, G.bobber.sp, G.bobber.x - 120 + f * 80, SURFACE_Y + 66 - f * 34, 1.7, 1, t * 5);
  }
  drawCastPreview(ctx, G, t);
  // angler pose follows the state of the line
  const tension = G.mode === 'fight' ? G.fight.tension / 100 : G.mode === 'bite' ? 0.35 : 0.08;
  drawCreel(ctx, G.catches);
  G.rodTip = drawAngler(ctx, t, tension, tension, G.mode === 'fight' && holding);
  if (G.mode === 'casting' && G.cast) { // bobber in flight, line trailing
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(G.rodTip.x, G.rodTip.y);
    ctx.quadraticCurveTo((G.rodTip.x + G.cast.x) / 2, Math.min(G.rodTip.y, G.cast.y) - 30, G.cast.x, G.cast.y);
    ctx.stroke();
    ctx.fillStyle = '#e84e35'; ctx.beginPath(); ctx.arc(G.cast.x, G.cast.y, 8, 0, 7); ctx.fill();
  }
  drawBobberAndRing(ctx, G, t);
  if (G.mode === 'fight') drawFight(ctx, G, t);
  if (G.mode === 'caught' && G.caught) { // the fish, held up beside the kid, counted
    const c = G.caught, leap = Math.sin(Math.min(1, G.caughtT / 0.8) * Math.PI) * 30;
    const hx = G.showShop ? 196 : 478, hy = G.showShop ? PIER_DECK_Y - 44 : 188 - leap;
    const halo2 = ctx.createRadialGradient(hx, hy, 16, hx, hy, 200);
    halo2.addColorStop(0,'rgba(255,240,190,0.45)'); halo2.addColorStop(1,'rgba(255,240,190,0)');
    ctx.fillStyle = halo2; ctx.beginPath(); ctx.arc(hx, hy, 200, 0, 7); ctx.fill();
    if (c.rarity === 'EPIC' || c.rarity === 'LEGENDARY') {
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(t * 0.4);
      ctx.fillStyle = c.rarity === 'LEGENDARY' ? 'rgba(255,209,102,0.22)' : 'rgba(201,154,255,0.2)';
      for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(250, -24); ctx.lineTo(250, 24); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    drawFish(ctx, c.sp, hx, hy, G.showShop ? 1.5 : c.sp.legend ? 2.0 : 2.35, 1, t * 7);
    if (!G.showShop) drawBanner(ctx,
      `${RARITY[c.rarity || 'COMMON'].stars} ${c.rarity || ''} +${c.kg}kg ${c.sp.name} · #${c.n}`,
      `${c.shells} shells · total ${G.earned}/${GOAL_SHELLS} · ⚔ Wren ${G.rival || 0}${G.combo>1?` · combo x${G.combo}`:''}`,
      RARITY[c.rarity || 'COMMON'].color,
      G.showLedger ? 348 : W / 2, G.showLedger ? 560 : 660);
  } else if (G.banner && G.bannerT > 0) drawBanner(ctx, G.banner.title, G.banner.sub, G.banner.color);
  for (const p of G.particles) { ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (G.showLedger && !G.showShop) drawLedger(ctx, G);
  if (G.showShop) drawShop(ctx, G);
  drawTopBar(ctx, G);
  if ((G.mode === 'idle' || G.mode === 'charging') && !G.showShop && !G.showLedger) drawBitingNow(ctx, G);
  drawBottomBar(ctx, G);
  if (G.mode === 'dayend') drawDayEnd(ctx, G);
  if (G.showHelp) drawHelp(ctx);
  if (G.paused) text(ctx, 'PAUSED — P to resume', W / 2, 240, 34, '#ffd166', 'center');
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; tNow = now / 1000;
  update(dt); draw(tNow);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Play-test handle: the headless harness drives real input, then reads this state.
window.__game = { G, newDay, buyGear, selectSpot };
