// Synthesized sound for Lantern Tide: WebAudio only, no audio files, nothing fetched.
// Every cue is a few oscillators or filtered noise shaped by an envelope.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type = "sine", gain = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.25, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 1400, 0.12); tone(520, 0.3, "sine", 0.05, 180); },
  splash(big = false) { noiseBurst(big ? 0.5 : 0.28, big ? 700 : 1100, big ? 0.4 : 0.22); },
  nibble() { tone(880, 0.07, "triangle", 0.1); },
  bite() { tone(1180, 0.12, "square", 0.08); tone(1560, 0.18, "square", 0.08, null, 0.09); noiseBurst(0.3, 900, 0.3); },
  hook() { tone(340, 0.16, "triangle", 0.22, 720); },
  reelTick() { tone(1900 + Math.random() * 300, 0.03, "square", 0.025); },
  strain() { tone(140, 0.22, "sawtooth", 0.05, 110); },
  snap() { noiseBurst(0.12, 2600, 0.35); tone(900, 0.3, "sawtooth", 0.1, 120); },
  escape() { tone(620, 0.4, "sine", 0.14, 240); noiseBurst(0.35, 800, 0.18, 0.05); },
  catchJingle(rarity = 0) {
    const base = [523, 587, 659, 784][Math.min(3, rarity)];
    [0, 4, 7, 12].forEach((semi, i) => tone(base * Math.pow(2, semi / 12), 0.34, "triangle", 0.16, null, i * 0.09));
    noiseBurst(0.4, 1000, 0.2);
  },
  coin() { tone(1320, 0.09, "square", 0.07); tone(1760, 0.16, "square", 0.07, null, 0.07); },
  buy() { tone(740, 0.12, "triangle", 0.16); tone(1108, 0.22, "triangle", 0.16, null, 0.1); },
  denied() { tone(220, 0.18, "square", 0.08); tone(185, 0.24, "square", 0.08, null, 0.12); },
  bell() { tone(1046, 0.9, "sine", 0.16); tone(1568, 0.7, "sine", 0.07); },
  gull() { tone(1450, 0.28, "sawtooth", 0.03, 980); },
};
