// Puzzle state and rules for The Ninth Bell. Pure logic, no DOM and no
// drawing: main.js feeds clicks in, art.js reads the result out. The
// chain is plant soil -> drawer -> violet torch -> painting moons ->
// keypad -> vent crank -> music box -> symbol dials -> brass key -> door.

import { DIAL_CODE, DIAL_SYMBOLS, ITEMS, KEYPAD_CODE } from './config.js';

export function createGame(now = 0) {
  return {
    phase: 'title', // title | playing | escaped
    startedAt: now,
    elapsed: 0,
    inventory: [],
    selected: null, // item id held in hand, or null
    flags: {
      drawerKeyFound: false,
      drawerOpen: false,
      noteRead: false,
      paintingRevealed: false,
      keypadOpen: false, // lock 1
      ventOpen: false,
      crankFitted: false,
      musicPlayed: false,
      dialOpen: false, // lock 2
      chainOff: false,
      doorOpen: false, // lock 3
    },
    overlay: null, // keypad | dial | note | painting | help
    keypadEntry: '',
    dials: [0, 0, 0, 0],
    message: 'The door has three locks. The room must hold three answers.',
    messageAt: now,
    hintsUsed: 0,
    wrongTries: 0,
    clicks: 0,
    lastProgressAt: now,
    hintLevel: 0,
    soundOn: true,
    focusId: 'painting',
  };
}

export function has(g, item) {
  return g.inventory.includes(item);
}

function give(g, item) {
  if (!has(g, item)) g.inventory.push(item);
}

function progress(g, now) {
  g.lastProgressAt = now;
  g.hintLevel = 0;
}

function say(g, now, text, sound = 'click') {
  g.message = text;
  g.messageAt = now;
  return { sound };
}

// What the player is working toward right now, shown under the title.
export function objectiveFor(g) {
  const f = g.flags;
  if (g.phase === 'escaped') return 'You are out. The bell is silent.';
  if (f.dialOpen && has(g, 'brassKey')) return 'Two locks down. Use the brass key on the door.';
  if (f.musicPlayed) return 'Set the door dials to the music-box carving.';
  if (f.keypadOpen) return 'The keypad lock is open. The dial plate is showing.';
  if (f.paintingRevealed) return 'Count the stars round each moon. That is a code.';
  if (f.drawerOpen) return 'Something in this room hides writing. Light it violet.';
  if (has(g, 'drawerKey')) return 'A small key wants a small lock. Try the desk drawer.';
  return 'Three locks on the door. Search the room.';
}

// Ordered hint ladder: each stage gives a nudge, then a stronger one.
export function hintFor(g, now) {
  const f = g.flags;
  const stages = [
    [!f.drawerKeyFound, 'Something glints in the fern\u2019s soil.', 'Dig in the potted fern. Clockmakers bury keys where roots keep secrets.'],
    [!f.drawerOpen, 'The desk drawer is locked, and small.', 'Hold the small iron key (click it in your bag), then click the desk.'],
    [!f.paintingRevealed, 'The note says the painting hides writing.', 'Hold the violet torch, then click the painting. Count stars, moon by moon.'],
    [!f.keypadOpen, 'Four moons, four counts. The door has a keypad.', `The moons carry 2, 0, 3 and 1 stars. The code is ${KEYPAD_CODE}.`],
    [!f.ventOpen, 'A vent cover is held by ordinary screws.', 'Hold the screwdriver and click the vent, up by the door.'],
    [!f.musicPlayed, 'The crank\u2019s square shaft fits one thing here.', 'Hold the crank and click the music box. Listen, and look inside the lid.'],
    [!f.dialOpen, 'The lid carves four symbols in tune order.', `Set the dials to ${DIAL_CODE.join(', ')}.`],
    [!f.doorOpen, 'The chain is off. One lock left.', 'Hold the brass door key and click the door.'],
  ];
  for (const [active, soft, strong] of stages) {
    if (!active) continue;
    g.hintsUsed += 1;
    const text = g.hintLevel === 0 ? soft : strong;
    g.hintLevel = Math.min(1, g.hintLevel + 1);
    return say(g, now, `Hint: ${text}`, 'hint');
  }
  return say(g, now, 'No hint left to give. The door is waiting.', 'hint');
}

export function scoreFor(g) {
  const base = 1000;
  const timeCost = Math.floor(g.elapsed / 6);
  const hintCost = g.hintsUsed * 40;
  const wrongCost = g.wrongTries * 25;
  return Math.max(50, base - timeCost - hintCost - wrongCost);
}

export function ratingFor(g) {
  const s = scoreFor(g);
  if (s >= 850) return 'Master clockmaker';
  if (s >= 700) return 'Sharp-eyed guest';
  if (s >= 500) return 'Patient locksmith';
  return 'Out, and that is what counts';
}

// One click on a room hotspot. `now` is seconds since the run started.
// Returns { sound } for audio.js; mutates the game in place.
export function clickHotspot(g, id, now) {
  const f = g.flags;
  g.clicks += 1;
  const held = g.selected;

  switch (id) {
    case 'plant': {
      if (!f.drawerKeyFound) {
        f.drawerKeyFound = true;
        give(g, 'drawerKey');
        progress(g, now);
        return say(g, now, 'Under the fern\u2019s soil: a small iron key, still cold.', 'pickup');
      }
      return say(g, now, 'Just roots and damp soil now. The fern approves of you.');
    }
    case 'desk': {
      if (!f.drawerOpen) {
        if (held === 'drawerKey') {
          f.drawerOpen = true;
          g.selected = null;
          give(g, 'torch');
          give(g, 'screwdriver');
          give(g, 'note');
          progress(g, now);
          return say(g, now, 'The drawer slides open: a violet torch, a screwdriver, and a note.', 'drawer');
        }
        return say(g, now, 'The desk drawer is locked. The keyhole is small and iron-rimmed.', 'locked');
      }
      return say(g, now, 'The open drawer smells of cedar and machine oil. Nothing else inside.');
    }
    case 'painting': {
      if (held === 'torch' && !f.paintingRevealed) {
        f.paintingRevealed = true;
        progress(g, now);
        g.overlay = 'painting';
        return say(g, now, 'Violet light wakes hidden ink: four moons, each ringed with stars.', 'reveal');
      }
      g.overlay = 'painting';
      return say(g, now, f.paintingRevealed
        ? 'Four moons over the harbour. Count the stars round each one, left to right.'
        : '“The Ninth Bell”: a harbour at night, nine bells in the tower. Something feels unfinished.');
    }
    case 'clock': {
      return say(g, now, 'The clock stopped at nine. Its pendulum still swings, out of habit.', 'tick');
    }
    case 'bookshelf': {
      return say(g, now, 'Tide tables, bell-foundry ledgers, a cookbook. One spine reads: “Count what rings.”');
    }
    case 'rug': {
      return say(g, now, 'You lift the rug. Dust, floorboards, and a chalk arrow pointing at the fern.');
    }
    case 'vent': {
      if (!f.ventOpen) {
        if (held === 'screwdriver') {
          f.ventOpen = true;
          g.selected = null;
          give(g, 'crank');
          progress(g, now);
          return say(g, now, 'Four screws out. Behind the vent: a music-box crank, wrapped in cloth.', 'pickup');
        }
        return say(g, now, 'A vent cover, four flat-head screws. Something might be stored behind it.', 'locked');
      }
      return say(g, now, 'The vent is empty now, and faintly smells of rain.');
    }
    case 'musicBox': {
      if (!f.crankFitted) {
        if (held === 'crank') {
          f.crankFitted = true;
          f.musicPlayed = true;
          g.selected = null;
          give(g, 'brassKey');
          progress(g, now);
          return say(g, now, 'The crank turns. A tune, a click — inside the lid, four carved symbols, and a brass key.', 'music');
        }
        return say(g, now, 'A music box with no crank. The square socket on its side is empty.', 'locked');
      }
      return say(g, now, `The lid\u2019s carving, in tune order: ${DIAL_CODE.join(' \u00b7 ')}. The tune plays again in your head.`, 'music');
    }
    case 'door': {
      if (!f.keypadOpen) {
        g.overlay = 'keypad';
        g.keypadEntry = '';
        return say(g, now, 'Lock one: a four-digit keypad. The other locks wait behind it.', 'click');
      }
      if (!f.dialOpen) {
        g.overlay = 'dial';
        return say(g, now, 'Lock two: four symbol dials. Turn each one to the carving\u2019s order.', 'click');
      }
      if (held === 'brassKey') {
        f.doorOpen = true;
        g.phase = 'escaped';
        progress(g, now);
        return say(g, now, 'The brass key turns like it was oiled yesterday. Morning air. You are out.', 'door');
      }
      return say(g, now, 'Only the brass keyhole remains. Hold the brass key, then click the door.', 'locked');
    }
    default:
      return say(g, now, 'Nothing there but wallpaper and patience.');
  }
}

// Clicking an inventory slot: hold it, put it down, or read the note.
export function clickItem(g, item, now) {
  if (!has(g, item)) return { sound: 'click' };
  if (item === 'note') {
    g.overlay = 'note';
    g.flags.noteRead = true;
    return say(g, now, 'The clockmaker\u2019s handwriting, neat as gears.');
  }
  if (g.selected === item) {
    g.selected = null;
    return say(g, now, `You put the ${ITEMS[item].name.toLowerCase()} back in your bag.`);
  }
  g.selected = item;
  return say(g, now, `Holding: ${ITEMS[item].name}. ${ITEMS[item].blurb}`);
}

export function keypadPress(g, key, now) {
  if (key === 'clear') {
    g.keypadEntry = '';
    return say(g, now, 'Keypad cleared.', 'beep');
  }
  if (key === 'back') {
    g.keypadEntry = g.keypadEntry.slice(0, -1);
    return say(g, now, 'One digit taken back.', 'beep');
  }
  if (!/^[0-9]$/.test(key) || g.keypadEntry.length >= 4) return { sound: 'beep' };
  g.keypadEntry += key;
  if (g.keypadEntry.length < 4) return say(g, now, `Keypad: ${g.keypadEntry}${'\u00b7'.repeat(4 - g.keypadEntry.length)}`, 'beep');
  if (g.keypadEntry === KEYPAD_CODE) {
    g.flags.keypadOpen = true;
    g.overlay = null;
    g.keypadEntry = '';
    progress(g, now);
    return say(g, now, 'A deep clunk. Lock one opens, and a plate slides aside: four symbol dials.', 'unlock');
  }
  g.wrongTries += 1;
  g.keypadEntry = '';
  return say(g, now, 'The keypad buzzes, offended. That was not the moons\u2019 count.', 'buzz');
}

export function dialTurn(g, index, dir, now) {
  const n = DIAL_SYMBOLS.length;
  g.dials[index] = ((g.dials[index] + dir) % n + n) % n;
  const shown = g.dials.map((d) => DIAL_SYMBOLS[d]);
  if (shown.every((s, i) => s === DIAL_CODE[i])) {
    g.flags.dialOpen = true;
    g.flags.chainOff = true;
    g.overlay = null;
    progress(g, now);
    return say(g, now, 'Each dial settles with a bell-note. The chain falls. Lock two is open.', 'unlock');
  }
  return say(g, now, `Dials: ${shown.join(' \u00b7 ')}`, 'tick');
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
