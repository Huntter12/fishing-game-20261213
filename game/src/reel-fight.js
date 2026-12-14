// reel-fight.js — hold to reel, ease off on the surge. Reading the fish, not mashing.
import { SURFACE_Y, FLOOR_Y } from './water-render.js';
import { drawFish } from './angler-render.js';
import { bar, text } from './hud.js';
import { sfx } from './audio.js';
import { shellsFor, weightClass, MARKET, rarityOf, RARITY } from './species-table.js';

export function startFight(G) {
  const { sp, kg, x } = G.bobber;
  G.fight = {
    sp, kg, x, y: SURFACE_Y + 46 + sp.depth * 150,
    stamina: sp.legend ? 145 : 100, maxStamina: sp.legend ? 145 : 100,
    tension: 18, dist: Math.max(0.25, (x - 330) / 900),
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
  f.stamina = Math.max(0, Math.min(f.maxStamina || 100, f.stamina));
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
  const leap = surging ? Math.sin(Math.min(1, f.surgeT / f.sp.surgeLen) * Math.PI) * 96 : Math.sin(t*3.1)*7;
  const fy = f.y - leap;
  ctx.beginPath(); ctx.moveTo(G.rodTip.x, G.rodTip.y);
  const sag = 30 * (1 - heat);
  ctx.quadraticCurveTo((G.rodTip.x + f.x) / 2, (G.rodTip.y + fy) / 2 + sag, f.x - f.sp.len * 0.5, fy - 4);
  ctx.stroke();
  // splash crown + foam ring: the hero breaks the surface, huge
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(f.x, SURFACE_Y + 4, 150 + Math.sin(t*6)*14, 20, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,230,245,0.65)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(f.x, SURFACE_Y + 4, 196, 27, 0, 0, 7); ctx.stroke();
  for (let i = 0; i < 26; i++) { const a = (i/26)*Math.PI, rr2 = 70 + ((i*37)%80);
    ctx.fillStyle = 'rgba(235,250,255,0.95)'; ctx.beginPath();
    ctx.arc(f.x + Math.cos(a)*rr2*1.5, SURFACE_Y - Math.sin(a)*(34+((i*53)%62)) - ((t*70+i*13)%18), 3+((i*7)%5), 0, 7); ctx.fill(); }
  // hero halo so the fish reads against hills and sky
  const halo = ctx.createRadialGradient(f.x, fy, 20, f.x, fy, 230);
  halo.addColorStop(0,'rgba(255,240,190,0.42)'); halo.addColorStop(1,'rgba(255,240,190,0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(f.x, fy, 230, 0, 7); ctx.fill();
  const rarity = rarityOf(f.sp, f.kg), rar = RARITY[rarity];
  if (rarity === 'EPIC' || rarity === 'LEGENDARY') { // rarity aura: rays behind the hero
    ctx.save(); ctx.translate(f.x, fy); ctx.rotate(t * 0.35);
    ctx.fillStyle = rarity === 'LEGENDARY' ? 'rgba(255,209,102,0.20)' : 'rgba(201,154,255,0.18)';
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(265, -26); ctx.lineTo(265, 26); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  }
  drawFish(ctx, f.sp, f.x, fy, f.sp.legend ? 2.15 : 2.45, -1, t * (surging ? 9 : 5), warning || surging ? 0.45 + f.flash * 0.5 : 0);
  // name + weight over the fish: what is on the line, readable at a glance
  const stake = shellsFor(f.sp, f.kg, G.gear.creel, G.phase.id, !!f.perfect, G.combo||0);
  const plate = `${rar.stars} ${rarity} · ${f.sp.name} · ${f.kg} kg · worth ${stake} shells${MARKET[G.phase.id]===f.sp.id?' · MARKET +50%':''}`;
  ctx.font = 'bold 21px system-ui'; const pw = ctx.measureText(plate).width + 34;
  const plateX = Math.max(pw/2 + 8, Math.min(1272 - pw/2, f.x));
  ctx.fillStyle = 'rgba(10,26,38,0.9)'; ctx.beginPath();
  ctx.roundRect(plateX - pw/2, fy + 86, pw, 36, 10); ctx.fill();
  ctx.strokeStyle = rar.color; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, plate, plateX, fy + 111, 21, '#fff7e0', 'center');
  if (warning || surging) {
    const label = warning ? 'IT TENSES…' : 'SURGE — EASE OFF!';
    ctx.font = 'bold 42px system-ui'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(10,26,38,0.92)'; ctx.lineWidth = 7;
    ctx.strokeText(label, f.x, Math.max(96, fy - 104));
    ctx.fillStyle = warning ? '#ffd166' : '#ff6b4a'; ctx.fillText(label, f.x, Math.max(96, fy - 104));
  }
  // tension + stamina: the two numbers the fight is read by
  const bx = Math.max(372, Math.min(545, f.x - 230)), bw = 460;
  bar(ctx, bx, 396, bw, 26, f.tension / 100,
    f.tension > 72 ? '#ff5a3c' : f.tension > 45 ? '#ffb35c' : '#8ff0b3',
    `LINE TENSION ${Math.round(f.tension)}%`,
    f.tension > 72 ? '#fff' : '#12351f');
  // danger zone hatch on the last 28% of the tension bar
  ctx.fillStyle = 'rgba(255,60,40,0.55)'; ctx.fillRect(bx + bw*0.72, 396, bw*0.28, 26);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = 'center';
  ctx.fillText('SNAP ZONE', bx + bw*0.86, 413);
  bar(ctx, bx, 362, bw, 24, f.stamina / (f.maxStamina || 100), '#57c7c2',
    `FISH STAMINA ${Math.round(f.stamina / (f.maxStamina || 100) * 100)}% · distance to pier ${Math.round(f.dist*100)}%`, '#0b3542');
}
