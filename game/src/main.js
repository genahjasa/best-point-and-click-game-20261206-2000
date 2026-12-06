// Boot and the frame loop: build the garden, paint it sixty times a second,
// and let ?shot= stage a screenshot scene. Exposes window.NARA so a
// play-test can drive the real game and read its real state.
import { GARDEN_HEIGHT, GARDEN_WIDTH, createGarden, say } from './state.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { update } from './world.js';
import { stageShot } from './shots.js';
import { NightSound } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = GARDEN_WIDTH;
canvas.height = GARDEN_HEIGHT;

const sound = new NightSound();
let state = createGarden();

const game = {
  state,
  sound,
  dismissTitle() {
    state.title = false;
    state.started = true;
    say(state, 'Nara', 'The garden waits. Three lanterns, three little lights — let’s begin.');
  },
  restart() {
    const muted = state.muted;
    // Reuse the same state object: input handlers captured it at attach time.
    Object.assign(state, createGarden());
    state.muted = muted;
    state.title = false;
    state.started = true;
    say(state, 'Nara', 'A fresh night. Three lanterns to light before dawn.');
  },
};

attachInput(canvas, game);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, state);
  // The win banner only appears once dawn has risen; stage it fully.
  if (shot === 'win') state.dawn = 1;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.title) {
    const wasWon = state.won;
    update(state, dt);
    if (state.won && !wasWon) sound.winMelody();
  } else {
    state.time += dt;
  }
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for play-tests: read the state, use a hotspot, or stage a shot.
window.NARA = {
  get state() {
    return game.state;
  },
  stage(name) {
    return stageShot(name, game.state);
  },
  restart() {
    game.restart();
  },
};
