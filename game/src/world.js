// Moonwake Angler world: the cast, the bite, the fight and the day.
// Rendering reads this state; nothing here touches the canvas.
import { SPECIES, SPOTS, UPGRADES, DAY_SECONDS, DAY_GOAL, SURFACE_Y } from './data.js';
import { clamp, lerp } from './random.js';

export class World {
  constructor(rng, sound) {
    this.rng = rng;
    this.sound = sound;
    this.phase = 'title';
    this.time = 0;
    this.day = 1;
    this.dayLeft = DAY_SECONDS;
    this.goal = DAY_GOAL;
    this.coins = 0;
    this.dayCoins = 0;
    this.catches = 0;
    this.spot = 1;
    this.gear = { rod: 0, line: 0, lure: 0, lantern: 0 };
    this.log = new Map();          // species id -> {count, bestKg}
    this.basket = [];              // today's catches, newest first
    this.shopOpen = false;
    this.message = 'Hold Space to charge your first cast.';
    this.toast = null;
    this.power = 0;
    this.powerDir = 1;
    this.bobber = null;            // {x, y, vx, vy, depth, lureY}
    this.biteIn = 0;
    this.biteWindow = 0;
    this.pending = null;           // species coming to look
    this.hooked = null;            // the fight in progress
    this.lastCatch = null;
    this.particles = [];
    this.rings = [];
    this.ambient = [];
    for (let i = 0; i < 15; i += 1) this.ambient.push(this.spawnAmbient(true));
  }

  spawnAmbient(anywhere = false) {
    const sp = this.rng.pick(SPECIES.slice(0, 8));
    const dir = this.rng.chance(0.5) ? 1 : -1;
    return {
      sp, dir,
      x: anywhere ? this.rng.range(420, 1240) : (dir > 0 ? 400 : 1260),
      y: SURFACE_Y + 50 + this.rng.range(sp.depth[0], sp.depth[1]) * 330,
      speed: this.rng.range(14, 42),
      size: this.rng.range(0.55, 1.15),
      phase: this.rng.range(0, Math.PI * 2),
    };
  }

  get spotDef() { return SPOTS[this.spot]; }
  get dayFraction() { return 1 - this.dayLeft / DAY_SECONDS; } // 0 dawn -> 1 dusk
  get dusk() { return this.dayFraction > 0.72; }

  setSpot(i) {
    if (this.phase !== 'ready' && this.phase !== 'title') return;
    this.spot = clamp(i, 0, SPOTS.length - 1);
    this.message = `${this.spotDef.name} — ${this.spotDef.blurb}`;
  }

  startDay() {
    this.phase = 'ready';
    this.dayLeft = DAY_SECONDS;
    this.dayCoins = 0;
    this.basket = [];
    this.bobber = null;
    this.hooked = null;
    this.shopOpen = false;
    this.message = `Day ${this.day}: earn ${this.goal} coins of fish before dusk.`;
  }

  // --- input edges -------------------------------------------------------
  press() {
    this.sound.wake();
    if (this.shopOpen) return;
    if (this.phase === 'title') { this.startDay(); return; }
    if (this.phase === 'dayend') {
      this.day += 1;
      this.goal = Math.round(DAY_GOAL * (1 + (this.day - 1) * 0.35));
      this.startDay();
      return;
    }
    if (this.phase === 'caught') { this.phase = 'ready'; this.lastCatch = null; return; }
    if (this.phase === 'ready') {
      this.phase = 'charging';
      this.power = 0;
      this.powerDir = 1;
      return;
    }
    if (this.phase === 'bite') { this.hookFish(); return; }
    if (this.phase === 'waiting') {
      // Reel in empty: a wasted cast, but sometimes the spot is wrong.
      this.phase = 'ready';
      this.bobber = null;
      this.message = 'Reeled in empty. Watch the shadows before you cast.';
    }
  }

  release() {
    if (this.phase !== 'charging') return;
    const [lo, hi] = this.spotDef.cast;
    const reach = clamp(lo + this.power * (hi - lo) + this.gear.rod * 0.045, 0, 1);
    const tx = lerp(455, 1175, reach);
    const sx = this.spotDef.x + 78;
    const sy = 228;
    const flight = 0.85 + this.power * 0.45;
    this.bobber = {
      x: sx, y: sy, t: 0, flight, sx, sy, tx, ty: SURFACE_Y + 4,
      depth: reach, lureY: SURFACE_Y + 55 + reach * 315, sunk: 0,
    };
    this.phase = 'casting';
    this.sound.cast();
    this.message = reach > 0.72 ? 'A long cast into the deep…' : 'The bobber settles. Wait for it…';
  }

  pickSpecies(depth) {
    const weights = SPECIES.map((sp) => {
      if (!sp.spots.includes(this.spot)) return 0;
      const mid = (sp.depth[0] + sp.depth[1]) / 2;
      const depthFit = Math.max(0.06, 1 - Math.abs(depth - mid) * 1.9);
      let w = sp.bite * depthFit;
      const rareBoost = 1 + this.gear.lure * 0.55;
      if (sp.rarity === 'rare' || sp.rarity === 'epic' || sp.rarity === 'legendary') w *= rareBoost;
      if (this.dusk && (sp.id === 'eel' || sp.id === 'leviathan' || sp.id === 'catfish')) {
        w *= 1.6 + this.gear.lantern * 1.5;
      }
      if (this.dayFraction < 0.18 && (sp.id === 'trout' || sp.id === 'koi')) w *= 1.5; // dawn risers
      return w;
    });
    let total = weights.reduce((a, b) => a + b, 0);
    let roll = this.rng.next() * total;
    for (let i = 0; i < SPECIES.length; i += 1) {
      roll -= weights[i];
      if (roll <= 0) return SPECIES[i];
    }
    return SPECIES[0];
  }

  beginWait() {
    this.phase = 'waiting';
    this.pending = this.pickSpecies(this.bobber.depth);
    const lureSpeed = 1 - this.gear.lure * 0.13;
    const duskSlow = this.dusk && this.gear.lantern === 0 ? 1.35 : 1;
    this.biteIn = this.rng.range(2.2, 5.2) * lureSpeed * duskSlow
      / Math.max(0.35, this.pending.bite);
    this.nibbled = false;
  }

  hookFish() {
    const sp = this.pending;
    this.phase = 'reeling';
    this.hooked = {
      sp,
      x: this.bobber.x, y: this.bobber.lureY,
      progress: 0.04, tension: 46,
      snap: 0, slack: 0,
      runIn: this.rng.range(1.2, 2.4), running: 0,
      phase: this.rng.range(0, 6),
      kg: this.rng.range(sp.kg[0], sp.kg[1]),
    };
    this.sound.hook();
    this.splash(this.bobber.x, SURFACE_Y, 16);
    this.message = `Hooked! Hold to reel, ease off when the line screams.`;
  }

  landFish() {
    const h = this.hooked;
    const sizeBonus = 1 + (h.kg - h.sp.kg[0]) / Math.max(0.01, h.sp.kg[1] - h.sp.kg[0]) * 0.6;
    const value = Math.round(h.sp.value * sizeBonus);
    const entry = { sp: h.sp, kg: h.kg, value };
    this.lastCatch = entry;
    this.basket.unshift(entry);
    this.catches += 1;
    this.coins += value;
    this.dayCoins += value;
    const prev = this.log.get(h.sp.id) || { count: 0, bestKg: 0 };
    prev.count += 1;
    prev.bestKg = Math.max(prev.bestKg, h.kg);
    this.log.set(h.sp.id, prev);
    this.hooked = null;
    this.bobber = null;
    this.phase = 'caught';
    const rare = ['rare', 'epic', 'legendary'].includes(h.sp.rarity);
    this.sound.catchFish(rare);
    this.sound.coin();
    this.splash(this.spotDef.x + 120, SURFACE_Y, 26);
    this.message = `${h.sp.name} landed — ${h.kg.toFixed(2)} kg, worth ${value} coins.`;
  }

  loseFish(why) {
    if (why === 'snap') { this.sound.snap(); this.message = 'The line snapped! Ease off in the red.'; }
    else { this.sound.escape(); this.message = 'It shook the hook. Keep some tension on.'; }
    this.hooked = null;
    this.bobber = null;
    this.phase = 'ready';
  }

  splash(x, y, n = 12) {
    for (let i = 0; i < n; i += 1) {
      this.particles.push({
        x, y, vx: this.rng.range(-70, 70), vy: this.rng.range(-190, -40),
        life: this.rng.range(0.35, 0.8), r: this.rng.range(1.6, 3.6),
      });
    }
    this.rings.push({ x, y: SURFACE_Y + 5, r: 6, life: 1 });
  }

  toggleShop() {
    if (this.phase === 'title' || this.phase === 'dayend') return;
    this.shopOpen = !this.shopOpen;
    if (this.shopOpen) this.sound.wake();
  }

  buy(index) {
    const up = UPGRADES[index];
    if (!up) return;
    const level = this.gear[up.id];
    if (level >= up.max) { this.toast = `${up.name} is already the best on the pier.`; return; }
    const cost = up.cost[level];
    if (this.coins < cost) { this.toast = `Need ${cost} coins for ${up.name}.`; return; }
    this.coins -= cost;
    this.gear[up.id] += 1;
    this.sound.buy();
    this.toast = `${up.name} level ${this.gear[up.id]} — ${up.blurb}`;
  }

  // --- per-frame update ----------------------------------------------------
  update(dt, held) {
    this.time += dt;
    for (const f of this.ambient) {
      f.x += f.dir * f.speed * dt;
      f.phase += dt * 3;
      if (f.x < 390 || f.x > 1285) Object.assign(f, this.spawnAmbient());
    }
    this.particles = this.particles.filter((p) => {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
      return p.life > 0;
    });
    this.rings = this.rings.filter((r) => { r.life -= dt * 0.8; r.r += 46 * dt; return r.life > 0; });
    if (this.shopOpen || this.phase === 'title' || this.phase === 'dayend') return;

    if (this.phase !== 'caught') {
      this.dayLeft -= dt;
      if (this.dayLeft <= 0) {
        this.dayLeft = 0;
        if (this.phase === 'ready' || this.phase === 'charging') { this.endDay(); return; }
      }
    }

    if (this.phase === 'charging') {
      this.power += this.powerDir * dt * 0.95;
      if (this.power >= 1) { this.power = 1; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    } else if (this.phase === 'casting') {
      const b = this.bobber;
      b.t += dt / b.flight;
      const t = clamp(b.t, 0, 1);
      b.x = lerp(b.sx, b.tx, t);
      b.y = lerp(b.sy, b.ty, t) - Math.sin(t * Math.PI) * (120 + this.power * 90);
      if (b.t >= 1) {
        b.x = b.tx; b.y = b.ty;
        this.sound.splash();
        this.splash(b.x, SURFACE_Y, 10);
        this.beginWait();
      }
    } else if (this.phase === 'waiting') {
      const b = this.bobber;
      b.sunk = clamp(b.sunk + dt * 0.7, 0, 1);
      this.biteIn -= dt;
      if (!this.nibbled && this.biteIn < 0.9) {
        this.nibbled = true;
        this.sound.nibble();
        this.rings.push({ x: b.x, y: SURFACE_Y + 5, r: 4, life: 0.8 });
      }
      if (this.biteIn <= 0) {
        this.phase = 'bite';
        this.biteWindow = this.pending.rarity === 'legendary' ? 0.62 : 0.88;
        this.sound.bite();
        this.splash(b.x, SURFACE_Y, 8);
        this.message = 'BITE! Press now!';
      }
    } else if (this.phase === 'bite') {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) {
        this.phase = 'ready';
        this.bobber = null;
        this.message = 'Too slow — it took the bait and left.';
        this.sound.escape();
      }
    } else if (this.phase === 'reeling') {
      this.updateFight(dt, held);
    }
  }

  updateFight(dt, held) {
    const h = this.hooked;
    const sp = h.sp;
    h.phase += dt * (4 + sp.fight * 3);
    h.runIn -= dt;
    if (h.runIn <= 0 && h.running <= 0) {
      h.running = this.rng.range(0.7, 1.5) * (0.6 + sp.fight * 0.5);
      h.runIn = this.rng.range(1.6, 3.2);
      this.message = `${sp.name} runs! Ease the line…`;
    }
    const running = h.running > 0;
    if (running) h.running -= dt;

    const safeHi = 74 + this.gear.line * 5;
    if (held) {
      h.tension += dt * (30 + sp.fight * 16 + (running ? 34 : 0));
      const inGreen = h.tension >= 32 && h.tension <= safeHi;
      h.progress += dt * (inGreen ? 0.16 : 0.075) / (0.55 + sp.fight * 0.55);
      if (this.rng.chance(dt * 14)) this.sound.reelClick();
    } else {
      h.tension -= dt * 52;
      if (running) h.progress -= dt * 0.018 * sp.fight;
    }
    if (running && !held) h.tension += dt * 10 * sp.fight;
    h.tension = clamp(h.tension, 0, 100);
    h.progress = clamp(h.progress, 0, 1);

    if (h.tension > 90) h.snap += dt * (1 - this.gear.line * 0.18);
    else h.snap = Math.max(0, h.snap - dt * 1.6);
    if (h.tension < 13) h.slack += dt;
    else h.slack = Math.max(0, h.slack - dt * 1.8);

    const homeX = this.spotDef.x + 118;
    h.x = lerp(this.bobber.x, homeX, h.progress) + Math.sin(h.phase * 1.7) * 14 * (running ? 1.6 : 1);
    h.y = lerp(this.bobber.lureY, SURFACE_Y + 46, h.progress * h.progress)
      + Math.sin(h.phase * 2.3) * 10;
    if (h.progress > 0.82 && this.rng.chance(dt * 6)) this.splash(h.x, SURFACE_Y, 5);

    if (h.snap > 0.55) this.loseFish('snap');
    else if (h.slack > 1.15) this.loseFish('slack');
    else if (h.progress >= 1) this.landFish();
  }

  endDay() {
    this.phase = 'dayend';
    this.bobber = null;
    this.hooked = null;
    const won = this.dayCoins >= this.goal;
    this.sound.dayEnd(won);
    this.message = won
      ? `Dusk. The basket paid ${this.dayCoins} coins — a fine day.`
      : `Dusk. ${this.dayCoins} of ${this.goal} coins — the fish keep the rest.`;
  }

  get dayWon() { return this.dayCoins >= this.goal; }
  get speciesSeen() { return this.log.size; }
}
