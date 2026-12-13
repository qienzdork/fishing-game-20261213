// Lantern Tide renderer: dusk sky, lantern pier, cross-section water so the fish,
// the line and the fight all read in a single frame. Reads state, never changes it.

import { SPOTS, RARITY_NAMES, RARITY_COLORS } from "./species.js";
import { W, H, SURFACE_Y, FISHER_X, PIER_Y, basketValue, dayWorth, safeTension, maxCastX } from "./game.js";
import { drawFish, drawFisher } from "./fish-art.js";
import { drawShop } from "./shop.js";

function panel(ctx, x, y, w, h, fill, r = 12) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = "left", weight = "bold") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function shadowText(ctx, str, x, y, size, color, align = "center") {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.75)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  text(ctx, str, x, y, size, color, align);
  ctx.restore();
}

function lerp(a, b, t) { return a + (b - a) * t; }

function drawSky(ctx, state) {
  const spot = SPOTS[state.spot];
  const dayFrac = 1 - state.dayLeft / state.dayLength;
  const grad = ctx.createLinearGradient(0, 0, 0, SURFACE_Y);
  grad.addColorStop(0, spot.sky[2]);
  grad.addColorStop(0.55, spot.sky[1]);
  grad.addColorStop(1, spot.sky[0]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);

  // Stars fade in as the day burns down.
  if (dayFrac > 0.35) {
    ctx.fillStyle = `rgba(255,248,220,${(dayFrac - 0.35) * 1.1})`;
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % W;
      const y = (i * 97) % 240;
      const tw = 0.6 + 0.4 * Math.sin(state.time * 2 + i);
      ctx.globalAlpha = tw;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
  }

  // Sun sinking to the horizon, moon rising opposite.
  const sunX = lerp(980, 760, dayFrac);
  const sunY = lerp(120, SURFACE_Y - 26, Math.pow(dayFrac, 1.25));
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 150);
  sunGlow.addColorStop(0, "rgba(255,214,140,0.9)");
  sunGlow.addColorStop(0.35, "rgba(255,160,90,0.35)");
  sunGlow.addColorStop(1, "rgba(255,140,80,0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = "#ffe3a8";
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  const moonX = lerp(240, 420, dayFrac);
  const moonY = lerp(210, 84, dayFrac);
  ctx.fillStyle = "rgba(244,248,255,0.92)";
  ctx.beginPath(); ctx.arc(moonX, moonY, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = spot.sky[1];
  ctx.globalAlpha = 0.82;
  ctx.beginPath(); ctx.arc(moonX + 11, moonY - 6, 19, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  // Clouds drifting with the weather.
  ctx.fillStyle = "rgba(255,220,200,0.32)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + state.time * (6 + i * 2)) % (W + 260)) - 130;
    const cy = 52 + (i % 3) * 46;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -12, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Mountain silhouettes and a far lantern boat.
  ctx.fillStyle = "rgba(58,38,92,0.75)";
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  const peaks = [[0, 330], [180, 258], [340, 322], [520, 238], [700, 318], [900, 252], [1080, 326], [1280, 272], [1280, SURFACE_Y]];
  for (const [x, y] of peaks) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(38,26,70,0.9)";
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  const hills = [[0, 372], [240, 318], [470, 376], [760, 322], [1010, 380], [1280, 336], [1280, SURFACE_Y]];
  for (const [x, y] of hills) ctx.lineTo(x, y);
  ctx.closePath(); ctx.fill();

  const boatX = 1050 + Math.sin(state.time * 0.22) * 26;
  const boatY = SURFACE_Y - 12 + Math.sin(state.time * 1.3) * 2.5;
  ctx.fillStyle = "#241a42";
  ctx.beginPath();
  ctx.moveTo(boatX - 44, boatY); ctx.lineTo(boatX + 44, boatY); ctx.lineTo(boatX + 30, boatY + 13); ctx.lineTo(boatX - 30, boatY + 13);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(boatX - 2, boatY - 44, 4, 44);
  ctx.fillStyle = "rgba(255,233,189,0.9)";
  ctx.beginPath();
  ctx.moveTo(boatX + 3, boatY - 42); ctx.lineTo(boatX + 3, boatY - 4); ctx.lineTo(boatX + 30, boatY - 4);
  ctx.closePath(); ctx.fill();
  const boatGlow = ctx.createRadialGradient(boatX - 22, boatY - 16, 2, boatX - 22, boatY - 16, 34);
  boatGlow.addColorStop(0, "rgba(255,196,96,0.85)");
  boatGlow.addColorStop(1, "rgba(255,196,96,0)");
  ctx.fillStyle = boatGlow;
  ctx.beginPath(); ctx.arc(boatX - 22, boatY - 16, 34, 0, Math.PI * 2); ctx.fill();

  // Gulls.
  ctx.strokeStyle = "rgba(30,22,54,0.8)";
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const gx = ((i * 331 + state.time * 24) % (W + 120)) - 60;
    const gy = 96 + i * 34 + Math.sin(state.time * 2 + i * 2) * 7;
    const flap = Math.sin(state.time * 7 + i * 1.7) * 6;
    ctx.beginPath();
    ctx.moveTo(gx - 13, gy + flap);
    ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 13, gy + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, state) {
  const spot = SPOTS[state.spot];
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  grad.addColorStop(0, spot.water[0]);
  grad.addColorStop(0.45, spot.water[1]);
  grad.addColorStop(1, spot.water[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // Sun glitter path on the surface.
  ctx.fillStyle = "rgba(255,214,140,0.16)";
  ctx.beginPath();
  ctx.moveTo(700, SURFACE_Y);
  ctx.lineTo(900, SURFACE_Y);
  ctx.lineTo(1010, H);
  ctx.lineTo(560, H);
  ctx.closePath(); ctx.fill();

  // Light rays slanting into the deep.
  ctx.fillStyle = "rgba(190,235,255,0.07)";
  for (let i = 0; i < 5; i++) {
    const x = 430 + i * 180 + Math.sin(state.time * 0.5 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 54, SURFACE_Y);
    ctx.lineTo(x + 150, H);
    ctx.lineTo(x + 40, H);
    ctx.closePath(); ctx.fill();
  }

  // Sandy floor, rocks, kelp and reeds.
  ctx.fillStyle = "rgba(20,42,64,0.85)";
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.quadraticCurveTo(340, H - 44, 680, H - 22);
  ctx.quadraticCurveTo(1020, H - 2, W, H - 30);
  ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(46,66,88,0.95)";
  for (const [x, y, r] of [[520, 692, 34], [880, 700, 44], [1140, 688, 30], [700, 706, 26]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "rgba(64,160,120,0.75)";
  ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = 330 + i * 38 + (i % 4) * 7;
    const hgt = 44 + (i % 5) * 17;
    const sway = Math.sin(state.time * 1.5 + i * 1.3) * 9;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x, H - 8);
    ctx.quadraticCurveTo(x + sway * 0.4, H - hgt * 0.6, x + sway, H - hgt);
    ctx.stroke();
  }
  // Bubbles rising.
  ctx.fillStyle = "rgba(220,245,255,0.5)";
  for (let i = 0; i < 22; i++) {
    const bx = 380 + ((i * 149) % 850);
    const by = H - ((state.time * (16 + (i % 5) * 6) + i * 67) % 250);
    ctx.beginPath(); ctx.arc(bx + Math.sin(state.time * 3 + i) * 4, by, 1.8 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }

  // Ambient fish shadows cruising the cross-section.
  for (const s of state.shadows) {
    drawFish(ctx, s.species, s.x, s.y, s.scale, {
      flip: s.dir > 0, silhouette: true, t: state.time + s.phase, alpha: 0.8,
    });
  }

  // Surface wavelets.
  ctx.strokeStyle = "rgba(235,250,255,0.55)";
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = SURFACE_Y + 2 + row * 9 + Math.sin(x * 0.035 + state.time * 2.6 + row * 1.7) * 2.6;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.globalAlpha = 0.75 - row * 0.2;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Ripples left by bobbers, bites and leaps.
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(240,252,255,${r.alpha})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
  }

  if (state.weather.name === "Warm rain") {
    ctx.strokeStyle = "rgba(200,230,255,0.4)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = (i * 97 + state.time * 260) % W;
      const y = (i * 61 + state.time * 620) % H;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
  }
  if (state.weather.name === "Harbour mist") {
    ctx.fillStyle = "rgba(220,230,245,0.13)";
    for (let i = 0; i < 4; i++) {
      const y = SURFACE_Y - 34 + i * 30 + Math.sin(state.time * 0.4 + i) * 6;
      ctx.beginPath(); ctx.ellipse(W / 2, y, W * 0.62, 26, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawPier(ctx, state) {
  // Lantern string from a tall post over the pier.
  ctx.strokeStyle = "#2c1e3e";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(52, PIER_Y); ctx.lineTo(52, 168); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(316, PIER_Y + 4); ctx.lineTo(316, 226); ctx.stroke();
  ctx.strokeStyle = "rgba(30,20,48,0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(52, 172);
  ctx.quadraticCurveTo(184, 228, 316, 230);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const t = 0.12 + i * 0.19;
    const x = lerp(lerp(52, 184, t), lerp(184, 316, t), t);
    const y = lerp(lerp(172, 228, t), lerp(228, 230, t), t);
    const sway = Math.sin(state.time * 1.8 + i * 1.4) * 3;
    const glow = ctx.createRadialGradient(x + sway, y + 17, 2, x + sway, y + 17, 40);
    glow.addColorStop(0, "rgba(255,196,96,0.6)");
    glow.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + sway, y + 17, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i % 2 ? "#ff9e7a" : "#ffca7a";
    ctx.beginPath(); ctx.ellipse(x + sway, y + 17, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7d2230";
    ctx.fillRect(x + sway - 7, y + 1, 14, 4);
    ctx.fillRect(x + sway - 7, y + 29, 14, 4);
  }

  // Planks, posts into the water, crates and the catch bucket.
  ctx.fillStyle = "#4a3049";
  for (const px of [36, 150, 268]) ctx.fillRect(px, PIER_Y, 15, 150);
  ctx.fillStyle = "rgba(20,30,54,0.35)";
  for (const px of [36, 150, 268]) ctx.fillRect(px, SURFACE_Y + 26, 15, 124);
  const plank = ctx.createLinearGradient(0, PIER_Y - 12, 0, PIER_Y + 14);
  plank.addColorStop(0, "#8a5a44");
  plank.addColorStop(1, "#5e3a30");
  ctx.fillStyle = plank;
  ctx.beginPath(); ctx.roundRect(6, PIER_Y - 12, 330, 24, 5); ctx.fill();
  ctx.strokeStyle = "rgba(46,26,22,0.7)";
  ctx.lineWidth = 2;
  for (let x = 34; x < 330; x += 42) {
    ctx.beginPath(); ctx.moveTo(x, PIER_Y - 11); ctx.lineTo(x, PIER_Y + 11); ctx.stroke();
  }
  ctx.fillStyle = "#6e4a34";
  ctx.fillRect(24, PIER_Y - 52, 44, 40);
  ctx.strokeStyle = "#4a2f22";
  ctx.strokeRect(24, PIER_Y - 52, 44, 40);
  ctx.beginPath(); ctx.moveTo(24, PIER_Y - 52); ctx.lineTo(68, PIER_Y - 12); ctx.stroke();
  ctx.fillStyle = "#7a5238";
  ctx.fillRect(34, PIER_Y - 84, 36, 32);
  ctx.strokeRect(34, PIER_Y - 84, 36, 32);
  // Bucket with the day's catch tails poking out.
  ctx.fillStyle = "#3f7d8c";
  ctx.beginPath();
  ctx.moveTo(252, PIER_Y - 44); ctx.lineTo(302, PIER_Y - 44); ctx.lineTo(294, PIER_Y - 10); ctx.lineTo(260, PIER_Y - 10);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#bfe8f2";
  ctx.beginPath(); ctx.ellipse(277, PIER_Y - 44, 25, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (state.basket.length > 0) {
    const top = state.basket[state.basket.length - 1];
    drawFish(ctx, top.species, 277, PIER_Y - 52, 0.42, { t: state.time, wiggle: Math.sin(state.time * 6) * 0.5 });
  }
  text(ctx, `basket ${state.basket.length} · ${basketValue(state)}c`, 277, PIER_Y + 30, 15, "#dff6ff", "center");
}

function drawLine(ctx, tip, toX, toY, taut, color = "rgba(255,248,225,0.95)") {
  ctx.strokeStyle = color;
  ctx.lineWidth = taut ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  const sag = taut ? 6 : Math.max(18, (toX - tip.tipX) * 0.16);
  ctx.quadraticCurveTo((tip.tipX + toX) / 2, Math.max(tip.tipY, toY) + sag * 0.4, toX, toY);
  ctx.stroke();
}

function drawBobber(ctx, x, y, plunged, t) {
  const bob = plunged ? 13 : Math.sin(t * 3.2) * 3;
  ctx.fillStyle = "#e8e3d5";
  ctx.beginPath(); ctx.arc(x, y + bob, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d64550";
  ctx.beginPath(); ctx.arc(x, y + bob, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(30,20,40,0.6)";
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y + bob, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(x - 1.6, y + bob - 17, 3.2, 9);
}

function drawAim(ctx, state, tip) {
  if (state.phase !== "aim" && state.phase !== "charging") return;
  const maxX = FISHER_X + maxCastX(state);
  const aimX = Math.min(state.aimX, maxX);
  // Reachable water band.
  ctx.fillStyle = "rgba(255,217,122,0.10)";
  ctx.fillRect(380, SURFACE_Y, maxX - 380, 10);
  // Dotted cast arc preview, length set by the charge; rings sit where it will land.
  const reach = state.phase === "charging" ? 0.34 + state.power * 0.66 : 0.8;
  const landX = FISHER_X + (aimX - FISHER_X) * reach;
  const ringX = state.phase === "charging" ? landX : aimX;
  const pulse = 1 + Math.sin(state.time * 4) * 0.08;
  ctx.strokeStyle = "#ffd97a";
  ctx.lineWidth = 2.6;
  for (const r of [30, 18]) {
    ctx.beginPath(); ctx.ellipse(ringX, SURFACE_Y + 6, r * pulse, r * 0.32 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "#ffd97a";
  ctx.beginPath(); ctx.arc(ringX, SURFACE_Y + 6, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,248,225,0.85)";
  for (let i = 1; i < 22; i++) {
    const t = i / 22;
    const x = lerp(tip.tipX, landX, t);
    const y = lerp(tip.tipY, SURFACE_Y + 2, t) - Math.sin(t * Math.PI) * 150;
    ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  if (state.phase === "charging") {
    const bx = 470, bw = 340;
    panel(ctx, bx, 600, bw, 30, "rgba(12,10,34,0.78)");
    const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, "#8be08b");
    grad.addColorStop(0.7, "#ffc44d");
    grad.addColorStop(1, "#ff6b5e");
    panel(ctx, bx + 4, 604, (bw - 8) * state.power, 22, grad, 8);
    shadowText(ctx, "CAST POWER — release to throw", bx + bw / 2, 588, 19, "#ffe9bd");
  }
}

function drawFightHud(ctx, state) {
  const f = state.fight;
  if (!f || !state.hooked) return;
  const { species, kg, value } = state.hooked;
  const bx = 390, bw = 560, by = 86;
  panel(ctx, bx - 16, by - 34, bw + 32, 118, "rgba(12,10,34,0.82)", 16);
  text(ctx, `${species.name} · ${kg.toFixed(2)} kg · ${value}c`, bx + bw / 2, by - 14, 24, RARITY_COLORS[species.rarity], "center");
  // Tension bar: green safe, amber strain, red snap zone past the line's limit.
  const safe = safeTension(state);
  panel(ctx, bx, by + 8, bw, 26, "rgba(255,255,255,0.14)", 8);
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, "#57c785");
  grad.addColorStop(Math.max(0.05, safe / 112 - 0.18), "#ffc44d");
  grad.addColorStop(Math.min(0.98, safe / 112), "#ff6b5e");
  grad.addColorStop(1, "#c81e2b");
  panel(ctx, bx + 3, by + 11, (bw - 6) * Math.min(1, f.tension / 112), 20, grad, 6);
  const safeX = bx + bw * (safe / 112);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(safeX, by + 4); ctx.lineTo(safeX, by + 38); ctx.stroke();
  text(ctx, "LINE TENSION · white = snap", bx, by + 52, 15, "#bcd6f7");
  // Distance bar.
  panel(ctx, bx + 210, by + 44, 350, 13, "rgba(255,255,255,0.14)", 6);
  panel(ctx, bx + 212, by + 46, 346 * Math.max(0, 1 - f.distance / f.maxDistance), 9, "#6ec6ff", 5);
  text(ctx, `${f.distance.toFixed(1)} m to the pier`, bx + bw, by + 52, 15, "#dff6ff", "right");

  let cue = "";
  let cueColor = "#ffe9bd";
  if (f.surgeState === "telegraph") { cue = "It gathers itself… EASE OFF!"; cueColor = "#ffc44d"; }
  else if (f.surgeState === "surge") { cue = "SURGE! Let it run — do not reel!"; cueColor = "#ff6b5e"; }
  else if (f.surgeState === "jump") { cue = "IT LEAPS! Hands off the reel!"; cueColor = "#ff6b5e"; }
  else if (f.surgeState === "rest") { cue = "It tires — REEL NOW!"; cueColor = "#8be08b"; }
  else if (f.slack > 45) { cue = "Slack line — it will spit the hook!"; cueColor = "#ffc44d"; }
  else cue = f.reeling ? "Reeling… watch the tension" : "Hold mouse / Space to reel";
  shadowText(ctx, cue, W / 2, 196, 30, cueColor);
}

function drawHud(ctx, state) {
  panel(ctx, 0, 0, W, 58, "rgba(12,10,34,0.78)", 0);
  text(ctx, "LANTERN TIDE", 22, 30, 25, "#ffe9bd");
  const mins = Math.max(0, Math.floor(state.dayLeft / 60));
  const secs = Math.max(0, Math.floor(state.dayLeft % 60));
  text(ctx, `Day ${state.day} · ${mins}:${String(secs).padStart(2, "0")} left · ${state.weather.name}`, 238, 30, 19, "#bcd6f7", "left", "normal");
  // Quota bar.
  panel(ctx, 560, 18, 230, 22, "rgba(255,255,255,0.14)", 8);
  panel(ctx, 562, 20, 226 * Math.min(1, dayWorth(state) / state.quota), 18, dayWorth(state) >= state.quota ? "#8be08b" : "#ffc44d", 7);
  text(ctx, `quota ${dayWorth(state)}/${state.quota}c`, 675, 30, 16, "#1c1430", "center");
  text(ctx, `Coins ${state.coins}`, 828, 30, 20, "#ffc44d");
  text(ctx, `Basket ${state.basket.length} (${basketValue(state)}c)`, 948, 30, 19, "#dff6ff", "left", "normal");
  // Market button.
  panel(ctx, 1146, 10, 116, 38, "#b96a2c", 10);
  text(ctx, "Market [L]", 1204, 30, 17, "#fff7e6", "center");

  // Spot tabs.
  SPOTS.forEach((spot, i) => {
    const x = 22 + i * 196;
    const active = state.spot === i;
    panel(ctx, x, 652, 186, 40, active ? "rgba(185,106,44,0.95)" : "rgba(12,10,34,0.72)", 10);
    if (active) {
      ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x, 652, 186, 40, 10); ctx.stroke();
    }
    text(ctx, `${i + 1} · ${spot.name}`, x + 93, 673, 16.5, active ? "#fff7e6" : "#bcd6f7", "center");
  });
  text(ctx, SPOTS[state.spot].hint, 22, 632, 16, "#ffe9bd", "left", "normal");

  const hints = {
    title: "Click to start fishing",
    aim: "Move mouse to aim · hold mouse / Space to charge · release to cast",
    charging: "Release to cast — fuller power, farther and deeper",
    casting: "Away it goes…",
    waiting: "Watch the bobber. A twitch (click) may tempt them.",
    bite: "STRIKE! Click or Space NOW!",
    fight: "Hold to reel · ease off on surges and leaps · never let it go slack",
    caught: "Counted! Click / Space to cast again · L for the market",
    message: "",
  };
  if (hints[state.phase]) shadowText(ctx, hints[state.phase], 880, 674, 17, "#f4e9d4");
}

function drawCaught(ctx, state) {
  const c = state.lastCatch;
  if (!c) return;
  const species = c.species;
  // The catch held up over the water, dripping, with its counted value.
  const fx = 600, fy = 300 + Math.sin(state.time * 2.2) * 7;
  const glow = ctx.createRadialGradient(fx, fy, 10, fx, fy, 230);
  glow.addColorStop(0, "rgba(255,217,122,0.4)");
  glow.addColorStop(1, "rgba(255,217,122,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(fx - 240, fy - 240, 480, 480);
  drawFish(ctx, species, fx, fy, 1.85, { t: state.time, wiggle: Math.sin(state.time * 5) * 0.6 });
  for (let i = 0; i < 9; i++) {
    const dx = fx - 110 + i * 27;
    const dy = fy + 56 + ((state.time * 130 + i * 37) % 74);
    ctx.fillStyle = "rgba(220,245,255,0.8)";
    ctx.beginPath(); ctx.ellipse(dx, dy, 3, 5.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  panel(ctx, 372, 404, 536, 128, "rgba(12,10,34,0.88)", 16);
  ctx.strokeStyle = RARITY_COLORS[species.rarity];
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.roundRect(372, 404, 536, 128, 16); ctx.stroke();
  shadowText(ctx, `CAUGHT! ${species.name}`, 640, 434, 36, RARITY_COLORS[species.rarity]);
  text(ctx, `${RARITY_NAMES[species.rarity]} · ${c.kg.toFixed(2)} kg · worth ${c.value} coins${c.perfect ? " · perfect hook +15%" : ""}`, 640, 472, 21, "#ffffff", "center");
  text(ctx, species.note, 640, 502, 16.5, "#bcd6f7", "center", "normal");
  text(ctx, `Basket now ${state.basket.length} fish · ${basketValue(state)}c · today worth ${dayWorth(state)}c`, 640, 562, 18, "#ffd97a", "center");
}

function drawTitle(ctx, state) {
  ctx.fillStyle = "rgba(8,6,26,0.45)";
  ctx.fillRect(0, 0, W, H);
  shadowText(ctx, "LANTERN TIDE", W / 2, 168, 92, "#ffe9bd");
  shadowText(ctx, "The Dusk Market Catch", W / 2, 232, 34, "#ffc44d");
  panel(ctx, 330, 276, 620, 238, "rgba(12,10,34,0.86)", 18);
  const lines = [
    "Cast into three spots before the light dies.",
    "Strike the instant the bobber plunges.",
    "Reel between surges — a snapped line feeds the deep.",
    "Sell the basket, upgrade the gear, meet the day quota.",
    "",
    "Mouse aims · hold & release casts · hold reels",
    "1/2/3 spots · L market & log · M sound · H help",
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 312 + i * 29, 20, i >= 5 ? "#ffd97a" : "#f4e9d4", "center", i >= 5 ? "bold" : "normal"));
  const pulse = 0.75 + Math.sin(state.time * 3.4) * 0.25;
  ctx.globalAlpha = pulse;
  shadowText(ctx, "Click to fish", W / 2, 574, 34, "#8be08b");
  ctx.globalAlpha = 1;
}

function drawHelp(ctx) {
  ctx.fillStyle = "rgba(8,6,26,0.72)";
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 290, 110, 700, 500, "rgba(16,12,42,0.97)", 18);
  text(ctx, "How to fish Lantern Tide", 640, 152, 32, "#ffe9bd", "center");
  const lines = [
    ["Aim & cast", "Mouse picks the spot on the water. Hold mouse or Space to charge, release to throw. Fuller power lands farther and deeper."],
    ["The bite", "Nibbles ripple the bobber. When it plunges and the ! flashes, strike within a heartbeat — a perfect hook pays +15%."],
    ["The fight", "Hold to reel. Fish telegraph, then surge or leap: ease off or the tension bar crosses the white line and snaps."],
    ["Slack", "Ghosts and darters spit a slack hook. Keep gentle pressure between surges."],
    ["Spots & weather", "Shallows are quick and small, the Reef is slow and giant. Rain wakes them; mist calms the line."],
    ["The market", "Press L: sell the basket, read the catch log, buy rod, line, lure and lantern upgrades that change the game."],
    ["The day", "Meet the coin quota before the light dies. Each new day asks for more."],
  ];
  lines.forEach(([head, body], i) => {
    const y = 204 + i * 56;
    text(ctx, head, 330, y, 20, "#ffd97a");
    // Wrap the body by hand at a fixed width.
    const words = body.split(" ");
    let line = "";
    let row = 0;
    for (const word of words) {
      if ((line + word).length > 62) {
        text(ctx, line, 330, y + 24 + row * 20, 16, "#e8eef7", "left", "normal");
        line = ""; row++;
      }
      line += `${word} `;
    }
    if (line) text(ctx, line, 330, y + 24 + row * 20, 16, "#e8eef7", "left", "normal");
  });
}

export function renderGame(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake * 2, (Math.random() - 0.5) * state.shake * 2);
  }
  drawSky(ctx, state);
  drawWater(ctx, state);
  drawPier(ctx, state);
  const tip = drawFisher(ctx, FISHER_X, PIER_Y - 10, state.rodAngle, state.rodBend, state.time, state.gear.lantern);

  drawAim(ctx, state, tip);

  if (state.phase === "casting" && state.cast) {
    const c = state.cast;
    const x = lerp(c.fromX, c.toX, c.t);
    const y = lerp(c.fromY, c.toY, c.t) - Math.sin(Math.min(1, c.t) * Math.PI) * 165;
    drawLine(ctx, tip, x, y, false);
    drawBobber(ctx, x, y, false, state.time);
  }

  if ((state.phase === "waiting" || state.phase === "bite") && state.bobber) {
    const b = state.bobber;
    drawLine(ctx, tip, b.x, SURFACE_Y + 2, state.phase === "bite");
    drawBobber(ctx, b.x, SURFACE_Y + 2, state.phase === "bite", state.time);
    // The lure sinking to depth, and a shadow circling it.
    ctx.strokeStyle = "rgba(255,248,225,0.4)";
    ctx.setLineDash([4, 6]);
    ctx.beginPath(); ctx.moveTo(b.x, SURFACE_Y + 8); ctx.lineTo(b.x, b.depthY); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffc44d";
    ctx.beginPath(); ctx.arc(b.x, b.depthY, 4.5, 0, Math.PI * 2); ctx.fill();
    if (state.phase === "bite") {
      const scale = 1 + Math.sin(state.time * 16) * 0.14;
      ctx.save();
      ctx.translate(b.x, SURFACE_Y - 72);
      ctx.scale(scale, scale);
      shadowText(ctx, "!", 0, 0, 84, "#ff5252");
      ctx.restore();
      shadowText(ctx, "STRIKE!", b.x, SURFACE_Y - 128, 34, "#ffffff");
    }
  }

  if (state.phase === "fight" && state.fight && state.hooked) {
    const f = state.fight;
    const species = state.hooked.species;
    const scale = 0.85 + Math.min(1.1, state.hooked.kg / 9);
    const mouthX = f.fishX - species.length * scale * 0.48;
    // Taut line, reddening as tension climbs toward the snap point.
    const danger = Math.min(1, f.tension / safeTension(state));
    const lineColor = danger > 0.82 ? "rgba(255,82,82,0.98)" : "rgba(255,248,225,0.96)";
    drawLine(ctx, tip, mouthX, f.fishY, true, lineColor);
    if (f.fishY > SURFACE_Y) {
      ctx.strokeStyle = "rgba(255,248,225,0.35)";
      ctx.setLineDash([3, 7]);
      ctx.beginPath(); ctx.moveTo(f.fishX, SURFACE_Y + 4); ctx.lineTo(f.fishX, f.fishY); ctx.stroke();
      ctx.setLineDash([]);
    }
    drawFish(ctx, species, f.fishX, f.fishY, scale, {
      t: state.time, wiggle: Math.sin(state.time * 11) * (f.surgeState === "surge" || f.surgeState === "jump" ? 1 : 0.45),
    });
    if (f.surgeState === "jump" || f.fishY < SURFACE_Y + 30) {
      // Splash crown where the fish broke the surface.
      ctx.fillStyle = "rgba(240,252,255,0.9)";
      for (let i = 0; i < 26; i++) {
        const a = -Math.PI / 2 + (i / 25 - 0.5) * 1.9;
        const d = 26 + ((i * 37) % 58);
        const dx = f.fishX + Math.cos(a) * d * 1.5;
        const dy = SURFACE_Y + Math.sin(a) * d * 0.72;
        ctx.beginPath(); ctx.ellipse(dx, dy, 2.6, 4.6, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = "rgba(240,252,255,0.75)";
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(f.fishX, SURFACE_Y + 5, 74, 15, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(f.fishX, SURFACE_Y + 5, 44, 9, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (f.surgeState === "telegraph") {
      shadowText(ctx, "!", f.fishX, Math.min(f.fishY, SURFACE_Y) - 74, 54, "#ffc44d");
    }
    drawFightHud(ctx, state);
  }

  if (state.phase === "caught") drawCaught(ctx, state);

  // Particles and floating announcements.
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floaters) {
    ctx.globalAlpha = Math.min(1, f.life);
    shadowText(ctx, f.text, f.x, f.y, f.size, f.color);
  }
  ctx.globalAlpha = 1;

  drawHud(ctx, state);

  if (state.phase === "message") {
    panel(ctx, 340, 250, 600, 130, "rgba(12,10,34,0.88)", 16);
    shadowText(ctx, state.message, W / 2, 296, 40, "#ff9e8a");
    text(ctx, state.messageSub, W / 2, 340, 18, "#f4e9d4", "center", "normal");
  }
  if (state.phase === "title") drawTitle(ctx, state);
  if (state.helpOpen) drawHelp(ctx);
  if (state.shopOpen) drawShop(ctx, state, state.time);
  ctx.restore();
}
