// The Ninth Bell — entry point. Wires the room art, puzzle state,
// overlays and synthesized sound together, and owns mouse + keyboard
// input: click to search, click a bag item to hold it, Tab/Enter to play
// without a mouse, H hint, M mute, R restart, Esc closes a close-up.

import { HOTSPOTS, ITEMS, VIEW, hotspotAt } from './config.js';
import {
  clickHotspot, clickItem, createGame, dialTurn, hintFor, keypadPress,
} from './state.js';
import { HUD_BUTTONS, drawHud, drawInventory, drawScene, inventorySlotRect } from './art.js';
import {
  CLOSE_BUTTON, TITLE_BUTTON, WIN_BUTTON, dialButtons, drawDial, drawHelp,
  drawKeypad, drawNote, drawPaintingCloseup, drawTitle, drawWin, keypadButtons,
} from './overlays.js';
import { ensureAudio, playSound } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let g = createGame(0);
let hoverId = null;
let dialFocus = 0;
const params = new URLSearchParams(location.search);
const shotMode = applyShot(g, params.get('shot'));

function now() {
  return g.elapsed;
}

function act(result) {
  if (result && result.sound) playSound(result.sound, g.soundOn);
}

function restart() {
  const soundOn = g.soundOn;
  g = createGame(0);
  g.soundOn = soundOn;
  g.phase = 'playing';
  playSound('click', g.soundOn);
}

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function pressHudButton(id) {
  if (id === 'hint' && g.phase === 'playing' && !g.overlay) act(hintFor(g, now()));
  else if (id === 'help') {
    g.overlay = g.overlay === 'help' ? null : 'help';
    playSound('click', g.soundOn);
  } else if (id === 'sound') {
    g.soundOn = !g.soundOn;
    if (g.soundOn) playSound('click', true);
  } else if (id === 'restart') restart();
}

function onClick(event) {
  ensureAudio();
  const { x, y } = canvasPoint(event);
  if (g.phase === 'title') {
    if (inside(x, y, TITLE_BUTTON)) {
      g.phase = 'playing';
      playSound('unlock', g.soundOn);
    }
    return;
  }
  if (g.phase === 'escaped') {
    if (inside(x, y, WIN_BUTTON)) restart();
    return;
  }
  for (const b of HUD_BUTTONS) {
    if (inside(x, y, b)) {
      pressHudButton(b.id);
      return;
    }
  }
  if (g.overlay) {
    if (inside(x, y, CLOSE_BUTTON)) {
      g.overlay = null;
      playSound('click', g.soundOn);
      return;
    }
    if (g.overlay === 'keypad') {
      for (const b of keypadButtons()) {
        if (inside(x, y, b)) {
          act(keypadPress(g, b.key, now()));
          return;
        }
      }
    } else if (g.overlay === 'dial') {
      for (const b of dialButtons()) {
        if (inside(x, y, b)) {
          dialFocus = b.index;
          act(dialTurn(g, b.index, b.dir, now()));
          return;
        }
      }
    } else {
      // Note, painting and help close on any click.
      g.overlay = null;
      playSound('click', g.soundOn);
    }
    return;
  }
  const itemIds = Object.keys(ITEMS);
  for (let i = 0; i < itemIds.length; i++) {
    if (inside(x, y, inventorySlotRect(i))) {
      act(clickItem(g, itemIds[i], now()));
      return;
    }
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    g.focusId = spot.id;
    act(clickHotspot(g, spot.id, now()));
  }
}

function onMove(event) {
  const { x, y } = canvasPoint(event);
  const spot = g.phase === 'playing' && !g.overlay ? hotspotAt(x, y) : null;
  hoverId = spot ? spot.id : null;
  canvas.style.cursor = hoverId || g.overlay || g.phase !== 'playing' ? 'pointer' : 'default';
}

function cycleFocus(dir) {
  const ids = HOTSPOTS.map((h) => h.id);
  const i = ids.indexOf(g.focusId);
  g.focusId = ids[((i + dir) % ids.length + ids.length) % ids.length];
  playSound('tick', g.soundOn);
}

function onKey(event) {
  const key = event.key;
  if (key === 'Tab') {
    event.preventDefault();
    ensureAudio();
    if (g.phase === 'playing' && !g.overlay) cycleFocus(event.shiftKey ? -1 : 1);
    return;
  }
  ensureAudio();
  if (g.phase === 'title') {
    if (key === 'Enter' || key === ' ') {
      g.phase = 'playing';
      playSound('unlock', g.soundOn);
    }
    return;
  }
  if (g.phase === 'escaped') {
    if (key === 'Enter' || key.toLowerCase() === 'r') restart();
    return;
  }
  if (key === 'Escape') {
    if (g.overlay) {
      g.overlay = null;
      playSound('click', g.soundOn);
    }
    return;
  }
  // Global shortcuts keep working over a close-up.
  if (key.toLowerCase() === 'm') {
    pressHudButton('sound');
    return;
  }
  if (key.toLowerCase() === 'r' && g.overlay !== 'keypad') {
    restart();
    return;
  }
  if (g.overlay === 'keypad') {
    if (/^[0-9]$/.test(key)) act(keypadPress(g, key, now()));
    else if (key === 'Backspace') act(keypadPress(g, 'back', now()));
    else if (key.toLowerCase() === 'c') act(keypadPress(g, 'clear', now()));
    return;
  }
  if (g.overlay === 'dial') {
    if (/^[1-4]$/.test(key)) {
      dialFocus = Number(key) - 1;
      playSound('tick', g.soundOn);
    } else if (key === 'ArrowUp' || key === 'ArrowRight') {
      event.preventDefault();
      act(dialTurn(g, dialFocus, 1, now()));
    } else if (key === 'ArrowDown' || key === 'ArrowLeft') {
      event.preventDefault();
      act(dialTurn(g, dialFocus, -1, now()));
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      act(dialTurn(g, dialFocus, 1, now()));
    }
    return;
  }
  if (g.overlay) return;
  const lower = key.toLowerCase();
  if (key === 'Enter' || key === ' ') {
    event.preventDefault();
    act(clickHotspot(g, g.focusId, now()));
  } else if (key === 'ArrowRight' || key === 'ArrowDown') {
    event.preventDefault();
    cycleFocus(1);
  } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
    event.preventDefault();
    cycleFocus(-1);
  } else if (/^[1-6]$/.test(key)) {
    act(clickItem(g, Object.keys(ITEMS)[Number(key) - 1], now()));
  } else if (lower === 'h') pressHudButton('hint');
  else if (lower === 'm') pressHudButton('sound');
  else if (lower === 'r') restart();
  else if (key === '?') pressHudButton('help');
}

canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);

let last = performance.now();
function frame(stamp) {
  const dt = Math.min(0.1, (stamp - last) / 1000);
  last = stamp;
  const t = stamp / 1000;
  if (g.phase === 'playing' && !shotMode) g.elapsed += dt;
  drawScene(ctx, g, t, hoverId);
  drawHud(ctx, g, t);
  drawInventory(ctx, g);
  if (g.phase === 'title') drawTitle(ctx, t);
  else if (g.phase === 'escaped') drawWin(ctx, g, t);
  else if (g.overlay === 'keypad') drawKeypad(ctx, g);
  else if (g.overlay === 'dial') drawDial(ctx, g);
  else if (g.overlay === 'note') drawNote(ctx);
  else if (g.overlay === 'painting') drawPaintingCloseup(ctx, g, t);
  else if (g.overlay === 'help') drawHelp(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A tiny handle for local play-testing in the console.
window.ninthBell = { get game() { return g; } };
