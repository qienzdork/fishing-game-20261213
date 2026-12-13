// The fish of Lantern Tide: ten original species, where they live, and how they fight.
// rarity: 0 common, 1 uncommon, 2 rare, 3 legendary. fight names a behaviour pattern
// the reel-in simulation reads: steady, dasher, jumper, bulldog, ghost or titan.

export const SPOTS = [
  {
    id: "shallows",
    name: "Reed Shallows",
    hint: "Warm, bright, forgiving. Small fish, quick bites.",
    depth: 0.25,
    biteSpeed: 1.25,
    sky: ["#ffd9a0", "#ff9e7a", "#7a4a8f"],
    water: ["#3fa7a0", "#1d6f7d", "#123f5c"],
  },
  {
    id: "pier",
    name: "Lantern Pier",
    hint: "The market pier at dusk. Balanced depth, honest fish.",
    depth: 0.55,
    biteSpeed: 1.0,
    sky: ["#ffb37a", "#e86a92", "#4a2a72"],
    water: ["#2e8fa3", "#175d7e", "#0e3557"],
  },
  {
    id: "reef",
    name: "Moon Reef",
    hint: "Cold deep water past the lanterns. Slow bites, giants.",
    depth: 0.9,
    biteSpeed: 0.72,
    sky: ["#8fb7e8", "#5a5aa8", "#241a4e"],
    water: ["#1f6f96", "#123f6e", "#081f42"],
  },
];

export const SPECIES = [
  {
    id: "ember-minnow", name: "Ember Minnow", rarity: 0, spots: [0, 1],
    minKg: 0.2, maxKg: 0.9, coinsPerKg: 14, fight: "steady", strength: 0.35,
    body: "#f2a65a", belly: "#ffe3b3", fin: "#d96f32", pattern: "stripe", length: 54,
    note: "Glows faintly in a bucket, like a coal that swims.",
  },
  {
    id: "reed-darter", name: "Reed Darter", rarity: 0, spots: [0],
    minKg: 0.4, maxKg: 1.6, coinsPerKg: 18, fight: "dasher", strength: 0.5,
    body: "#7fb069", belly: "#e8f3c8", fin: "#4c7a3f", pattern: "bars", length: 72,
    note: "Darts between reed stems faster than the eye forgives.",
  },
  {
    id: "copper-bream", name: "Copper Bream", rarity: 0, spots: [0, 1, 2],
    minKg: 0.8, maxKg: 3.2, coinsPerKg: 16, fight: "steady", strength: 0.55,
    body: "#c97b4a", belly: "#f6d7a8", fin: "#96502a", pattern: "scales", length: 86,
    note: "The market's bread and butter, priced by the kilo.",
  },
  {
    id: "violet-perch", name: "Violet Perch", rarity: 1, spots: [1, 2],
    minKg: 1.0, maxKg: 4.0, coinsPerKg: 30, fight: "jumper", strength: 0.75,
    body: "#7d5ba6", belly: "#e3d0ff", fin: "#553a7d", pattern: "bars", length: 94,
    note: "Leaps at dusk to shake the hook — ease off mid-air.",
  },
  {
    id: "lantern-eel", name: "Lantern Eel", rarity: 1, spots: [1, 2],
    minKg: 1.5, maxKg: 5.5, coinsPerKg: 36, fight: "bulldog", strength: 0.9,
    body: "#3d5a80", belly: "#bcd6f7", fin: "#22385a", pattern: "glowdots", length: 128,
    note: "Carries a row of lamps along its flank. Stubborn as rope.",
  },
  {
    id: "saffron-koi", name: "Saffron Koi", rarity: 1, spots: [0, 1],
    minKg: 1.2, maxKg: 4.5, coinsPerKg: 42, fight: "dasher", strength: 0.85,
    body: "#f6bd60", belly: "#fff3d6", fin: "#e07a3f", pattern: "patches", length: 102,
    note: "A pond escapee, prized by collectors who ask no questions.",
  },
  {
    id: "storm-mackerel", name: "Storm Mackerel", rarity: 2, spots: [1, 2],
    minKg: 2.0, maxKg: 7.0, coinsPerKg: 55, fight: "dasher", strength: 1.15,
    body: "#4a7fa5", belly: "#dceef7", fin: "#2c4f6e", pattern: "chevrons", length: 118,
    note: "Runs in silver bursts whenever the weather turns.",
  },
  {
    id: "moon-jellyfish-eater", name: "Pale Moonfish", rarity: 2, spots: [2],
    minKg: 3.0, maxKg: 9.0, coinsPerKg: 70, fight: "ghost", strength: 1.1,
    body: "#cdd7e4", belly: "#ffffff", fin: "#93a7c4", pattern: "crescent", length: 124,
    note: "Drifts up only under a bright sky. Goes slack, then gone.",
  },
  {
    id: "crimson-arowana", name: "Crimson Arowana", rarity: 2, spots: [1, 2],
    minKg: 2.5, maxKg: 8.0, coinsPerKg: 88, fight: "jumper", strength: 1.3,
    body: "#b23a48", belly: "#ffd9c9", fin: "#7d2230", pattern: "scales", length: 136,
    note: "Armoured in red coins. The market gasps when one lands.",
  },
  {
    id: "tidefather", name: "The Tidefather", rarity: 3, spots: [2],
    minKg: 12.0, maxKg: 26.0, coinsPerKg: 160, fight: "titan", strength: 1.8,
    body: "#274156", belly: "#9fc5d8", fin: "#16283a", pattern: "glowdots", length: 196,
    note: "Older than the pier. Nobody has ever priced him twice.",
  },
];

export const RARITY_NAMES = ["Common", "Uncommon", "Rare", "Legendary"];
export const RARITY_COLORS = ["#cfd8dc", "#8be08b", "#6ec6ff", "#ffc44d"];

// Gear the dusk market sells. Each tier changes the cast or the fight, not just a number.
export const GEAR = [
  {
    id: "rod", name: "Rod", icon: "🎣",
    tiers: [
      { name: "Bamboo Cane", price: 0, blurb: "Bends like a reed. Short casts." },
      { name: "Split-Cane Rod", price: 120, blurb: "+cast range, steadier tension." },
      { name: "Lanternwood Rod", price: 340, blurb: "Long casts, forgiving tip." },
      { name: "Tidefather Rod", price: 900, blurb: "Built for giants. Huge range." },
    ],
  },
  {
    id: "line", name: "Line", icon: "🧵",
    tiers: [
      { name: "Hemp Line", price: 0, blurb: "Snaps if you bully it." },
      { name: "Braided Line", price: 90, blurb: "Higher safe tension." },
      { name: "Moon-silk Line", price: 280, blurb: "Nearly unbreakable." },
    ],
  },
  {
    id: "lure", name: "Lure & Bait", icon: "✨",
    tiers: [
      { name: "Bread Crumb", price: 0, blurb: "The minnows approve." },
      { name: "Glow Grub", price: 110, blurb: "Faster bites, rarer fish." },
      { name: "Ember Spinner", price: 320, blurb: "Predators cannot resist." },
    ],
  },
  {
    id: "lantern", name: "Lantern", icon: "🏮",
    tiers: [
      { name: "Candle Jar", price: 0, blurb: "A brave little flame." },
      { name: "Paper Lantern", price: 80, blurb: "Draws fish after dark." },
      { name: "Harbour Lantern", price: 260, blurb: "Night bites come fast." },
    ],
  },
];

export function speciesForSpot(spotIndex, lureTier, luck) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotIndex));
  const weighted = pool.map((s) => {
    let w = [46, 24, 9, 2.2][s.rarity];
    if (s.rarity >= 2) w *= 1 + lureTier * 0.9;
    if (s.rarity === 3) w *= 0.35 + lureTier * 0.5;
    return { s, w: w * (0.7 + luck * 0.6) };
  });
  const total = weighted.reduce((a, b) => a + b.w, 0);
  let roll = Math.random() * total;
  for (const entry of weighted) {
    roll -= entry.w;
    if (roll <= 0) return entry.s;
  }
  return weighted[weighted.length - 1].s;
}

export function rollWeight(species, luck) {
  const t = Math.pow(Math.random(), 1.6 - luck * 0.5);
  return species.minKg + (species.maxKg - species.minKg) * t;
}
