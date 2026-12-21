// The Ninth Bell — shared constants: canvas size, palette, item and
// hotspot definitions. One room, one frame: every hotspot below is a
// place in that single room the player can click or tab to.

export const VIEW = { width: 1280, height: 720 };
export const ROOM = { top: 58, floorY: 512, bottom: 626 };
export const INVENTORY_Y = 626;

export const PALETTE = {
  ink: '#14100d',
  wallTop: '#2e3a3f',
  wallBottom: '#1d2629',
  wainscot: '#24302f',
  floorA: '#4a3421',
  floorB: '#3a2817',
  brass: '#c9a24b',
  brassDark: '#8a6c2a',
  cream: '#efe3c8',
  paper: '#e8dcc0',
  teal: '#3f7d78',
  rust: '#a5502f',
  glow: '#ffd98a',
  uv: '#b78cff',
  danger: '#d96a4a',
  good: '#7fc97f',
};

// The four-digit keypad code is counted off the painting under UV light:
// four moons, each ringed by a different number of small stars.
export const KEYPAD_CODE = '2031';
// The dial lock wants the four symbols carved inside the music-box lid,
// in the order the tune visits them.
export const DIAL_SYMBOLS = ['sun', 'wave', 'star', 'key', 'moon', 'bell'];
export const DIAL_CODE = ['wave', 'bell', 'sun', 'key'];

export const ITEMS = {
  drawerKey: { name: 'Small iron key', icon: 'key', blurb: 'Cold from the plant soil. It fits something small.' },
  torch: { name: 'Violet torch', icon: 'torch', blurb: 'It makes hidden ink glow. Point it at pictures.' },
  screwdriver: { name: 'Screwdriver', icon: 'driver', blurb: 'Flat head, well worn. Screws fear it.' },
  note: { name: 'Clockmaker\u2019s note', icon: 'note', blurb: 'Click it again to read it.' },
  crank: { name: 'Music-box crank', icon: 'crank', blurb: 'A square shaft. Something wants winding.' },
  brassKey: { name: 'Brass door key', icon: 'brassKey', blurb: 'Heavy, warm, and clearly the way out.' },
};

// Hotspot rectangles in canvas coordinates. `label` is what the hover
// tag and the keyboard focus ring announce.
export const HOTSPOTS = [
  { id: 'painting', label: 'Painting: The Ninth Bell', x: 78, y: 92, w: 304, h: 208 },
  { id: 'clock', label: 'Wall clock, stopped', x: 424, y: 84, w: 118, h: 286 },
  { id: 'bookshelf', label: 'Bookshelf', x: 586, y: 104, w: 176, h: 330 },
  { id: 'vent', label: 'Vent cover', x: 792, y: 128, w: 96, h: 76 },
  { id: 'door', label: 'The locked door', x: 922, y: 76, w: 252, h: 500 },
  { id: 'desk', label: 'Desk and drawer', x: 66, y: 414, w: 372, h: 182 },
  { id: 'plant', label: 'Potted fern', x: 462, y: 448, w: 104, h: 154 },
  { id: 'musicBox', label: 'Music box on its table', x: 700, y: 428, w: 168, h: 168 },
  { id: 'rug', label: 'Worn rug', x: 560, y: 566, w: 330, h: 56 },
];

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

export function hotspotAt(x, y) {
  // Later entries sit in front of earlier ones (rug over floor, door last
  // in the wall row), so search back to front.
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}
