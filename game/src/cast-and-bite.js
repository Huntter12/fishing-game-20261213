// cast-and-bite.js — aim, power, the bobber, and the shrinking STRIKE ring.
import { SPOTS, biteWeights, CAST_MINUTES, weatherAt } from './spots-and-times.js';
import { BAITS, rollSpecies, rollWeightKg } from './species-table.js';
import { SURFACE_Y } from './water-render.js';
import { sfx } from './audio.js';

// A feeding ring drifts in each spot; landing in it means a fast, keen bite.
export function feedingRing(G, t) {
  const s = SPOTS[G.spot];
  return { x: s.x + Math.sin(t * 0.35 + G.spot * 2.4) * s.spread * 0.55, r: 44 };
}
export function startCharge(G) { G.mode = 'charging'; G.power = 0; G.powerDir = 1; }
export function updateCharge(G, dt) {
  G.power += G.powerDir * dt * 1.15;
  if (G.power > 1) { G.power = 1; G.powerDir = -1; }
  if (G.power < 0) { G.power = 0; G.powerDir = 1; }
}
// Release: power + aim decide where the bobber lands inside the chosen spot.
export function releaseCast(G, t) {
  const s = SPOTS[G.spot];
  const aimOff = Math.max(-s.spread, Math.min(s.spread, G.aimX - s.x));
  const powerOff = (G.power - 0.62) * s.spread * 1.5 * (G.gear.rod ? 0.62 : 1);
  const wx = weatherAt(G.minutes);
  const landX = Math.max(372, Math.min(1246, s.x + aimOff * 0.55 + powerOff + wx.drift));
  const ring = feedingRing(G, t);
  G.cast = { fromX: G.rodTip.x, fromY: G.rodTip.y, landX, t: 0, dur: 0.72,
             keen: Math.abs(landX - ring.x) < ring.r };
  G.mode = 'casting'; sfx.cast();
  G.minutes += CAST_MINUTES; // the day spends itself, cast by cast
}
export function updateCast(G, dt, spawnParticles) {
  const c = G.cast; c.t += dt;
  const f = Math.min(1, c.t / c.dur);
  c.x = c.fromX + (c.landX - c.fromX) * f;
  c.y = c.fromY + (SURFACE_Y - c.fromY) * f - Math.sin(f * Math.PI) * 150;
  if (f >= 1) {
    G.mode = 'waiting';
    const wait = ((c.keen ? 1.1 : 2.2) + G.rng() * (c.keen ? 1.6 : 3.0)) * weatherAt(G.minutes).biteMul;
    const sp = rollSpecies(G.rng, biteWeights(SPOTS[G.spot].id, G.phase.id, BAITS[G.bait].id));
    G.bobber = { x: c.landX, biteAt: wait, sp, kg: rollWeightKg(G.rng, sp), keen: c.keen };
    spawnParticles(c.landX, SURFACE_Y, 16, '#dff6ff');
    sfx.splash();
    G.hint = c.keen ? 'In the feeding ring — something is coming…' : 'Watch the bobber…';
  }
}
export function updateWaiting(G, dt) {
  G.bobber.biteAt -= dt;
  if (G.bobber.biteAt <= 0) {
    G.mode = 'bite';
    G.bite = { t: 0, window: (G.gear.lure ? 1.45 : 1.05) * (G.bobber.keen ? 1.15 : 1) };
    sfx.plip();
    G.hint = 'STRIKE! Space / click inside the ring!';
  }
}
// Strike judgement: inside the closing ring hooks the fish; outside spooks it.
export function strike(G) {
  const f = G.bite.t / G.bite.window; // ring radius fraction, 1 -> 0
  if (f >= 0.44 && f <= 0.66) return 'perfect';
  if (f >= 0.28 && f <= 0.92) return 'hooked';
  return f < 0.28 ? 'late' : 'early';
}
export function drawCastPreview(ctx, G, t) {
  if (G.mode !== 'idle' && G.mode !== 'charging') return;
  const s = SPOTS[G.spot], ring = feedingRing(G, t);
  // feeding ring on the surface
  ctx.strokeStyle = 'rgba(255,240,170,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(ring.x, SURFACE_Y + 3, ring.r, 11, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,170,0.45)';
  ctx.beginPath(); ctx.ellipse(ring.x, SURFACE_Y + 3, ring.r * (0.55 + 0.18 * Math.sin(t * 3)), 7, 0, 0, 7); ctx.stroke();
  // spot marker
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(`▼ ${s.name}`, s.x, SURFACE_Y - 16);
  const aimX = Math.max(s.x - s.spread, Math.min(s.x + s.spread, G.aimX));
  // dashed arc from rod tip to aim point
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6; ctx.setLineDash([7, 7]);
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const f = i / 24;
    const x = G.rodTip.x + (aimX - G.rodTip.x) * f;
    const y = G.rodTip.y + (SURFACE_Y - G.rodTip.y) * f - Math.sin(f * Math.PI) * 150;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(aimX, SURFACE_Y + 3, 20, 6, 0, 0, 7); ctx.stroke();
  if (G.mode === 'charging') { // power meter beside the angler
    const x = 292, y = 96, w = 190, h = 20;
    ctx.fillStyle = 'rgba(10,26,38,0.85)'; ctx.beginPath(); ctx.roundRect(x - 5, y - 26, w + 10, h + 36, 10); ctx.fill();
    ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 14px system-ui'; ctx.textAlign = 'left';
    ctx.fillText('CAST POWER — release!', x, y - 8);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
    ctx.fillStyle = G.power > 0.86 ? '#ff6b4a' : '#ffd166';
    ctx.beginPath(); ctx.roundRect(x, y, Math.max(h, w * G.power), h, 9); ctx.fill();
    ctx.fillStyle = '#8ff0b3'; ctx.fillRect(x + w * 0.62 - 2, y - 3, 4, h + 6); // sweet spot
  }
}
export function drawBobberAndRing(ctx, G, t) {
  if (!['waiting', 'bite'].includes(G.mode) || !G.bobber) return;
  const b = G.bobber, dip = G.mode === 'bite' ? 7 + Math.sin(t * 26) * 3 : Math.sin(t * 2.6 + b.x) * 2.4;
  const y = SURFACE_Y + dip;
  // line from rod tip, sagging to the bobber
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(G.rodTip.x, G.rodTip.y);
  ctx.quadraticCurveTo((G.rodTip.x + b.x) / 2, Math.max(G.rodTip.y, y) + 46, b.x, y - 8); ctx.stroke();
  ctx.fillStyle = '#e84e35'; ctx.beginPath(); ctx.arc(b.x, y, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#fff7e0'; ctx.beginPath(); ctx.arc(b.x, y, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#33424e'; ctx.fillRect(b.x - 1.6, y - 19, 3.2, 11);
  if (G.mode === 'waiting') { // ripples while the fish decides
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
    const r = 16 + (t * 22 + b.x) % 34;
    ctx.beginPath(); ctx.ellipse(b.x, SURFACE_Y + 4, r, r * 0.26, 0, 0, 7); ctx.stroke();
  } else { // the STRIKE ring closing on the bobber
    const f = Math.max(0, 1 - G.bite.t / G.bite.window);
    const r = 14 + f * 88;
    ctx.strokeStyle = f > 0.72 || f < 0.28 ? '#ff6b4a' : '#8ff0b3'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(b.x, y - 4, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(b.x, y - 4, 26, 0, 7); ctx.stroke(); // the sweet ring
    ctx.fillStyle = '#ffd166'; ctx.font = 'bold 46px system-ui'; ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(10,26,38,0.92)'; ctx.lineWidth = 8;
    const label = 'STRIKE!';
ctx.strokeText(label, b.x, y - 86); ctx.fillText(label, b.x, y - 86);
    ctx.font = 'bold 16px system-ui'; ctx.fillStyle = '#8ff0b3';
    ctx.strokeText('gold zone = PERFECT +3 shells', b.x, y - 58);
    ctx.fillText('gold zone = PERFECT +3 shells', b.x, y - 58);
  }
}
