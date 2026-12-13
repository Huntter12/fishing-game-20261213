// reel-fight.js — hold to reel, ease off on the surge. Reading the fish, not mashing.
import { SURFACE_Y, FLOOR_Y } from './water-render.js';
import { drawFish } from './angler-render.js';
import { bar, text } from './hud.js';
import { sfx } from './audio.js';

export function startFight(G) {
  const { sp, kg, x } = G.bobber;
  G.fight = {
    sp, kg, x, y: SURFACE_Y + 46 + sp.depth * 150,
    stamina: 100, tension: 18, dist: Math.max(0.25, (x - 330) / 900),
    surgeIn: 1.6 + G.rng() * 1.6, surgePhase: 'calm', surgeT: 0, // calm -> warn -> surge
    vx: 0, flash: 0, reelClick: 0, creakT: 0,
  };
  G.mode = 'fight';
  G.hint = 'HOLD Space / mouse to reel — ease off when it SURGES!';
  sfx.strike();
}
// Returns 'landed' | 'snapped' | null.
export function updateFight(G, dt, holding, spawnParticles) {
  const f = G.fight, sp = f.sp;
  // surge telegraph cycle
  f.surgeT += dt;
  if (f.surgePhase === 'calm' && f.surgeT >= f.surgeIn) {
    f.surgePhase = 'warn'; f.surgeT = 0; f.flash = 1;
  } else if (f.surgePhase === 'warn' && f.surgeT >= 0.75) {
    f.surgePhase = 'surge'; f.surgeT = 0; G.shake = 7; sfx.surge();
    spawnParticles(f.x, SURFACE_Y + 4, 14, '#dff6ff');
  } else if (f.surgePhase === 'surge' && f.surgeT >= sp.surgeLen) {
    f.surgePhase = 'calm'; f.surgeT = 0;
    f.surgeIn = sp.surgeEvery[0] + G.rng() * (sp.surgeEvery[1] - sp.surgeEvery[0]);
  }
  const surging = f.surgePhase === 'surge';
  const lineFactor = G.gear.line ? 0.6 : 1;
  if (holding) {
    f.stamina -= dt * (13.5 / sp.fight) * (surging ? 0.35 : 1);
    f.dist -= dt * 0.16 / sp.fight;
    f.tension += dt * (surging ? 62 : 15) * sp.fight * lineFactor;
    f.reelClick -= dt; if (f.reelClick <= 0) { sfx.reel(); f.reelClick = 0.09; }
  } else {
    f.tension -= dt * 46;
    f.stamina += dt * (surging ? 1.2 : 3.4); // easing lets it breathe — a little
    f.dist += dt * (surging ? 0.075 : 0.02) * sp.fight;
  }
  if (surging && !holding) f.tension += dt * 9 * sp.fight * lineFactor; // it still pulls
  f.stamina = Math.max(0, Math.min(100, f.stamina));
  f.tension = Math.max(0, f.tension);
  f.dist = Math.max(0, Math.min(1, f.dist));
  f.flash = Math.max(0, f.flash - dt * 1.6);
  f.creakT -= dt;
  if (f.tension > 55 && f.creakT <= 0) { sfx.creak(f.tension); f.creakT = 0.22; }
  // the fish works the water: pulls away on surge, comes grudgingly when reeled
  const homeX = 350 + f.dist * 820;
  f.x += (homeX - f.x) * Math.min(1, dt * 2.6) + (surging ? dt * 130 * sp.fight : 0);
  f.x = Math.min(1236, f.x);
  const depthY = SURFACE_Y + 40 + sp.depth * (FLOOR_Y - SURFACE_Y - 90);
  f.y += ((holding || f.stamina < 30 ? SURFACE_Y + 34 : depthY) - f.y) * Math.min(1, dt * 1.7);
  if (f.tension >= 100) return 'snapped';
  if (f.stamina <= 0 || f.dist <= 0.02) return 'landed';
  return null;
}
export function drawFight(ctx, G, t) {
  const f = G.fight; if (!f) return;
  const surging = f.surgePhase === 'surge', warning = f.surgePhase === 'warn';
  // the line: tight and singing, redder as tension climbs
  const heat = f.tension / 100;
  ctx.strokeStyle = heat > 0.72 ? '#ff5a3c' : heat > 0.45 ? '#ffd166' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 2 + heat * 1.6;
  const leap = surging ? Math.sin(Math.min(1, f.surgeT / f.sp.surgeLen) * Math.PI) * 52 : 0;
  const fy = f.y - leap;
  ctx.beginPath(); ctx.moveTo(G.rodTip.x, G.rodTip.y);
  const sag = 30 * (1 - heat);
  ctx.quadraticCurveTo((G.rodTip.x + f.x) / 2, (G.rodTip.y + fy) / 2 + sag, f.x - f.sp.len * 0.5, fy - 4);
  ctx.stroke();
  if (leap > 6) { ctx.fillStyle = 'rgba(223,246,255,0.85)';
    for (let i = 0; i < 7; i++) { ctx.beginPath();
      ctx.arc(f.x - 40 + i * 14, SURFACE_Y + 2 - ((t * 90 + i * 17) % 26), 3.2, 0, 7); ctx.fill(); } }
  drawFish(ctx, f.sp, f.x, fy, 1.12, -1, t * (surging ? 9 : 5), warning || surging ? 0.5 + f.flash * 0.5 : 0);
  // name + weight over the fish: what is on the line, readable at a glance
  ctx.font = 'bold 19px system-ui'; ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(10,26,38,0.9)'; ctx.lineWidth = 5;
  ctx.strokeText(`${f.sp.name} · ${f.kg} kg`, f.x, Math.max(74, fy - 62));
  text(ctx, `${f.sp.name} · ${f.kg} kg`, f.x, Math.max(74, fy - 62), 19, '#fff7e0', 'center');
  if (warning || surging) {
    const label = warning ? 'IT TENSES…' : 'SURGE — EASE OFF!';
    ctx.font = 'bold 30px system-ui'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(10,26,38,0.92)'; ctx.lineWidth = 7;
    ctx.strokeText(label, f.x, Math.max(108, fy - 96));
    ctx.fillStyle = warning ? '#ffd166' : '#ff6b4a'; ctx.fillText(label, f.x, Math.max(108, fy - 96));
  }
  // tension + stamina: the two numbers the fight is read by
  const bx = Math.max(360, Math.min(880, f.x - 170));
  bar(ctx, bx, 392, 340, 20, f.tension / 100,
    f.tension > 72 ? '#ff5a3c' : f.tension > 45 ? '#ffb35c' : '#8ff0b3',
    `LINE TENSION ${Math.round(f.tension)}${f.tension > 72 ? ' — NEAR SNAPPING!' : ''}`,
    f.tension > 72 ? '#fff' : '#12351f');
  bar(ctx, bx, 362, 340, 18, f.stamina / 100, '#57c7c2',
    `FISH STAMINA ${Math.round(f.stamina)}`, '#0b3542');
}
