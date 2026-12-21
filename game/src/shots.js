// Deterministic screenshot staging: ?shot=cover|keypad|dial|win puts the
// game in that exact state so the maker's screenshots are real renders of
// the game's own code, taken the same way every time.

export function applyShot(g, name) {
  if (!name) return false;
  g.phase = 'playing';
  g.elapsed = 214;
  if (name === 'cover') {
    // Mid-escape: drawer open, torch held, moons revealed, keypad waiting.
    g.inventory = ['drawerKey', 'torch', 'screwdriver', 'note'];
    g.selected = 'torch';
    g.flags.drawerKeyFound = true;
    g.flags.drawerOpen = true;
    g.flags.noteRead = true;
    g.flags.paintingRevealed = true;
    g.message = 'Violet light wakes hidden ink: four moons, each ringed with stars.';
    g.focusId = 'none';
    return true;
  }
  if (name === 'keypad') {
    g.inventory = ['drawerKey', 'torch', 'screwdriver', 'note'];
    g.flags.drawerKeyFound = true;
    g.flags.drawerOpen = true;
    g.flags.paintingRevealed = true;
    g.overlay = 'keypad';
    g.keypadEntry = '20';
    g.message = 'Lock one: a four-digit keypad. The moons counted 2, 0, …';
    return true;
  }
  if (name === 'dial') {
    g.inventory = ['drawerKey', 'torch', 'screwdriver', 'note', 'crank', 'brassKey'];
    g.flags.drawerKeyFound = true;
    g.flags.drawerOpen = true;
    g.flags.paintingRevealed = true;
    g.flags.keypadOpen = true;
    g.flags.ventOpen = true;
    g.flags.crankFitted = true;
    g.flags.musicPlayed = true;
    g.dials = [1, 5, 0, 2]; // wave, bell, sun, star — one turn from home
    g.overlay = 'dial';
    g.message = 'The lid\u2019s carving, in tune order: wave \u00b7 bell \u00b7 sun \u00b7 key.';
    return true;
  }
  if (name === 'win') {
    g.inventory = ['drawerKey', 'torch', 'screwdriver', 'note', 'crank', 'brassKey'];
    g.flags.drawerKeyFound = true;
    g.flags.drawerOpen = true;
    g.flags.paintingRevealed = true;
    g.flags.keypadOpen = true;
    g.flags.ventOpen = true;
    g.flags.crankFitted = true;
    g.flags.musicPlayed = true;
    g.flags.dialOpen = true;
    g.flags.chainOff = true;
    g.flags.doorOpen = true;
    g.dials = [1, 5, 0, 3];
    g.phase = 'escaped';
    g.elapsed = 386;
    g.hintsUsed = 1;
    g.message = 'The brass key turns like it was oiled yesterday. You are out.';
    return true;
  }
  return false;
}
