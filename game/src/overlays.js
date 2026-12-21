// Close-up overlays for The Ninth Bell: title, keypad, symbol dials,
// the clockmaker's note, the painting under violet light, help and the
// escape ending. Each exports its button rectangles so input.js and
// main.js hit-test exactly what is drawn.

import { DIAL_CODE, DIAL_SYMBOLS, PALETTE, VIEW } from './config.js';
import { drawSymbol, rr } from './art.js';
import { formatTime, ratingFor, scoreFor } from './state.js';

export const TITLE_BUTTON = { id: 'begin', x: 490, y: 520, w: 300, h: 58 };
export const WIN_BUTTON = { id: 'again', x: 490, y: 540, w: 300, h: 56 };
export const CLOSE_BUTTON = { id: 'close', x: 1156, y: 84, w: 44, h: 44 };

export function keypadButtons() {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'];
  return keys.map((key, i) => ({
    id: `key:${key}`,
    key,
    x: 512 + (i % 3) * 92,
    y: 300 + Math.floor(i / 3) * 76,
    w: 80,
    h: 64,
  }));
}

export function dialButtons() {
  const out = [];
  for (let i = 0; i < 4; i++) {
    const cx = 430 + i * 140;
    out.push({ id: `dial:${i}:1`, index: i, dir: 1, x: cx - 34, y: 238, w: 68, h: 40 });
    out.push({ id: `dial:${i}:-1`, index: i, dir: -1, x: cx - 34, y: 412, w: 68, h: 40 });
  }
  return out;
}

function dim(ctx, alpha = 0.62) {
  ctx.fillStyle = `rgba(8,6,5,${alpha})`;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function panel(ctx, x, y, w, h, fill = '#211a13') {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, x + 8, y + 10, w, h, 16);
  ctx.fill();
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
}

function bigButton(ctx, b, label, t = 0) {
  const pulse = 0.5 + Math.sin(t * 3) * 0.5;
  ctx.fillStyle = '#4a3a16';
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = pulse > 0.4 ? PALETTE.glow : PALETTE.brass;
  ctx.lineWidth = 2.5;
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 8);
}

function closeButton(ctx) {
  const b = CLOSE_BUTTON;
  ctx.fillStyle = '#26201a';
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.5;
  rr(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(b.x + 14, b.y + 14);
  ctx.lineTo(b.x + 30, b.y + 30);
  ctx.moveTo(b.x + 30, b.y + 14);
  ctx.lineTo(b.x + 14, b.y + 30);
  ctx.stroke();
}

export function drawTitle(ctx, t) {
  dim(ctx, 0.45);
  panel(ctx, 330, 92, 620, 520);
  drawSymbol(ctx, 'bell', 640, 168, 34, PALETTE.brass);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 54px Georgia, serif';
  ctx.fillText('The Ninth Bell', 640, 248);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.85)';
  ctx.fillText('One room. Three locks. A clue hiding in plain sight.', 640, 284);
  ctx.font = '16px Georgia, serif';
  const lines = [
    'You woke in the clockmaker\u2019s study. The door carries',
    'a keypad, four symbol dials and a brass keyhole.',
    'Everything you need is already in the room —',
    'in the soil, in the drawer, in the painting itself.',
  ];
  lines.forEach((s, i) => ctx.fillText(s, 640, 330 + i * 26));
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.7)';
  ctx.fillText('Click to search · click a bag item to hold it · Tab + Enter works too', 640, 462);
  ctx.fillText('H hint · M sound · R restart · Esc closes a close-up', 640, 488);
  bigButton(ctx, TITLE_BUTTON, 'Begin the escape', t);
}

export function drawKeypad(ctx, g) {
  dim(ctx);
  panel(ctx, 470, 96, 340, 528);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('Lock 1 — Keypad', 640, 146);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.75)';
  ctx.fillText(g.flags.paintingRevealed
    ? 'Four moons. Count their stars, left to right.'
    : 'Four digits. The room knows them; you do not. Yet.', 640, 176);
  ctx.fillStyle = '#0e2a24';
  rr(ctx, 512, 198, 256, 66, 10);
  ctx.fill();
  ctx.strokeStyle = '#2e6b5e';
  ctx.lineWidth = 2;
  rr(ctx, 512, 198, 256, 66, 10);
  ctx.stroke();
  ctx.fillStyle = '#7fd8c9';
  ctx.font = '700 40px ui-monospace, monospace';
  const shown = (g.keypadEntry + '\u00b7\u00b7\u00b7\u00b7').slice(0, 4).split('').join(' ');
  ctx.fillText(shown, 640, 244);
  for (const b of keypadButtons()) {
    ctx.fillStyle = '#2e2620';
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.5;
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = b.key.length > 1 ? '600 16px Georgia, serif' : '700 26px ui-monospace, monospace';
    const label = b.key === 'clear' ? 'Clear' : b.key === 'back' ? '\u232B' : b.key;
    ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 9);
  }
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.65)';
  ctx.fillText('Type digits on the keyboard, or click. Esc steps back.', 640, 608);
  closeButton(ctx);
}

export function drawDial(ctx, g) {
  dim(ctx);
  panel(ctx, 320, 120, 640, 480);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 26px Georgia, serif';
  ctx.fillText('Lock 2 — Symbol Dials', 640, 172);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.78)';
  ctx.fillText(g.flags.musicPlayed
    ? `The music-box lid carves: ${DIAL_CODE.join(' \u00b7 ')}`
    : 'Four dials, six symbols each. Somewhere, an order is carved.', 640, 202);
  for (let i = 0; i < 4; i++) {
    const cx = 430 + i * 140;
    const cy = 345;
    ctx.fillStyle = '#14181a';
    ctx.beginPath();
    ctx.arc(cx, cy, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 58, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(201,162,75,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
      ctx.lineTo(cx + Math.cos(a) * 54, cy + Math.sin(a) * 54);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[g.dials[i]], cx, cy - 8, 30, PALETTE.cream);
    ctx.fillStyle = 'rgba(239,227,200,0.8)';
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText(DIAL_SYMBOLS[g.dials[i]], cx, cy + 40);
  }
  for (const b of dialButtons()) {
    ctx.fillStyle = '#2e2620';
    rr(ctx, b.x, b.y, b.w, b.h, 9);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 1.5;
    rr(ctx, b.x, b.y, b.w, b.h, 9);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '700 18px Georgia, serif';
    ctx.fillText(b.dir > 0 ? '\u25B2' : '\u25BC', b.x + b.w / 2, b.y + 27);
  }
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.65)';
  ctx.fillText('Click the arrows, or press 1–4 then \u2191 \u2193. Esc steps back.', 640, 552);
  ctx.fillText('The chain falls only when all four agree.', 640, 574);
  closeButton(ctx);
}

export function drawNote(ctx) {
  dim(ctx);
  panel(ctx, 390, 130, 500, 440, '#e8dcc0');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#3a2c18';
  ctx.font = 'italic 700 24px Georgia, serif';
  ctx.fillText('For whoever wakes here —', 440, 196);
  ctx.font = 'italic 19px Georgia, serif';
  const lines = [
    'I locked my own study to prove a point,',
    'then lost the argument with the keypad.',
    '',
    'What the painting hides, violet light reveals.',
    'Count what rings round each moon.',
    '',
    'The vent keeps what the music box misses,',
    'and the lid remembers the dials\u2019 order.',
    '',
    'Mind the fern. It guards small iron things.',
    '',
    '— E. Vane, clockmaker',
  ];
  lines.forEach((s, i) => ctx.fillText(s, 440, 240 + i * 29));
  closeButton(ctx);
}

export function drawPaintingCloseup(ctx, g, t) {
  dim(ctx);
  panel(ctx, 240, 86, 800, 548, '#171310');
  const x = 280;
  const y = 126;
  const w = 720;
  const h = 400;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#101c33');
  sky.addColorStop(0.62, '#274058');
  sky.addColorStop(1, '#0d2733');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  const counts = [2, 0, 3, 1];
  for (let i = 0; i < 4; i++) {
    const mx = x + 110 + i * 168;
    const my = y + 92;
    if (g.flags.paintingRevealed) {
      const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 92);
      halo.addColorStop(0, 'rgba(183,140,255,0.4)');
      halo.addColorStop(1, 'rgba(183,140,255,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(mx - 92, my - 92, 184, 184);
    }
    drawSymbol(ctx, 'moon', mx, my, 42, g.flags.paintingRevealed ? '#e6dcff' : '#d9d4bd');
    if (g.flags.paintingRevealed) {
      for (let s = 0; s < counts[i]; s++) {
        const a = -Math.PI / 2 + (s / Math.max(1, counts[i])) * Math.PI * 2;
        const tw = 0.75 + Math.sin(t * 3.4 + s + i) * 0.25;
        ctx.save();
        ctx.globalAlpha = tw;
        drawSymbol(ctx, 'star', mx + Math.cos(a) * 68, my + Math.sin(a) * 68, 17, PALETTE.uv);
        ctx.restore();
      }
      ctx.fillStyle = '#cdb4ff';
      ctx.font = '700 30px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(String(counts[i]), mx, my + 118);
    }
  }
  // Tower and harbour, larger.
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(x + w - 150, y + 170, 76, 170);
  ctx.beginPath();
  ctx.moveTo(x + w - 162, y + 172);
  ctx.lineTo(x + w - 112, y + 112);
  ctx.lineTo(x + w - 62, y + 172);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.glow;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) ctx.fillRect(x + w - 136 + c * 26, y + 192 + r * 42, 15, 26);
  }
  ctx.fillStyle = '#0d2f3d';
  ctx.fillRect(x, y + h - 76, w, 76);
  ctx.strokeStyle = 'rgba(160,210,220,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const wy = y + h - 62 + i * 7;
    ctx.beginPath();
    ctx.moveTo(x + 30 + (i % 3) * 90, wy);
    ctx.lineTo(x + 190 + (i % 3) * 120, wy);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText(g.flags.paintingRevealed
    ? 'Hidden ink: each moon is ringed with stars. Count them.'
    : '“The Ninth Bell” — four moons, nine lit bells, one unfinished secret.', 640, 578);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.7)';
  ctx.fillText(g.flags.paintingRevealed
    ? 'Left to right, the counts are the keypad code.'
    : 'Hold the violet torch and click the painting to look closer.', 640, 606);
  closeButton(ctx);
}

export function drawHelp(ctx) {
  dim(ctx);
  panel(ctx, 340, 110, 600, 500);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 28px Georgia, serif';
  ctx.fillText('How to escape', 400, 172);
  ctx.font = '17px Georgia, serif';
  const lines = [
    'Search the room: click anything that catches your eye.',
    'Found items land in your bag. Click one to hold it,',
    'then click where it belongs. Click it again to put it down.',
    '',
    'The door has three locks, opened in order:',
    '  1. a four-digit keypad,',
    '  2. four symbol dials and a chain,',
    '  3. a brass keyhole.',
    '',
    'Keyboard: Tab moves the focus ring, Enter searches,',
    '1–6 hold bag items, H asks for a hint, M mutes,',
    'R restarts, Esc closes a close-up.',
    '',
    'Hints cost score. So does dawdling. The bell is patient.',
  ];
  lines.forEach((s, i) => ctx.fillText(s, 400, 216 + i * 27));
  closeButton(ctx);
}

export function drawWin(ctx, g, t) {
  dim(ctx, 0.35);
  panel(ctx, 350, 110, 580, 500);
  drawSymbol(ctx, 'sun', 640, 196, 38, PALETTE.glow);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText('You are out.', 640, 282);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.85)';
  ctx.fillText('Morning over the harbour. Behind you, nine bells', 640, 320);
  ctx.fillText('ring once — the clockmaker conceding the point.', 640, 346);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = PALETTE.cream;
  const rows = [
    ['Time', formatTime(g.elapsed)],
    ['Hints used', String(g.hintsUsed)],
    ['Wrong codes', String(g.wrongTries)],
    ['Score', String(scoreFor(g))],
    ['Rating', ratingFor(g)],
  ];
  rows.forEach(([k, v], i) => {
    ctx.textAlign = 'left';
    ctx.fillText(k, 500, 402 + i * 30);
    ctx.textAlign = 'right';
    ctx.fillText(v, 780, 402 + i * 30);
  });
  bigButton(ctx, WIN_BUTTON, 'Play again', t);
}
