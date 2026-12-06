// The screenshot scenes behind ?shot=start|play|lanterns|win. Each one sets a
// real game state — the same state a player reaches by playing — so every
// frame is what the game truly looks like at that moment.
import { say } from './state.js';

/** Move Nara to a spot and freeze her there, mid-garden. */
function placeNara(state, x, y, facing) {
  state.nara.x = x;
  state.nara.y = y;
  state.nara.targetX = x;
  state.nara.targetY = y;
  state.nara.walking = false;
  state.nara.facing = facing;
  state.nara.pending = null;
}

function lightAllBut(state, keepDark) {
  for (const key of ['stone', 'paper', 'star']) {
    state.lanterns[key] = key !== keepDark;
  }
}

/**
 * Set `state` to the named scene and return whether the win banner should show.
 * Unknown names stage the title scene.
 */
export function stageShot(name, state) {
  state.title = false;
  state.started = true;
  state.time = 6;
  state.won = false;
  state.dawn = 0;
  state.sparkles = [];
  state.pond.ripples = [];
  state.focusIndex = -1;
  state.hoverLabel = '';
  state.mouse = { x: -1, y: -1 };

  if (name === 'play') {
    // Mid-game: one lantern lit, two fireflies in the jar, Nara by the pond.
    state.jar = 2;
    state.lanterns = { stone: true, paper: false, star: false };
    state.fireflies[0].caught = true;
    state.fireflies[1].caught = true;
    state.fireflies[2].hidden = false;
    state.fireflies[2].anchorX = 520;
    state.fireflies[2].anchorY = 630;
    state.fireflies[2].x = 520;
    state.fireflies[2].y = 630;
    state.pond.revealed = true;
    placeNara(state, 560, 682, 1);
    say(state, 'Nara', 'The stone lantern burns. The pond hid a third firefly — one more light to find.');
    return false;
  }

  if (name === 'lanterns') {
    // Late game: two lanterns lit, one firefly left, Nara beneath the tree.
    state.jar = 1;
    state.lanterns = { stone: true, paper: true, star: false };
    state.fireflies[0].caught = true;
    state.fireflies[1].caught = true;
    state.fireflies[2].hidden = false;
    state.fireflies[2].caught = false;
    state.fireflies[2].anchorX = 700;
    state.fireflies[2].anchorY = 430;
    state.fireflies[2].x = 700;
    state.fireflies[2].y = 430;
    state.pond.revealed = true;
    state.key.taken = true;
    state.selected = 'jar';
    placeNara(state, 600, 680, 1);
    say(state, 'Nara', 'Two lights burn. One firefly left — the star above the Spirit Tree waits.');
    return false;
  }

  if (name === 'win') {
    // The garden awake: all three lanterns lit, dawn breaking.
    lightAllBut(state, null);
    state.jar = 0;
    state.fireflies[0].caught = true;
    state.fireflies[1].caught = true;
    state.fireflies[2].caught = true;
    state.pond.revealed = true;
    state.key.taken = true;
    state.gate.open = true;
    state.won = true;
    state.dawn = 1;
    state.tree.spoken = 3;
    placeNara(state, 640, 682, 1);
    say(state, 'Spirit Tree', 'Three lights! Little keeper, you did it — dawn, at last, dawn!');
    return true;
  }

  // start: the title scene, Nara at the garden path, nothing yet done.
  state.title = true;
  state.started = false;
  placeNara(state, 640, 680, 1);
  say(state, 'Nara', 'One night to light three star-lanterns, or the old garden sleeps forever.');
  return false;
}
