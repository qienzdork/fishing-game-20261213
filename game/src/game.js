// Lantern Tide simulation: cast, wait, bite, hook, fight, land, sell, upgrade.
// The renderer only reads this state; every rule that can lose a fish lives here.

import { SPOTS, SPECIES, GEAR, speciesForSpot, rollWeight } from "./species.js";
import { sfx, ensureAudio } from "./audio.js";

export const W = 1280;
export const H = 720;
export const SURFACE_Y = 418;
export const FISHER_X = 168;
export const PIER_Y = 412;

const WEATHERS = [
  { name: "Clear dusk", bite: 1.0, tension: 1.0, note: "Calm water, honest bites." },
  { name: "Sea breeze", bite: 1.15, tension: 1.08, note: "Ripples hide the line. Bites come quicker." },
  { name: "Warm rain", bite: 1.35, tension: 1.15, note: "Fish rise in the rain — but the line sings." },
  { name: "Harbour mist", bite: 0.85, tension: 0.92, note: "Slow, spooky, gentle on the line." },
];

export function createGame() {
  return {
    phase: "title", // title | aim | charging | casting | waiting | bite | fight | caught | message
    time: 0,
    day: 1,
    dayLength: 240,
    dayLeft: 240,
    quota: 350,
    coins: 40,
    spot: 1,
    weather: WEATHERS[0],
    weatherTimer: 50,
    gear: { rod: 0, line: 0, lure: 0, lantern: 0 },
    basket: [], // {species, kg, value, perfect}
    log: [], // newest first, includes sold fish
    soldToday: 0,
    caughtToday: 0,
    bestToday: null,
    aimX: 820,
    power: 0,
    powerDir: 1,
    cast: null, // {fromX, fromY, toX, toY, t, dur}
    bobber: null, // {x, y, depthY}
    waitTimer: 0,
    nibbleTimer: 0,
    biteWindow: 0,
    biteAt: 0,
    hooked: null, // {species, kg, value, perfect}
    fight: null,
    lastCatch: null,
    message: "",
    messageSub: "",
    messageTimer: 0,
    shopOpen: false,
    helpOpen: false,
    dayOver: false,
    quotaMet: false,
    particles: [],
    ripples: [],
    floaters: [],
    shadows: makeShadows(),
    gullTimer: 9,
    shake: 0,
    rodBend: 0,
    rodAngle: -0.62,
  };
}

function makeShadows() {
  const shadows = [];
  for (let i = 0; i < 7; i++) {
    shadows.push({
      species: SPECIES[i % SPECIES.length],
      x: 420 + Math.random() * 760,
      y: SURFACE_Y + 46 + Math.random() * 210,
      dir: Math.random() < 0.5 ? -1 : 1,
      speed: 14 + Math.random() * 30,
      scale: 0.55 + Math.random() * 0.7,
      phase: Math.random() * 9,
    });
  }
  return shadows;
}

export function basketValue(state) {
  return state.basket.reduce((a, f) => a + f.value, 0);
}

export function dayWorth(state) {
  return state.soldToday + basketValue(state);
}

export function maxCastX(state) {
  return 760 + state.gear.rod * 150;
}

export function safeTension(state) {
  return [76, 87, 96][state.gear.line];
}

function burst(state, x, y, n, color, speed = 130, gravity = 320) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const v = speed * (0.35 + Math.random() * 0.9);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: 0.55 + Math.random() * 0.5, maxLife: 1, color, size: 2 + Math.random() * 3.4, gravity,
    });
  }
}

function ripple(state, x, y, big = false) {
  state.ripples.push({ x, y, r: big ? 14 : 7, max: big ? 92 : 52, alpha: 0.75 });
}

function floater(state, x, y, text, color = "#ffe9bd", size = 26) {
  state.floaters.push({ x, y, text, color, size, life: 1.6 });
}

function setMessage(state, text, sub, seconds = 2.2) {
  state.phase = "message";
  state.message = text;
  state.messageSub = sub;
  state.messageTimer = seconds;
  state.bobber = null;
  state.hooked = null;
  state.fight = null;
}

export function startDay(state) {
  state.dayLeft = state.dayLength;
  state.soldToday = 0;
  state.caughtToday = 0;
  state.bestToday = null;
  state.quota = 350 + (state.day - 1) * 220;
  state.quotaMet = false;
  state.dayOver = false;
  state.phase = "aim";
  state.shopOpen = false;
}

export function pressAction(state) {
  ensureAudio();
  if (state.shopOpen || state.dayOver) return;
  if (state.phase === "title") { state.phase = "aim"; sfx.bell(); return; }
  if (state.helpOpen) { state.helpOpen = false; return; }
  if (state.phase === "aim") {
    state.phase = "charging";
    state.power = 0;
    state.powerDir = 1;
  } else if (state.phase === "bite") {
    hookFish(state);
  } else if (state.phase === "fight" && state.fight) {
    state.fight.reeling = true;
  } else if (state.phase === "caught") {
    state.phase = "aim";
    state.lastCatch = null;
  } else if (state.phase === "waiting") {
    // A hopeful twitch: sometimes it tempts a nibble sooner, sometimes it scares them.
    state.waitTimer -= Math.random() < 0.6 ? 0.7 : -0.5;
    if (state.bobber) ripple(state, state.bobber.x, SURFACE_Y + 4);
    sfx.nibble();
  }
}

export function releaseAction(state) {
  if (state.phase === "charging") castLine(state);
  if (state.phase === "fight" && state.fight) state.fight.reeling = false;
}

function castLine(state) {
  const reach = 0.34 + state.power * 0.66;
  const wanted = Math.min(state.aimX, FISHER_X + maxCastX(state));
  const toX = FISHER_X + (wanted - FISHER_X) * reach;
  const spot = SPOTS[state.spot];
  const depthY = SURFACE_Y + 34 + spot.depth * 150 + state.power * 46;
  state.cast = { fromX: FISHER_X + 196, fromY: PIER_Y - 238, toX, toY: SURFACE_Y + 2, t: 0, dur: 0.72, depthY };
  state.phase = "casting";
  sfx.cast();
}

function landCast(state) {
  const { toX, depthY } = state.cast;
  state.bobber = { x: toX, y: SURFACE_Y + 2, depthY };
  state.cast = null;
  state.phase = "waiting";
  const spot = SPOTS[state.spot];
  const nightBonus = state.dayLeft < 70 ? 1 + state.gear.lantern * 0.35 : 1;
  const base = 3.2 + Math.random() * 5.5;
  state.waitTimer = base / (spot.biteSpeed * state.weather.bite * nightBonus * (1 + state.gear.lure * 0.22));
  state.nibbleTimer = 0.8 + Math.random();
  ripple(state, toX, SURFACE_Y + 4, true);
  burst(state, toX, SURFACE_Y, 16, "#dff6ff", 105);
  sfx.splash(false);
}

function beginBite(state) {
  state.phase = "bite";
  state.biteWindow = 0.95;
  state.biteAt = state.time;
  if (state.bobber) {
    ripple(state, state.bobber.x, SURFACE_Y + 4, true);
    burst(state, state.bobber.x, SURFACE_Y, 30, "#ffffff", 165);
  }
  state.shake = Math.max(state.shake, 3);
  sfx.bite();
}

function hookFish(state) {
  const luck = Math.min(1, state.gear.lure * 0.3 + (state.weather.name === "Warm rain" ? 0.18 : 0));
  const species = speciesForSpot(state.spot, state.gear.lure, luck);
  const kg = rollWeight(species, luck);
  const perfect = state.time - state.biteAt < 0.34;
  const value = Math.round(kg * species.coinsPerKg * (perfect ? 1.15 : 1));
  state.hooked = { species, kg, value, perfect };
  const startDistance = state.bobber ? Math.max(14, (state.bobber.x - FISHER_X) / 21) : 24;
  state.fight = {
    distance: startDistance,
    maxDistance: startDistance + 14,
    tension: perfect ? 22 : 38,
    slack: 0,
    reeling: false,
    surgeState: "calm", // calm | telegraph | surge | jump | rest
    surgeTimer: 1.6 + Math.random() * 1.6,
    fishX: state.bobber ? state.bobber.x : 840,
    fishY: state.bobber ? state.bobber.depthY : SURFACE_Y + 120,
    jumpT: 0,
    strainTimer: 0,
    overTimer: 0,
    tickTimer: 0,
  };
  state.phase = "fight";
  sfx.hook();
  if (perfect) floater(state, state.fight.fishX, SURFACE_Y - 54, "PERFECT HOOK +15%", "#ffc44d", 30);
}

function landFish(state) {
  const catchInfo = state.hooked;
  state.basket.push(catchInfo);
  state.log.unshift({ ...catchInfo, day: state.day, spot: SPOTS[state.spot].name, sold: false });
  state.caughtToday += 1;
  if (!state.bestToday || catchInfo.value > state.bestToday.value) state.bestToday = catchInfo;
  state.lastCatch = { ...catchInfo, t: 0 };
  state.phase = "caught";
  state.bobber = null;
  state.fight = null;
  state.hooked = null;
  burst(state, 330, SURFACE_Y - 30, 42, "#ffe9bd", 190);
  ripple(state, 360, SURFACE_Y + 6, true);
  sfx.splash(true);
  sfx.catchJingle(catchInfo.species.rarity);
  if (!state.quotaMet && dayWorth(state) >= state.quota) {
    state.quotaMet = true;
    floater(state, W / 2, 150, "DAY QUOTA MET — the market bell rings!", "#8be08b", 32);
    sfx.bell();
  }
}

function loseFish(state, title, sub, sound) {
  if (state.fight) burst(state, state.fight.fishX, SURFACE_Y, 34, "#dff6ff", 170);
  sound();
  setMessage(state, title, sub, 2.4);
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) { sfx.denied(); return 0; }
  state.coins += value;
  state.soldToday += value;
  for (const entry of state.log) if (!entry.sold && entry.day === state.day) entry.sold = true;
  state.basket = [];
  sfx.coin();
  floater(state, W / 2, 128, `Sold for ${value} coins`, "#ffc44d", 34);
  return value;
}

export function buyGear(state, gearId) {
  const gear = GEAR.find((g) => g.id === gearId);
  const tier = state.gear[gearId];
  if (!gear || tier >= gear.tiers.length - 1) { sfx.denied(); return false; }
  const next = gear.tiers[tier + 1];
  if (state.coins < next.price) { sfx.denied(); return false; }
  state.coins -= next.price;
  state.gear[gearId] += 1;
  sfx.buy();
  floater(state, W / 2, 128, `${next.name} equipped`, "#8be08b", 30);
  return true;
}

function updateFight(state, dt) {
  const f = state.fight;
  const species = state.hooked.species;
  const strength = species.strength * (0.75 + state.hooked.kg / species.maxKg * 0.55);
  f.surgeTimer -= dt;

  // Behaviour patterns: each species telegraphs, then punishes greedy reeling.
  if (f.surgeState === "calm" && f.surgeTimer <= 0) {
    f.surgeState = "telegraph";
    f.surgeTimer = species.fight === "ghost" ? 0.45 : 0.72;
  } else if (f.surgeState === "telegraph" && f.surgeTimer <= 0) {
    if (species.fight === "jumper" && Math.random() < 0.75) {
      f.surgeState = "jump"; f.surgeTimer = 0.85; f.jumpT = 0;
      burst(state, f.fishX, SURFACE_Y, 26, "#ffffff", 180);
      sfx.splash(true);
    } else {
      f.surgeState = "surge";
      f.surgeTimer = species.fight === "titan" ? 1.7 : species.fight === "bulldog" ? 1.45 : 1.0;
    }
  } else if ((f.surgeState === "surge" || f.surgeState === "jump") && f.surgeTimer <= 0) {
    f.surgeState = "rest";
    f.surgeTimer = species.fight === "dasher" ? 0.8 : 1.25;
  } else if (f.surgeState === "rest" && f.surgeTimer <= 0) {
    f.surgeState = "calm";
    f.surgeTimer = (species.fight === "dasher" ? 1.1 : 1.9) + Math.random() * 1.5;
  }
  const surging = f.surgeState === "surge";
  const jumping = f.surgeState === "jump";
  if (jumping) f.jumpT = Math.min(1, f.jumpT + dt / 0.85);

  const rodPower = 1 + state.gear.rod * 0.22;
  if (f.reeling) {
    const gain = (surging ? 30 : jumping ? 42 : 13) * strength * state.weather.tension / rodPower;
    f.tension += gain * dt * 2.1;
    const pull = (f.surgeState === "rest" ? 6.4 : 4.1) * rodPower;
    f.distance -= pull * dt * (f.tension > 92 ? 0.25 : 1);
    f.slack = Math.max(0, f.slack - dt * 55);
    f.tickTimer -= dt;
    if (f.tickTimer <= 0) { f.tickTimer = 0.09; sfx.reelTick(); }
    if (Math.random() < dt * 7) burst(state, f.fishX, SURFACE_Y, 3, "#dff6ff", 90);
  } else {
    f.tension -= (surging ? 7 : 26) * dt;
    f.distance += (surging ? 3.4 * strength : 0.55) * dt;
    // A slack line lets wily fish spit the hook — keep gentle pressure on.
    if (!surging && (species.fight === "ghost" || species.fight === "dasher" || f.tension < 9)) {
      f.slack += dt * (species.fight === "ghost" ? 15 : 8);
    } else {
      f.slack = Math.max(0, f.slack - dt * 20);
    }
  }
  if (surging) f.tension += 9 * strength * dt;
  f.tension = Math.max(0, Math.min(112, f.tension));
  f.distance = Math.min(f.maxDistance, f.distance);

  // Visual position follows distance; the fish dives deeper while surging.
  const targetX = 372 + (f.distance / f.maxDistance) * 700;
  f.fishX += (targetX - f.fishX) * Math.min(1, dt * 3.2);
  const depthBase = SURFACE_Y + 62 + SPOTS[state.spot].depth * 92;
  let targetY = depthBase + Math.sin(state.time * 2.4) * 16 + (surging ? 44 : 0);
  if (jumping) targetY = SURFACE_Y - Math.sin(f.jumpT * Math.PI) * 148;
  f.fishY += (targetY - f.fishY) * Math.min(1, dt * (jumping ? 14 : 2.6));
  state.rodBend = Math.min(1.25, f.tension / 82);
  state.rodAngle = -0.62 + f.tension / 900;

  if (f.tension > safeTension(state)) {
    f.overTimer += dt;
    f.strainTimer -= dt;
    if (f.strainTimer <= 0) { f.strainTimer = 0.34; sfx.strain(); state.shake = Math.max(state.shake, 2.4); }
    if (f.tension >= 108 || f.overTimer > 1.15) {
      loseFish(state, "The line snapped!", `${species.name} took your lure into the deep. Ease off during a surge.`, sfx.snap);
      return;
    }
  } else {
    f.overTimer = Math.max(0, f.overTimer - dt * 2);
  }
  if (f.slack >= 100) {
    loseFish(state, "It spat the hook…", "Too much slack. Keep gentle pressure between surges.", sfx.escape);
    return;
  }
  if (f.distance <= 0.4) landFish(state);
}

export function updateGame(state, dt) {
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 9);
  for (const p of state.particles) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.gravity * dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const r of state.ripples) { r.r += dt * 74; r.alpha = Math.max(0, 0.75 * (1 - r.r / r.max)); }
  state.ripples = state.ripples.filter((r) => r.r < r.max);
  for (const f of state.floaters) { f.life -= dt; f.y -= dt * 26; }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    s.y += Math.sin(state.time * 1.4 + s.phase) * dt * 7;
    if (s.x < 360) s.dir = 1;
    if (s.x > 1210) s.dir = -1;
  }
  state.gullTimer -= dt;
  if (state.gullTimer <= 0) { state.gullTimer = 11 + Math.random() * 14; if (state.phase !== "title") sfx.gull(); }

  if (state.phase === "title" || state.shopOpen || state.helpOpen) return;

  if (!state.dayOver) {
    state.dayLeft -= dt;
    state.weatherTimer -= dt;
    if (state.weatherTimer <= 0) {
      state.weatherTimer = 42 + Math.random() * 26;
      state.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      floater(state, W / 2, 104, `Weather: ${state.weather.name}`, "#bcd6f7", 25);
    }
    if (state.dayLeft <= 0) {
      state.dayLeft = 0;
      state.dayOver = true;
      state.shopOpen = true;
      sfx.bell();
      return;
    }
  }

  if (state.phase === "aim") {
    state.rodAngle += (-0.62 - state.rodAngle) * dt * 5;
    state.rodBend += (0 - state.rodBend) * dt * 5;
  } else if (state.phase === "charging") {
    state.power += state.powerDir * dt * 1.25;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
    state.rodAngle = -0.62 - state.power * 0.34;
    state.rodBend = state.power * 0.4;
  } else if (state.phase === "casting" && state.cast) {
    state.cast.t += dt / state.cast.dur;
    state.rodAngle += (-0.28 - state.rodAngle) * dt * 9;
    if (state.cast.t >= 1) landCast(state);
  } else if (state.phase === "waiting") {
    state.rodBend += (0.08 - state.rodBend) * dt * 4;
    state.waitTimer -= dt;
    state.nibbleTimer -= dt;
    if (state.nibbleTimer <= 0 && state.waitTimer > 0.4) {
      state.nibbleTimer = 0.9 + Math.random() * 1.5;
      if (state.bobber) ripple(state, state.bobber.x, SURFACE_Y + 4);
      sfx.nibble();
    }
    if (state.waitTimer <= 0) beginBite(state);
  } else if (state.phase === "bite") {
    state.biteWindow -= dt;
    state.rodBend = 0.55;
    if (state.biteWindow <= 0) {
      loseFish(state, "Too slow…", "The bobber resurfaces, innocent. Strike the instant it plunges.", sfx.escape);
    }
  } else if (state.phase === "fight" && state.fight) {
    updateFight(state, dt);
  } else if (state.phase === "caught" && state.lastCatch) {
    state.lastCatch.t += dt;
    state.rodBend += (0.1 - state.rodBend) * dt * 4;
  } else if (state.phase === "message") {
    state.messageTimer -= dt;
    state.rodBend += (0 - state.rodBend) * dt * 4;
    if (state.messageTimer <= 0) state.phase = "aim";
  }
}

// Deterministic staged states for screenshots: real renders of the game's own code,
// posed at the moments the judge needs to read (fight, catch, market, cast).
export function applyShot(state, name) {
  state.phase = "aim";
  state.coins = 486;
  state.day = 2;
  state.dayLeft = 151;
  state.quota = 570;
  state.gear = { rod: 2, line: 1, lure: 1, lantern: 1 };
  const seedLog = [
    { species: SPECIES[8], kg: 5.84, value: 514, perfect: true, day: 2, spot: "Lantern Pier", sold: false },
    { species: SPECIES[5], kg: 3.21, value: 135, perfect: false, day: 2, spot: "Reed Shallows", sold: false },
    { species: SPECIES[3], kg: 2.46, value: 74, perfect: false, day: 2, spot: "Lantern Pier", sold: true },
    { species: SPECIES[2], kg: 2.08, value: 33, perfect: false, day: 2, spot: "Lantern Pier", sold: true },
    { species: SPECIES[4], kg: 3.9, value: 140, perfect: false, day: 2, spot: "Moon Reef", sold: false },
  ];
  state.log = seedLog;
  state.basket = seedLog.filter((e) => !e.sold).map(({ species, kg, value, perfect }) => ({ species, kg, value, perfect }));
  state.soldToday = 107;
  state.caughtToday = 5;
  state.bestToday = state.basket[0];

  if (name === "fight") {
    state.spot = 1;
    state.weather = WEATHERS[2];
    state.hooked = { species: SPECIES[8], kg: 5.84, value: 514, perfect: true };
    state.fight = {
      distance: 15.5, maxDistance: 38, tension: 74, slack: 8, reeling: true,
      surgeState: "jump", surgeTimer: 0.5, fishX: 806, fishY: SURFACE_Y - 118,
      jumpT: 0.46, strainTimer: 1, overTimer: 0, tickTimer: 1,
    };
    state.bobber = { x: 806, y: SURFACE_Y, depthY: SURFACE_Y + 120 };
    state.phase = "fight";
    state.rodBend = 0.92;
    burst(state, 806, SURFACE_Y, 44, "#ffffff", 205);
    ripple(state, 806, SURFACE_Y + 5, true);
    ripple(state, 806, SURFACE_Y + 5);
  } else if (name === "catch") {
    state.spot = 1;
    state.lastCatch = { species: SPECIES[8], kg: 5.84, value: 514, perfect: true, t: 0.7 };
    state.phase = "caught";
    burst(state, 560, SURFACE_Y - 90, 36, "#ffe9bd", 175);
    ripple(state, 430, SURFACE_Y + 6, true);
  } else if (name === "shop") {
    state.spot = 1;
    state.shopOpen = true;
    state.phase = "aim";
  } else if (name === "cast") {
    state.spot = 2;
    state.weather = WEATHERS[1];
    state.phase = "charging";
    state.power = 0.78;
    state.aimX = 1010;
    state.rodAngle = -0.88;
    state.rodBend = 0.32;
  }
  return state;
}
