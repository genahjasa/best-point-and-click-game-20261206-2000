// render.js — paints the whole night garden on one canvas, in the logical
// 1280 x 800 space world.js describes. Everything is drawn with canvas
// shapes and gradients: no image files, no fonts to download, nothing
// fetched. Stars, flowers and fireflies sit where a fixed-seed random
// generator puts them, so every load of the game paints the same garden.

import { W, H, HOTSPOTS, ITEMS } from './world.js';

// Fixed-seed generator: the same garden on every load.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(20261206);
const STARS = Array.from({ length: 110 }, () => ({
  x: rnd() * W, y: rnd() * 380, r: 0.6 + rnd() * 1.7,
  phase: rnd() * Math.PI * 2, speed: 0.4 + rnd() * 1.2, base: 0.35 + rnd() * 0.55,
}));
const FLOWERS = Array.from({ length: 46 }, () => ({
  x: 30 + rnd() * (W - 60), y: 600 + rnd() * 88,
  c: ['#e58bb1', '#f2c14e', '#9db8ff', '#f6f0ff', '#ff9d76'][Math.floor(rnd() * 5)],
  r: 2.5 + rnd() * 2.5, phase: rnd() * Math.PI * 2,
}));
const FLIES = Array.from({ length: 16 }, () => ({
  cx: 300 + (rnd() - 0.5) * 190, cy: 585 + (rnd() - 0.5) * 70,
  amp: 12 + rnd() * 26, speed: 0.5 + rnd() * 1.1, phase: rnd() * Math.PI * 2,
  r: 1.6 + rnd() * 1.6,
}));
const DRIFTERS = Array.from({ length: 7 }, () => ({
  x: rnd() * W, y: 430 + rnd() * 200,
  amp: 20 + rnd() * 30, speed: 0.25 + rnd() * 0.4, phase: rnd() * Math.PI * 2,
}));
// Glints on the moon pond, twinkling on their own slow rhythm.
const POND_GLINTS = Array.from({ length: 5 }, (_, i) => ({
  x: 1080 + rnd() * 140, y: 650 + rnd() * 36, phase: i * 1.3, speed: 0.7 + rnd() * 0.6,
}));

// Blend two #rrggbb colours by t (0..1).
function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour.replace('A', String(alpha)));
  g.addColorStop(1, colour.replace('A', '0'));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// --- the scene -------------------------------------------------------------

function drawSky(ctx, S) {
  const d = S.dawn;
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, mix('#0a0f33', '#43307a', d));
  g.addColorStop(0.55, mix('#16224f', '#7a4a8a', d));
  g.addColorStop(1, mix('#274b63', '#e8915a', d));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 560);

  // Stars fade as dawn comes.
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - d * 1.4);
  for (const s of STARS) {
    ctx.globalAlpha = Math.max(0, (s.base + Math.sin(S.time * s.speed + s.phase) * 0.25) * (1 - d * 1.4));
    ctx.fillStyle = '#fff8e0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Moon and halo.
  ctx.save();
  ctx.globalAlpha = 1 - d * 0.7;
  glow(ctx, 1062, 118, 110, 'rgba(255,244,200,A)', 0.35);
  ctx.fillStyle = '#fdf6d8';
  ctx.beginPath();
  ctx.arc(1062, 118, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,200,150,0.55)';
  for (const [cx, cy, cr] of [[1048, 106, 9], [1078, 130, 12], [1062, 138, 6]]) {
    ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Distant hills.
  ctx.fillStyle = mix('#131c3a', '#5d4a7d', d);
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.quadraticCurveTo(220, 430, 480, 505);
  ctx.quadraticCurveTo(760, 565, 1020, 480);
  ctx.quadraticCurveTo(1180, 440, 1280, 500);
  ctx.lineTo(1280, 560); ctx.lineTo(0, 560);
  ctx.closePath(); ctx.fill();
}

function drawGround(ctx, S) {
  const d = S.dawn;
  const g = ctx.createLinearGradient(0, 520, 0, H);
  g.addColorStop(0, mix('#1d3a24', '#4d7a4a', d));
  g.addColorStop(1, mix('#0f2416', '#2e5a33', d));
  ctx.fillStyle = g;
  ctx.fillRect(0, 520, W, H - 520);

  // Worn stone path: gate to the foreground, with a branch to the tree.
  ctx.strokeStyle = 'rgba(214,200,160,0.28)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 46;
  ctx.beginPath();
  ctx.moveTo(560, 560); ctx.quadraticCurveTo(580, 660, 640, 800);
  ctx.stroke();
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(640, 700); ctx.quadraticCurveTo(740, 690, 820, 672);
  ctx.stroke();
  ctx.fillStyle = 'rgba(226,212,170,0.35)';
  for (const [x, y] of [[566, 590], [592, 640], [620, 700], [632, 752], [700, 690], [770, 678]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 26, 10, 0.2, 0, Math.PI * 2); ctx.fill();
  }

  // Flower beds.
  for (const f of FLOWERS) {
    const sway = Math.sin(S.time * 0.8 + f.phase) * 1.5;
    ctx.strokeStyle = '#2f6b34';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(f.x, f.y + 4); ctx.lineTo(f.x + sway, f.y); ctx.stroke();
    ctx.fillStyle = f.c;
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(f.x + sway + Math.cos(a) * f.r, f.y + Math.sin(a) * f.r * 0.7, f.r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath(); ctx.arc(f.x + sway, f.y, f.r * 0.55, 0, Math.PI * 2); ctx.fill();
  }

  // Moon pond, right side, with a wobbling moon reflection.
  ctx.save();
  ctx.beginPath(); ctx.ellipse(1150, 668, 118, 36, 0, 0, Math.PI * 2); ctx.clip();
  const pg = ctx.createLinearGradient(0, 632, 0, 704);
  pg.addColorStop(0, mix('#1b3a5e', '#7a6a9a', d));
  pg.addColorStop(1, mix('#0a1c33', '#3a3a6a', d));
  ctx.fillStyle = pg;
  ctx.fillRect(1032, 632, 236, 72);
  ctx.fillStyle = `rgba(253,246,216,${0.5 - d * 0.25})`;
  for (let i = 0; i < 5; i++) {
    const wob = Math.sin(S.time * 1.3 + i * 1.7) * 6;
    const w = 40 - i * 6;
    ctx.globalAlpha = 0.75 - i * 0.12;
    ctx.beginPath();
    ctx.ellipse(1150 + wob, 642 + i * 11, w / 2, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Glints that come and go on the water, like the moon blinking.
  for (const gl of POND_GLINTS) {
    const a = 0.25 + Math.max(0, Math.sin(S.time * gl.speed + gl.phase)) * 0.55;
    ctx.fillStyle = `rgba(255,248,220,${a})`;
    ctx.beginPath();
    ctx.arc(gl.x, gl.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2f6b34';
  ctx.beginPath(); ctx.ellipse(1108, 676, 22, 7, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(1196, 656, 18, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(1196, 652, 4, 0, Math.PI * 2); ctx.fill();
}

function drawHedgeAndGate(ctx, S) {
  // Hedge wall across the back of the garden.
  ctx.fillStyle = mix('#14301c', '#3d6b3a', S.dawn);
  rr(ctx, 350, 428, 420, 138, 40); ctx.fill();
  ctx.fillStyle = mix('#1d4a26', '#4d8a48', S.dawn);
  for (let x = 362; x < 758; x += 26) {
    ctx.beginPath(); ctx.arc(x, 440 + Math.sin(x * 0.35) * 5, 15, 0, Math.PI * 2); ctx.fill();
  }
  // Arch over the gate.
  ctx.fillStyle = mix('#0d2412', '#2e5a33', S.dawn);
  ctx.beginPath(); ctx.arc(560, 470, 62, Math.PI, 0); ctx.fill();
  ctx.fillRect(498, 470, 124, 96);

  if (S.gateOpen) {
    // Doors swung open against the hedge, revealing a sunlit inner garden.
    ctx.fillStyle = '#6b4a2a';
    ctx.save(); ctx.translate(500, 470); ctx.rotate(-0.5); ctx.fillRect(-4, 0, 12, 92); ctx.restore();
    ctx.save(); ctx.translate(620, 470); ctx.rotate(0.5); ctx.fillRect(-8, 0, 12, 92); ctx.restore();
    const ig = ctx.createLinearGradient(0, 472, 0, 566);
    ig.addColorStop(0, mix('#7a86c8', '#f2b06a', S.dawn));
    ig.addColorStop(0.55, mix('#5a7a5a', '#e8c98a', S.dawn));
    ig.addColorStop(1, mix('#2e5a33', '#7a9a4a', S.dawn));
    ctx.fillStyle = ig;
    ctx.fillRect(502, 472, 116, 94);
    // A glimpse of the inner garden: path, grass tufts, flowers.
    ctx.fillStyle = 'rgba(226,212,170,0.7)';
    ctx.beginPath(); ctx.ellipse(560, 556, 16, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(560, 532, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e58bb1';
    ctx.beginPath(); ctx.arc(528, 548, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath(); ctx.arc(592, 542, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f6f0ff';
    ctx.beginPath(); ctx.arc(586, 556, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,240,190,0.3)';
    ctx.fillRect(502, 472, 116, 8);
  } else {
    // Closed wooden doors with iron bands and a keyhole.
    ctx.fillStyle = '#7a5230';
    rr(ctx, 502, 470, 116, 96, 8); ctx.fill();
    ctx.strokeStyle = '#4a2f18';
    ctx.lineWidth = 3;
    for (const x of [530, 560, 590]) { ctx.beginPath(); ctx.moveTo(x, 472); ctx.lineTo(x, 564); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(560, 470, 58, Math.PI, 0); ctx.stroke();
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(506, 500); ctx.lineTo(614, 500); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(506, 540); ctx.lineTo(614, 540); ctx.stroke();
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath(); ctx.arc(560, 522, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2c34';
    ctx.beginPath(); ctx.arc(560, 522, 3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawStarLantern(ctx, S) {
  if (!S.gateOpen && !S.lit.star) return;
  const x = 560, y = 372;
  const sway = Math.sin(S.time * 0.9) * 4;
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(560, 300); ctx.lineTo(x + sway, y - 26); ctx.stroke();
  if (S.lit.star) glow(ctx, x + sway, y, 120, 'rgba(255,214,110,A)', 0.55);
  ctx.fillStyle = S.lit.star ? '#ffe9a8' : '#8a7a5a';
  ctx.beginPath(); ctx.ellipse(x + sway, y, 26, 32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = S.lit.star ? '#c89b3c' : '#5a4a30';
  ctx.lineWidth = 2;
  for (const dy of [-16, 0, 16]) {
    ctx.beginPath(); ctx.ellipse(x + sway, y + dy, 24 - Math.abs(dy) * 0.5, 6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#c89b3c';
  ctx.fillRect(x + sway - 8, y - 38, 16, 8);
  ctx.fillRect(x + sway - 5, y + 30, 10, 8);
  // A little star on its belly.
  ctx.fillStyle = S.lit.star ? '#b97f1e' : '#6a5a3a';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('★', x + sway, y + 1);
}

function drawTree(ctx, S) {
  // Canopy: layered blobs, darker at the edges.
  const sway = Math.sin(S.time * 0.5) * 3;
  ctx.fillStyle = mix('#12280f', '#3a6b2e', S.dawn);
  for (const [x, y, r] of [[800, 285, 95], [880, 235, 115], [970, 285, 95], [840, 320, 80], [930, 320, 80]]) {
    ctx.beginPath(); ctx.arc(x + sway, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = mix('#1d4a20', '#4d8a3e', S.dawn);
  for (const [x, y, r] of [[830, 270, 60], [890, 250, 70], [950, 272, 58]]) {
    ctx.beginPath(); ctx.arc(x + sway, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Trunk with a sleepy face.
  ctx.fillStyle = mix('#4a3220', '#6b4a2a', S.dawn);
  ctx.beginPath();
  ctx.moveTo(848, 560); ctx.quadraticCurveTo(856, 420, 838, 330);
  ctx.lineTo(922, 330); ctx.quadraticCurveTo(904, 420, 912, 560);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(862, 380); ctx.quadraticCurveTo(870, 460, 862, 540); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(898, 380); ctx.quadraticCurveTo(890, 460, 898, 540); ctx.stroke();

  const faceY = 448;
  ctx.strokeStyle = '#2c1e12';
  ctx.fillStyle = '#2c1e12';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (S.spirit === 'awake') {
    for (const ex of [858, 902]) {
      ctx.beginPath(); ctx.arc(ex, faceY, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 3, faceY - 3, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c1e12';
    }
    ctx.beginPath(); ctx.arc(880, faceY + 30, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(232,120,120,0.5)';
    ctx.beginPath(); ctx.ellipse(840, faceY + 18, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(920, faceY + 18, 10, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else if (S.spirit === 'stir') {
    for (const ex of [858, 902]) {
      ctx.beginPath(); ctx.moveTo(ex - 9, faceY); ctx.lineTo(ex + 9, faceY); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(880, faceY + 26, 8, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  } else {
    for (const ex of [858, 902]) {
      ctx.beginPath(); ctx.arc(ex, faceY + 4, 9, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(880, faceY + 30, 7, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // A "Z" drifting up from the sleeping tree.
    const zy = faceY - 30 - ((S.time * 12) % 40);
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.8 - ((S.time * 12) % 40) / 50);
    ctx.fillStyle = '#cfe0ff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('z', 918, zy);
    ctx.restore();
  }

  // Hanging paper lantern on the branch.
  const hx = 1035 + Math.sin(S.time * 0.9) * 5, hy = 388;
  ctx.strokeStyle = '#3a2a18';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1010, 330); ctx.lineTo(hx, hy - 24); ctx.stroke();
  if (S.lit.east) glow(ctx, hx, hy, 95, 'rgba(255,190,90,A)', 0.5);
  ctx.fillStyle = S.lit.east ? '#ffdf9e' : '#b09a78';
  ctx.beginPath(); ctx.ellipse(hx, hy, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = S.lit.east ? '#c89b3c' : '#6a5a3a';
  ctx.lineWidth = 2;
  for (const dy of [-14, 0, 14]) {
    ctx.beginPath(); ctx.ellipse(hx, hy + dy, 22 - Math.abs(dy) * 0.4, 5, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#c89b3c';
  ctx.fillRect(hx - 7, hy - 36, 14, 7);
  ctx.fillRect(hx - 4, hy + 28, 8, 7);
}

function drawStoneLantern(ctx, S) {
  const x = 150, baseY = 600;
  ctx.fillStyle = mix('#3a3a42', '#6a6a72', S.dawn);
  rr(ctx, x - 34, baseY - 14, 68, 16, 4); ctx.fill();
  ctx.fillStyle = mix('#4a4a52', '#7a7a82', S.dawn);
  rr(ctx, x - 14, baseY - 66, 28, 54, 4); ctx.fill();
  if (S.lit.west) glow(ctx, x, baseY - 96, 85, 'rgba(255,200,100,A)', 0.55);
  ctx.fillStyle = mix('#55555e', '#8a8a92', S.dawn);
  rr(ctx, x - 30, baseY - 128, 60, 34, 4); ctx.fill();
  ctx.fillStyle = S.lit.west ? '#ffe9a8' : '#2c2c34';
  ctx.beginPath(); ctx.arc(x, baseY - 111, 11, 0, Math.PI * 2); ctx.fill();
  if (S.lit.west) {
    ctx.fillStyle = '#fff6d0';
    ctx.beginPath(); ctx.arc(x, baseY - 111, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = mix('#3a3a42', '#6a6a72', S.dawn);
  ctx.beginPath(); ctx.moveTo(x - 38, baseY - 128); ctx.lineTo(x + 38, baseY - 128); ctx.lineTo(x + 22, baseY - 152); ctx.lineTo(x - 22, baseY - 152); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(x, baseY - 156, 6, 0, Math.PI * 2); ctx.fill();
}

function drawBush(ctx, S) {
  ctx.fillStyle = mix('#12280f', '#2e5a28', S.dawn);
  for (const [x, y, r] of [[268, 612, 42], [305, 590, 50], [345, 612, 42], [300, 625, 46]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = mix('#1d4a20', '#4d8a3e', S.dawn);
  for (const [x, y, r] of [[282, 600, 26], [318, 596, 28], [300, 618, 24]]) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  // Fireflies: bright while the jar is empty, fewer once caught.
  const n = S.jarFull ? 5 : FLIES.length;
  for (let i = 0; i < n; i++) {
    const f = FLIES[i];
    const fx = f.cx + Math.sin(S.time * f.speed + f.phase) * f.amp;
    const fy = f.cy + Math.cos(S.time * f.speed * 0.8 + f.phase) * f.amp * 0.5;
    const a = 0.55 + Math.sin(S.time * 2.2 + f.phase * 3) * 0.4;
    glow(ctx, fx, fy, 12, `rgba(190,255,120,A)`, Math.max(0.1, a * 0.5));
    ctx.fillStyle = `rgba(220,255,140,${Math.max(0.2, a)})`;
    ctx.beginPath(); ctx.arc(fx, fy, f.r, 0, Math.PI * 2); ctx.fill();
  }
  // A few drifters across the whole garden.
  for (const f of DRIFTERS) {
    const fx = f.x + Math.sin(S.time * f.speed + f.phase) * f.amp;
    const fy = f.y + Math.cos(S.time * f.speed * 0.7 + f.phase) * 12;
    ctx.fillStyle = `rgba(200,255,130,${0.35 + Math.sin(S.time * 1.8 + f.phase) * 0.2})`;
    ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, Math.PI * 2); ctx.fill();
  }
}

function drawNara(ctx, S) {
  const n = S.nara;
  const bob = n.walking ? Math.abs(Math.sin(S.time * 9)) * 4 : Math.sin(S.time * 1.6) * 2;
  const x = n.x, y = n.y - bob;
  const dir = n.dir;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Soft shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Cloak.
  const cloak = ctx.createLinearGradient(0, -78, 0, 0);
  cloak.addColorStop(0, '#2e7f8a');
  cloak.addColorStop(1, '#1d5560');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -82);
  ctx.quadraticCurveTo(20, -78, 22, -52);
  ctx.quadraticCurveTo(26, -22, 30, 0);
  ctx.quadraticCurveTo(0, 6, -30, 0);
  ctx.quadraticCurveTo(-26, -22, -22, -52);
  ctx.quadraticCurveTo(-20, -78, 0, -82);
  ctx.closePath(); ctx.fill();
  // Hood + face.
  ctx.fillStyle = '#2e7f8a';
  ctx.beginPath(); ctx.arc(2, -72, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(6, -70, 11, 0, Math.PI * 2); ctx.fill();
  // Hair bun.
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath(); ctx.arc(-6, -84, 7, 0, Math.PI * 2); ctx.fill();
  // Eyes.
  ctx.fillStyle = '#241a12';
  ctx.beginPath(); ctx.arc(9, -71, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -71, 1.8, 0, Math.PI * 2); ctx.fill();
  // Little lantern in her hand, swinging as she walks.
  const swing = n.walking ? Math.sin(S.time * 9) * 0.25 : Math.sin(S.time * 1.6) * 0.08;
  ctx.save();
  ctx.translate(24, -34);
  ctx.rotate(swing);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 0); ctx.stroke();
  glow(ctx, 0, 8, 16, 'rgba(255,214,120,A)', 0.6);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(0, 8, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

// --- interface: top bar, inventory, dialogue, overlays -------------------

function drawTopBar(ctx, S) {
  ctx.fillStyle = 'rgba(8,12,30,0.55)';
  ctx.fillRect(0, 0, W, 46);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('✦ Nara and the Starlight Garden', 18, 24);
  ctx.fillStyle = '#dfe8ff';
  ctx.font = '15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  const litCount = (S.lit.west ? 1 : 0) + (S.lit.east ? 1 : 0) + (S.lit.star ? 1 : 0);
  ctx.fillText(S.won ? 'The garden wakes!' : `Light the three star-lanterns before dawn — ${litCount} of 3 lit`, 640, 24);
  // Lantern dots.
  for (let i = 0; i < 3; i++) {
    const lit = [S.lit.west, S.lit.east, S.lit.star][i];
    const cx = 1120 + i * 30;
    ctx.fillStyle = lit ? '#ffd76a' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(cx, 23, 9, 0, Math.PI * 2); ctx.fill();
    if (lit) glow(ctx, cx, 23, 18, 'rgba(255,214,110,A)', 0.5);
  }
  // Mute button.
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  rr(ctx, 1218, 10, 46, 26, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(S.muted ? '🔇' : '🔊', 1241, 24);
}

function drawBottomBar(ctx, S) {
  ctx.fillStyle = 'rgba(8,12,30,0.72)';
  ctx.fillRect(0, 694, W, 106);
  ctx.strokeStyle = 'rgba(255,233,168,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 694); ctx.lineTo(W, 694); ctx.stroke();

  // Inventory: two slots.
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.fillText('SATCHEL', 22, 716);
  const slots = [
    { item: ITEMS[0], x: 22 },
    { item: S.jarFull ? { ...ITEMS[1], name: 'Jar of Fireflies', glyph: '✨' } : ITEMS[1], x: 108 },
  ];
  for (let i = 0; i < slots.length; i++) {
    const { item, x } = slots[i];
    const selected = S.selected === item.id;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.35)' : 'rgba(255,255,255,0.10)';
    rr(ctx, x, 724, 72, 62, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : 'rgba(255,255,255,0.35)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, x, 724, 72, 62, 8); ctx.stroke();
    ctx.font = '30px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.glyph, x + 36, 760);
    // The picked-up item's name turns gold, so the selection reads at a glance.
    ctx.fillStyle = selected ? '#ffd76a' : '#e8ecff';
    ctx.font = 'bold 10px Verdana, sans-serif';
    ctx.fillText(item.name, x + 36, 782);
    if (S.jarFull && item.id === 'jar') glow(ctx, x + 36, 748, 26, 'rgba(190,255,120,A)', 0.35);
  }

  // Dialogue panel.
  ctx.textAlign = 'left';
  const dx = 206;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`${S.dialogue.speaker}:`, dx, 724);
  ctx.fillStyle = '#f4f6ff';
  ctx.font = '17px Georgia, serif';
  const lines = wrapText(ctx, S.dialogue.text, W - dx - 40);
  lines.forEach((ln, i) => ctx.fillText(ln, dx, 750 + i * 22));
  ctx.fillStyle = 'rgba(255,233,168,0.7)';
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillText('Click a glowing spot, or Tab + Enter · 1/2 pick an item · H hint · M sound', dx, 792);
}

// --- overlays ---------------------------------------------------------------

function drawTitle(ctx, S) {
  ctx.fillStyle = 'rgba(6,8,24,0.62)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Nara and the', 640, 300);
  ctx.fillText('Starlight Garden', 640, 360);
  ctx.fillStyle = '#dfe8ff';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('A tiny point-and-click tale: light three lanterns before dawn', 640, 408);
  ctx.fillText('and wake the sleeping Spirit Tree.', 640, 436);
  const pulse = 0.6 + Math.sin(S.time * 2.4) * 0.4;
  ctx.fillStyle = `rgba(255,233,168,${pulse})`;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('— Click anywhere or press Enter to begin —', 640, 500);
  ctx.fillStyle = 'rgba(223,232,255,0.75)';
  ctx.font = '14px Verdana, sans-serif';
  ctx.fillText('Mouse to explore · Tab cycles the glowing spots · 1 / 2 pick up an item · H for a hint', 640, 544);
}

function drawWin(ctx, S) {
  ctx.fillStyle = 'rgba(20,16,40,0.45)';
  ctx.fillRect(0, 0, W, H);
  // Falling petals.
  for (const p of S.petals) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('The Garden Wakes!', 640, 300);
  ctx.fillStyle = '#fff6e0';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Petals drift, birds sing, morning light spills over the path.', 640, 344);
  ctx.fillText('Nara did it — three lanterns, one brave little keeper.', 640, 374);
  const pulse = 0.6 + Math.sin(S.time * 2.4) * 0.4;
  ctx.fillStyle = `rgba(255,233,168,${pulse})`;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('— Press R to play again —', 640, 430);
}

// --- main entry -------------------------------------------------------------

export function activeHotspots(S) {
  return HOTSPOTS.filter((h) => !h.gated || S.gateOpen);
}

export function draw(ctx, S) {
  ctx.clearRect(0, 0, W, H);
  drawSky(ctx, S);
  drawHedgeAndGate(ctx, S);
  drawStarLantern(ctx, S);
  drawGround(ctx, S);
  drawTree(ctx, S);
  drawStoneLantern(ctx, S);
  drawBush(ctx, S);

  // Hotspot glows: a breathing ring and a floating mark above each one.
  for (const h of activeHotspots(S)) {
    const pulse = 0.5 + Math.sin(S.time * 2.2 + h.x) * 0.3;
    const isHover = S.hover === h.id;
    const isFocus = S.focus >= 0 && activeHotspots(S)[S.focus] === h;
    // With the Brass Key in hand, the locked gate's mark turns into a key:
    // the game tells the player the gate is ready to open.
    const glyph = h.id === 'gate' && !S.gateOpen && S.selected === 'key' ? '🗝' : h.glyph;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : 0.45 + pulse * 0.4;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = isHover ? 3.5 : 2;
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r * (0.55 + pulse * 0.12), 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = isHover ? 1 : 0.75;
    ctx.font = '26px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(glyph, h.x, h.y - h.r - 8 + Math.sin(S.time * 1.8 + h.x) * 4);
    ctx.restore();
    if (isFocus) {
      ctx.save();
      ctx.strokeStyle = '#fff';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawNara(ctx, S);
  drawTopBar(ctx, S);
  drawBottomBar(ctx, S);

  // Hover label near the cursor.
  if (S.hover && S.mouse) {
    const h = activeHotspots(S).find((x) => x.id === S.hover);
    if (h) {
      ctx.font = 'bold 14px Verdana, sans-serif';
      const tw = ctx.measureText(h.label).width + 24;
      const lx = Math.min(Math.max(S.mouse.x + 14, 8), W - tw - 8);
      const ly = Math.max(S.mouse.y - 34, 52);
      ctx.fillStyle = 'rgba(8,12,30,0.88)';
      rr(ctx, lx, ly, tw, 26, 6); ctx.fill();
      ctx.strokeStyle = '#ffd76a';
      ctx.lineWidth = 1;
      rr(ctx, lx, ly, tw, 26, 6); ctx.stroke();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(h.label, lx + 12, ly + 14);
    }
  }

  if (!S.started) drawTitle(ctx, S);
  if (S.won) drawWin(ctx, S);
}
