// angler-render.js — the pier-keeper's kid, the bent rod, and every species drawn as itself.
export const PIER_DECK_Y = 205;
export const ANGLER_X = 168;

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

// One fish, facing left or right, wagging. Junk is drawn as junk, proudly.
export function drawFish(ctx, sp, x, y, scale = 1, flip = 1, wag = 0, flash = 0) {
  const L = sp.len * scale, H = L * (sp.shape === 'ribbon' || sp.shape === 'eel' ? 0.2 : 0.38);
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1); ctx.rotate(Math.sin(wag) * 0.06);
  if (sp.shape === 'boot') {
    ctx.fillStyle = sp.body; rr(ctx, -L*0.18, -H*0.9, L*0.34, H*1.5, 6); ctx.fill();
    rr(ctx, -L*0.18, H*0.25, L*0.62, H*0.42, 6); ctx.fill();
    ctx.fillStyle = sp.fin; rr(ctx, -L*0.22, -H*1.02, L*0.42, H*0.3, 5); ctx.fill();
    ctx.restore(); return;
  }
  if (sp.shape === 'kettle') {
    ctx.fillStyle = sp.body; ctx.beginPath(); ctx.ellipse(0, 0, L*0.34, H*0.62, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 5 * scale;
    ctx.beginPath(); ctx.arc(0, -H*0.55, L*0.26, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L*0.3, -H*0.2); ctx.lineTo(L*0.52, -H*0.55); ctx.lineTo(L*0.36, H*0.1); ctx.closePath();
    ctx.fillStyle = sp.fin; ctx.fill(); ctx.restore(); return;
  }
  const tailWag = Math.sin(wag * 2.2) * H * 0.34;
  // tail
  ctx.fillStyle = sp.fin; ctx.beginPath();
  ctx.moveTo(-L*0.42, 0); ctx.lineTo(-L*0.68, -H*0.62 + tailWag); ctx.lineTo(-L*0.6, tailWag*0.4);
  ctx.lineTo(-L*0.68, H*0.62 + tailWag); ctx.closePath(); ctx.fill();
  // body: a pointed ellipse, longer for ribbon/eel
  const grad = ctx.createLinearGradient(0, -H/2, 0, H/2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad; ctx.beginPath();
  ctx.moveTo(L*0.5, 0);
  ctx.quadraticCurveTo(L*0.18, -H*0.58, -L*0.3, -H*0.3);
  ctx.quadraticCurveTo(-L*0.5, 0, -L*0.3, H*0.3);
  ctx.quadraticCurveTo(L*0.18, H*0.58, L*0.5, 0); ctx.fill();
  // species markings
  ctx.save(); ctx.clip();
  if (sp.shape === 'perch' || sp.shape === 'mackerel') {
    ctx.fillStyle = 'rgba(20,40,60,0.35)';
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(L*0.28 - i*L*0.16, 0); ctx.rotate(0.35);
      ctx.fillRect(-L*0.035, -H*0.6, L*0.07, H*1.2); ctx.restore(); }
  }
  if (sp.shape === 'carp') { ctx.fillStyle = 'rgba(255,244,190,0.75)';
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(L*0.3 - i*L*0.13 + (r%2)*8*scale, -H*0.28 + r*H*0.28, L*0.055, 0, 7); ctx.fill(); } }
  if (sp.shape === 'ribbon') { ctx.fillStyle = 'rgba(220,255,190,0.55)';
    ctx.fillRect(-L*0.5, -H*0.12, L, H*0.24); }
  if (sp.shape === 'darter') { ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(L*0.05, -H*0.1, L*0.3, H*0.2, -0.2, 0, 7); ctx.fill(); }
  // scale rows + a wet highlight along the back: a fish, not a flat pictogram
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = Math.max(1, 1.4 * scale);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.arc(L*0.3 - i*L*0.12 + (r%2)*L*0.05, -H*0.26 + r*H*0.26, L*0.055, 0.15*Math.PI, 0.85*Math.PI); ctx.stroke(); }
  const sheen = ctx.createLinearGradient(0, -H/2, 0, H*0.1);
  sheen.addColorStop(0, 'rgba(255,255,255,0.5)'); sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(-L*0.55, -H*0.6, L*1.1, H*0.75);
  if (flash > 0) { ctx.fillStyle = `rgba(255,90,60,${flash * 0.22})`; ctx.fillRect(-L*0.7, -H, L*1.4, H*2); }
  ctx.restore();
  ctx.strokeStyle='rgba(10,30,45,0.55)'; ctx.lineWidth=Math.max(1.6,2.2*scale);
  ctx.beginPath(); ctx.moveTo(L*0.5,0); ctx.quadraticCurveTo(L*0.18,-H*0.58,-L*0.3,-H*0.3);
  ctx.quadraticCurveTo(-L*0.5,0,-L*0.3,H*0.3); ctx.quadraticCurveTo(L*0.18,H*0.58,L*0.5,0); ctx.stroke();
  // dorsal + side fin
  ctx.fillStyle = sp.fin; ctx.beginPath();
  ctx.moveTo(L*0.12, -H*0.42); ctx.quadraticCurveTo(-L*0.05, -H*0.95, -L*0.28, -H*0.34); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(L*0.08, H*0.22, L*0.13, H*0.2, 0.7, 0, 7); ctx.fill();
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(15,35,50,0.4)'; ctx.lineWidth = 2.4 * scale;
  ctx.beginPath(); ctx.arc(L*0.26, 0, H*0.42, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L*0.36, -H*0.14, H*0.115, 0, 7); ctx.fill();
  ctx.fillStyle = '#12222e'; ctx.beginPath(); ctx.arc(L*0.385, -H*0.14, H*0.062, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(L*0.4, -H*0.18, H*0.022, 0, 7); ctx.fill();
  if (sp.legend) { // Old Gullwater: elder whiskers and a crown fin, unmistakable
    ctx.strokeStyle = '#fff0bc'; ctx.lineWidth = 3 * scale; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(L*0.46, H*0.05);
    ctx.quadraticCurveTo(L*0.66, H*0.3, L*0.6, H*0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(L*0.44, H*0.12);
    ctx.quadraticCurveTo(L*0.6, H*0.42, L*0.48, H*0.7); ctx.stroke();
    ctx.fillStyle = '#c47b16'; ctx.beginPath();
    ctx.moveTo(L*0.3, -H*0.44); ctx.lineTo(L*0.2, -H*0.92); ctx.lineTo(L*0.08, -H*0.52);
    ctx.lineTo(-L*0.04, -H*0.98); ctx.lineTo(-L*0.14, -H*0.48); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(15,35,50,0.65)'; ctx.beginPath();
  ctx.arc(L*0.47, H*0.08, H*0.13, 0.4, 2.2); ctx.stroke();
  if (sp.glow) { // the lantern's own lamp, on a stalk
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 3.4 * scale; ctx.beginPath();
    ctx.moveTo(L*0.3, -H*0.4); ctx.quadraticCurveTo(L*0.55, -H*1.15, L*0.72, -H*0.85); ctx.stroke();
    const g = ctx.createRadialGradient(L*0.72, -H*0.85, 1, L*0.72, -H*0.85, L*0.34);
    g.addColorStop(0, 'rgba(190,255,240,0.95)'); g.addColorStop(0.35, 'rgba(110,230,220,0.55)');
    g.addColorStop(1, 'rgba(110,230,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(L*0.72, -H*0.85, L*0.34, 0, 7); ctx.fill();
    ctx.fillStyle = '#eafffb'; ctx.beginPath(); ctx.arc(L*0.72, -H*0.85, H*0.17, 0, 7); ctx.fill();
  }
  ctx.restore();
}

// The kid in the coral raincoat. lean/rodBend sell the fight; returns the rod tip.
export function drawAngler(ctx, t, lean = 0, rodBend = 0, reeling = false) {
  const x = ANGLER_X, deck = PIER_DECK_Y;
  ctx.save(); ctx.translate(x, deck); ctx.scale(1.08,1.08); ctx.rotate(lean * 0.07);
  // boots + legs
  ctx.fillStyle = '#274b5c'; rr(ctx, -17, -44, 13, 40, 5); ctx.fill(); rr(ctx, 5, -44, 13, 40, 5); ctx.fill();
  ctx.fillStyle = '#f2c14e'; rr(ctx, -21, -9, 20, 9, 3); ctx.fill(); rr(ctx, 3, -9, 20, 9, 3); ctx.fill();
  // coral raincoat, flared
  const coat = ctx.createLinearGradient(0, -112, 0, -38);
  coat.addColorStop(0, '#ff7a59'); coat.addColorStop(1, '#e84e35');
  ctx.fillStyle = coat; ctx.beginPath();
  ctx.moveTo(-15, -110); ctx.quadraticCurveTo(0, -118, 16, -110);
  ctx.lineTo(25, -38); ctx.quadraticCurveTo(0, -30, -26, -38); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140,40,25,0.55)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(1, -108); ctx.lineTo(1, -40); ctx.stroke();
  ctx.fillStyle = '#ffd166'; [-92, -74, -56].forEach(y => { ctx.beginPath(); ctx.arc(1, y, 3.2, 0, 7); ctx.fill(); });
  // head + sou'wester hat
  ctx.fillStyle = '#f2b98a'; ctx.beginPath(); ctx.arc(2, -124, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3a22'; ctx.beginPath(); ctx.arc(-4, -118, 13, 0.4, 2.6); ctx.fill(); // hair
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.ellipse(2, -136, 27, 7, -0.06, 0, 7); ctx.fill();
  rr(ctx, -13, -152, 30, 18, 8); ctx.fill();
  ctx.fillStyle = '#12222e'; ctx.beginPath(); ctx.arc(11, -124, 2.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(10, -116, 5, 0.3, 1.9); ctx.stroke();
  ctx.fillStyle = 'rgba(255,120,90,0.55)'; ctx.beginPath(); ctx.arc(15, -118, 4.5, 0, 7); ctx.fill();
  // arms to the rod grip; front arm cranks when reeling
  const grip = { x: 34, y: -86 };
  ctx.strokeStyle = '#e84e35'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(10, -100); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  const crank = reeling ? Math.sin(t * 14) * 7 : 0;
  ctx.beginPath(); ctx.moveTo(6, -92); ctx.lineTo(grip.x - 6, grip.y + 13 + crank); ctx.stroke();
  ctx.fillStyle = '#f2b98a'; ctx.beginPath(); ctx.arc(grip.x, grip.y, 6.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 13 + crank, 6, 0, 7); ctx.fill();
  // rod: a quadratic that bends toward the fish as tension climbs
  const tipBase = { x: 168, y: -196 };
  const tip = { x: tipBase.x - rodBend * 62, y: tipBase.y + rodBend * 74 };
  const ctrl = { x: grip.x + 78, y: grip.y - 78 + rodBend * 30 };
  ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 5; ctx.beginPath();
  ctx.moveTo(grip.x - 14, grip.y + 12); ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = 2.4; ctx.beginPath();
  ctx.moveTo(grip.x, grip.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y); ctx.stroke();
  // reel drum
  ctx.fillStyle = '#33424e'; ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 13, 9, 0, 7); ctx.fill();
  ctx.fillStyle = '#cfd6db'; ctx.beginPath(); ctx.arc(grip.x - 2, grip.y + 13, 4, 0, 7); ctx.fill();
  ctx.restore();
  return { x: x + tip.x * 1.08, y: deck + tip.y * 1.08 };
}

// The creel at the kid's feet, fuller with every counted catch.
export function drawCreel(ctx, catches) {
  const x = ANGLER_X - 74, y = PIER_DECK_Y;
  ctx.fillStyle = '#a9743c'; rr(ctx, x, y - 34, 52, 34, 6); ctx.fill();
  ctx.strokeStyle = 'rgba(90,55,20,0.6)'; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x, y - 34 + i * 8.5); ctx.lineTo(x + 52, y - 34 + i * 8.5); ctx.stroke(); }
  ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 26, y - 34, 20, Math.PI, 0); ctx.stroke();
  if (catches > 0) { ctx.fillStyle = '#57c7c2';
    for (let i = 0; i < Math.min(3, catches); i++) {
      ctx.save(); ctx.translate(x + 14 + i * 13, y - 36); ctx.rotate(-0.7 + i * 0.35);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-9, -11); ctx.lineTo(3, -13); ctx.closePath(); ctx.fill(); ctx.restore(); } }
  ctx.fillStyle = '#fff7e0'; ctx.font = 'bold 13px system-ui'; ctx.textAlign = 'center';
  ctx.fillText(String(catches), x + 26, y - 12);
}
