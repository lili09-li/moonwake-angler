// Moonwake Angler interface: day clock, coins, tension, the catch log
// and the shop. Everything is drawn big enough to read at thumbnail size.
import { SPECIES, SPOTS, UPGRADES, RARITY_COLOUR } from './data.js';
import { drawFish } from './render.js';
import { clamp } from './random.js';

export const regions = []; // clickable rects rebuilt every frame

function panel(ctx, x, y, w, h, r = 14, fill = 'rgba(10,34,46,0.82)') {
  ctx.fillStyle = fill;
  ctx.strokeStyle = 'rgba(255,217,138,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill(); ctx.stroke();
}

function text(ctx, str, x, y, size, colour = '#eef6f1', align = 'left', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillText(str, x, y);
}

export function drawHud(ctx, w) {
  regions.length = 0;
  drawTopBar(ctx, w);
  drawSpotTabs(ctx, w);
  drawMessage(ctx, w);
  drawLogStrip(ctx, w);
  if (w.phase === 'charging') drawPowerMeter(ctx, w);
  if (w.phase === 'reeling') drawFightMeters(ctx, w);
  if (w.phase === 'title') drawTitle(ctx, w);
  if (w.phase === 'caught' && w.lastCatch) drawCatchCard(ctx, w);
  if (w.phase === 'dayend') drawDayEnd(ctx, w);
  if (w.shopOpen) drawShop(ctx, w);
}

function drawTopBar(ctx, w) {
  panel(ctx, 16, 14, 1248, 58, 16);
  text(ctx, 'MOONWAKE ANGLER', 36, 52, 27, '#ffd98a');
  // day clock: a sun sliding to dusk
  const cx = 430; const cy = 43;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx, cy + 16, 34, Math.PI, Math.PI * 2); ctx.stroke();
  const ang = Math.PI + w.dayFraction * Math.PI;
  ctx.fillStyle = w.dusk ? '#ffb26b' : '#ffe9a8';
  ctx.beginPath();
  ctx.arc(cx + Math.cos(ang) * 34, cy + 16 + Math.sin(ang) * 34, 8, 0, Math.PI * 2);
  ctx.fill();
  const mins = Math.ceil(w.dayLeft);
  text(ctx, `Day ${w.day} · ${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')} to dusk`,
    482, 52, 21);
  drawCoin(ctx, 752, 43);
  text(ctx, `${w.coins}`, 774, 52, 25, '#ffd166');
  text(ctx, `Basket ${w.dayCoins}/${w.goal}`, 852, 52, 21, w.dayWon ? '#8fd6a0' : '#eef6f1');
  text(ctx, `Caught ${w.catches}`, 1036, 52, 21);
  regions.push({ id: 'shop', x: 1188, y: 20, w: 62, h: 46 });
  panel(ctx, 1188, 20, 62, 46, 10, 'rgba(242,185,94,0.92)');
  text(ctx, 'SHOP', 1219, 50, 17, '#12303c', 'center', 900);
}

function drawCoin(ctx, x, y) {
  ctx.fillStyle = '#ffd166';
  ctx.strokeStyle = '#a8741a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  text(ctx, 'c', x, y + 5, 13, '#7a4a12', 'center', 900);
}

function drawSpotTabs(ctx, w) {
  SPOTS.forEach((spot, i) => {
    const x = 16 + i * 196;
    const active = i === w.spot;
    panel(ctx, x, 84, 186, 44, 12, active ? 'rgba(242,185,94,0.94)' : 'rgba(10,34,46,0.72)');
    text(ctx, `${i + 1} ${spot.name}`, x + 93, 113, 18, active ? '#12303c' : '#cfe3d8', 'center', 800);
    regions.push({ id: 'spot', index: i, x, y: 84, w: 186, h: 44 });
  });
  text(ctx, 'B shop & log · M mute', 1252, 112, 16, 'rgba(238,246,241,0.85)', 'right', 600);
}

function drawMessage(ctx, w) {
  if (w.phase === 'title' || w.shopOpen) return;
  const label = w.phase === 'bite' ? 'BITE! Press Space now!' : w.message;
  panel(ctx, 340, 738, 600, 48, 24, w.phase === 'bite' ? 'rgba(160,52,32,0.92)' : 'rgba(10,34,46,0.8)');
  text(ctx, label, 640, 770, w.phase === 'bite' ? 27 : 20, '#fff7e0', 'center', 800);
}

function drawLogStrip(ctx, w) {
  // The day so far, pinned bottom-left: species, weight, worth.
  panel(ctx, 16, 612, 300, 174, 14, 'rgba(10,34,46,0.78)');
  text(ctx, `CATCH LOG · ${w.speciesSeen}/${SPECIES.length} species`, 32, 640, 16, '#ffd98a', 'left', 800);
  if (w.basket.length === 0) {
    text(ctx, 'Nothing yet. The water is patient.', 32, 672, 16, '#bcd8d2', 'left', 600);
    text(ctx, 'Dawn risers bite near the surface;', 32, 700, 15, '#9fc4bd', 'left', 600);
    text(ctx, 'deep fish wait for a long cast.', 32, 722, 15, '#9fc4bd', 'left', 600);
    return;
  }
  w.basket.slice(0, 4).forEach((entry, i) => {
    const y = 668 + i * 30;
    drawFish(ctx, entry.sp, 66, y - 6, 52, 1, i * 1.7);
    text(ctx, entry.sp.name, 102, y, 16, RARITY_COLOUR[entry.sp.rarity], 'left', 700);
    text(ctx, `${entry.kg.toFixed(1)}kg · ${entry.value}c`, 300, y, 15, '#eef6f1', 'right', 700);
  });
}

function drawPowerMeter(ctx, w) {
  panel(ctx, 440, 140, 400, 74, 16);
  text(ctx, 'CAST POWER', 640, 168, 17, '#ffd98a', 'center', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(466, 180, 348, 20, 10); ctx.fill();
  const grad = ctx.createLinearGradient(466, 0, 814, 0);
  grad.addColorStop(0, '#8fd6a0'); grad.addColorStop(0.65, '#ffd166'); grad.addColorStop(1, '#e2483d');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.roundRect(466, 180, 348 * w.power, 20, 10); ctx.fill();
  const zone = w.power < 0.35 ? 'shallows' : w.power < 0.72 ? 'open water' : 'THE DEEP';
  text(ctx, zone, 640, 196, 15, '#12303c', 'center', 900);
}

function drawFightMeters(ctx, w) {
  const h = w.hooked;
  panel(ctx, 390, 132, 500, 118, 16);
  text(ctx, `${h.sp.name} · ${h.kg.toFixed(2)} kg`, 640, 162, 21, RARITY_COLOUR[h.sp.rarity], 'center', 800);
  // tension bar with the safe green band
  const x = 420; const bw = 440;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, 176, bw, 22, 11); ctx.fill();
  const safeHi = 74 + w.gear.line * 5;
  ctx.fillStyle = 'rgba(111,207,151,0.75)';
  ctx.fillRect(x + bw * 0.32, 176, bw * (safeHi - 32) / 100, 22);
  ctx.fillStyle = 'rgba(226,72,61,0.8)';
  ctx.fillRect(x + bw * 0.9, 176, bw * 0.1, 22);
  ctx.fillStyle = h.tension > 90 ? '#ff5a4d' : '#ffffff';
  ctx.beginPath(); ctx.roundRect(x + bw * clamp(h.tension, 0, 100) / 100 - 5, 171, 10, 32, 5); ctx.fill();
  text(ctx, 'TENSION', x, 220, 14, '#bcd8d2', 'left', 800);
  text(ctx, h.running > 0 ? 'IT RUNS — EASE OFF' : 'hold to reel · release to ease',
    x + bw, 220, 14, h.running > 0 ? '#ffb26b' : '#bcd8d2', 'right', 800);
  // distance-to-pier progress
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, 228, bw, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.roundRect(x, 228, bw * h.progress, 12, 6); ctx.fill();
}

function drawTitle(ctx, w) {
  panel(ctx, 330, 150, 620, 330, 22, 'rgba(8,30,42,0.86)');
  text(ctx, 'Moonwake Angler', 640, 232, 58, '#ffd98a', 'center', 900);
  text(ctx, 'One pier. One day. Whatever the water gives up.', 640, 272, 21, '#cfe3d8', 'center', 600);
  const lines = [
    'Hold Space to charge a cast — longer casts reach deeper fish.',
    'Press the instant the bobber dives. Then read the fight:',
    'hold to reel in the green, ease off when it runs.',
    `Sell the basket for ${w.goal} coins before dusk.`,
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 322 + i * 34, 19, '#eef6f1', 'center', 600));
  panel(ctx, 520, 408, 240, 54, 27, 'rgba(242,185,94,0.96)');
  text(ctx, 'CAST OFF', 640, 444, 24, '#12303c', 'center', 900);
  regions.push({ id: 'start', x: 520, y: 408, w: 240, h: 54 });
}

function drawCatchCard(ctx, w) {
  const entry = w.lastCatch;
  panel(ctx, 390, 196, 500, 330, 22, 'rgba(8,30,42,0.9)');
  text(ctx, entry.sp.rarity.toUpperCase() + ' CATCH', 640, 242, 19,
    RARITY_COLOUR[entry.sp.rarity], 'center', 900);
  drawFish(ctx, entry.sp, 640, 330, 300, 1, w.time * 6);
  text(ctx, entry.sp.name, 640, 432, 40, '#fff7e0', 'center', 900);
  text(ctx, `${entry.kg.toFixed(2)} kg · worth ${entry.value} coins`, 640, 468, 22, '#ffd166', 'center', 800);
  text(ctx, entry.sp.note, 640, 500, 17, '#bcd8d2', 'center', 600);
  regions.push({ id: 'continue', x: 390, y: 196, w: 500, h: 330 });
}

function drawDayEnd(ctx, w) {
  panel(ctx, 340, 170, 600, 360, 22, 'rgba(8,30,42,0.9)');
  text(ctx, w.dayWon ? 'A Fine Day' : 'Dusk Settles', 640, 246, 52, '#ffd98a', 'center', 900);
  text(ctx, w.message, 640, 292, 20, '#eef6f1', 'center', 600);
  const best = [...w.basket].sort((a, b) => b.value - a.value)[0];
  const rows = [
    ['Fish caught today', `${w.basket.length}`],
    ['Basket sold for', `${w.dayCoins} coins`],
    ['Goal', `${w.goal} coins`],
    ['Best fish', best ? `${best.sp.name} · ${best.kg.toFixed(2)} kg` : '—'],
    ['Species in the log', `${w.speciesSeen} / ${SPECIES.length}`],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, 440, 344 + i * 34, 19, '#bcd8d2', 'left', 600);
    text(ctx, v, 840, 344 + i * 34, 19, '#fff7e0', 'right', 800);
  });
  panel(ctx, 500, 522 - 58, 280, 52, 26, 'rgba(242,185,94,0.96)');
  text(ctx, `FISH DAY ${w.day + 1}`, 640, 498, 22, '#12303c', 'center', 900);
  regions.push({ id: 'start', x: 500, y: 464, w: 280, h: 52 });
}

function drawShop(ctx, w) {
  ctx.fillStyle = 'rgba(4,18,26,0.55)';
  ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 190, 96, 900, 608, 22, 'rgba(8,30,42,0.95)');
  text(ctx, 'Pier Shop & Catch Log', 640, 152, 36, '#ffd98a', 'center', 900);
  drawCoin(ctx, 560, 184);
  text(ctx, `${w.coins} coins · basket ${w.dayCoins}/${w.goal} · day ${w.day}`,
    586, 192, 20, '#eef6f1', 'left', 700);
  UPGRADES.forEach((up, i) => {
    const y = 222 + i * 82;
    const level = w.gear[up.id];
    const maxed = level >= up.max;
    const cost = maxed ? null : up.cost[level];
    panel(ctx, 230, y, 500, 70, 14, 'rgba(255,255,255,0.06)');
    text(ctx, up.name, 254, y + 30, 21, '#fff7e0', 'left', 800);
    text(ctx, up.blurb, 254, y + 56, 15, '#bcd8d2', 'left', 600);
    for (let p = 0; p < up.max; p += 1) {
      ctx.fillStyle = p < level ? '#ffd166' : 'rgba(255,255,255,0.2)';
      ctx.beginPath(); ctx.arc(560 + p * 24, y + 26, 8, 0, Math.PI * 2); ctx.fill();
    }
    const afford = !maxed && w.coins >= cost;
    panel(ctx, 614, y + 12, 96, 46, 12,
      maxed ? 'rgba(255,255,255,0.14)' : afford ? 'rgba(242,185,94,0.96)' : 'rgba(255,255,255,0.2)');
    text(ctx, maxed ? 'MAX' : `${cost}c`, 662, y + 42, 19,
      afford ? '#12303c' : '#cfe3d8', 'center', 900);
    if (!maxed) regions.push({ id: 'buy', index: i, x: 614, y: y + 12, w: 96, h: 46 });
  });
  // species log, right column
  text(ctx, 'SPECIES LOG', 910, 246, 17, '#ffd98a', 'center', 900);
  SPECIES.forEach((sp, i) => {
    const y = 282 + i * 40;
    const seen = w.log.get(sp.id);
    if (seen) drawFish(ctx, sp, 806, y - 6, 62, 1, i * 1.3);
    else drawFish(ctx, sp, 806, y - 6, 62, 1, i * 1.3, 0.16);
    text(ctx, seen ? sp.name : '· · ·', 852, y, 16,
      seen ? RARITY_COLOUR[sp.rarity] : 'rgba(188,216,210,0.5)', 'left', 700);
    if (seen) text(ctx, `×${seen.count} · ${seen.bestKg.toFixed(1)}kg`, 1052, y, 14, '#bcd8d2', 'right', 600);
  });
  if (w.toast) text(ctx, w.toast, 480, 582, 17, '#ffd166', 'center', 700);
  panel(ctx, 560, 640, 160, 46, 23, 'rgba(242,185,94,0.96)');
  text(ctx, 'BACK TO FISHING', 640, 670, 16, '#12303c', 'center', 900);
  regions.push({ id: 'shop', x: 560, y: 640, w: 160, h: 46 });
}
