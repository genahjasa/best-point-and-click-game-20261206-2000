// The garden's rules: where the hotspots are, what each one does when Nara
// reaches it, and how the night moves while she walks. No drawing here.
import { GARDEN_WIDTH, GROUND_Y, burst, litCount, say } from './state.js';

export const STONE_LANTERN = { x: 215, y: 520 };
export const PAPER_LANTERN = { x: 1010, y: 330 };
export const STAR_LANTERN = { x: 640, y: 128 };
export const TREE = { x: 640, y: 330 };
export const POND = { x: 620, y: 655, rx: 240, ry: 36 };
export const GATE = { x: 1162, y: 470 };
export const KEY_STONE = { x: 370, y: 652 };
export const WALK_SPEED = 250;

const TREE_LINES = [
  'The Spirit Tree sleeps, its leaves folded like hands. "Three lights," it murmurs in its sleep.',
  'The Spirit Tree stirs. "One light burns. Two more, little keeper."',
  'The Spirit Tree half-wakes, branches swaying. "Two lights! One more, and I shall open my eyes."',
  'The Spirit Tree wakes, and the whole garden wakes with it.',
];

const HINTS = [
  'Fireflies carry the only light that can wake a lantern. Click one to catch it in your jar.',
  'The moon pond keeps secrets. Click the pond and watch the reeds.',
  'The star lantern above the tree sleeps until its two sisters burn.',
  'The Brass Key rests on the flat stone by the pond. The old gate answers only to it.',
];

/** Every clickable thing in the scene, in Tab order. */
export function hotspots(state) {
  const list = [
    {
      id: 'stone-lantern', label: 'Stone Lantern', x: STONE_LANTERN.x, y: STONE_LANTERN.y, r: 58,
      hint: state.lanterns.stone ? 'The stone lantern burns warm and steady.' : 'A cold stone lantern. It needs a firefly’s light.',
      stand: { x: 300, y: 680 },
    },
    {
      id: 'paper-lantern', label: 'Paper Lantern', x: PAPER_LANTERN.x, y: PAPER_LANTERN.y, r: 52,
      hint: state.lanterns.paper ? 'The paper lantern glows like a small moon.' : 'A paper lantern, dark. It needs a firefly’s light.',
      stand: { x: 950, y: 680 },
    },
    {
      id: 'star-lantern', label: 'Star Lantern', x: STAR_LANTERN.x, y: STAR_LANTERN.y, r: 56,
      hint: state.lanterns.star ? 'The star lantern blazes above the tree.' : 'The star lantern sleeps until its sisters burn.',
      stand: { x: 640, y: 680 },
    },
    {
      id: 'tree', label: 'Spirit Tree', x: TREE.x, y: TREE.y, r: 150,
      hint: 'The old Spirit Tree, asleep for a hundred years.',
      stand: { x: 640, y: 682 },
    },
    {
      id: 'pond', label: 'Moon Pond', x: POND.x, y: POND.y, r: 120,
      hint: 'The moon pond, still as glass. Something glints in the reeds.',
      stand: { x: 620, y: 688 },
    },
    {
      id: 'gate', label: 'Garden Gate', x: GATE.x, y: GATE.y, r: 72,
      hint: state.gate.open ? 'The old gate stands open to the moonlit path.' : 'The old garden gate, locked. It answers to the Brass Key.',
      stand: { x: 1060, y: 680 },
    },
  ];
  if (!state.key.taken) {
    list.push({
      id: 'key', label: 'Brass Key', x: KEY_STONE.x, y: KEY_STONE.y, r: 34,
      hint: 'A Brass Key, left on the flat stone.',
      stand: { x: 430, y: 680 },
    });
  }
  for (const fly of state.fireflies) {
    if (!fly.caught && !fly.hidden) {
      list.push({
        id: fly.id, label: 'Firefly', x: fly.x, y: fly.y, r: 26,
        hint: 'A firefly, drifting. Click it to catch it in your jar.',
        stand: { x: Math.max(80, Math.min(GARDEN_WIDTH - 80, fly.x)), y: 684 },
      });
    }
  }
  return list;
}

/** The hotspot under a point, or null. Fireflies first, so small targets win. */
export function hotspotAt(state, x, y) {
  const list = hotspots(state);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    const dx = x - h.x;
    const dy = y - h.y;
    if (h.id === 'pond') {
      const nx = dx / POND.rx;
      const ny = dy / POND.ry;
      if (nx * nx + ny * ny <= 1) return h;
    } else if (dx * dx + dy * dy <= h.r * h.r) {
      return h;
    }
  }
  return null;
}

/** Send Nara walking; when she arrives, `action` runs. */
export function walkTo(state, x, y, action) {
  state.nara.targetX = Math.max(40, Math.min(GARDEN_WIDTH - 40, x));
  state.nara.targetY = Math.max(GROUND_Y + 40, Math.min(690, y));
  state.nara.pending = action;
  state.nara.walking = true;
}

/** Clicking bare ground: just walk there. */
export function walkToGround(state, x, y) {
  walkTo(state, x, y, null);
}

/** Use a hotspot: walk to its stand, then do its deed. */
export function useHotspot(state, hotspot) {
  walkTo(state, hotspot.stand.x, hotspot.stand.y, () => doHotspot(state, hotspot.id));
}

function catchFirefly(state, fly) {
  if (fly.caught) return;
  fly.caught = true;
  state.jar += 1;
  burst(state, fly.x, fly.y, 10);
  say(state, 'Nara', state.jar >= 3
    ? 'Three fireflies! The jar hums with light. Now — the lanterns.'
    : 'A firefly! Into the jar, little light. The jar glows a little warmer.');
}

function lightLantern(state, which, x, y) {
  if (state.lanterns[which]) {
    say(state, 'Nara', 'This lantern already burns. Its light is steady and warm.');
    return;
  }
  if (which === 'star' && litCount(state.lanterns) < 2) {
    say(state, 'Nara', 'The star lantern will not wake until its two sisters burn first.');
    return;
  }
  if (state.jar <= 0) {
    say(state, 'Nara', 'My jar is empty. I need a firefly’s light first.');
    return;
  }
  state.jar -= 1;
  state.lanterns[which] = true;
  burst(state, x, y, 14);
  const names = { stone: 'stone', paper: 'paper', star: 'star' };
  say(state, 'Nara', `The ${names[which]} lantern wakes! ${litCount(state.lanterns)} of 3 lights burn.`);
  if (litCount(state.lanterns) === 3) wakeTree(state);
}

function wakeTree(state) {
  state.won = true;
  state.tree.spoken = 3;
  say(state, 'Spirit Tree', 'Three lights! Little keeper, you did it — dawn, at last, dawn!');
}

function talkToTree(state) {
  const lit = litCount(state.lanterns);
  state.tree.spoken = lit;
  say(state, 'Spirit Tree', TREE_LINES[lit]);
}

function dipPond(state) {
  state.pond.ripples.push({ x: POND.x, y: POND.y, r: 6, life: 1 });
  if (!state.pond.revealed) {
    state.pond.revealed = true;
    const hidden = state.fireflies.find((f) => f.hidden);
    if (hidden) hidden.hidden = false;
    say(state, 'Nara', 'Something glints in the reeds — a third firefly, hiding by the moon pond!');
  } else {
    say(state, 'Nara', 'The moon ripples and settles. "Three lights wake the tree," the water seems to say.');
  }
}

function takeKey(state) {
  if (state.key.taken) return;
  state.key.taken = true;
  state.selected = 'key';
  burst(state, KEY_STONE.x, KEY_STONE.y, 8);
  say(state, 'Nara', 'The Brass Key! Heavy, warm, and mine now. The old gate will know it.');
}

function openGate(state) {
  if (state.gate.open) {
    say(state, 'Nara', 'The gate stands open. Beyond it, the moonlit path home.');
    return;
  }
  if (!state.key.taken) {
    say(state, 'Nara', 'Locked tight. The gate needs the Brass Key — I saw one glinting by the pond.');
    return;
  }
  if (state.selected !== 'key') {
    say(state, 'Nara', 'The gate wants the Brass Key. I should hold it up first — click the key in my satchel, or press 2.');
    return;
  }
  state.gate.open = true;
  burst(state, GATE.x, GATE.y, 12);
  say(state, 'Nara', 'The old gate swings open! The garden breathes again — the moonlit path is free.');
}

/** The deed a hotspot does once Nara arrives at its stand. */
export function doHotspot(state, id) {
  if (id === 'stone-lantern') lightLantern(state, 'stone', STONE_LANTERN.x, STONE_LANTERN.y);
  else if (id === 'paper-lantern') lightLantern(state, 'paper', PAPER_LANTERN.x, PAPER_LANTERN.y);
  else if (id === 'star-lantern') lightLantern(state, 'star', STAR_LANTERN.x, STAR_LANTERN.y);
  else if (id === 'tree') talkToTree(state);
  else if (id === 'pond') dipPond(state);
  else if (id === 'gate') openGate(state);
  else if (id === 'key') takeKey(state);
  else {
    const fly = state.fireflies.find((f) => f.id === id);
    if (fly) catchFirefly(state, fly);
  }
}

/** A contextual hint, cycling through the garden's advice. */
export function hint(state) {
  const lit = litCount(state.lanterns);
  let text = HINTS[state.hintCount % HINTS.length];
  if (state.jar === 0 && state.fireflies.some((f) => !f.caught && !f.hidden)) text = HINTS[0];
  else if (!state.pond.revealed) text = HINTS[1];
  else if (lit === 2) text = HINTS[2];
  else if (!state.key.taken) text = HINTS[3];
  state.hintCount += 1;
  say(state, 'Nara', text);
}

/** Advance the night: walking, firefly drift, ripples, sparks, dawn. */
export function update(state, dt) {
  state.time += dt;
  const nara = state.nara;
  if (nara.walking) {
    const dx = nara.targetX - nara.x;
    const dy = nara.targetY - nara.y;
    const dist = Math.hypot(dx, dy);
    const step = WALK_SPEED * dt;
    if (dist <= Math.max(step, 3)) {
      nara.x = nara.targetX;
      nara.y = nara.targetY;
      nara.walking = false;
      nara.bob = 0;
      const action = nara.pending;
      nara.pending = null;
      if (action) action();
    } else {
      nara.x += (dx / dist) * step;
      nara.y += (dy / dist) * step;
      nara.facing = dx >= 0 ? 1 : -1;
      nara.bob += dt * 11;
    }
  }
  for (const fly of state.fireflies) {
    if (fly.caught || fly.hidden) continue;
    const t = state.time * 0.7 + fly.phase;
    fly.x = fly.anchorX + Math.sin(t) * 46 + Math.sin(t * 2.3) * 12;
    fly.y = fly.anchorY + Math.cos(t * 1.4) * 26;
  }
  for (const ripple of state.pond.ripples) {
    ripple.r += 90 * dt;
    ripple.life -= dt * 0.8;
  }
  state.pond.ripples = state.pond.ripples.filter((r) => r.life > 0);
  for (const spark of state.sparkles) {
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vy += 60 * dt;
    spark.life -= dt * 1.4;
  }
  state.sparkles = state.sparkles.filter((s) => s.life > 0);
  if (state.won && state.dawn < 1) state.dawn = Math.min(1, state.dawn + dt * 0.25);
}
