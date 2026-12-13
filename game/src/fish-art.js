// Hand-drawn canvas art for Lantern Tide: every fish is vector shapes, no images.
// drawFish paints a species facing left (head at -x) so a hooked fish points at the pier.

function bodyPath(ctx, len, hgt, bend) {
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.bezierCurveTo(-len * 0.28, -hgt * (0.62 + bend), len * 0.18, -hgt * 0.58, len * 0.42, -hgt * 0.12);
  ctx.bezierCurveTo(len * 0.3, hgt * 0.34, -len * 0.1, hgt * 0.62, -len / 2, 0);
  ctx.closePath();
}

function drawPattern(ctx, species, len, hgt, t) {
  ctx.save();
  bodyPath(ctx, len, hgt, 0);
  ctx.clip();
  ctx.globalAlpha = 0.55;
  if (species.pattern === "stripe") {
    ctx.fillStyle = species.fin;
    ctx.fillRect(-len / 2, -hgt * 0.09, len, hgt * 0.18);
  } else if (species.pattern === "bars") {
    ctx.fillStyle = species.fin;
    for (let i = 0; i < 5; i++) {
      const x = -len * 0.32 + i * len * 0.17;
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.045, hgt * 0.62, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "scales") {
    ctx.strokeStyle = "rgba(255,240,210,0.65)";
    ctx.lineWidth = 1.6;
    for (let row = -2; row <= 2; row++) {
      for (let col = 0; col < 7; col++) {
        const x = -len * 0.36 + col * len * 0.12 + (row % 2) * 7;
        const y = row * hgt * 0.22;
        ctx.beginPath();
        ctx.arc(x, y, len * 0.07, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === "patches") {
    ctx.fillStyle = species.fin;
    const spots = [[-0.25, -0.18, 0.16], [0.02, 0.16, 0.2], [0.28, -0.1, 0.13], [-0.02, -0.3, 0.1]];
    for (const [px, py, pr] of spots) {
      ctx.beginPath();
      ctx.ellipse(px * len, py * hgt, pr * len, pr * hgt * 1.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "chevrons") {
    ctx.strokeStyle = species.fin;
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const x = -len * 0.34 + i * len * 0.14;
      ctx.beginPath();
      ctx.moveTo(x, -hgt * 0.5);
      ctx.lineTo(x + len * 0.07, 0);
      ctx.lineTo(x, hgt * 0.5);
      ctx.stroke();
    }
  } else if (species.pattern === "glowdots") {
    for (let i = 0; i < 8; i++) {
      const x = -len * 0.38 + i * len * 0.11;
      const glow = 0.55 + 0.45 * Math.sin(t * 3 + i * 1.3);
      ctx.globalAlpha = 0.35 + glow * 0.6;
      ctx.fillStyle = "#ffd97a";
      ctx.beginPath();
      ctx.arc(x, hgt * 0.12, 3.4 + glow * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "crescent") {
    ctx.globalAlpha = 0.8;
    ctx.fillStyle = "#f4f8ff";
    ctx.beginPath();
    ctx.arc(len * 0.05, -hgt * 0.05, hgt * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = species.body;
    ctx.beginPath();
    ctx.arc(len * 0.05 + hgt * 0.16, -hgt * 0.12, hgt * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFish(ctx, species, x, y, scale, opts = {}) {
  const { flip = false, wiggle = 0, alpha = 1, t = 0, silhouette = false } = opts;
  const len = species.length * scale;
  const hgt = len * (species.id === "lantern-eel" ? 0.3 : 0.46);
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(wiggle * 0.14);
  ctx.globalAlpha = alpha;

  const bodyCol = silhouette ? "rgba(10,30,52,0.55)" : species.body;
  const bellyCol = silhouette ? "rgba(10,30,52,0.4)" : species.belly;
  const finCol = silhouette ? "rgba(10,30,52,0.5)" : species.fin;
  const tailSway = Math.sin(t * 9 + wiggle * 6) * hgt * 0.34;

  // Forked tail, sweeping with the swim cycle.
  ctx.fillStyle = finCol;
  ctx.beginPath();
  ctx.moveTo(len * 0.38, 0);
  ctx.quadraticCurveTo(len * 0.62, -hgt * 0.55 + tailSway, len * 0.72, -hgt * 0.78 + tailSway);
  ctx.quadraticCurveTo(len * 0.6, tailSway * 0.6, len * 0.72, hgt * 0.78 + tailSway);
  ctx.quadraticCurveTo(len * 0.62, hgt * 0.55 + tailSway, len * 0.38, 0);
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-len * 0.08, -hgt * 0.42);
  ctx.quadraticCurveTo(len * 0.12, -hgt * 0.95, len * 0.34, -hgt * 0.3);
  ctx.quadraticCurveTo(len * 0.1, -hgt * 0.34, -len * 0.08, -hgt * 0.42);
  ctx.fill();

  // Body with a two-tone belly.
  const grad = ctx.createLinearGradient(0, -hgt / 2, 0, hgt / 2);
  grad.addColorStop(0, bodyCol);
  grad.addColorStop(0.62, bodyCol);
  grad.addColorStop(1, bellyCol);
  ctx.fillStyle = grad;
  bodyPath(ctx, len, hgt, wiggle * 0.1);
  ctx.fill();
  if (!silhouette) drawPattern(ctx, species, len, hgt, t);

  // Pectoral fin, gill curve, eye and mouth.
  ctx.fillStyle = finCol;
  ctx.save();
  ctx.translate(-len * 0.18, hgt * 0.14);
  ctx.rotate(0.7 + Math.sin(t * 9) * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, hgt * 0.16, len * 0.07, hgt * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (!silhouette) {
    ctx.strokeStyle = "rgba(40,25,20,0.45)";
    ctx.lineWidth = Math.max(1.4, scale * 2);
    ctx.beginPath();
    ctx.arc(-len * 0.3, 0, hgt * 0.42, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-len * 0.38, -hgt * 0.14, Math.max(3, len * 0.045), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1c2430";
    ctx.beginPath();
    ctx.arc(-len * 0.395, -hgt * 0.14, Math.max(1.8, len * 0.026), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(40,25,20,0.6)";
    ctx.beginPath();
    ctx.arc(-len * 0.47, hgt * 0.06, len * 0.05, 0.3, 2.4);
    ctx.stroke();
  }
  ctx.restore();
  return { len, hgt };
}

export function drawFisher(ctx, x, y, rodAngle, rodBend, t, lanternTier) {
  // The fisher on the pier: hat, coat, arms to the rod grip, a lantern at their feet.
  ctx.save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 1.6) * 1.5;

  // Lantern glow at the feet.
  const glowR = 46 + lanternTier * 26 + Math.sin(t * 7) * 4;
  const glow = ctx.createRadialGradient(26, -6, 2, 26, -6, glowR);
  glow.addColorStop(0, "rgba(255,196,96,0.55)");
  glow.addColorStop(1, "rgba(255,196,96,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(26, -6, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#2a1e3f";
  ctx.lineCap = "round";
  // Legs and boots.
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-4, -52 + bob); ctx.lineTo(-9, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -52 + bob); ctx.lineTo(13, -4); ctx.stroke();
  ctx.fillStyle = "#1d1430";
  ctx.fillRect(-17, -7, 17, 7);
  ctx.fillRect(6, -7, 18, 7);
  // Coat.
  const coat = ctx.createLinearGradient(0, -118, 0, -44);
  coat.addColorStop(0, "#8c4a5e");
  coat.addColorStop(1, "#5e2f47");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-15, -44 + bob);
  ctx.quadraticCurveTo(-19, -92 + bob, -9, -112 + bob);
  ctx.lineTo(13, -112 + bob);
  ctx.quadraticCurveTo(20, -84 + bob, 17, -44 + bob);
  ctx.quadraticCurveTo(0, -36 + bob, -15, -44 + bob);
  ctx.fill();
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(-2, -108 + bob, 4, 58);
  // Head, scarf and wide hat.
  ctx.fillStyle = "#e8b08a";
  ctx.beginPath(); ctx.arc(2, -126 + bob, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3f7d8c";
  ctx.beginPath(); ctx.ellipse(1, -113 + bob, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#d9a441";
  ctx.beginPath(); ctx.ellipse(2, -136 + bob, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(2, -141 + bob, 15, 10, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8c4a5e";
  ctx.fillRect(-13, -140 + bob, 30, 5);

  // Arms reaching to the rod grip.
  const gripX = 34, gripY = -88 + bob;
  ctx.strokeStyle = "#7a3f55";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(8, -104 + bob); ctx.quadraticCurveTo(24, -96 + bob, gripX, gripY); ctx.stroke();
  ctx.strokeStyle = "#6b3549";
  ctx.beginPath(); ctx.moveTo(4, -96 + bob); ctx.quadraticCurveTo(20, -84 + bob, gripX - 6, gripY + 9); ctx.stroke();
  ctx.fillStyle = "#e8b08a";
  ctx.beginPath(); ctx.arc(gripX, gripY, 5.5, 0, Math.PI * 2); ctx.fill();

  // The rod itself: a tapered curve that bends under load. Returns the tip position.
  const rodLen = 215;
  const tipX = gripX + Math.cos(rodAngle) * rodLen;
  const tipY = gripY + Math.sin(rodAngle) * rodLen + rodBend * 46;
  const midX = gripX + Math.cos(rodAngle) * rodLen * 0.55;
  const midY = gripY + Math.sin(rodAngle) * rodLen * 0.55 + rodBend * 10;
  ctx.strokeStyle = "#4a2f22";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(gripX - Math.cos(rodAngle) * 26, gripY - Math.sin(rodAngle) * 26 + 8);
  ctx.quadraticCurveTo(midX, midY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = "#7a5238";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(gripX, gripY); ctx.quadraticCurveTo(midX, midY, tipX, tipY); ctx.stroke();
  // Reel.
  ctx.fillStyle = "#c8a24a";
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 13, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#5e4630";
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 13, 3.4, 0, Math.PI * 2); ctx.fill();

  // Paper lantern on the planks.
  ctx.fillStyle = "#ffca7a";
  ctx.beginPath(); ctx.ellipse(26, -13, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(160,90,30,0.7)";
  ctx.lineWidth = 1.4;
  for (const dx of [-7, 0, 7]) {
    ctx.beginPath(); ctx.ellipse(26, -13, Math.abs(dx) + 3, 13, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "#7d2230";
  ctx.fillRect(19, -28, 14, 4);
  ctx.fillRect(19, -2, 14, 4);

  ctx.restore();
  return { tipX: x + tipX, tipY: y + tipY, gripX: x + gripX, gripY: y + gripY };
}
