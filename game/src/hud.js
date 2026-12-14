// hud.js — top bar, bottom selectors, banners and overlays. Interface hugs the edges.
import { SPOTS, GOAL_SHELLS, clockText, bitingNow, weatherAt } from './spots-and-times.js';
import { BAITS, SPECIES, MARKET } from './species-table.js';
import { W, H } from './water-render.js';

export function panel(ctx, x, y, w, h, fill = 'rgba(16,38,52,0.88)') {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,160,0.45)'; ctx.lineWidth = 2; ctx.stroke();
}
export function text(ctx, s, x, y, size = 16, color = '#fff7e0', align = 'left', bold = true) {
  ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui`;
  ctx.textAlign = align; ctx.fillText(s, x, y);
}

export function drawTopBar(ctx, G) {
  ctx.fillStyle = 'rgba(13,34,48,0.92)'; ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(0, 46, W, 3);
  text(ctx, 'SALT & LEDGER', 16, 30, 21, '#ffd166');
  const wx = weatherAt(G.minutes);
  text(ctx, wx.id === 'squall' ? `${clockText(G.minutes)} · SQUALL` : `${G.phase.name} ${clockText(G.minutes)}`,
    208, 30, 17, wx.id === 'squall' ? '#9fe8f2' : '#fff7e0');
  const dayFrac = Math.min(1, (G.minutes - 360) / (1170 - 360));
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.roundRect(372, 36, 150, 6, 3); ctx.fill();
  ctx.fillStyle = '#ffb35c'; ctx.beginPath(); ctx.roundRect(372, 36, Math.max(6, 150 * dayFrac), 6, 3); ctx.fill();
  text(ctx, `EARNED ${G.earned}/${GOAL_SHELLS}`, 548, 30, 18, G.earned >= GOAL_SHELLS ? '#8ff0b3' : '#fff7e0');
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.roundRect(548, 35, 190, 7, 3); ctx.fill();
  ctx.fillStyle = '#ffd166'; ctx.beginPath();
  ctx.roundRect(548, 35, Math.max(7, 190 * Math.min(1, G.earned / GOAL_SHELLS)), 7, 3); ctx.fill();
  text(ctx, `PURSE ${G.purse}`, 762, 30, 18);
  text(ctx, `CATCHES ${G.catches}`, 876, 30, 18, '#9fe8f2');
  const left = Math.max(0, GOAL_SHELLS - G.earned), minsLeft = Math.max(0, 1170 - G.minutes);
  text(ctx, left > 0 ? `${left} TO FEE · ${Math.floor(minsLeft/60)}h${String(minsLeft%60).padStart(2,'0')} LEFT` : 'FEE PAID ✓',
    372, 30, 14, left > 0 ? '#ffb35c' : '#8ff0b3');
  const mkt = SPECIES[MARKET[G.phase.id]];
  if (mkt) text(ctx, `MARKET ${mkt.name.split(' ').slice(-1)[0]} +50%${G.combo>1?` · COMBO x${G.combo}`:''}`, 1264, 30, 14, '#9fe8f2', 'right');
}

export const SPOT_BTN = i => ({ x: 14 + i * 158, y: 438, w: 150, h: 34 });
export const BAIT_BTN = i => ({ x: 664 + i * 128, y: 438, w: 120, h: 34 });
export function drawBottomBar(ctx, G) {
  ctx.fillStyle = 'rgba(13,34,48,0.92)'; ctx.fillRect(0, 430, W, 50);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(0, 430, W, 3);
  SPOTS.forEach((s, i) => {
    const b = SPOT_BTN(i), active = G.spot === i, locked = s.needs && !G.gear[s.needs];
    ctx.fillStyle = active ? '#ffd166' : 'rgba(255,255,255,0.13)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 9); ctx.fill();
    text(ctx, `${s.key} ${s.name}${locked ? ' 🔒' : ''}`, b.x + b.w / 2, b.y + 22, 15,
      active ? '#3a2a10' : locked ? 'rgba(255,247,224,0.45)' : '#fff7e0', 'center');
  });
  BAITS.forEach((bt, i) => {
    const b = BAIT_BTN(i), active = G.bait === i;
    ctx.fillStyle = active ? '#8ff0b3' : 'rgba(255,255,255,0.13)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 9); ctx.fill();
    text(ctx, `${bt.name}${bt.cost ? ' · ' + bt.cost : ' · free'}`, b.x + b.w / 2, b.y + 22, 15,
      active ? '#12351f' : '#fff7e0', 'center');
  });
  // The rival race, always on screen: Captain Wren fishes the far pier all day.
  const rival = G.rival || 0, ahead = G.earned >= rival;
  ctx.fillStyle = ahead ? 'rgba(143,240,179,0.18)' : 'rgba(255,107,74,0.22)';
  ctx.beginPath(); ctx.roundRect(1058, 438, 208, 34, 9); ctx.fill();
  ctx.strokeStyle = ahead ? '#8ff0b3' : '#ff6b4a'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `⚔ WREN ${rival} · YOU ${G.earned}`, 1162, 453, 14.5, '#fff7e0', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.roundRect(1072, 460, 180, 5, 2); ctx.fill();
  ctx.fillStyle = '#ff6b4a'; ctx.beginPath();
  ctx.roundRect(1072, 460, Math.max(5, 180 * Math.min(1, rival / GOAL_SHELLS)), 5, 2); ctx.fill();
  ctx.fillStyle = '#8ff0b3'; ctx.beginPath();
  ctx.roundRect(1072, 460, Math.max(5, 180 * Math.min(1, G.earned / GOAL_SHELLS)), 2.5, 1); ctx.fill();
  if (G.hint && !G.showShop) { ctx.font = 'bold 15px system-ui';
    const w = ctx.measureText(G.hint).width + 28;
    panel(ctx, W - 14 - w, 392, w, 32, 'rgba(13,34,48,0.85)');
    text(ctx, G.hint, W - 28, 413, 15, '#ffd166', 'right'); }
}
// "Biting now" gossip, pinned just above the selectors so the choice reads before the cast.
export function drawBitingNow(ctx, G) {
  const names = bitingNow(SPOTS[G.spot].id, G.phase.id, BAITS[G.bait].id);
  panel(ctx, 14, 392, 430, 32, 'rgba(13,34,48,0.78)');
  text(ctx, `Biting at ${SPOTS[G.spot].name}: ${names.join(' · ')}`, 28, 413, 15, '#cdeffd');
}

export function drawBanner(ctx, title, sub, color = '#ffd166', cx = W / 2, w = 660) {
  panel(ctx, cx - w / 2, 58, w, sub ? 86 : 62, 'rgba(13,34,48,0.9)');
  text(ctx, title, cx, 100, w < 640 ? 25 : 30, color, 'center');
  if (sub) text(ctx, sub, cx, 130, 17, '#fff7e0', 'center');
}
export function bar(ctx, x, y, w, h, frac, color, label, labelColor = '#fff7e0') {
  ctx.fillStyle = 'rgba(10,26,38,0.82)'; ctx.beginPath(); ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath();
  ctx.roundRect(x, y, Math.max(h, w * Math.max(0, Math.min(1, frac))), h, h / 2); ctx.fill();
  if (label) text(ctx, label, x + w / 2, y + h - 4, 14, labelColor, 'center');
}
export function drawHelp(ctx) {
  panel(ctx, 300, 66, 680, 348, 'rgba(13,34,48,0.96)');
  text(ctx, 'ONE DAY AT GULLWATER PIER', W / 2, 106, 27, '#ffd166', 'center');
  const lines = [
    'Earn 120 shells before dusk (19:30) to pay the harbour fee.',
    '1–4 / click  choose a spot      Q / E  choose bait (better bait, better fish)',
    'Aim with the mouse — land the bobber in a feeding ring for a fast bite.',
    'Hold SPACE / mouse to charge the cast, release to throw.',
    'When the ring closes on the bobber: STRIKE with SPACE / click, inside the ring.',
    'Fight: HOLD to reel. When the fish flashes SURGE — EASE OFF or the line snaps.',
    'Spots, hours and bait change who bites. Glowworm at dusk wakes the trench.',
    'Gold-zone PERFECT strike +3 shells · combo streaks pay · TROPHY fish +6.',
    'Mrs. Brine\'s market board: one species pays +50% each phase of the day.',
    'Captain Wren races you to 120 — watch the ⚔ board. 13:00 SQUALL: casts',
    'drift, bites come fast. Dusk trench + glowworm may wake OLD GULLWATER ★★★★.',
    'S shop · L ledger · P pause · M mute · R new day',
  ];
  lines.forEach((l, i) => text(ctx, l, W / 2, 140 + i * 26, 16, '#fff7e0', 'center', i === 0));
  text(ctx, 'press H to fish', W / 2, 398, 16, '#9fe8f2', 'center');
}
export function drawDayEnd(ctx, G) {
  ctx.fillStyle = 'rgba(8,20,34,0.55)'; ctx.fillRect(0, 0, W, H);
  const won = G.earned >= GOAL_SHELLS;
  panel(ctx, 340, 92, 600, 300, 'rgba(13,34,48,0.97)');
  text(ctx, won ? 'HARBOUR FEE PAID!' : 'SHORT OF THE FEE', W / 2, 152, 40, won ? '#8ff0b3' : '#ff9a7a', 'center');
  text(ctx, won ? 'The pier stays yours. Tea is on the harbourmaster.'
                : 'The harbourmaster shakes his head. Tomorrow, then.', W / 2, 188, 18, '#fff7e0', 'center');
  text(ctx, `Day's ledger: ${G.earned} shells earned · ${G.catches} catches · purse ${G.purse}`,
    W / 2, 232, 20, '#ffd166', 'center');
  const best = [...G.ledger].sort((a, b) => b.shells - a.shells)[0];
  if (best) text(ctx, `Best of the day: ${best.name}, ${best.kg} kg — ${best.shells} shells`,
    W / 2, 268, 18, '#cdeffd', 'center');
  text(ctx, G.earned >= (G.rival || 0)
    ? `⚔ You beat Captain Wren, ${G.earned} to ${G.rival || 0}. The far pier applauds.`
    : `⚔ Captain Wren takes the day, ${G.rival || 0} to ${G.earned}. Rematch tomorrow.`,
    W / 2, 300, 18, G.earned >= (G.rival || 0) ? '#8ff0b3' : '#ff9a7a', 'center');
  text(ctx, 'R — fish a new day', W / 2, 330, 21, '#9fe8f2', 'center');
}
