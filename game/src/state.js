// The garden's state: one plain object every other module reads and writes.
// Nothing here touches the canvas or the network; it only describes the night.
export const GARDEN_WIDTH = 1280;
export const GARDEN_HEIGHT = 800;
export const GROUND_Y = 600;

/** A tiny deterministic random source so the night sky is the same every load. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The three star-lanterns, in the order the garden counts them. */
export function freshLanterns() {
  return { stone: false, paper: false, star: false };
}

export function litCount(lanterns) {
  return (lanterns.stone ? 1 : 0) + (lanterns.paper ? 1 : 0) + (lanterns.star ? 1 : 0);
}

/** A fresh night: Nara at the garden path, jar empty, tree asleep, gate shut. */
export function createGarden() {
  const rand = mulberry32(20261206);
  const stars = [];
  for (let i = 0; i < 130; i += 1) {
    stars.push({
      x: rand() * GARDEN_WIDTH,
      y: rand() * 420,
      r: 0.6 + rand() * 1.6,
      twinkle: rand() * Math.PI * 2,
    });
  }
  return {
    time: 0,
    rand,
    stars,
    title: true,
    started: false,
    won: false,
    dawn: 0,
    muted: false,
    selected: 'jar',
    focusIndex: -1,
    hoverId: null,
    hoverLabel: '',
    mouse: { x: -1, y: -1 },
    nara: {
      x: 640,
      y: 680,
      targetX: 640,
      targetY: 680,
      walking: false,
      facing: 1,
      bob: 0,
      pending: null,
    },
    fireflies: [
      { id: 'fly-a', anchorX: 300, anchorY: 420, x: 300, y: 420, phase: 0.4, caught: false, hidden: false },
      { id: 'fly-b', anchorX: 830, anchorY: 380, x: 830, y: 380, phase: 2.1, caught: false, hidden: false },
      { id: 'fly-c', anchorX: 520, anchorY: 630, x: 520, y: 630, phase: 4.0, caught: false, hidden: true },
    ],
    jar: 0,
    key: { taken: false },
    lanterns: freshLanterns(),
    gate: { open: false },
    pond: { revealed: false, ripples: [] },
    tree: { spoken: 0 },
    dialogue: {
      speaker: 'Nara',
      text: 'One night to light three star-lanterns, or the old garden sleeps forever.',
    },
    sparkles: [],
    hintCount: 0,
  };
}

/** Put a line in the dialogue bar. `speaker` is 'Nara' or 'Spirit Tree'. */
export function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

/** A burst of golden sparks at a point, for catches and lightings. */
export function burst(state, x, y, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + state.time;
    state.sparkles.push({
      x,
      y,
      vx: Math.cos(angle) * (24 + (i % 3) * 18),
      vy: Math.sin(angle) * (24 + (i % 3) * 18) - 30,
      life: 1,
    });
  }
}
