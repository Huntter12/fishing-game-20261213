// water-render.js — sky, hills, lighthouse, pier, and the cutaway water with its three depths.
import { SPECIES } from './species-table.js';
import { drawFish, PIER_DECK_Y } from './angler-render.js';

export const W = 1280, H = 480, SURFACE_Y = 217, FLOOR_Y = 430;

function seeded(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// Ambient fish the player reads before casting: fixed schools, drifting with time.
const SCHOOLS = [
  { sp:'perch',    n:3, x:430,  y:262, spread:120, speed:9 },
  { sp:'darter',   n:2, x:560,  y:292, spread:110, speed:14 },
  { sp:'ribbon',   n:2, x:680,  y:338, spread:100, speed:7 },
  { sp:'carp',     n:2, x:800,  y:318, spread:130, speed:6 },
  { sp:'mackerel', n:2, x:900,  y:278, spread:120, speed:16 },
  { sp:'eel',      n:1, x:1060, y:382, spread:90,  speed:5 },
  { sp:'lantern',  n:1, x:1150, y:398, spread:40,  speed:4 },
  { sp:'gullwater',n:1, x:1120, y:368, spread:60,  speed:3 }, // the legend's shadow, dusk only
];
export function drawAmbientFish(ctx, t, phaseId) {
  for (const s of SCHOOLS) {
    if ((s.sp === 'lantern' || s.sp === 'gullwater') && phaseId !== 'dusk') continue;
    for (let i = 0; i < s.n; i++) {
      const drift = Math.sin(t * 0.11 * s.speed / 6 + i * 2.1 + s.x) * s.spread * 0.5;
      const x = s.x + drift + (i - s.n / 2) * 46;
      const y = s.y + Math.sin(t * 0.9 + i * 1.7) * 7 + (i % 2) * 16;
      const flip = Math.cos(t * 0.11 * s.speed / 6 + i * 2.1 + s.x) >= 0 ? 1 : -1;
      ctx.globalAlpha = s.sp === 'gullwater' ? 0.5 : 0.72;
      drawFish(ctx, SPECIES[s.sp], x, y, s.sp === 'gullwater' ? 0.85 : 0.7, flip, t * 3 + i * 2);
      ctx.globalAlpha = 1;
    }
  }
}

export function drawScene(ctx, t, phase, shake = 0, weather = null) {
  ctx.save();
  if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  // sky + sun travelling the day arc
  const sky = ctx.createLinearGradient(0, 40, 0, SURFACE_Y);
  sky.addColorStop(0, phase.sky[0]); sky.addColorStop(1, phase.sky[1]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, SURFACE_Y);
  const sunX = 180 + phase.sun * 920, sunY = 168 - Math.sin(phase.sun * Math.PI) * 92;
  const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 86);
  sg.addColorStop(0, 'rgba(255,246,200,0.95)'); sg.addColorStop(0.3, 'rgba(255,220,140,0.55)');
  sg.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, 86, 0, 7); ctx.fill();
  ctx.fillStyle = phase.id === 'dusk' ? '#ff9a5c' : '#fff3c4';
  ctx.beginPath(); ctx.arc(sunX, sunY, 25, 0, 7); ctx.fill();
  // clouds
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 6; i++) {
    const cx = ((seeded(i) * 1400 + t * (4 + i)) % 1420) - 70, cy = 62 + seeded(i + 9) * 62;
    ctx.beginPath(); ctx.ellipse(cx, cy, 52, 15, 0, 0, 7); ctx.ellipse(cx + 34, cy + 5, 38, 12, 0, 0, 7);
    ctx.ellipse(cx - 36, cy + 6, 34, 11, 0, 0, 7); ctx.fill();
  }
  // gulls
  ctx.strokeStyle = 'rgba(40,60,80,0.75)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const gx = ((seeded(i + 20) * 1300 + t * (11 + i * 2)) % 1380) - 50;
    const gy = 74 + seeded(i + 30) * 66 + Math.sin(t * 2 + i) * 4, flap = Math.sin(t * 7 + i * 2) * 5;
    ctx.beginPath(); ctx.moveTo(gx - 13, gy + flap); ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap); ctx.stroke();
  }
  // far hills + lighthouse on the point
  ctx.fillStyle = phase.id === 'dusk' ? '#5a4a7a' : '#7fae9e';
  ctx.beginPath(); ctx.moveTo(300, SURFACE_Y);
  ctx.quadraticCurveTo(560, 118, 800, SURFACE_Y); ctx.quadraticCurveTo(1010, 138, 1280, SURFACE_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = phase.id === 'dusk' ? '#4a3c66' : '#5f947f';
  ctx.beginPath(); ctx.moveTo(820, SURFACE_Y); ctx.quadraticCurveTo(1080, 104, 1280, 168);
  ctx.lineTo(1280, SURFACE_Y); ctx.closePath(); ctx.fill();
  const lx = 1188, ly = 150;
  ctx.fillStyle = '#f4efe2'; ctx.beginPath();
  ctx.moveTo(lx - 13, ly + 58); ctx.lineTo(lx - 9, ly); ctx.lineTo(lx + 9, ly); ctx.lineTo(lx + 13, ly + 58);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d94f3d'; ctx.fillRect(lx - 11.5, ly + 16, 23, 12); ctx.fillRect(lx - 10.5, ly + 38, 21, 12);
  ctx.fillStyle = '#33424e'; ctx.fillRect(lx - 8, ly - 12, 16, 12);
  ctx.beginPath(); ctx.moveTo(lx - 11, ly - 12); ctx.lineTo(lx, ly - 24); ctx.lineTo(lx + 11, ly - 12); ctx.closePath(); ctx.fill();
  if (phase.id === 'dusk' || phase.id === 'dawn') {
    const beam = ctx.createLinearGradient(lx, ly - 6, lx - 260, ly + 26);
    beam.addColorStop(0, 'rgba(255,240,170,0.5)'); beam.addColorStop(1, 'rgba(255,240,170,0)');
    ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(lx, ly - 6);
    ctx.lineTo(lx - 260, ly - 4); ctx.lineTo(lx - 260, ly + 44); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(lx, ly - 6, 5, 0, 7); ctx.fill();
  }
  // ---- the cutaway water ----
  const wat = ctx.createLinearGradient(0, SURFACE_Y, 0, FLOOR_Y);
  wat.addColorStop(0, phase.water[0]); wat.addColorStop(1, phase.water[1]);
  ctx.fillStyle = wat; ctx.fillRect(0, SURFACE_Y, W, FLOOR_Y - SURFACE_Y);
  // trench darkness, bottom right
  const tr = ctx.createRadialGradient(1140, 420, 30, 1140, 420, 330);
  tr.addColorStop(0, 'rgba(4,18,36,0.88)'); tr.addColorStop(1, 'rgba(4,18,36,0)');
  ctx.fillStyle = tr; ctx.fillRect(760, SURFACE_Y, 520, FLOOR_Y - SURFACE_Y);
  // light rays
  ctx.fillStyle = 'rgba(255,255,230,0.10)';
  for (let i = 0; i < 7; i++) {
    const rx = 340 + i * 130 + Math.sin(t * 0.4 + i) * 14;
    ctx.beginPath(); ctx.moveTo(rx, SURFACE_Y); ctx.lineTo(rx + 34, SURFACE_Y);
    ctx.lineTo(rx + 92, FLOOR_Y); ctx.lineTo(rx + 30, FLOOR_Y); ctx.closePath(); ctx.fill();
  }
  // depth zone labels, quiet in the water itself
  ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillText('SUNLIT SHALLOWS', 356, 240);
  ctx.fillText('KELP BEDS', 612, 322);
  ctx.fillStyle = 'rgba(160,230,240,0.55)'; ctx.fillText('DARK TRENCH', 1052, 352);
  // kelp forest
  for (let i = 0; i < 16; i++) {
    const kx = 560 + i * 17 + seeded(i + 40) * 10, kh = 74 + seeded(i + 50) * 66;
    ctx.strokeStyle = i % 3 ? 'rgba(46,130,74,0.85)' : 'rgba(74,168,92,0.9)';
    ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(kx, FLOOR_Y);
    ctx.quadraticCurveTo(kx + Math.sin(t * 1.3 + i) * 13, FLOOR_Y - kh * 0.6,
      kx + Math.sin(t * 1.3 + i + 1) * 19, FLOOR_Y - kh); ctx.stroke();
    ctx.fillStyle = 'rgba(96,190,110,0.9)';
    ctx.beginPath(); ctx.ellipse(kx + Math.sin(t * 1.3 + i + 1) * 19, FLOOR_Y - kh, 6, 11, 0.4, 0, 7); ctx.fill();
  }
  // sandy floor, rocks, shells, glow specks in the trench
  ctx.fillStyle = '#d9c08a'; ctx.beginPath(); ctx.moveTo(0, FLOOR_Y);
  for (let x = 0; x <= W; x += 80) ctx.quadraticCurveTo(x + 40, FLOOR_Y - 9 - seeded(x) * 8, x + 80, FLOOR_Y);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a7a68';
  for (let i = 0; i < 9; i++) { const rx = 360 + seeded(i + 60) * 880;
    ctx.beginPath(); ctx.ellipse(rx, FLOOR_Y + 4, 16 + seeded(i) * 22, 10 + seeded(i + 3) * 8, 0, Math.PI, 0); ctx.fill(); }
  for (let i = 0; i < 26; i++) {
    const gx = 950 + seeded(i + 70) * 320, gy = 330 + seeded(i + 80) * 92;
    ctx.fillStyle = `rgba(140,240,230,${0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 2.4))})`;
    ctx.beginPath(); ctx.arc(gx, gy, 2.2, 0, 7); ctx.fill();
  }
  // surface sparkle + wave line
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= W; x += 16) {
    const y = SURFACE_Y + Math.sin(x * 0.045 + t * 2.6) * 2.6;
    x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  } ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 30; i++) {
    const sx = seeded(i + 90) * W, sy = SURFACE_Y + 6 + seeded(i + 95) * 26;
    if (Math.sin(t * 3 + i * 2.7) > 0.35) ctx.fillRect(sx, sy, 13, 2.4);
  }
  // distant sailboat + channel buoys: a working harbour, depth in every frame
  const bx2 = 980 + Math.sin(t*0.14)*36;
  ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.moveTo(bx2,118); ctx.lineTo(bx2,168); ctx.lineTo(bx2+42,168); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(bx2-4,128); ctx.lineTo(bx2-4,168); ctx.lineTo(bx2-32,168); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a3b2e'; ctx.beginPath(); ctx.moveTo(bx2-38,170); ctx.lineTo(bx2+48,170); ctx.lineTo(bx2+34,182); ctx.lineTo(bx2-24,182); ctx.closePath(); ctx.fill();
  [452,668,884,1112].forEach((ux,i)=>{ const bob=Math.sin(t*2.2+i*1.7)*3;
    ctx.fillStyle = i%2?'#e84e35':'#f2c14e'; ctx.beginPath();
    ctx.moveTo(ux-13,SURFACE_Y+bob); ctx.lineTo(ux+13,SURFACE_Y+bob); ctx.lineTo(ux+7,SURFACE_Y-20+bob); ctx.lineTo(ux-7,SURFACE_Y-20+bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#33424e'; ctx.fillRect(ux-2,SURFACE_Y-30+bob,4,11); });
  // caustic shimmer bands under the surface
  ctx.strokeStyle='rgba(190,245,255,0.20)'; ctx.lineWidth=3;
  for(let i=0;i<9;i++){ ctx.beginPath();
    for(let x=340;x<=1280;x+=40){ const y=246+i*21+Math.sin(x*0.03+t*2+i)*4; x===340?ctx.moveTo(x,y):ctx.lineTo(x,y);} ctx.stroke(); }
  drawPier(ctx, t);
  if (weather && weather.id === 'squall') { // rain slanting with the wind, whitecaps up
    ctx.fillStyle = 'rgba(38,64,92,0.28)'; ctx.fillRect(0, 40, W, SURFACE_Y - 40);
    ctx.strokeStyle = 'rgba(220,242,255,0.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 110; i++) {
      const rx = ((seeded(i + 200) * 1500 + t * 340) % 1420) - 70;
      const ry = 46 + ((seeded(i + 300) * 200 + t * 430) % 180);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 17); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) { const wx = 380 + seeded(i + 400) * 860;
      ctx.beginPath(); ctx.arc(wx, SURFACE_Y + 2 + Math.sin(t * 5 + i) * 2, 13, Math.PI, 0); ctx.stroke(); }
  }
  ctx.restore();
}

function drawPier(ctx, t) {
  // posts into the water, then the deck the kid stands on
  ctx.fillStyle = '#6b4a2e';
  [36, 128, 220, 306].forEach(x => ctx.fillRect(x, PIER_DECK_Y, 17, FLOOR_Y - PIER_DECK_Y + 16));
  ctx.fillStyle = 'rgba(30,60,70,0.35)';
  [36, 128, 220, 306].forEach(x => ctx.fillRect(x, SURFACE_Y, 17, 26));
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#9c6f42' : '#a97a48';
    ctx.fillRect(i * 40, PIER_DECK_Y, 38, 15);
  }
  ctx.fillStyle = '#7a5230'; ctx.fillRect(0, PIER_DECK_Y + 15, 360, 7);
  // lamp post + hanging sign: the pier's name, part of the world
  ctx.fillStyle = '#33424e'; ctx.fillRect(24, PIER_DECK_Y - 118, 7, 118);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(27, PIER_DECK_Y - 126, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = '#33424e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(27, PIER_DECK_Y - 126, 12, 0, 7); ctx.stroke();
  ctx.save(); ctx.translate(66, PIER_DECK_Y - 96); ctx.rotate(Math.sin(t * 1.4) * 0.045);
  ctx.fillStyle = '#f4e8c8'; ctx.beginPath(); ctx.roundRect(-52, -17, 104, 34, 6); ctx.fill();
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#5a3a20'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('GULLWATER', 0, -1); ctx.font = 'bold 11px Georgia, serif'; ctx.fillText('PIER · EST. TEA', 0, 13);
  ctx.restore();
  // crates, barrel, coiled rope: a working pier, not a stage flat
  ctx.fillStyle = '#a9743c'; ctx.fillRect(268, PIER_DECK_Y - 30, 34, 30);
  ctx.strokeStyle = 'rgba(90,55,20,0.7)'; ctx.lineWidth = 2.4; ctx.strokeRect(268, PIER_DECK_Y - 30, 34, 30);
  ctx.beginPath(); ctx.moveTo(268, PIER_DECK_Y - 30); ctx.lineTo(302, PIER_DECK_Y); ctx.stroke();
  ctx.fillStyle = '#7a8a94'; ctx.beginPath(); ctx.ellipse(322, PIER_DECK_Y - 17, 15, 18, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#54626b'; ctx.beginPath(); ctx.ellipse(322, PIER_DECK_Y - 17, 15, 6, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(238, PIER_DECK_Y - 4, 19, 6, 0, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(238, PIER_DECK_Y - 9, 14, 5, 0, 0, 7); ctx.stroke();
}
