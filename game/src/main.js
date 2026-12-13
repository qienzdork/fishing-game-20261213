// Lantern Tide entry point: canvas, input (mouse + keyboard) and the frame loop.
// ?shot=fight|catch|shop|cast poses a staged state for screenshots of the real game.

import { createGame, updateGame, pressAction, releaseAction, applyShot, startDay, sellBasket, buyGear, W, H } from "./game.js";
import { renderGame } from "./render.js";
import { shopButtons } from "./shop.js";
import { ensureAudio, toggleMute } from "./audio.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
document.body.classList.add("playing");

const state = createGame();
const shot = new URLSearchParams(window.location.search).get("shot");
if (shot) applyShot(state, shot);

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w && point.y >= rect.y && point.y <= rect.y + rect.h;
}

function handleShopClick(point) {
  for (const button of shopButtons(state)) {
    if (!inside(point, button)) continue;
    if (button.id === "close") {
      if (!state.dayOver) state.shopOpen = false;
    } else if (button.id === "sell") {
      sellBasket(state);
    } else if (button.id === "next-day") {
      sellBasket(state);
      state.day += 1;
      startDay(state);
    } else if (button.id.startsWith("buy:")) {
      buyGear(state, button.id.slice(4));
    }
    return true;
  }
  return false;
}

canvas.addEventListener("mousemove", (event) => {
  const point = toGameCoords(event);
  state.aimX = Math.max(400, Math.min(1220, point.x));
});

canvas.addEventListener("mousedown", (event) => {
  ensureAudio();
  const point = toGameCoords(event);
  state.aimX = Math.max(400, Math.min(1220, point.x));
  if (state.shopOpen) { handleShopClick(point); return; }
  // Market button and spot tabs live above the water, not in the cast.
  if (inside(point, { x: 1146, y: 10, w: 116, h: 38 })) {
    if (state.phase !== "fight" && state.phase !== "bite") state.shopOpen = true;
    return;
  }
  for (let i = 0; i < 3; i++) {
    if (inside(point, { x: 22 + i * 196, y: 652, w: 186, h: 40 })) {
      if (state.phase === "aim" || state.phase === "title") state.spot = i;
      return;
    }
  }
  pressAction(state);
});

window.addEventListener("mouseup", () => releaseAction(state));
canvas.addEventListener("contextmenu", (event) => event.preventDefault());

const heldKeys = new Set();
window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  ensureAudio();
  const key = event.key.toLowerCase();
  heldKeys.add(key);
  if (key === " " || key === "enter") {
    event.preventDefault();
    pressAction(state);
  } else if (key === "1" || key === "2" || key === "3") {
    if (state.phase === "aim" || state.phase === "title") state.spot = Number(key) - 1;
  } else if (key === "arrowleft" || key === "a") {
    state.aimX = Math.max(400, state.aimX - 46);
  } else if (key === "arrowright" || key === "d") {
    state.aimX = Math.min(1220, state.aimX + 46);
  } else if (key === "l" || key === "tab") {
    event.preventDefault();
    if (!state.dayOver && state.phase !== "fight" && state.phase !== "bite") state.shopOpen = !state.shopOpen;
  } else if (key === "m") {
    toggleMute();
  } else if (key === "h") {
    state.helpOpen = !state.helpOpen;
  } else if (key === "escape") {
    state.helpOpen = false;
    if (!state.dayOver) state.shopOpen = false;
  } else if (key === "s" && state.shopOpen) {
    sellBasket(state);
  }
});

window.addEventListener("keyup", (event) => {
  const key = event.key.toLowerCase();
  heldKeys.delete(key);
  if (key === " " || key === "enter") releaseAction(state);
});

// Holding A/D or arrows glides the aim marker.
function glideAim(dt) {
  if (heldKeys.has("arrowleft") || heldKeys.has("a")) state.aimX = Math.max(400, state.aimX - 420 * dt);
  if (heldKeys.has("arrowright") || heldKeys.has("d")) state.aimX = Math.min(1220, state.aimX + 420 * dt);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  glideAim(dt);
  if (shot) state.time += dt; // posed screenshot state: animate water, hold the moment
  else updateGame(state, dt);
  renderGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
