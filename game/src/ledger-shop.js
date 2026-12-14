// ledger-shop.js — the counted catch log and the stall where shells become gear.
import { panel, text } from './hud.js';
import { GOAL_SHELLS } from './spots-and-times.js';
import { drawFish } from './angler-render.js';
import { SPECIES, RARITY, rarityOf, MARKET } from './species-table.js';

export const GEAR = [
  { id:'line',  name:'Sturdy Line', price:18, blurb:'tension climbs 40% slower — surges forgive' },
  { id:'rod',   name:'Long Rod',    price:26, blurb:'unlocks Trench Edge + tighter casts' },
  { id:'lure',  name:'Lucky Lure',  price:16, blurb:'the STRIKE ring closes slower, wider window' },
  { id:'creel', name:'Big Creel',   price:20, blurb:'+2 shells on every fish you land' },
];
export const GEAR_BTN = i => ({ x: 712, y: 150 + i * 62, w: 500, h: 54 });

// The ledger: every catch counted, weighed and priced — what the day was worth.
export function drawLedger(ctx, G, x = 712, y = 58, w = 500, rows = 7) {
  panel(ctx, x, y, w, 104 + rows * 30, 'rgba(250,243,220,0.97)');
  text(ctx, "THE DAY'S LEDGER", x + 20, y + 34, 21, '#5a3a20');
  text(ctx, `${G.earned} / ${GOAL_SHELLS}`, x + w - 20, y + 34, 21,
    G.earned >= GOAL_SHELLS ? '#2e7d46' : '#b96a1e', 'right');
  ctx.strokeStyle = 'rgba(122,82,48,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 16, y + 46); ctx.lineTo(x + w - 16, y + 46); ctx.stroke();
  const shown = G.ledger.slice(-rows);
  if (!shown.length) text(ctx, 'No catches yet — the page is hungry.', x + 20, y + 78, 16, '#7a6248');
  shown.forEach((e, i) => {
    const ry = y + 76 + i * 30;
    text(ctx, `#${e.n}`, x + 20, ry, 16, '#7a6248');
    drawFish(ctx, SPECIES[e.id], x + 78, ry - 6, 0.32, 1, i * 2);
    const rar = RARITY[e.rarity || rarityOf(SPECIES[e.id], e.kg)];
    text(ctx, `${e.name} ${rar.stars}`, x + 116, ry, 15, '#3a2a18');
    text(ctx, `${e.kg} kg`, x + w - 104, ry, 15, '#7a6248', 'right');
    text(ctx, `${e.shells} shells`, x + w - 16, ry, 15, '#2e7d46', 'right');
  });
  const ty = y + 76 + rows * 30;
  ctx.beginPath(); ctx.moveTo(x + 16, ty - 22); ctx.lineTo(x + w - 16, ty - 22); ctx.stroke();
  text(ctx, `counted catches: ${G.catches}`, x + 20, ty + 4, 16, '#5a3a20');
  text(ctx, `day total ${G.earned} shells`, x + w - 20, ty + 4, 17, '#5a3a20', 'right');
}

export function drawShop(ctx, G) {
  // Ledger on the left of the stall, gear on the right; water and angler stay visible.
  drawLedger(ctx, G, 356, 58, 420, 6);
  panel(ctx, 792, 58, 452, 352, 'rgba(13,34,48,0.96)');
  text(ctx, "MRS. BRINE'S STALL", 1018, 94, 23, '#ffd166', 'center');
  text(ctx, `purse ${G.purse} shells · click or press 5–8`, 1018, 120, 15, '#cdeffd', 'center');
  const mkt = SPECIES[MARKET[G.phase.id]];
  if (mkt) text(ctx, `MARKET BOARD: ${mkt.name} +50% · ⚔ Wren ${G.rival || 0} / ${GOAL_SHELLS}`,
    1018, 398, 14, '#ffd166', 'center');
  GEAR.forEach((g, i) => {
    const b = { x: 812, y: 134 + i * 64, w: 412, h: 56 };
    const owned = G.gear[g.id], afford = G.purse >= g.price;
    ctx.fillStyle = owned ? 'rgba(143,240,179,0.2)' : afford ? 'rgba(255,209,102,0.16)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = owned ? '#8ff0b3' : 'rgba(255,225,160,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, `${5 + i}  ${g.name}`, b.x + 16, b.y + 24, 18, '#fff7e0');
    text(ctx, g.blurb, b.x + 16, b.y + 45, 13.5, 'rgba(205,239,253,0.85)', 'left', false);
    text(ctx, owned ? 'OWNED' : `${g.price} shells`, b.x + b.w - 16, b.y + 35, 18,
      owned ? '#8ff0b3' : afford ? '#ffd166' : '#ff9a7a', 'right');
  });
  text(ctx, 'S/Esc', 1232, 120, 13, '#9fe8f2', 'right');
}
export function shopButtonAt(mx, my) {
  for (let i = 0; i < GEAR.length; i++) {
    const b = { x: 812, y: 134 + i * 64, w: 412, h: 56 };
    if (mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h) return i;
  }
  return -1;
}
