// Drawing primitives for Mirror Market. Every scene is painted from these
// small shapes on a 580x500 stage; there are no image files at all.

export const STAGE_W = 580;
export const STAGE_H = 500;

/** Deterministic pseudo-random generator (mulberry32) so scenes never wobble. */
export function rng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

export function stars(ctx, seed, count, maxY, color = '#ffffff') {
  const rand = rng(seed);
  for (let i = 0; i < count; i += 1) {
    const x = rand() * STAGE_W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.7;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    circle(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}

export function cloud(ctx, x, y, s, fill, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ellipse(ctx, x, y, 34 * s, 15 * s, fill);
  ellipse(ctx, x - 24 * s, y + 5 * s, 24 * s, 11 * s, fill);
  ellipse(ctx, x + 26 * s, y + 5 * s, 26 * s, 12 * s, fill);
  ellipse(ctx, x + 2 * s, y - 9 * s, 22 * s, 13 * s, fill);
  ctx.restore();
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A hanging paper lantern with ribs and a tassel. */
export function lantern(ctx, x, y, r, body, rib) {
  glow(ctx, x, y, r * 2.6, 'rgba(255,190,90,0.35)');
  ellipse(ctx, x, y, r * 0.82, r, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 1.35 + 1.5, r * 0.98, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, x - r * 0.42, y - r - 4, r * 0.84, 6, 2);
  ctx.fillStyle = '#7a4a21';
  ctx.fill();
  rr(ctx, x - r * 0.42, y + r - 2, r * 0.84, 6, 2);
  ctx.fill();
  line(ctx, x, y + r + 4, x, y + r + 15, '#d94f3d', 2.5);
  circle(ctx, x, y + r + 17, 3, '#f2b33d');
}

/** A pine tree with layered branches; snow dusts the top edges when asked. */
export function pine(ctx, x, y, s, dark, light, snow = false) {
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(x - 3 * s, y - 14 * s, 6 * s, 16 * s);
  const tiers = [
    [46, 0],
    [38, -26],
    [29, -50],
    [19, -72],
  ];
  for (const [w, dy] of tiers) {
    poly(ctx, [[x - w * s, y + dy * s], [x + w * s, y + dy * s], [x, y + (dy - 34) * s]], dark);
    poly(ctx, [[x, y + (dy - 34) * s], [x + w * s, y + dy * s], [x, y + dy * s]], light);
    if (snow) {
      poly(ctx, [[x - w * 0.55 * s, y + (dy - 15) * s], [x + w * 0.55 * s, y + (dy - 15) * s], [x, y + (dy - 34) * s]], 'rgba(255,255,255,0.85)');
    }
  }
}

/** A round leafy tree: trunk, three canopy blobs, optional fruit dots. */
export function roundTree(ctx, x, y, s, leaf, leafDark, fruit = null, seed = 7) {
  ctx.fillStyle = '#6b4630';
  ctx.beginPath();
  ctx.moveTo(x - 5 * s, y);
  ctx.quadraticCurveTo(x - 2 * s, y - 40 * s, x - 14 * s, y - 62 * s);
  ctx.lineTo(x - 6 * s, y - 66 * s);
  ctx.quadraticCurveTo(x, y - 46 * s, x + 8 * s, y - 70 * s);
  ctx.lineTo(x + 15 * s, y - 64 * s);
  ctx.quadraticCurveTo(x + 4 * s, y - 40 * s, x + 6 * s, y);
  ctx.closePath();
  ctx.fill();
  circle(ctx, x - 30 * s, y - 78 * s, 30 * s, leafDark);
  circle(ctx, x + 30 * s, y - 80 * s, 32 * s, leafDark);
  circle(ctx, x, y - 104 * s, 38 * s, leaf);
  circle(ctx, x - 16 * s, y - 92 * s, 24 * s, leaf);
  circle(ctx, x + 18 * s, y - 96 * s, 22 * s, leaf);
  if (fruit) {
    const rand = rng(seed);
    for (let i = 0; i < 14; i += 1) {
      const ang = rand() * Math.PI * 2;
      const rad = rand() * 42 * s;
      circle(ctx, x + Math.cos(ang) * rad, y - 92 * s + Math.sin(ang) * rad * 0.8, 4.2 * s, fruit);
    }
  }
}

/** A simple house with a pitched roof and lit or dark windows. */
export function house(ctx, x, y, w, h, wall, roof, windows) {
  ctx.fillStyle = wall;
  ctx.fillRect(x, y - h, w, h);
  poly(ctx, [[x - 8, y - h], [x + w + 8, y - h], [x + w / 2, y - h - h * 0.42]], roof);
  for (const win of windows) {
    ctx.fillStyle = win.lit ? '#ffd97a' : '#33404f';
    rr(ctx, x + win.dx, y - h + win.dy, win.w || 16, win.h || 20, 3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    line(ctx, x + win.dx + (win.w || 16) / 2, y - h + win.dy, x + win.dx + (win.w || 16) / 2, y - h + win.dy + (win.h || 20), 'rgba(0,0,0,0.35)', 1.2);
  }
}

/** A wooden crate with cross braces. */
export function crate(ctx, x, y, s, wood = '#a9743f', edge = '#7d5228') {
  ctx.fillStyle = wood;
  ctx.fillRect(x, y - s, s, s);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 1.5, y - s + 1.5, s - 3, s - 3);
  line(ctx, x + 3, y - s + 3, x + s - 3, y - 3, edge, 2);
  line(ctx, x + s - 3, y - s + 3, x + 3, y - 3, edge, 2);
}

/** A barrel with two iron hoops. */
export function barrel(ctx, x, y, w, h, body = '#8a5a33') {
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - h);
  ctx.quadraticCurveTo(x - w * 0.62, y - h / 2, x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.quadraticCurveTo(x + w * 0.62, y - h / 2, x + w / 2, y - h);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, y - h, w / 2, 5, '#a9743f');
  ctx.strokeStyle = '#4c3a28';
  ctx.lineWidth = 3;
  for (const f of [0.22, 0.72]) {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.56, y - h * f);
    ctx.quadraticCurveTo(x, y - h * f + 5, x + w * 0.56, y - h * f);
    ctx.stroke();
  }
}

/** A triangular pennant flag on a pole. */
export function flag(ctx, x, y, len, color, flip = 1) {
  line(ctx, x, y, x, y + 44, '#5a4632', 3);
  poly(ctx, [[x, y], [x + len * flip, y + 9], [x, y + 18]], color);
}

/** A gull: two arcs for wings. */
export function gull(ctx, x, y, s, color = '#ffffff') {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
}

/** A five-pointed star (starfish, ornaments). */
export function star(ctx, x, y, r, fill, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.48;
    const ang = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(ang) * rad;
    const py = y + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Scattered ground speckle so flat floors still read as texture. */
export function speckle(ctx, seed, y0, y1, count, color, alpha = 0.16) {
  const rand = rng(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < count; i += 1) {
    ellipse(ctx, rand() * STAGE_W, y0 + rand() * (y1 - y0), 3 + rand() * 9, 1.6 + rand() * 2.6, color);
  }
  ctx.restore();
}
