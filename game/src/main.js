// main.js — "Nara and the Starlight Garden": the game itself.
// State, input (mouse + keyboard), the little puzzle chain and the loop.
// The painting lives in render.js, the sounds in audio.js, the facts of
// the world in world.js. Play it: click a glowing spot and Nara walks
// over and uses it; Tab cycles the spots, Enter uses one, 1/2 pick an
// inventory item, H asks for a hint, M toggles sound, R restarts a win.
// The garden gate only opens while the Brass Key is picked up (press 1
// or click it in the satchel) — the puzzle is solved from the story,
// not by combining everything with everything.
//
// Screenshots: ?shot=start | play | lanterns | win puts the game straight
// into that moment (title skipped) so a headless browser can capture it.

import { W, H, HOTSPOTS, LINES, POND } from './world.js';
import { draw, activeHotspots } from './render.js';
import { Sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sfx = new Sfx();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function freshState() {
  return {
    started: false,
    time: 0,
    dawn: 0,
    lit: { west: false, east: false, star: false },
    jarFull: false,
    gateOpen: false,
    won: false,
    spirit: 'sleep',
    nara: { x: 640, y: 700, tx: 640, walking: false, dir: 1 },
    hover: null,
    focus: -1,
    mouse: null,
    dialogue: { speaker: LINES.intro[0], text: LINES.intro[1] },
    selected: null,
    muted: false,
    petals: [],
  };
}

const S = freshState();

function say(key) {
  const [speaker, text] = LINES[key];
  S.dialogue = { speaker, text };
}

function litCount() {
  return (S.lit.west ? 1 : 0) + (S.lit.east ? 1 : 0) + (S.lit.star ? 1 : 0);
}

// --- the puzzle -------------------------------------------------------------

function useHotspot(id) {
  if (!S.started || S.won) return;
  const hs = activeHotspots(S);
  const h = hs.find((x) => x.id === id);
  if (!h) return;
  // Nara walks over first; the action fires when she arrives.
  S.nara.tx = h.stand.x;
  S.nara.dir = h.stand.x >= S.nara.x ? 1 : -1;
  S.nara.walking = true;
  S.pending = id;
  sfx.ensure();
  sfx.click();
}

function arrive() {
  const id = S.pending;
  S.pending = null;
  if (!id) return;
  switch (id) {
    case 'bush':
      if (S.jarFull) { say('bushAgain'); sfx.chime(); }
      else { S.jarFull = true; say('bushFirst'); sfx.pickup(); }
      break;
    case 'lantern-west':
      if (S.lit.west) { say('lanternDone'); sfx.chime(); }
      else if (!S.jarFull) { say('lanternDark'); sfx.sleepy(); }
      else { S.lit.west = true; say('lanternLit'); sfx.lantern(); checkSpirit(); }
      break;
    case 'lantern-east':
      if (S.lit.east) { say('lanternDone'); sfx.chime(); }
      else if (!S.jarFull) { say('lanternDark'); sfx.sleepy(); }
      else { S.lit.east = true; say('lanternLit'); sfx.lantern(); checkSpirit(); }
      break;
    case 'gate':
      if (S.gateOpen) { say('gateOpenAgain'); sfx.chime(); }
      else if (S.selected !== 'key') {
        // The gate is the game's one keyed lock: the Brass Key must be
        // picked up first, so the satchel is part of the puzzle.
        say('gateLocked');
        sfx.click();
      } else {
        S.gateOpen = true;
        say('gateOpen');
        sfx.gate();
      }
      break;
    case 'lantern-star':
      if (S.lit.star) { say('lanternDone'); sfx.chime(); }
      else if (!S.jarFull) { say('lanternDark'); sfx.sleepy(); }
      else { S.lit.star = true; say('starLit'); sfx.lantern(); checkSpirit(); }
      break;
    case 'tree':
      if (S.won) break;
      if (litCount() === 3) {
        S.won = true;
        S.spirit = 'awake';
        say('win');
        sfx.win();
        seedPetals();
      } else if (litCount() === 2) { say('treeAlmost'); sfx.sleepy(); }
      else if (litCount() === 1) { say('treeOne'); sfx.sleepy(); }
      else { say('treeSleepy'); sfx.sleepy(); }
      break;
  }
}

// The tree stirs as the lanterns catch: two lit and it half-wakes.
function checkSpirit() {
  if (litCount() === 2 && S.spirit === 'sleep') S.spirit = 'stir';
  if (litCount() === 3) { S.spirit = 'stir'; say('hintTree'); }
}

function seedPetals() {
  S.petals = Array.from({ length: 40 }, (_, i) => ({
    x: (i * 97) % W, y: -20 - (i * 53) % 300,
    vy: 24 + (i % 5) * 8, sway: 20 + (i % 4) * 12,
    phase: i * 0.7, rot: i * 0.4,
    c: ['#f2a7c3', '#ffd76a', '#ffffff', '#e58bb1'][i % 4],
  }));
}

function hint() {
  if (S.won) return;
  if (!S.jarFull) say('hintStart');
  else if (litCount() < 2) say('hintJar');
  else if (litCount() === 2) say(S.gateOpen ? 'hintTree' : 'hintGate');
  else say('hintTree');
  sfx.ensure();
  sfx.chime();
}

// Pick an inventory item up (or put it back): the key answers in words
// the first time it is picked, so the player learns what it is for.
function pickItem(slot) {
  if (S.selected === slot) { S.selected = null; }
  else {
    const firstKey = slot === 'key' && S.selected !== 'key';
    S.selected = slot;
    if (firstKey) say('keyPicked');
  }
  sfx.ensure();
  sfx.select();
}

function pondAt(p) {
  const dx = (p.x - POND.x) / POND.rx, dy = (p.y - POND.y) / POND.ry;
  return dx * dx + dy * dy <= 1;
}

// --- input ------------------------------------------------------------------

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const sx = W / r.width, sy = H / r.height;
  return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
}

function hotspotAt(p) {
  for (const h of activeHotspots(S)) {
    const dx = p.x - h.x, dy = p.y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}

function slotAt(p) {
  if (p.y >= 724 && p.y <= 786) {
    if (p.x >= 22 && p.x <= 94) return 'key';
    if (p.x >= 108 && p.x <= 180) return 'jar';
  }
  return null;
}

canvas.addEventListener('mousemove', (e) => {
  const p = toGame(e);
  S.mouse = p;
  const h = hotspotAt(p);
  S.hover = h ? h.id : null;
  canvas.style.cursor = h || slotAt(p) ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  sfx.ensure();
  const p = toGame(e);
  if (!S.started) { S.started = true; sfx.pickup(); return; }
  if (S.won) return;
  // Mute button.
  if (p.x >= 1218 && p.x <= 1264 && p.y >= 10 && p.y <= 36) {
    S.muted = !S.muted;
    sfx.setMuted(S.muted);
    return;
  }
  const slot = slotAt(p);
  if (slot) { pickItem(slot); return; }
  const h = hotspotAt(p);
  if (h) { useHotspot(h.id); return; }
  // The moon pond answers back too, then Nara strolls over to it.
  if (pondAt(p)) {
    S.nara.tx = 1080;
    S.nara.dir = S.nara.tx >= S.nara.x ? 1 : -1;
    S.nara.walking = true;
    S.pending = null;
    say('pond');
    sfx.splash();
    return;
  }
  // Clicked the scenery: Nara strolls over, nothing more.
  S.nara.tx = Math.max(60, Math.min(W - 60, p.x));
  S.nara.dir = S.nara.tx >= S.nara.x ? 1 : -1;
  S.nara.walking = true;
  S.pending = null;
  say('clickedGround');
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    sfx.ensure();
    if (!S.started) { S.started = true; sfx.pickup(); return; }
    if (S.won) return;
    if (S.focus >= 0) {
      const hs = activeHotspots(S);
      if (hs[S.focus]) useHotspot(hs[S.focus].id);
    }
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    const hs = activeHotspots(S);
    if (!hs.length) return;
    S.focus = (S.focus + (e.shiftKey ? hs.length - 1 : 1)) % hs.length;
    const h = hs[S.focus];
    S.hover = h.id;
    S.mouse = { x: h.x, y: h.y - h.r - 20 };
    return;
  }
  if (e.key === '1') pickItem('key');
  if (e.key === '2') pickItem('jar');
  if (e.key.toLowerCase() === 'h') hint();
  if (e.key.toLowerCase() === 'm') { S.muted = !S.muted; sfx.setMuted(S.muted); }
  if (e.key.toLowerCase() === 'r' && S.won) {
    const keep = S.muted;
    Object.assign(S, freshState());
    S.muted = keep;
  }
});

// --- screenshot presets ------------------------------------------------------
// ?shot= puts the game into a moment, title skipped, so a headless browser
// can capture the scene as a player would see it mid-game.
function applyShot() {
  if (!shot) return;
  S.started = true;
  if (shot === 'start') {
    // Fresh night: nothing lit, jar empty, Nara on the path.
  } else if (shot === 'play') {
    S.jarFull = true;
    S.lit.west = true;
    S.nara.x = 235; S.nara.tx = 235;
    say('lanternLit');
  } else if (shot === 'lanterns') {
    S.jarFull = true;
    S.lit.west = true; S.lit.east = true; S.lit.star = true;
    S.gateOpen = true;
    S.spirit = 'stir';
    S.nara.x = 800; S.nara.tx = 800;
    say('treeAlmost');
  } else if (shot === 'win') {
    S.jarFull = true;
    S.lit.west = true; S.lit.east = true; S.lit.star = true;
    S.gateOpen = true;
    S.spirit = 'awake';
    S.won = true;
    S.dawn = 1;
    S.nara.x = 800; S.nara.tx = 800;
    say('win');
    seedPetals();
    // Let a few petals fall before the capture.
    for (const p of S.petals) p.y = (p.y + 260) % H;
  }
}
applyShot();

// --- loop ---------------------------------------------------------------------

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// Debug handle for play-testing (read-only view of the live state).
window.__nara = S;

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  S.time += dt;

  // Dawn breaks slowly once the game is won.
  if (S.won && S.dawn < 1) S.dawn = Math.min(1, S.dawn + dt * 0.25);

  // Nara walks toward her target.
  const n = S.nara;
  if (n.walking) {
    const dx = n.tx - n.x;
    const step = 260 * dt;
    if (Math.abs(dx) <= step) {
      n.x = n.tx;
      n.walking = false;
      arrive();
    } else {
      n.x += Math.sign(dx) * step;
      n.dir = Math.sign(dx) || n.dir;
    }
  }

  // Petals drift down on the win screen.
  for (const p of S.petals) {
    p.y += p.vy * dt;
    p.x += Math.sin(S.time * 1.5 + p.phase) * p.sway * dt;
    p.rot += dt * 0.8;
    if (p.y > H + 10) { p.y = -12; p.x = (p.x + 211) % W; }
  }

  // Keep the canvas fitted to the window, then paint the scene.
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  const ox = (window.innerWidth - W * scale) / 2;
  const oy = (window.innerHeight - H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#060818';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
  draw(ctx, S);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
