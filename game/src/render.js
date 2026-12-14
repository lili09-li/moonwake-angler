// Moonwake Angler rendering: a dawn-to-dusk pier over a cutaway sea.
// Sky and pier above the waterline, fish and kelp below it, so a bite,
// a run and a landing all read in one frame.
import { SURFACE_Y, SPOTS } from './data.js';
import { clamp, lerp } from './random.js';

function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(lerp(v, pb[i], t))).join(',')})`;
}

// Sky palettes at dawn, noon and dusk; the day lerps through all three.
const SKY = [
  { top: '#7fb2d9', mid: '#f6c98b', low: '#ffe3b3', sea: '#2e7d96', deep: '#14425e' },
  { top: '#4f9fd8', mid: '#a8d8ea', low: '#e8f6f2', sea: '#1f86a8', deep: '#0f4a68' },
  { top: '#3b3f6e', mid: '#b65c7a', low: '#ffb26b', sea: '#275d7d', deep: '#10283f' },
];
function palette(f) {
  const [a, b, t] = f < 0.5 ? [SKY[0], SKY[1], f * 2] : [SKY[1], SKY[2], (f - 0.5) * 2];
  return Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], t)]));
}

export function drawFish(ctx, sp, x, y, len, dir, wag, alpha = 1) {
  const h = len * (sp.shape === 'deep' ? 0.52 : sp.shape === 'broad' ? 0.46
    : sp.shape === 'eel' ? 0.2 : sp.shape === 'long' ? 0.3 : 0.38);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (sp.pattern === 'glow' || sp.pattern === 'lantern') {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.9);
    glow.addColorStop(0, 'rgba(255,220,140,0.5)');
    glow.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-len, -len * 0.8, len * 2, len * 1.6);
  }
  // tail, wagging
  const wagY = Math.sin(wag) * h * 0.35;
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.lineTo(-len * 0.68, -h * 0.55 + wagY);
  ctx.lineTo(-len * 0.62, wagY * 0.4);
  ctx.lineTo(-len * 0.68, h * 0.55 + wagY);
  ctx.closePath(); ctx.fill();
  // body
  const body = new Path2D();
  body.moveTo(-len * 0.48, 0);
  body.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.3, -h * 0.34);
  body.quadraticCurveTo(len * 0.52, -h * 0.08, len * 0.5, 0);
  body.quadraticCurveTo(len * 0.52, h * 0.12, len * 0.28, h * 0.36);
  body.quadraticCurveTo(-len * 0.12, h * 0.6, -len * 0.48, 0);
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, sp.body);
  grad.addColorStop(0.75, sp.body);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.fill(body);
  ctx.save();
  ctx.clip(body);
  drawPattern(ctx, sp, len, h);
  ctx.restore();
  // dorsal fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.12, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.05, -h * 0.85, len * 0.22, -h * 0.36);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.3, -len * 0.12, -h * 0.42);
  ctx.fill();
  // pectoral fin, paddling
  ctx.save();
  ctx.translate(len * 0.16, h * 0.18);
  ctx.rotate(0.5 + Math.sin(wag * 1.4) * 0.35);
  ctx.beginPath();
  ctx.ellipse(-len * 0.1, 0, len * 0.13, h * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = sp.belly;
    ctx.lineWidth = Math.max(1.4, len * 0.02);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.48, h * 0.08);
      ctx.quadraticCurveTo(len * 0.72, h * 0.3 * s, len * 0.6, h * 0.62 * s);
      ctx.stroke();
    }
  }
  if (sp.pattern === 'lantern') {
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = Math.max(1.6, len * 0.025);
    ctx.beginPath();
    ctx.moveTo(len * 0.34, -h * 0.3);
    ctx.quadraticCurveTo(len * 0.62, -h * 0.95, len * 0.78, -h * 0.55);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(len * 0.78, -h * 0.48, len * 0.09, 0, Math.PI * 2); ctx.fill();
  }
  // eye and mouth
  ctx.fillStyle = '#10222b';
  ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.1, Math.max(2, len * 0.045), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.13, Math.max(0.8, len * 0.016), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(16,34,43,0.65)';
  ctx.lineWidth = Math.max(1.2, len * 0.018);
  ctx.beginPath(); ctx.arc(len * 0.47, h * 0.06, len * 0.05, 0.4, 2.2); ctx.stroke();
  ctx.restore();
}

function drawPattern(ctx, sp, len, h) {
  ctx.globalAlpha *= 0.55;
  if (sp.pattern === 'bars') {
    ctx.fillStyle = sp.fin;
    for (let i = 0; i < 5; i += 1) ctx.fillRect(-len * 0.34 + i * len * 0.16, -h / 2, len * 0.07, h);
  } else if (sp.pattern === 'stripe' || sp.pattern === 'shine') {
    ctx.fillStyle = sp.pattern === 'shine' ? '#ffffff' : sp.fin;
    ctx.fillRect(-len * 0.5, -h * 0.09, len, h * 0.18);
  } else if (sp.pattern === 'spots' || sp.pattern === 'dapple') {
    ctx.fillStyle = sp.pattern === 'spots' ? '#8a3b2a' : '#33482a';
    for (let i = 0; i < 16; i += 1) {
      const px = -len * 0.4 + ((i * 37) % 80) / 80 * len * 0.82;
      const py = -h * 0.34 + ((i * 53) % 60) / 60 * h * 0.62;
      ctx.beginPath(); ctx.arc(px, py, len * 0.028, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = '#e07840';
    for (const [px, py, r] of [[-0.25, -0.12, 0.17], [0.08, 0.14, 0.2], [0.3, -0.16, 0.13]]) {
      ctx.beginPath(); ctx.ellipse(px * len, py * h, r * len, r * h * 0.8, 0.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'plates') {
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = len * 0.03;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-len * 0.36 + i * len * 0.14, -h * 0.3);
      ctx.lineTo(-len * 0.3 + i * len * 0.14, h * 0.3);
      ctx.stroke();
    }
  }
  ctx.globalAlpha /= 0.55;
}

export function drawScene(ctx, w) {
  const pal = palette(w.dayFraction);
  const t = w.time;
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  sky.addColorStop(0, pal.top); sky.addColorStop(0.62, pal.mid); sky.addColorStop(1, pal.low);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, SURFACE_Y);
  // sun travelling the day, moon rising at dusk
  const sunX = lerp(180, 1120, w.dayFraction);
  const sunY = 250 - Math.sin(w.dayFraction * Math.PI) * 175;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  sunGlow.addColorStop(0, 'rgba(255,236,180,0.95)');
  sunGlow.addColorStop(0.25, 'rgba(255,205,120,0.45)');
  sunGlow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
  if (w.dusk) {
    ctx.fillStyle = 'rgba(245,248,255,0.92)';
    ctx.beginPath(); ctx.arc(150, 78, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.top;
    ctx.beginPath(); ctx.arc(163, 70, 20, 0, Math.PI * 2); ctx.fill();
  }
  drawClouds(ctx, t);
  drawBirds(ctx, t);
  // distant headland and lighthouse
  ctx.fillStyle = mix('#86a8b8', '#3c4a6e', w.dayFraction);
  ctx.beginPath();
  ctx.moveTo(760, SURFACE_Y);
  ctx.quadraticCurveTo(950, 238, 1110, 292);
  ctx.quadraticCurveTo(1210, 318, 1280, 306);
  ctx.lineTo(1280, SURFACE_Y);
  ctx.closePath(); ctx.fill();
  drawLighthouse(ctx, 1152, 292, w.dusk, t);
  // sea
  const sea = ctx.createLinearGradient(0, SURFACE_Y, 0, 800);
  sea.addColorStop(0, pal.sea); sea.addColorStop(1, pal.deep);
  ctx.fillStyle = sea;
  ctx.fillRect(0, SURFACE_Y, 1280, 800 - SURFACE_Y);
  drawLightRays(ctx, sunX, t, w.dusk);
  drawSeabed(ctx, t);
  // ambient fish
  for (const f of w.ambient) {
    drawFish(ctx, f.sp, f.x, f.y + Math.sin(f.phase) * 5, 62 * f.size, f.dir, f.phase * 2.2, 0.82);
  }
  drawPendingFish(ctx, w, t);
  drawSurface(ctx, pal, t);
  drawPier(ctx, w, t);
  drawLineAndBobber(ctx, w, t);
  if (w.hooked) {
    const h = w.hooked;
    const len = clamp(78 + Math.sqrt(h.kg) * 34, 84, 190);
    drawFish(ctx, h.sp, h.x, h.y, len, -1, h.phase * 2.4);
  }
  // particles and rings
  ctx.fillStyle = 'rgba(235,250,255,0.9)';
  for (const p of w.particles) {
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(235,250,255,0.55)';
  for (const r of w.rings) {
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.24, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawClouds(ctx, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const clouds = [[210, 86, 1], [560, 58, 0.7], [880, 110, 1.2], [1180, 64, 0.8]];
  for (const [cx, cy, s] of clouds) {
    const x = ((cx + t * 7 * s) % 1420) - 70;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 26]]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, cy + dy * s, r * s, r * 0.52 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawBirds(ctx, t) {
  ctx.strokeStyle = 'rgba(30,55,70,0.7)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i += 1) {
    const x = ((i * 310 + t * 26) % 1400) - 60;
    const y = 92 + i * 26 + Math.sin(t * 1.3 + i) * 7;
    const flap = Math.sin(t * 7 + i * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 13, y + flap);
    ctx.quadraticCurveTo(x, y - 6, x + 2, y);
    ctx.quadraticCurveTo(x + 8, y - 6, x + 20, y + flap);
    ctx.stroke();
  }
}

function drawLighthouse(ctx, x, baseY, dusk, t) {
  ctx.fillStyle = '#f4ead8';
  ctx.beginPath();
  ctx.moveTo(x - 17, baseY); ctx.lineTo(x - 11, baseY - 96);
  ctx.lineTo(x + 11, baseY - 96); ctx.lineTo(x + 17, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f42';
  ctx.fillRect(x - 14.5, baseY - 72, 29, 17);
  ctx.fillRect(x - 12.5, baseY - 38, 25, 17);
  ctx.fillStyle = '#33414d';
  ctx.fillRect(x - 13, baseY - 112, 26, 17);
  ctx.beginPath();
  ctx.moveTo(x - 16, baseY - 112); ctx.lineTo(x, baseY - 130); ctx.lineTo(x + 16, baseY - 112);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = dusk ? '#ffe9a8' : '#cfe8ef';
  ctx.fillRect(x - 7, baseY - 108, 14, 10);
  if (dusk) {
    const sweep = 0.5 + Math.sin(t * 0.55) * 0.5;
    ctx.fillStyle = 'rgba(255,233,168,0.20)';
    ctx.beginPath();
    ctx.moveTo(x, baseY - 103);
    ctx.lineTo(x - 330, baseY - 60 + sweep * 90);
    ctx.lineTo(x - 330, baseY + 6 + sweep * 90);
    ctx.closePath(); ctx.fill();
  }
}

function drawLightRays(ctx, sunX, t, dusk) {
  if (dusk) return;
  ctx.fillStyle = 'rgba(255,244,200,0.07)';
  for (let i = 0; i < 5; i += 1) {
    const x = sunX - 260 + i * 130 + Math.sin(t * 0.6 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 52, SURFACE_Y);
    ctx.lineTo(x + 150, 800);
    ctx.lineTo(x + 30, 800);
    ctx.closePath(); ctx.fill();
  }
}

function drawSeabed(ctx, t) {
  // sand, rocks, kelp and a lost anchor: the deep has furniture
  ctx.fillStyle = 'rgba(214,192,140,0.85)';
  ctx.beginPath();
  ctx.moveTo(0, 800); ctx.lineTo(0, 762);
  ctx.quadraticCurveTo(340, 728, 680, 756);
  ctx.quadraticCurveTo(1020, 782, 1280, 748);
  ctx.lineTo(1280, 800);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(90,105,112,0.9)';
  for (const [x, y, r] of [[520, 762, 34], [575, 772, 22], [980, 766, 40], [1045, 778, 24], [760, 780, 20]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  for (let i = 0; i < 9; i += 1) {
    const x = 455 + i * 96 + (i % 3) * 18;
    const tall = 92 + (i % 4) * 34;
    ctx.strokeStyle = i % 2 ? 'rgba(46,125,90,0.85)' : 'rgba(64,150,104,0.8)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 772);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.1 + i) * 16, 772 - tall * 0.55,
      x + Math.sin(t * 1.4 + i * 2) * 24, 772 - tall);
    ctx.stroke();
    ctx.fillStyle = 'rgba(92,178,120,0.8)';
    for (let j = 1; j <= 3; j += 1) {
      const ly = 772 - tall * j / 3.4;
      const lx = x + Math.sin(t * 1.2 + i + j) * 14;
      ctx.beginPath(); ctx.ellipse(lx + (j % 2 ? 11 : -11), ly, 13, 5.5, j % 2 ? 0.6 : -0.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  // bubbles
  ctx.strokeStyle = 'rgba(230,250,255,0.5)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 14; i += 1) {
    const x = 470 + ((i * 173) % 760);
    const y = 790 - ((t * (16 + i * 2) + i * 61) % 390);
    ctx.beginPath(); ctx.arc(x + Math.sin(t * 2 + i) * 4, y, 2 + (i % 3), 0, Math.PI * 2); ctx.stroke();
  }
}

function drawPendingFish(ctx, w, t) {
  if ((w.phase !== 'waiting' && w.phase !== 'bite') || !w.pending || !w.bobber) return;
  const b = w.bobber;
  const closeness = w.phase === 'bite' ? 1 : clamp(1 - w.biteIn / 6, 0.15, 0.95);
  const fx = b.x + lerp(190, 34, closeness);
  const fy = b.lureY + Math.sin(t * 3) * 6 + lerp(46, 4, closeness);
  drawFish(ctx, w.pending, fx, fy, 92, -1, t * 7);
  if (w.phase === 'bite') {
    ctx.fillStyle = '#ffd166';
    ctx.strokeStyle = '#7a4a12';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x, SURFACE_Y - 64, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7a2d12';
    ctx.font = '900 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', b.x, SURFACE_Y - 51);
  }
}

function drawSurface(ctx, pal, t) {
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= 1280; x += 32) {
    ctx.lineTo(x, SURFACE_Y + Math.sin(x * 0.02 + t * 2.1) * 3.2);
  }
  ctx.lineTo(1280, SURFACE_Y + 9);
  ctx.lineTo(0, SURFACE_Y + 9);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i += 1) {
    const x = (i * 127 + Math.sin(t + i) * 18 + 1280) % 1280;
    const y = SURFACE_Y + 14 + (i % 5) * 13;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26 + (i % 3) * 12, y); ctx.stroke();
  }
}

function drawPier(ctx, w, t) {
  const deckY = 322;
  // posts into the water
  ctx.fillStyle = '#5d4630';
  for (const x of [36, 150, 264, 378, 452]) ctx.fillRect(x, deckY, 17, 150);
  ctx.fillStyle = 'rgba(40,30,20,0.35)';
  for (const x of [36, 150, 264, 378, 452]) ctx.fillRect(x, SURFACE_Y + 26, 17, 124);
  // deck planks
  for (let x = 0; x < 492; x += 41) {
    ctx.fillStyle = (x / 41) % 2 ? '#8a6844' : '#966f47';
    ctx.fillRect(x, deckY - 13, 39, 15);
  }
  ctx.fillStyle = '#6e5236';
  ctx.fillRect(0, deckY + 2, 492, 9);
  // shop hut with a striped awning: where the day is sold
  ctx.fillStyle = '#7a4a34';
  ctx.fillRect(18, 196, 118, 114);
  ctx.fillStyle = '#5d3826';
  ctx.beginPath();
  ctx.moveTo(8, 200); ctx.lineTo(77, 156); ctx.lineTo(146, 200);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 6; i += 1) {
    ctx.fillStyle = i % 2 ? '#f2e3c2' : '#c94f42';
    ctx.beginPath();
    ctx.moveTo(24 + i * 18, 214); ctx.lineTo(42 + i * 18, 214);
    ctx.lineTo(46 + i * 18, 238); ctx.lineTo(20 + i * 18, 238);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#2c1c12';
  ctx.fillRect(52, 246, 50, 64);
  ctx.fillStyle = w.dusk ? '#ffe9a8' : '#bfe3ea';
  ctx.fillRect(96, 252, 28, 30);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SHOP', 77, 192);
  // spot markers: lantern posts you can stand beside
  SPOTS.forEach((spot, i) => {
    const active = i === w.spot;
    ctx.fillStyle = '#4c3a28';
    ctx.fillRect(spot.x + 34, deckY - 92, 6, 92);
    const lit = w.dusk || active;
    if (lit) {
      const glow = ctx.createRadialGradient(spot.x + 37, deckY - 102, 3, spot.x + 37, deckY - 102, 52);
      glow.addColorStop(0, 'rgba(255,222,150,0.85)');
      glow.addColorStop(1, 'rgba(255,222,150,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(spot.x - 18, deckY - 158, 110, 112);
    }
    ctx.fillStyle = lit ? '#ffd98a' : '#cbb98f';
    ctx.strokeStyle = '#4c3a28';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(spot.x + 37, deckY - 102, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (active) {
      ctx.fillStyle = 'rgba(255,217,138,0.9)';
      ctx.beginPath();
      ctx.moveTo(spot.x - 16, deckY + 16); ctx.lineTo(spot.x + 16, deckY + 16); ctx.lineTo(spot.x, deckY + 30);
      ctx.closePath(); ctx.fill();
    }
  });
  drawAngler(ctx, w, t, deckY);
  // basket of the day's catch beside the angler
  drawBasket(ctx, w, w.spotDef.x - 82, deckY - 4);
}

function drawBasket(ctx, w, x, y) {
  ctx.fillStyle = '#a87c4c';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 30); ctx.lineTo(x + 26, y - 30);
  ctx.lineTo(x + 19, y); ctx.lineTo(x - 19, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 2;
  for (const dy of [-22, -13, -5]) {
    ctx.beginPath(); ctx.moveTo(x - 24, y + dy); ctx.lineTo(x + 24, y + dy); ctx.stroke();
  }
  ctx.beginPath(); ctx.arc(x, y - 30, 25, Math.PI, Math.PI * 2); ctx.stroke();
  w.basket.slice(0, 3).forEach((entry, i) => {
    drawFish(ctx, entry.sp, x - 12 + i * 13, y - 34 - (i % 2) * 5, 44, i % 2 ? -1 : 1, i * 2);
  });
}

function rodTip(w) {
  const x = w.spotDef.x;
  const bend = w.phase === 'charging' ? w.power * 34
    : w.phase === 'reeling' ? w.hooked.tension * 0.42
    : w.phase === 'bite' ? 26 : 6;
  return { x: x + 96 - bend * 0.35, y: 196 + bend, bend };
}

function drawAngler(ctx, w, t, deckY) {
  const x = w.spotDef.x;
  const bob = Math.sin(t * 1.8) * 1.6;
  const lean = w.phase === 'charging' ? -w.power * 9
    : w.phase === 'reeling' ? -8 + Math.sin(t * 5) * 2.5 : 0;
  ctx.save();
  ctx.translate(x + lean, deckY + bob);
  // legs and boots
  ctx.strokeStyle = '#33566b';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-13, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -52); ctx.lineTo(16, -4); ctx.stroke();
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(-24, -8, 19, 8);
  ctx.fillRect(8, -8, 20, 8);
  // coat
  ctx.fillStyle = '#c9553e';
  ctx.beginPath();
  ctx.moveTo(-17, -108);
  ctx.quadraticCurveTo(0, -118, 18, -106);
  ctx.lineTo(15, -46);
  ctx.quadraticCurveTo(0, -38, -16, -46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8432f';
  ctx.fillRect(-16, -62, 32, 7);
  // scarf
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-13, -116, 27, 10);
  ctx.beginPath();
  ctx.moveTo(-12, -108); ctx.lineTo(-26 - Math.sin(t * 3) * 4, -84); ctx.lineTo(-8, -82);
  ctx.closePath(); ctx.fill();
  // head and hat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(2, -128, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c4a5e';
  ctx.beginPath(); ctx.arc(2, -134, 16, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(-17, -136, 40, 6);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(2, -149, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26313a';
  ctx.beginPath(); ctx.arc(10, -127, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(9, -120, 5, 0.2, 1.7); ctx.stroke();
  // arms to the rod grip
  ctx.strokeStyle = '#c9553e';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(8, -100); ctx.lineTo(38, -78); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(4, -92); ctx.lineTo(30, -66); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(39, -77, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // rod, bent by power or tension
  const tip = rodTip(w);
  const gripX = x + lean + 34;
  const gripY = deckY - 72 + bob;
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 22, gripY + 16);
  ctx.quadraticCurveTo(x + 62, 218 + tip.bend * 0.4, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#33414d';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 8, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8d6dd';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 8, 3.5, 0, Math.PI * 2); ctx.fill();
}

function drawLineAndBobber(ctx, w, t) {
  const tip = rodTip(w);
  ctx.strokeStyle = 'rgba(240,248,250,0.85)';
  ctx.lineWidth = 1.7;
  if (w.hooked) {
    const h = w.hooked;
    const sag = clamp(60 - h.tension * 0.55, 2, 60);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + h.x) / 2, Math.max(tip.y, h.y) + sag, h.x + 30, h.y - 6);
    ctx.stroke();
    return;
  }
  if (!w.bobber) {
    // idle lure dangling from the tip
    const lx = tip.x + Math.sin(t * 1.6) * 5;
    const ly = tip.y + 58;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(lx, ly); ctx.stroke();
    drawLure(ctx, lx, ly, t);
    return;
  }
  const b = w.bobber;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) + 26, b.x, b.y);
  ctx.stroke();
  if (w.phase === 'casting') {
    drawLure(ctx, b.x, b.y, t);
    return;
  }
  // bobber riding the surface, lure sinking below it
  const bobY = SURFACE_Y + Math.sin(t * 2.6) * 3 - (w.phase === 'bite' ? 7 : 0);
  ctx.fillStyle = '#e2483d';
  ctx.beginPath(); ctx.arc(b.x, bobY, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(b.x, bobY, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#7a2d12';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(b.x, bobY - 9); ctx.lineTo(b.x, bobY - 20); ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(b.x, bobY - 22, 3.4, 0, Math.PI * 2); ctx.fill();
  const lureY = lerp(SURFACE_Y + 26, b.lureY, b.sunk);
  ctx.strokeStyle = 'rgba(240,248,250,0.5)';
  ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(b.x, bobY + 8); ctx.lineTo(b.x + Math.sin(t * 2) * 4, lureY); ctx.stroke();
  drawLure(ctx, b.x + Math.sin(t * 2) * 4, lureY, t);
}

function drawLure(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 4) * 0.35);
  ctx.fillStyle = '#f2b95e';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c94f42';
  ctx.beginPath(); ctx.ellipse(-3, 0, 4, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#dfe9ec';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(7, 6, 5, 0.4, 2.6); ctx.stroke();
  ctx.restore();
}
