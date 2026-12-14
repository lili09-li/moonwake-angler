// Moonwake Angler boot: canvas, input and the frame loop.
// ?seed=42 replays a day; ?shot=cover|bite|shop|dusk stages screenshots.
import { World } from './world.js';
import { SoundBank } from './audio.js';
import { drawScene } from './render.js';
import { drawHud, regions } from './hud.js';
import { SPECIES, SURFACE_Y } from './data.js';
import { makeRng, seedFromUrl } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new SoundBank();
const world = new World(makeRng(seedFromUrl()), sound);

const held = { space: false, mouse: false, touch: false };
const isHeld = () => held.space || held.mouse || held.touch;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1280,
    y: (event.clientY - rect.top) / rect.height * 800,
  };
}

function regionAt(x, y) {
  return [...regions].reverse().find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
}

canvas.addEventListener('pointerdown', (event) => {
  sound.wake();
  const p = canvasPoint(event);
  const hit = regionAt(p.x, p.y);
  if (hit) {
    if (hit.id === 'shop') world.toggleShop();
    else if (hit.id === 'spot') world.setSpot(hit.index);
    else if (hit.id === 'buy') world.buy(hit.index);
    else if (hit.id === 'start' || hit.id === 'continue') world.press();
    return;
  }
  if (world.shopOpen) return;
  held.mouse = true;
  world.press();
});
window.addEventListener('pointerup', () => {
  if (held.mouse) { held.mouse = false; world.release(); }
});

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === ' ' || key === 'enter') {
    event.preventDefault();
    held.space = true;
    world.press();
  } else if (key >= '1' && key <= '3') world.setSpot(Number(key) - 1);
  else if (key === 'b' || key === 'tab') { event.preventDefault(); world.toggleShop(); }
  else if (key === 'm') { sound.muted = !sound.muted; world.toast = sound.muted ? 'Sound off.' : 'Sound on.'; }
  else if (key === 'escape' && world.shopOpen) world.toggleShop();
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ' || event.key === 'Enter') {
    held.space = false;
    world.release();
  }
});

const actionBtn = document.getElementById('actionBtn');
actionBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); held.touch = true; world.press(); });
actionBtn.addEventListener('pointerup', () => { held.touch = false; world.release(); });
document.getElementById('spotBtn').addEventListener('click', () => world.setSpot((world.spot + 1) % 3));
document.getElementById('shopBtn').addEventListener('click', () => world.toggleShop());

// --- screenshot staging: real game states, posed for the camera ----------
function stageCatch(id, kg, value) {
  const sp = SPECIES.find((s) => s.id === id);
  world.basket.push({ sp, kg, value });
  world.log.set(id, { count: 1, bestKg: kg });
}
function stageShot(name) {
  world.startDay();
  world.spot = 1;
  if (name === 'cover') {
    world.dayLeft = 112;
    world.coins = 248; world.dayCoins = 196; world.catches = 5;
    stageCatch('perch', 0.8, 11); stageCatch('trout', 1.4, 31);
    stageCatch('dace', 0.5, 14); stageCatch('koi', 2.1, 82);
    world.basket.reverse();
    world.phase = 'reeling';
    world.bobber = { x: 880, y: SURFACE_Y, depth: 0.62, lureY: 585, sunk: 1 };
    const koi = SPECIES.find((s) => s.id === 'koi');
    world.hooked = { sp: koi, x: 742, y: 512, progress: 0.42, tension: 63,
      snap: 0, slack: 0, runIn: 2, running: 0, phase: 1.4, kg: 2.1 };
    world.message = 'Moon Koi on the line — keep her in the green.';
  } else if (name === 'bite') {
    world.dayLeft = 148;
    world.coins = 37; world.dayCoins = 37; world.catches = 2;
    stageCatch('perch', 0.7, 10); stageCatch('minnow', 0.15, 5);
    world.basket.reverse();
    world.spot = 0;
    world.phase = 'bite';
    world.pending = SPECIES.find((s) => s.id === 'trout');
    world.bobber = { x: 760, y: SURFACE_Y, depth: 0.42, lureY: 505, sunk: 1 };
    world.biteWindow = 0.8;
  } else if (name === 'shop') {
    world.dayLeft = 86;
    world.coins = 214; world.dayCoins = 271; world.catches = 7;
    world.gear = { rod: 1, line: 1, lure: 0, lantern: 0 };
    for (const [id, kg, v] of [['minnow', 0.18, 5], ['perch', 0.9, 13], ['dace', 0.6, 16],
      ['trout', 1.7, 38], ['pike', 2.8, 52], ['koi', 1.9, 76]]) stageCatch(id, kg, v);
    world.basket.reverse();
    world.shopOpen = true;
    world.toast = 'The basket is paying for better gear.';
  } else if (name === 'dusk') {
    world.dayLeft = 24;
    world.coins = 426; world.dayCoins = 323; world.catches = 9;
    world.spot = 2;
    world.gear = { rod: 2, line: 2, lure: 1, lantern: 1 };
    stageCatch('catfish', 4.6, 118); stageCatch('eel', 0.9, 122); stageCatch('koi', 2.4, 92);
    world.basket.reverse();
    world.phase = 'reeling';
    world.bobber = { x: 1010, y: SURFACE_Y, depth: 0.85, lureY: 625, sunk: 1 };
    const lev = SPECIES.find((s) => s.id === 'leviathan');
    world.hooked = { sp: lev, x: 838, y: 548, progress: 0.3, tension: 84,
      snap: 0.12, slack: 0, runIn: 2.4, running: 0.9, phase: 2.2, kg: 13.5 };
    world.message = 'Lantern Leviathan runs! Ease the line…';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) { document.body.classList.add('shot'); stageShot(shot); }

let last = performance.now();
let frames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) world.update(dt, isHeld());
  else world.time += dt; // staged scenes still breathe: waves, wag, lanterns
  drawScene(ctx, world);
  drawHud(ctx, world);
  frames += 1;
  if (frames === 12) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for smoke tests: drive the real state machine headlessly.
window.__game = { world, sound };
