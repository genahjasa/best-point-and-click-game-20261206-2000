// The painter: everything the night garden shows, drawn fresh every frame on
// one canvas. All art is code here — gradients, arcs and paths, no images.
import { GARDEN_HEIGHT, GARDEN_WIDTH, GROUND_Y, litCount } from './state.js';
import { GATE, KEY_STONE, PAPER_LANTERN, POND, STAR_LANTERN, STONE_LANTERN, TREE, hotspots } from './world.js';

function skyGradient(ctx, dawn) {
  const g = ctx.createLinearGradient(0, 0, 0, GARDEN_HEIGHT);
  if (dawn <= 0) {
    g.addColorStop(0, '#0b1030');
    g.addColorStop(0.45, '#1b2a52');
    g.addColorStop(0.72, '#2c4a63');
    g.addColorStop(1, '#101d33');
  } else {
    g.addColorStop(0, '#3a2a5e');
    g.addColorStop(0.45, '#7a4a6e');
    g.addColorStop(0.72, '#c97e5a');
    g.addColorStop(1, '#f2b879');
  }
  return g;
}

function drawStars(ctx, state) {
  for (const s of state.stars) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(state.time * 0.9 + s.twinkle));
    ctx.globalAlpha = a * (1 - state.dawn * 0.85);
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, state) {
  const x = 1120;
  const y = 110;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 120);
  glow.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
  glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 120, y - 120, 240, 240);
  ctx.fillStyle = '#ffefc0';
  ctx.beginPath();
  ctx.arc(x, y, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214, 190, 140, 0.7)';
  ctx.beginPath();
  ctx.arc(x - 14, y - 8, 8, 0, Math.PI * 2);
  ctx.arc(x + 12, y + 14, 6, 0, Math.PI * 2);
  ctx.arc(x + 16, y - 18, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx) {
  ctx.fillStyle = '#16263f';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(320, 520, 640, GROUND_Y - 6);
  ctx.quadraticCurveTo(960, 540, 1280, GROUND_Y - 18);
  ctx.lineTo(1280, GROUND_Y + 40);
  ctx.lineTo(0, GROUND_Y + 40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0f2b26';
  ctx.fillRect(0, GROUND_Y, GARDEN_WIDTH, GARDEN_HEIGHT - GROUND_Y);
  // A winding path from the gate to the pond.
  ctx.fillStyle = '#274b3f';
  ctx.beginPath();
  ctx.moveTo(1180, GROUND_Y + 4);
  ctx.quadraticCurveTo(900, 660, 640, 700);
  ctx.quadraticCurveTo(420, 730, 180, 780);
  ctx.lineTo(240, 800);
  ctx.quadraticCurveTo(460, 760, 660, 730);
  ctx.quadraticCurveTo(920, 690, 1210, 640);
  ctx.closePath();
  ctx.fill();
}

function drawTree(ctx, state) {
  const lit = litCount(state.lanterns);
  // Trunk: a wide, gnarled shape.
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(612, 612);
  ctx.quadraticCurveTo(600, 480, 618, 380);
  ctx.quadraticCurveTo(626, 330, 640, 300);
  ctx.quadraticCurveTo(654, 330, 662, 380);
  ctx.quadraticCurveTo(680, 480, 668, 612);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2617';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(640, 560);
  ctx.quadraticCurveTo(560, 470, 500, 400);
  ctx.moveTo(640, 520);
  ctx.quadraticCurveTo(730, 440, 790, 380);
  ctx.moveTo(640, 470);
  ctx.quadraticCurveTo(640, 380, 640, 320);
  ctx.stroke();
  // Canopy: overlapping deep-green puffs.
  const puffs = [
    [640, 250, 150], [520, 300, 105], [760, 300, 105],
    [560, 210, 95], [720, 210, 95], [640, 180, 90],
  ];
  for (const [x, y, r] of puffs) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r);
    g.addColorStop(0, state.won ? '#3f7a4a' : '#234d33');
    g.addColorStop(1, state.won ? '#2c5a37' : '#142f1e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fireflies' home: tiny lights sleeping in the canopy until the tree wakes.
  if (state.won) {
    for (let i = 0; i < 12; i += 1) {
      const a = i * 2.4 + state.time * 0.4;
      const x = 640 + Math.cos(a) * (40 + (i % 4) * 28);
      const y = 250 + Math.sin(a * 1.3) * 70;
      ctx.fillStyle = 'rgba(255, 230, 130, 0.9)';
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // The tree's face: closed eyes while asleep, open and smiling when awake.
  ctx.strokeStyle = '#0f2416';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (state.won) {
    ctx.beginPath();
    ctx.arc(612, 420, 9, 0, Math.PI * 2);
    ctx.arc(668, 420, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#0f2416';
    ctx.beginPath();
    ctx.arc(612, 420, 3.5, 0, Math.PI * 2);
    ctx.arc(668, 420, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(640, 452, 16, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(612, 420, 10, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(668, 420, 10, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(628, 458);
    ctx.lineTo(652, 458);
    ctx.stroke();
  }
  // A plaque of moss at the trunk's foot counts the lights.
  ctx.fillStyle = 'rgba(10, 20, 14, 0.65)';
  ctx.beginPath();
  ctx.roundRect(596, 560, 88, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`✦ ${lit} / 3 ✦`, 640, 578);
}

function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawStoneLantern(ctx, state) {
  const { x, y } = STONE_LANTERN;
  const lit = state.lanterns.stone;
  if (lit) glow(ctx, x, y - 26, 120, 'rgba(255, 190, 90, 0.5)');
  ctx.fillStyle = '#6f7480';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 34);
  ctx.lineTo(x - 26, y - 6);
  ctx.lineTo(x + 26, y - 6);
  ctx.lineTo(x + 34, y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8f9c';
  ctx.fillRect(x - 30, y - 58, 60, 52);
  ctx.fillStyle = lit ? '#ffd97a' : '#2a2f3d';
  ctx.fillRect(x - 20, y - 48, 40, 32);
  if (lit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(x, y - 32, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5d626e';
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 58);
  ctx.lineTo(x, y - 82);
  ctx.lineTo(x + 38, y - 58);
  ctx.closePath();
  ctx.fill();
}

function drawPaperLantern(ctx, state) {
  const { x, y } = PAPER_LANTERN;
  const lit = state.lanterns.paper;
  const sway = Math.sin(state.time * 0.8) * 4;
  // A long bough reaches out from the Spirit Tree's canopy to hold the string,
  // so the lantern hangs from the tree instead of floating in the sky.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(760, 300);
  ctx.quadraticCurveTo(880, 250, x, 238);
  ctx.stroke();
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, 238);
  ctx.lineTo(x + sway, y - 34);
  ctx.stroke();
  if (lit) glow(ctx, x + sway, y, 130, 'rgba(255, 170, 110, 0.55)');
  ctx.fillStyle = lit ? '#ffb37a' : '#c98f6a';
  ctx.beginPath();
  ctx.ellipse(x + sway, y, 34, 40, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 60, 30, 0.55)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + sway, y + i * 14, 30 - Math.abs(i) * 6, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (lit) {
    ctx.fillStyle = '#fff0b8';
    ctx.beginPath();
    ctx.arc(x + sway, y, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(x + sway - 8, y - 46, 16, 8);
  ctx.fillRect(x + sway - 8, y + 38, 16, 8);
}

function drawStarLantern(ctx, state) {
  const { x, y } = STAR_LANTERN;
  const lit = state.lanterns.star;
  const pulse = lit ? 1 + Math.sin(state.time * 2.2) * 0.08 : 1;
  if (lit) glow(ctx, x, y, 170, 'rgba(255, 220, 120, 0.65)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = lit ? '#ffe27a' : '#8a7a52';
  ctx.strokeStyle = '#6b5a2e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? 34 : 15;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  if (lit) {
    ctx.fillStyle = '#fff8d0';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGate(ctx, state) {
  const { x, y } = GATE;
  // Hedge wall along the right edge.
  ctx.fillStyle = '#173a24';
  ctx.beginPath();
  ctx.roundRect(1120, 330, 160, 300, 18);
  ctx.fill();
  ctx.fillStyle = '#1d4a2e';
  for (let i = 0; i < 14; i += 1) {
    ctx.beginPath();
    ctx.arc(1130 + (i % 5) * 32, 350 + Math.floor(i / 5) * 70, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  // The arched gate.
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 110);
  ctx.lineTo(x - 52, y);
  ctx.quadraticCurveTo(x, y - 64, x + 52, y);
  ctx.lineTo(x + 52, y + 110);
  ctx.closePath();
  ctx.fill();
  if (state.gate.open) {
    const g = ctx.createLinearGradient(x, y - 40, x, y + 110);
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(1, '#c98f4a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 42, y + 108);
    ctx.lineTo(x - 42, y + 6);
    ctx.quadraticCurveTo(x, y - 48, x + 42, y + 6);
    ctx.lineTo(x + 42, y + 108);
    ctx.closePath();
    ctx.fill();
    // Open doors swung outwards.
    ctx.fillStyle = '#5a4026';
    ctx.save();
    ctx.translate(x - 48, y + 60);
    ctx.rotate(0.7);
    ctx.fillRect(-6, -52, 12, 104);
    ctx.restore();
    ctx.save();
    ctx.translate(x + 48, y + 60);
    ctx.rotate(-0.7);
    ctx.fillRect(-6, -52, 12, 104);
    ctx.restore();
  } else {
    ctx.strokeStyle = '#241708';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + i * 22, y - 30);
      ctx.lineTo(x + i * 22, y + 106);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x - 46, y + 30);
    ctx.lineTo(x + 46, y + 30);
    ctx.moveTo(x - 46, y + 80);
    ctx.lineTo(x + 46, y + 80);
    ctx.stroke();
    ctx.fillStyle = '#d8b25e';
    ctx.beginPath();
    ctx.arc(x, y + 56, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#241708';
    ctx.beginPath();
    ctx.arc(x, y + 56, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPond(ctx, state) {
  const { x, y, rx, ry } = POND;
  const g = ctx.createRadialGradient(x, y, 10, x, y, rx);
  g.addColorStop(0, '#274b63');
  g.addColorStop(0.7, '#16283e');
  g.addColorStop(1, '#0c1a2c');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  // Moon's reflection, shimmering.
  ctx.fillStyle = 'rgba(255, 240, 190, 0.35)';
  ctx.beginPath();
  ctx.ellipse(x + 40 + Math.sin(state.time * 0.6) * 6, y - 4, 46, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 190, 0.18)';
  ctx.beginPath();
  ctx.ellipse(x + 40, y + 12, 30, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Reeds at the pond's edge.
  ctx.strokeStyle = '#2c5a37';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i += 1) {
    const rx0 = x - 190 + i * 16;
    const sway = Math.sin(state.time + i) * 4;
    ctx.beginPath();
    ctx.moveTo(rx0, y + 18);
    ctx.quadraticCurveTo(rx0 + sway, y - 22, rx0 + sway * 2, y - 38 - (i % 3) * 8);
    ctx.stroke();
  }
  for (const ripple of state.pond.ripples) {
    ctx.strokeStyle = `rgba(190, 220, 255, ${0.7 * ripple.life})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, ripple.r, ripple.r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawKeyStone(ctx, state) {
  const { x, y } = KEY_STONE;
  ctx.fillStyle = '#5d626e';
  ctx.beginPath();
  ctx.ellipse(x, y, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#767b88';
  ctx.beginPath();
  ctx.ellipse(x, y - 4, 44, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!state.key.taken) {
    const bobY = Math.sin(state.time * 2) * 3;
    glow(ctx, x, y - 22 + bobY, 46, 'rgba(255, 215, 120, 0.4)');
    ctx.strokeStyle = '#d8b25e';
    ctx.fillStyle = '#e8c86a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 8, y - 22 + bobY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - 22 + bobY);
    ctx.lineTo(x + 22, y - 14 + bobY);
    ctx.moveTo(x + 14, y - 18 + bobY);
    ctx.lineTo(x + 14, y - 8 + bobY);
    ctx.moveTo(x + 20, y - 16 + bobY);
    ctx.lineTo(x + 20, y - 7 + bobY);
    ctx.stroke();
  }
}

function drawFireflies(ctx, state) {
  for (const fly of state.fireflies) {
    if (fly.caught || fly.hidden) continue;
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 3 + fly.phase * 3);
    glow(ctx, fly.x, fly.y, 26 * pulse + 10, `rgba(200, 255, 140, ${0.35 * pulse})`);
    ctx.fillStyle = '#e8ffb0';
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(120, 160, 60, 0.9)';
    ctx.beginPath();
    ctx.ellipse(fly.x, fly.y + 2, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNara(ctx, state) {
  const n = state.nara;
  const bobY = n.walking ? Math.abs(Math.sin(n.bob)) * 4 : Math.sin(state.time * 1.6) * 1.5;
  const x = n.x;
  const y = n.y - bobY;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(n.facing, 1);
  // Cloak.
  ctx.fillStyle = '#2e7f7a';
  ctx.beginPath();
  ctx.moveTo(-6, -58);
  ctx.quadraticCurveTo(-20, -30, -24, 0);
  ctx.quadraticCurveTo(0, 5, 24, 0);
  ctx.quadraticCurveTo(20, -30, 6, -58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1d5a56';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Amber scarf.
  ctx.fillStyle = '#e8a33d';
  ctx.fillRect(-12, -52, 24, 7);
  ctx.beginPath();
  ctx.moveTo(8, -46);
  ctx.quadraticCurveTo(16, -30, 12, -18);
  ctx.lineTo(4, -20);
  ctx.quadraticCurveTo(8, -34, 2, -46);
  ctx.closePath();
  ctx.fill();
  // Head and hair.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1e';
  ctx.beginPath();
  ctx.arc(0, -70, 13, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(14, -58, 12, -52);
  ctx.lineTo(10, -64);
  ctx.quadraticCurveTo(12, -72, 0, -74);
  ctx.quadraticCurveTo(-12, -72, -10, -64);
  ctx.lineTo(-12, -52);
  ctx.quadraticCurveTo(-14, -58, -13, -68);
  ctx.closePath();
  ctx.fill();
  // Star hairpin.
  ctx.fillStyle = '#ffe27a';
  ctx.beginPath();
  ctx.arc(11, -76, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Feet peeking out while walking.
  if (n.walking) {
    ctx.fillStyle = '#5a4026';
    const step = Math.sin(n.bob) * 6;
    ctx.beginPath();
    ctx.ellipse(-8 + step, 2, 6, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(8 - step, 2, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // The jar's glow follows her when it holds light.
  if (state.jar > 0) {
    glow(ctx, x + 16 * n.facing, y - 30, 26 + state.jar * 8, 'rgba(220, 255, 150, 0.35)');
  }
}

function drawSparkles(ctx, state) {
  for (const s of state.sparkles) {
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(8, 14, 26, 0.82)';
  ctx.fillRect(0, 748, GARDEN_WIDTH, 52);
  ctx.fillStyle = 'rgba(255, 233, 168, 0.25)';
  ctx.fillRect(0, 748, GARDEN_WIDTH, 1);
  ctx.fillStyle = '#c9d4e8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Satchel', 18, 768);
  // Slot 1: the firefly jar.
  drawSlot(ctx, 96, 754, 40, state.selected === 'jar', '1');
  drawJar(ctx, 116, 774, state.jar);
  ctx.fillStyle = '#e8eefc';
  ctx.font = '13px Georgia, serif';
  ctx.fillText(state.jar === 0 ? 'Firefly Jar — empty' : `Firefly Jar — ${state.jar} light${state.jar > 1 ? 's' : ''}`, 146, 772);
  // Slot 2: the Brass Key.
  drawSlot(ctx, 330, 754, 40, state.selected === 'key', '2');
  if (state.key.taken) drawKeyIcon(ctx, 350, 774);
  else {
    ctx.fillStyle = 'rgba(200, 210, 230, 0.35)';
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', 350, 782);
  }
  ctx.fillStyle = state.key.taken ? '#e8eefc' : 'rgba(200, 210, 230, 0.45)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.key.taken ? 'Brass Key' : 'Brass Key — not found', 380, 772);
  // Lantern tally and keys, right side.
  const lit = litCount(state.lanterns);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`✦ Lanterns ${lit} / 3`, 1262, 770);
  ctx.fillStyle = '#9fb0cc';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Tab cycle · Enter use · H hint · M mute · R restart', 1262, 790);
}

function drawSlot(ctx, x, y, size, selected, keyLabel) {
  ctx.fillStyle = selected ? 'rgba(255, 227, 122, 0.22)' : 'rgba(255, 255, 255, 0.06)';
  ctx.strokeStyle = selected ? '#ffe37a' : 'rgba(200, 210, 230, 0.4)';
  ctx.lineWidth = selected ? 2 : 1;
  ctx.beginPath();
  ctx.roundRect(x, y, size, size, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#9fb0cc';
  ctx.font = '10px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(keyLabel, x + 4, y + 11);
}

function drawJar(ctx, x, y, count) {
  ctx.strokeStyle = '#cfe8ff';
  ctx.lineWidth = 2;
  ctx.fillStyle = count > 0 ? 'rgba(232, 255, 176, 0.85)' : 'rgba(160, 190, 220, 0.18)';
  ctx.beginPath();
  ctx.roundRect(x - 9, y - 12, 18, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8a97ad';
  ctx.fillRect(x - 7, y - 16, 14, 5);
  if (count > 0) {
    ctx.fillStyle = '#fff3c4';
    for (let i = 0; i < count; i += 1) {
      ctx.beginPath();
      ctx.arc(x - 4 + i * 4, y + 2 - (i % 2) * 5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawKeyIcon(ctx, x, y) {
  ctx.strokeStyle = '#e8c86a';
  ctx.fillStyle = '#e8c86a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x - 6, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 1, y);
  ctx.lineTo(x + 16, y);
  ctx.moveTo(x + 11, y);
  ctx.lineTo(x + 11, y + 6);
  ctx.moveTo(x + 15, y);
  ctx.lineTo(x + 15, y + 5);
  ctx.stroke();
}

function drawDialogue(ctx, state) {
  const d = state.dialogue;
  ctx.fillStyle = 'rgba(8, 14, 26, 0.78)';
  ctx.beginPath();
  ctx.roundRect(180, 684, 920, 60, 10);
  ctx.fill();
  ctx.strokeStyle = d.speaker === 'Spirit Tree' ? 'rgba(140, 220, 160, 0.5)' : 'rgba(255, 227, 122, 0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = d.speaker === 'Spirit Tree' ? '#a8e8b8' : '#ffe37a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, 200, 704);
  ctx.fillStyle = '#eef2fb';
  ctx.font = '16px Georgia, serif';
  wrapText(ctx, d.text, 200, 726, 880, 18);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line !== '') ctx.fillText(line, x, cy);
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(6, 10, 22, 0.55)';
  ctx.fillRect(0, 0, GARDEN_WIDTH, GARDEN_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('Nara and the', 640, 250);
  ctx.fillText('Starlight Garden', 640, 312);
  ctx.fillStyle = '#eef2fb';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('One night to light three star-lanterns, or the old garden sleeps forever.', 640, 360);
  ctx.fillStyle = '#c9d4e8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Click a firefly to catch it · Click a lantern to light it · Talk to the Spirit Tree', 640, 398);
  ctx.fillStyle = '#ffe37a';
  ctx.font = 'bold 20px Georgia, serif';
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 2.4);
  ctx.globalAlpha = pulse;
  ctx.fillText('— Click anywhere to begin —', 640, 452);
  ctx.globalAlpha = 1;
}

function drawWin(ctx, state) {
  // A light veil only: the dawn garden and the tree's open eyes stay visible
  // below the words.
  ctx.fillStyle = 'rgba(20, 16, 8, 0.32)';
  ctx.fillRect(0, 0, GARDEN_WIDTH, GARDEN_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('The garden wakes!', 640, 216);
  ctx.fillStyle = '#fdf6dd';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Three lanterns burn, the Spirit Tree opens its eyes,', 640, 264);
  ctx.fillText('and dawn breaks over the Starlight Garden.', 640, 294);
  ctx.fillStyle = '#ffe37a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Press R to play again', 640, 336);
}

function drawHover(ctx, state) {
  const m = state.mouse;
  if (m.x < 0 || state.title) return;
  const list = hotspots(state);
  const focused = state.focusIndex >= 0 ? list[state.focusIndex] : null;
  if (focused) {
    ctx.strokeStyle = 'rgba(255, 227, 122, 0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(focused.x, focused.y, focused.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.hoverLabel) {
    ctx.font = '14px Georgia, serif';
    const w = ctx.measureText(state.hoverLabel).width + 20;
    let x = Math.min(m.x + 16, GARDEN_WIDTH - w - 8);
    let y = Math.max(12, m.y - 34);
    ctx.fillStyle = 'rgba(8, 14, 26, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.fillText(state.hoverLabel, x + 10, y + 18);
  }
}

/** Paint one frame of the garden. */
export function draw(ctx, state) {
  ctx.clearRect(0, 0, GARDEN_WIDTH, GARDEN_HEIGHT);
  ctx.fillStyle = skyGradient(ctx, state.dawn);
  ctx.fillRect(0, 0, GARDEN_WIDTH, GARDEN_HEIGHT);
  drawStars(ctx, state);
  drawMoon(ctx, state);
  drawHills(ctx);
  drawTree(ctx, state);
  drawStarLantern(ctx, state);
  drawPaperLantern(ctx, state);
  drawStoneLantern(ctx, state);
  drawGate(ctx, state);
  drawPond(ctx, state);
  drawKeyStone(ctx, state);
  drawFireflies(ctx, state);
  drawNara(ctx, state);
  drawSparkles(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawHover(ctx, state);
  if (state.title) drawTitle(ctx, state);
  else if (state.won && state.dawn > 0.6) drawWin(ctx, state);
}
