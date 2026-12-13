// The dusk market: catch log on the left, gear stall on the right.
// One layout function feeds both the drawing and the click handling, so they never drift.

import { GEAR, RARITY_NAMES, RARITY_COLORS } from "./species.js";
import { basketValue, dayWorth } from "./game.js";
import { drawFish } from "./fish-art.js";

export const SHOP = { x: 132, y: 84, w: 1016, h: 552 };

export function shopButtons(state) {
  const buttons = [];
  GEAR.forEach((gear, i) => {
    buttons.push({
      id: `buy:${gear.id}`,
      x: SHOP.x + 818, y: SHOP.y + 136 + i * 86, w: 148, h: 46,
      label: state.gear[gear.id] >= gear.tiers.length - 1 ? "MAXED" : `Buy ${gear.tiers[state.gear[gear.id] + 1].price}c`,
    });
  });
  buttons.push({ id: "sell", x: SHOP.x + 34, y: SHOP.y + SHOP.h - 72, w: 300, h: 50, label: `Sell basket · ${basketValue(state)} coins` });
  if (state.dayOver) {
    buttons.push({ id: "next-day", x: SHOP.x + 356, y: SHOP.y + SHOP.h - 72, w: 220, h: 50, label: `Start day ${state.day + 1}` });
  }
  buttons.push({ id: "close", x: SHOP.x + SHOP.w - 118, y: SHOP.y + 22, w: 86, h: 40, label: "Close" });
  return buttons;
}

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align = "left", weight = "bold") {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

export function drawShop(ctx, state, t) {
  ctx.fillStyle = "rgba(8,6,26,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, SHOP.x, SHOP.y, SHOP.w, SHOP.h, "rgba(26,20,52,0.97)");
  ctx.strokeStyle = "rgba(255,196,110,0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(SHOP.x, SHOP.y, SHOP.w, SHOP.h, 16); ctx.stroke();

  text(ctx, state.dayOver ? `Day ${state.day} is done — the market settles up` : "The Dusk Market", SHOP.x + 34, SHOP.y + 44, 34, "#ffe9bd");
  text(ctx, `Coins ${state.coins}   ·   Basket ${basketValue(state)}c   ·   Today worth ${dayWorth(state)}c of ${state.quota}c quota`, SHOP.x + 34, SHOP.y + 82, 19, "#bcd6f7", "left", "normal");
  // Quota progress.
  const qw = 430;
  panel(ctx, SHOP.x + 34, SHOP.y + 98, qw, 12, "rgba(255,255,255,0.14)");
  panel(ctx, SHOP.x + 34, SHOP.y + 98, qw * Math.min(1, dayWorth(state) / state.quota), 12, dayWorth(state) >= state.quota ? "#8be08b" : "#ffc44d");

  // Catch log: what the day was worth, fish by fish.
  text(ctx, `Catch log — ${state.caughtToday} landed today`, SHOP.x + 34, SHOP.y + 140, 22, "#ffd97a");
  if (state.log.length === 0) {
    text(ctx, "Nothing yet. The water is waiting.", SHOP.x + 34, SHOP.y + 182, 18, "#cfd8dc", "left", "normal");
  }
  state.log.slice(0, 5).forEach((entry, i) => {
    const y = SHOP.y + 178 + i * 58;
    panel(ctx, SHOP.x + 30, y - 24, 452, 50, i % 2 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.09)");
    drawFish(ctx, entry.species, SHOP.x + 92, y + 1, 0.52, { t: t + i });
    text(ctx, entry.species.name, SHOP.x + 148, y - 9, 19, RARITY_COLORS[entry.species.rarity]);
    text(ctx, `${RARITY_NAMES[entry.species.rarity]} · ${entry.spot}${entry.perfect ? " · perfect hook" : ""}`, SHOP.x + 148, y + 13, 14, "#aebfd6", "left", "normal");
    text(ctx, `${entry.kg.toFixed(2)} kg`, SHOP.x + 392, y - 9, 18, "#ffffff", "right");
    text(ctx, entry.sold ? `${entry.value}c sold` : `${entry.value}c`, SHOP.x + 392, y + 13, 15, entry.sold ? "#8be08b" : "#ffc44d", "right");
  });
  if (state.bestToday) {
    text(ctx, `Best today: ${state.bestToday.species.name}, ${state.bestToday.kg.toFixed(2)} kg (${state.bestToday.value}c)`, SHOP.x + 34, SHOP.y + SHOP.h - 96, 17, "#ffe9bd", "left", "normal");
  }

  // Gear stall: every tier changes how the next cast or fight plays.
  text(ctx, "Gear stall — better gear, bigger fish", SHOP.x + 536, SHOP.y + 104, 22, "#ffd97a");
  GEAR.forEach((gear, i) => {
    const y = SHOP.y + 128 + i * 86;
    const tier = state.gear[gear.id];
    const current = gear.tiers[tier];
    const next = gear.tiers[tier + 1];
    panel(ctx, SHOP.x + 530, y - 6, 452, 76, "rgba(255,255,255,0.06)");
    text(ctx, `${gear.name}: ${current.name}`, SHOP.x + 548, y + 13, 19, "#ffffff");
    text(ctx, "●".repeat(tier + 1) + "○".repeat(gear.tiers.length - tier - 1), SHOP.x + 548, y + 58, 14, "#ffc44d");
    if (next) {
      text(ctx, `Next: ${next.name}`, SHOP.x + 548, y + 37, 14.5, "#aebfd6", "left", "normal");
      text(ctx, next.blurb, SHOP.x + 626, y + 58, 14, "#8a94a6", "left", "normal");
    } else {
      text(ctx, "The finest the market sells.", SHOP.x + 548, y + 37, 14.5, "#8be08b", "left", "normal");
    }
  });

  for (const b of shopButtons(state)) {
    const isBuy = b.id.startsWith("buy:");
    const gearId = isBuy ? b.id.slice(4) : null;
    const gear = gearId ? GEAR.find((g) => g.id === gearId) : null;
    const affordable = !gear || state.gear[gearId] >= gear.tiers.length - 1
      ? !gear
      : state.coins >= gear.tiers[state.gear[gearId] + 1].price;
    const sellable = b.id !== "sell" || basketValue(state) > 0;
    const enabled = affordable && sellable;
    panel(ctx, b.x, b.y, b.w, b.h, enabled ? (b.id === "sell" || b.id === "next-day" ? "#b96a2c" : "#2e6f7e") : "rgba(255,255,255,0.12)");
    ctx.strokeStyle = "rgba(255,233,189,0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 10); ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, b.id === "sell" ? 19 : 17, enabled ? "#fff7e6" : "#8a94a6", "center");
  }
  text(ctx, "Keys: L market · 1/2/3 spots · Space cast & reel · M sound · H help", SHOP.x + SHOP.w - 34, SHOP.y + SHOP.h - 30, 15, "#8a94a6", "right", "normal");
}
