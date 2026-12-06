// Mouse and keyboard: turn clicks and keys into walks, uses and hints.
// The canvas is 1280x800 in its own coordinates; pointer positions are scaled
// from the page so the game plays at any window size.
import { GARDEN_HEIGHT, GARDEN_WIDTH, say } from './state.js';
import { doHotspot, hint, hotspotAt, hotspots, useHotspot, walkToGround } from './world.js';

/** Convert a pointer event to garden coordinates. */
export function toGarden(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * GARDEN_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * GARDEN_HEIGHT,
  };
}

function inventoryHit(state, x, y) {
  if (y < 748) return null;
  if (x >= 96 && x <= 136 && y >= 754 && y <= 794) return 'jar';
  if (x >= 330 && x <= 370 && y >= 754 && y <= 794) return 'key';
  return null;
}

/**
 * Wire the canvas to the game. `game` carries { state, sound, dismissTitle,
 * restart } and is defined in main.js, so input never owns game flow.
 */
export function attachInput(canvas, game) {
  const state = game.state;

  canvas.addEventListener('pointermove', (event) => {
    const p = toGarden(canvas, event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    if (state.title) {
      state.hoverLabel = '';
      return;
    }
    const slot = inventoryHit(state, p.x, p.y);
    if (slot === 'jar') state.hoverLabel = 'Firefly Jar — click to hold it';
    else if (slot === 'key') state.hoverLabel = state.key.taken ? 'Brass Key — click to hold it up' : 'An empty satchel pocket';
    else {
      const h = hotspotAt(state, p.x, p.y);
      state.hoverId = h ? h.id : null;
      state.hoverLabel = h ? `${h.label} — ${h.hint}` : '';
    }
    canvas.style.cursor = state.hoverLabel ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerleave', () => {
    state.mouse.x = -1;
    state.mouse.y = -1;
    state.hoverLabel = '';
  });

  canvas.addEventListener('pointerdown', (event) => {
    game.sound.ensure();
    const p = toGarden(canvas, event);
    if (state.title) {
      game.dismissTitle();
      return;
    }
    const slot = inventoryHit(state, p.x, p.y);
    if (slot) {
      if (slot === 'key' && !state.key.taken) {
        say(state, 'Nara', 'That pocket is empty. The Brass Key is out there somewhere.');
        return;
      }
      state.selected = slot;
      game.sound.click();
      return;
    }
    const h = hotspotAt(state, p.x, p.y);
    if (h) {
      game.sound.click();
      useHotspot(state, h);
    } else {
      walkToGround(state, p.x, Math.max(620, p.y));
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      if (state.title) return;
      const list = hotspots(state);
      if (list.length === 0) return;
      state.focusIndex = (state.focusIndex + 1) % list.length;
      const h = list[state.focusIndex];
      state.hoverLabel = `${h.label} — ${h.hint}`;
      game.sound.click();
      return;
    }
    if (event.key === 'Enter') {
      if (state.title) {
        game.dismissTitle();
        return;
      }
      const list = hotspots(state);
      const h = list[state.focusIndex];
      if (h) {
        game.sound.click();
        useHotspot(state, h);
      }
      return;
    }
    if (event.key === 'h' || event.key === 'H') {
      if (!state.title) {
        hint(state);
        game.sound.ripple();
      }
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      state.muted = !state.muted;
      game.sound.setMuted(state.muted);
      say(state, 'Nara', state.muted ? 'The night goes quiet.' : 'The night hums again.');
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      game.restart();
      return;
    }
    if (event.key === '1') {
      state.selected = 'jar';
      game.sound.click();
      return;
    }
    if (event.key === '2') {
      if (state.key.taken) {
        state.selected = 'key';
        game.sound.click();
      } else {
        say(state, 'Nara', 'No key in my satchel yet.');
      }
    }
  });
}

/** Re-exported for tests and shots: use a hotspot at once, no walking. */
export { doHotspot };
