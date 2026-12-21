// Room art for The Ninth Bell: one clockmaker's room in a single frame,
// drawn entirely with canvas shapes — wallpaper, harbour painting, wall
// clock, bookshelf, vent, desk, fern, music box and the three-lock door.
// Also the HUD, the inventory bar, item icons and dial symbols.

import { DIAL_SYMBOLS, HOTSPOTS, ITEMS, PALETTE, ROOM, VIEW, hotspotById } from './config.js';
import { formatTime, objectiveFor, scoreFor } from './state.js';

export const HUD_BUTTONS = [
  { id: 'hint', label: 'Hint (H)', x: 884, y: 12, w: 92, h: 34 },
  { id: 'help', label: 'Help (?)', x: 984, y: 12, w: 92, h: 34 },
  { id: 'sound', label: 'Sound (M)', x: 1084, y: 12, w: 92, h: 34 },
  { id: 'restart', label: 'Restart (R)', x: 1184, y: 12, w: 84, h: 34 },
];

export function inventorySlotRect(i) {
  return { x: 318 + i * 108, y: 638, w: 96, h: 72 };
}

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function line(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) ctx.fill();
  else ctx.stroke();
}

// Deterministic pseudo-random so the room looks identical every frame.
function seeded(n) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

export function drawSymbol(ctx, name, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.lineCap = 'round';
  if (name === 'sun') {
    circle(ctx, x, y, r * 0.45, true);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(ctx, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62,
        x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95);
    }
  } else if (name === 'wave') {
    for (const dy of [-0.35, 0.25]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r + (i / 24) * r * 2;
        const py = y + dy * r + Math.sin((i / 24) * Math.PI * 2.4) * r * 0.22;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (name === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (name === 'key') {
    circle(ctx, x - r * 0.45, y, r * 0.42, false);
    line(ctx, x - r * 0.05, y, x + r * 0.95, y);
    line(ctx, x + r * 0.55, y, x + r * 0.55, y + r * 0.45);
    line(ctx, x + r * 0.92, y, x + r * 0.92, y + r * 0.6);
  } else if (name === 'moon') {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.85, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(x + r * 0.45, y, r * 0.68, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();
  } else if (name === 'bell') {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.7, y + r * 0.55);
    ctx.quadraticCurveTo(x - r * 0.62, y - r * 0.55, x, y - r * 0.72);
    ctx.quadraticCurveTo(x + r * 0.62, y - r * 0.55, x + r * 0.7, y + r * 0.55);
    ctx.closePath();
    ctx.fill();
    circle(ctx, x, y + r * 0.78, r * 0.2, true);
    circle(ctx, x, y - r * 0.85, r * 0.16, true);
  }
  ctx.restore();
}

export function drawItemIcon(ctx, icon, x, y, s, color = PALETTE.brass) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  if (icon === 'key' || icon === 'brassKey') {
    circle(ctx, -s * 0.32, 0, s * 0.26, false);
    line(ctx, -s * 0.08, 0, s * 0.48, 0);
    line(ctx, s * 0.24, 0, s * 0.24, s * 0.26);
    line(ctx, s * 0.46, 0, s * 0.46, s * 0.34);
    if (icon === 'brassKey') circle(ctx, -s * 0.32, 0, s * 0.1, true);
  } else if (icon === 'torch') {
    ctx.rotate(-0.6);
    rr(ctx, -s * 0.13, -s * 0.05, s * 0.26, s * 0.52, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.uv;
    ctx.beginPath();
    ctx.moveTo(-s * 0.13, -s * 0.05);
    ctx.lineTo(s * 0.13, -s * 0.05);
    ctx.lineTo(s * 0.3, -s * 0.5);
    ctx.lineTo(-s * 0.3, -s * 0.5);
    ctx.closePath();
    ctx.globalAlpha = 0.75;
    ctx.fill();
  } else if (icon === 'driver') {
    ctx.rotate(0.7);
    rr(ctx, -s * 0.14, s * 0.02, s * 0.28, s * 0.46, 6);
    ctx.fillStyle = PALETTE.rust;
    ctx.fill();
    ctx.fillStyle = '#cfd4d6';
    ctx.fillRect(-s * 0.045, -s * 0.48, s * 0.09, s * 0.5);
  } else if (icon === 'note') {
    ctx.fillStyle = PALETTE.paper;
    rr(ctx, -s * 0.34, -s * 0.44, s * 0.68, s * 0.88, 3);
    ctx.fill();
    ctx.strokeStyle = '#6b5a3a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) line(ctx, -s * 0.22, -s * 0.24 + i * s * 0.17, s * 0.22, -s * 0.24 + i * s * 0.17);
  } else if (icon === 'crank') {
    circle(ctx, -s * 0.3, s * 0.28, s * 0.16, false);
    line(ctx, -s * 0.3, s * 0.28, -s * 0.3, -s * 0.28);
    line(ctx, -s * 0.3, -s * 0.28, s * 0.34, -s * 0.28);
    line(ctx, s * 0.34, -s * 0.28, s * 0.34, s * 0.05);
    ctx.fillStyle = '#7a4a26';
    rr(ctx, s * 0.24, s * 0.02, s * 0.2, s * 0.4, 5);
    ctx.fill();
  }
  ctx.restore();
}

function drawWallAndFloor(ctx, t) {
  const wall = ctx.createLinearGradient(0, ROOM.top, 0, ROOM.floorY);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, ROOM.top, VIEW.width, ROOM.floorY - ROOM.top);
  // Damask dots.
  ctx.fillStyle = 'rgba(239,227,200,0.055)';
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 26; col++) {
      const x = 26 + col * 50 + (row % 2) * 25;
      const y = ROOM.top + 26 + row * 50;
      ctx.beginPath();
      ctx.moveTo(x, y - 7);
      ctx.lineTo(x + 5, y);
      ctx.lineTo(x, y + 7);
      ctx.lineTo(x - 5, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Wainscot.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, 428, VIEW.width, ROOM.floorY - 428);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 428, VIEW.width, 5);
  ctx.strokeStyle = 'rgba(239,227,200,0.09)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) ctx.strokeRect(24 + i * 160, 446, 128, 52);
  // Floor boards in perspective.
  const floor = ctx.createLinearGradient(0, ROOM.floorY, 0, ROOM.bottom);
  floor.addColorStop(0, PALETTE.floorA);
  floor.addColorStop(1, PALETTE.floorB);
  ctx.fillStyle = floor;
  ctx.fillRect(0, ROOM.floorY, VIEW.width, ROOM.bottom - ROOM.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) line(ctx, 640 + i * 70, ROOM.floorY, 640 + i * 130, ROOM.bottom);
  for (const y of [536, 566, 600]) line(ctx, 0, y, VIEW.width, y);
  // Rug.
  ctx.save();
  ctx.translate(725, 590);
  ctx.scale(1, 0.24);
  circle(ctx, 0, 0, 205, false);
  ctx.fillStyle = '#5d2f2b';
  circle(ctx, 0, 0, 205, true);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  circle(ctx, 0, 0, 182, false);
  ctx.strokeStyle = 'rgba(239,227,200,0.5)';
  ctx.lineWidth = 5;
  circle(ctx, 0, 0, 140, false);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    drawSymbol(ctx, 'star', Math.cos(a) * 108, Math.sin(a) * 108, 20, 'rgba(201,162,75,0.8)');
  }
  ctx.restore();
  // Drifting dust in the lamplight.
  ctx.fillStyle = 'rgba(255,217,138,0.35)';
  for (let i = 0; i < 34; i++) {
    const x = (seeded(i) * VIEW.width + t * (4 + seeded(i + 90) * 7)) % VIEW.width;
    const y = 90 + seeded(i + 40) * 460 + Math.sin(t * 0.7 + i) * 7;
    circle(ctx, x, y, 1.4, true);
  }
}

function drawPainting(ctx, g, t) {
  const h = hotspotById('painting');
  ctx.fillStyle = '#5a3d1e';
  rr(ctx, h.x, h.y, h.w, h.h, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, h.x + 7, h.y + 7, h.w - 14, h.h - 14, 4);
  ctx.stroke();
  const x = h.x + 16;
  const y = h.y + 16;
  const w = h.w - 32;
  const hh = h.h - 32;
  const sky = ctx.createLinearGradient(0, y, 0, y + hh);
  sky.addColorStop(0, '#101c33');
  sky.addColorStop(0.62, '#274058');
  sky.addColorStop(1, '#0d2733');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, hh);
  // Four moons across the sky; their star rings only show under UV.
  const counts = [2, 0, 3, 1];
  for (let i = 0; i < 4; i++) {
    const mx = x + 34 + i * 54;
    const my = y + 36;
    drawSymbol(ctx, 'moon', mx, my, 17, g.flags.paintingRevealed ? '#e6dcff' : '#d9d4bd');
    if (g.flags.paintingRevealed) {
      const pulse = 0.75 + Math.sin(t * 3 + i) * 0.25;
      ctx.save();
      ctx.globalAlpha = pulse;
      for (let s = 0; s < counts[i]; s++) {
        const a = -Math.PI / 2 + (s / Math.max(1, counts[i])) * Math.PI * 2;
        drawSymbol(ctx, 'star', mx + Math.cos(a) * 27, my + Math.sin(a) * 27, 7, PALETTE.uv);
      }
      ctx.restore();
    }
  }
  // Bell tower on the harbour wall.
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(x + w - 58, y + 66, 38, 84);
  ctx.beginPath();
  ctx.moveTo(x + w - 64, y + 68);
  ctx.lineTo(x + w - 39, y + 40);
  ctx.lineTo(x + w - 14, y + 68);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.glow;
  for (let i = 0; i < 3; i++) ctx.fillRect(x + w - 52 + i * 12, y + 80, 7, 13);
  for (let i = 0; i < 3; i++) ctx.fillRect(x + w - 52 + i * 12, y + 102, 7, 13);
  // Harbour water and boats.
  ctx.fillStyle = '#0d2f3d';
  ctx.fillRect(x, y + hh - 42, w, 42);
  ctx.strokeStyle = 'rgba(160,210,220,0.45)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const wy = y + hh - 34 + i * 5;
    line(ctx, x + 14 + seeded(i + 7) * 60, wy, x + 90 + seeded(i + 7) * 120, wy);
  }
  ctx.fillStyle = '#081018';
  for (const bx of [x + 44, x + 128]) {
    ctx.beginPath();
    ctx.moveTo(bx, y + hh - 30);
    ctx.lineTo(bx + 44, y + hh - 30);
    ctx.lineTo(bx + 34, y + hh - 18);
    ctx.lineTo(bx + 9, y + hh - 18);
    ctx.closePath();
    ctx.fill();
    line(ctx, bx + 22, y + hh - 30, bx + 22, y + hh - 66);
    ctx.beginPath();
    ctx.moveTo(bx + 24, y + hh - 64);
    ctx.lineTo(bx + 24, y + hh - 34);
    ctx.lineTo(bx + 42, y + hh - 34);
    ctx.closePath();
    ctx.fillStyle = 'rgba(239,227,200,0.75)';
    ctx.fill();
    ctx.fillStyle = '#081018';
  }
  // Brass name plate.
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, h.x + h.w / 2 - 62, h.y + h.h - 4, 124, 18, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '600 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE NINTH BELL', h.x + h.w / 2, h.y + h.h + 9);
}

function drawClock(ctx, g, t) {
  const h = hotspotById('clock');
  const cx = h.x + h.w / 2;
  ctx.fillStyle = '#4a2f18';
  rr(ctx, h.x + 14, h.y, h.w - 28, h.h, 40);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, h.x + 22, h.y + 8, h.w - 44, h.h - 16, 34);
  ctx.stroke();
  ctx.fillStyle = PALETTE.paper;
  circle(ctx, cx, h.y + 62, 44, true);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  circle(ctx, cx, h.y + 62, 44, false);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  const spots = [[0, -30], [32, 5], [0, 40], [-32, 5]];
  numerals.forEach((n, i) => ctx.fillText(n, cx + spots[i][0], h.y + 62 + spots[i][1]));
  // Stopped at nine.
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  line(ctx, cx, h.y + 62, cx - 26, h.y + 62);
  ctx.lineWidth = 3;
  line(ctx, cx, h.y + 62, cx, h.y + 62 - 36);
  circle(ctx, cx, h.y + 62, 5, true);
  // Pendulum behind glass.
  ctx.fillStyle = 'rgba(180,215,220,0.13)';
  rr(ctx, cx - 30, h.y + 124, 60, 138, 8);
  ctx.fill();
  const swing = Math.sin(t * 2.1) * 0.32;
  const px = cx + Math.sin(swing) * 104;
  const py = h.y + 128 + Math.cos(swing) * 104;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  line(ctx, cx, h.y + 128, px, py);
  ctx.fillStyle = PALETTE.brass;
  circle(ctx, px, py, 15, true);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  circle(ctx, px - 5, py - 5, 5, true);
}

function drawBookshelf(ctx) {
  const h = hotspotById('bookshelf');
  ctx.fillStyle = '#3d2812';
  rr(ctx, h.x, h.y, h.w, h.h, 5);
  ctx.fill();
  const colors = ['#7a3b2e', '#2e5d5a', '#8a6c2a', '#4a3a6b', '#6b2e3f', '#33506b', '#7d5a2e'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = h.y + 18 + shelf * 80;
    ctx.fillStyle = '#1c1208';
    ctx.fillRect(h.x + 12, sy, h.w - 24, 62);
    let bx = h.x + 18;
    let i = shelf * 17;
    while (bx < h.x + h.w - 34) {
      const bw = 13 + seeded(i) * 12;
      const bh = 44 + seeded(i + 3) * 16;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(bx, sy + 62 - bh, bw, bh);
      ctx.fillStyle = 'rgba(239,227,200,0.55)';
      ctx.fillRect(bx + 2, sy + 62 - bh + 6, bw - 4, 3);
      bx += bw + 3;
      i += 1;
    }
    ctx.fillStyle = '#54381a';
    ctx.fillRect(h.x + 8, sy + 62, h.w - 16, 8);
  }
  // A small globe on top.
  ctx.fillStyle = '#2e6b7a';
  circle(ctx, h.x + h.w - 34, h.y - 4, 20, true);
  ctx.fillStyle = '#7fae6b';
  circle(ctx, h.x + h.w - 42, h.y - 10, 7, true);
  circle(ctx, h.x + h.w - 26, h.y + 2, 6, true);
}

function drawVent(ctx, g) {
  const h = hotspotById('vent');
  ctx.fillStyle = g.flags.ventOpen ? '#0c0f10' : '#5b6668';
  rr(ctx, h.x, h.y, h.w, h.h, 6);
  ctx.fill();
  ctx.strokeStyle = '#2c3436';
  ctx.lineWidth = 3;
  rr(ctx, h.x, h.y, h.w, h.h, 6);
  ctx.stroke();
  if (!g.flags.ventOpen) {
    ctx.strokeStyle = 'rgba(0,0,0,0.55)';
    ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) line(ctx, h.x + 14, h.y + 16 + i * 15, h.x + h.w - 14, h.y + 16 + i * 15);
    ctx.fillStyle = '#394244';
    for (const [sx, sy] of [[10, 10], [h.w - 10, 10], [10, h.h - 10], [h.w - 10, h.h - 10]]) {
      circle(ctx, h.x + sx, h.y + sy, 5, true);
      ctx.strokeStyle = '#14181a';
      ctx.lineWidth = 2;
      line(ctx, h.x + sx - 3, h.y + sy, h.x + sx + 3, h.y + sy);
    }
  } else {
    ctx.fillStyle = 'rgba(239,227,200,0.16)';
    ctx.font = '600 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty', h.x + h.w / 2, h.y + h.h / 2 + 4);
  }
}

function drawDesk(ctx, g, t) {
  const h = hotspotById('desk');
  // Lamp glow first, so it washes the wall.
  const flicker = 0.9 + Math.sin(t * 11) * 0.04 + Math.sin(t * 23) * 0.03;
  const glow = ctx.createRadialGradient(150, 392, 10, 150, 392, 300 * flicker);
  glow.addColorStop(0, 'rgba(255,205,120,0.34)');
  glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 120, 520, 480);
  // Desk body.
  ctx.fillStyle = '#4c3016';
  rr(ctx, h.x, 452, h.w, 26, 4);
  ctx.fill();
  ctx.fillStyle = '#3d2610';
  ctx.fillRect(h.x + 14, 478, h.w - 28, 108);
  ctx.fillRect(h.x + 22, 586, 20, 34);
  ctx.fillRect(h.x + h.w - 42, 586, 20, 34);
  // Drawer front; open drawer slides toward the viewer.
  const open = g.flags.drawerOpen;
  ctx.fillStyle = open ? '#2a1a0a' : '#54381a';
  rr(ctx, h.x + 36, 492, 210, 74, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  rr(ctx, h.x + 44, 500, 194, 58, 4);
  ctx.stroke();
  if (open) {
    ctx.fillStyle = '#6b4a24';
    ctx.beginPath();
    ctx.moveTo(h.x + 36, 566);
    ctx.lineTo(h.x + 246, 566);
    ctx.lineTo(h.x + 268, 600);
    ctx.lineTo(h.x + 14, 600);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(h.x + 60, 574, 60, 16);
    ctx.fillStyle = PALETTE.uv;
    ctx.fillRect(h.x + 140, 576, 34, 10);
  } else {
    circle(ctx, h.x + 141, 529, 9, false);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    circle(ctx, h.x + 141, 529, 9, false);
    ctx.fillStyle = PALETTE.ink;
    circle(ctx, h.x + 141, 526, 3.5, true);
    ctx.fillRect(h.x + 139.5, 526, 3, 9);
  }
  // Papers, inkwell, spectacles on the desk top.
  ctx.save();
  ctx.translate(300, 446);
  ctx.rotate(-0.06);
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(-52, -8, 104, 16);
  ctx.strokeStyle = 'rgba(90,70,40,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) line(ctx, -42, -3 + i * 5, 38, -3 + i * 5);
  ctx.restore();
  ctx.fillStyle = '#1c2733';
  rr(ctx, 392, 430, 26, 22, 4);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  circle(ctx, 348, 444, 11, false);
  circle(ctx, 374, 444, 11, false);
  line(ctx, 359, 444, 363, 444);
  // Lamp.
  ctx.strokeStyle = '#2c2c2c';
  ctx.lineWidth = 5;
  line(ctx, 150, 452, 150, 402);
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath();
  ctx.ellipse(150, 454, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e6b5e';
  ctx.beginPath();
  ctx.moveTo(112, 404);
  ctx.lineTo(188, 404);
  ctx.lineTo(168, 366);
  ctx.lineTo(132, 366);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255,217,138,${0.85 * flicker})`;
  ctx.beginPath();
  ctx.ellipse(150, 404, 38, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlant(ctx, g, t) {
  const h = hotspotById('plant');
  const cx = h.x + h.w / 2;
  ctx.strokeStyle = '#3f7d4a';
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 74 + seeded(i + 21) * 42;
    const sway = Math.sin(t * 1.3 + i * 1.7) * 4;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, 520);
    ctx.quadraticCurveTo(cx + Math.cos(a) * len * 0.6, 520 + Math.sin(a) * len * 0.75,
      cx + Math.cos(a) * len + sway, 520 + Math.sin(a) * len + 26);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let j = 1; j <= 4; j++) {
      const px = cx + Math.cos(a) * len * (j / 5);
      const py = 520 + Math.sin(a) * len * (j / 5) + j * 3;
      line(ctx, px, py, px + 12, py - 6);
      line(ctx, px, py, px - 12, py - 6);
    }
  }
  ctx.fillStyle = '#8a4a2e';
  ctx.beginPath();
  ctx.moveTo(cx - 42, 518);
  ctx.lineTo(cx + 42, 518);
  ctx.lineTo(cx + 32, 596);
  ctx.lineTo(cx - 32, 596);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a55a38';
  rr(ctx, cx - 47, 506, 94, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#2e2015';
  ctx.beginPath();
  ctx.ellipse(cx, 512, 40, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!g.flags.drawerKeyFound) {
    const tw = 0.55 + Math.sin(t * 4) * 0.45;
    ctx.save();
    ctx.globalAlpha = tw;
    drawSymbol(ctx, 'star', cx + 24, 506, 9, PALETTE.glow);
    ctx.restore();
  }
}

function drawMusicBox(ctx, g, t) {
  const h = hotspotById('musicBox');
  const cx = h.x + h.w / 2;
  // Side table.
  ctx.fillStyle = '#3d2610';
  ctx.beginPath();
  ctx.ellipse(cx, 548, 86, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(cx - 8, 548, 16, 62);
  ctx.beginPath();
  ctx.ellipse(cx, 614, 44, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // Box body and open lid with the carved symbols.
  const open = g.flags.musicPlayed;
  if (open) {
    ctx.fillStyle = '#5d3a1a';
    rr(ctx, cx - 64, 428, 128, 66, 6);
    ctx.fill();
    ctx.fillStyle = '#e8dcc0';
    rr(ctx, cx - 56, 436, 112, 50, 4);
    ctx.fill();
    ['wave', 'bell', 'sun', 'key'].forEach((s, i) => {
      drawSymbol(ctx, s, cx - 42 + i * 28, 461, 11, '#5d3a1a');
    });
  }
  ctx.fillStyle = '#6b4420';
  rr(ctx, cx - 68, 492, 136, 54, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, cx - 60, 500, 120, 38, 4);
  ctx.stroke();
  drawSymbol(ctx, 'bell', cx, 519, 14, PALETTE.brass);
  if (!open) {
    ctx.fillStyle = '#54381a';
    rr(ctx, cx - 68, 478, 136, 18, 6);
    ctx.fill();
  }
  // Crank socket, or the fitted crank slowly turning after the tune.
  if (g.flags.crankFitted) {
    ctx.save();
    ctx.translate(cx + 74, 519);
    ctx.rotate(Math.sin(t * 1.6) * 0.5);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    line(ctx, 0, 0, 22, 0);
    line(ctx, 22, 0, 22, 24);
    ctx.fillStyle = '#7a4a26';
    rr(ctx, 16, 22, 12, 26, 5);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#1c1208';
    ctx.fillRect(cx + 68, 512, 10, 14);
  }
  if (open) {
    // Notes drifting up while the tune is remembered.
    ctx.fillStyle = 'rgba(255,217,138,0.8)';
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const ny = 420 - ((t * 22 + i * 34) % 90);
      ctx.globalAlpha = 0.75 - ((t * 22 + i * 34) % 90) / 140;
      ctx.fillText('\u266A', cx - 40 + i * 40 + Math.sin(t * 2 + i) * 6, ny);
    }
    ctx.globalAlpha = 1;
  }
}

function drawDoor(ctx, g, t) {
  const h = hotspotById('door');
  const f = g.flags;
  // Frame and the light beyond an open door.
  ctx.fillStyle = '#2a1c0e';
  rr(ctx, h.x - 14, h.y - 14, h.w + 28, h.h + 14, 8);
  ctx.fill();
  if (f.doorOpen) {
    const dawn = ctx.createLinearGradient(h.x, h.y, h.x, h.y + h.h);
    dawn.addColorStop(0, '#ffe9b8');
    dawn.addColorStop(0.55, '#ffc98a');
    dawn.addColorStop(1, '#e08a5a');
    ctx.fillStyle = dawn;
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.fillStyle = 'rgba(90,60,40,0.55)';
    ctx.beginPath();
    ctx.moveTo(h.x, h.y + h.h);
    ctx.lineTo(h.x + 70, h.y + h.h - 130);
    ctx.lineTo(h.x + 150, h.y + h.h - 90);
    ctx.lineTo(h.x + h.w, h.y + h.h - 170);
    ctx.lineTo(h.x + h.w, h.y + h.h);
    ctx.closePath();
    ctx.fill();
    drawSymbol(ctx, 'sun', h.x + h.w - 58, h.y + 84, 30, '#fff3cf');
    // The door itself, swung toward the viewer.
    ctx.fillStyle = '#4c3016';
    ctx.beginPath();
    ctx.moveTo(h.x, h.y);
    ctx.lineTo(h.x - 96, h.y + 44);
    ctx.lineTo(h.x - 96, h.y + h.h - 20);
    ctx.lineTo(h.x, h.y + h.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    return;
  }
  // Closed door: planks and panels.
  const wood = ctx.createLinearGradient(h.x, 0, h.x + h.w, 0);
  wood.addColorStop(0, '#5d3a1a');
  wood.addColorStop(0.5, '#6f4622');
  wood.addColorStop(1, '#4c2e14');
  ctx.fillStyle = wood;
  ctx.fillRect(h.x, h.y, h.w, h.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) line(ctx, h.x + i * (h.w / 5), h.y, h.x + i * (h.w / 5), h.y + h.h);
  ctx.strokeStyle = 'rgba(239,227,200,0.14)';
  for (const py of [h.y + 26, h.y + 196, h.y + 366]) ctx.strokeRect(h.x + 22, py, h.w - 44, 140);
  // Lock 1: keypad plate.
  const kx = h.x + 26;
  const ky = h.y + 92;
  ctx.fillStyle = '#22282b';
  rr(ctx, kx, ky, 76, 118, 8);
  ctx.fill();
  ctx.strokeStyle = f.keypadOpen ? PALETTE.good : PALETTE.brass;
  ctx.lineWidth = 2.5;
  rr(ctx, kx, ky, 76, 118, 8);
  ctx.stroke();
  ctx.fillStyle = f.keypadOpen ? '#17351f' : '#0e2a24';
  rr(ctx, kx + 10, ky + 10, 56, 24, 4);
  ctx.fill();
  ctx.fillStyle = f.keypadOpen ? PALETTE.good : '#7fd8c9';
  ctx.font = '700 15px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(f.keypadOpen ? 'OPEN' : '\u00b7 \u00b7 \u00b7 \u00b7', kx + 38, ky + 27);
  ctx.fillStyle = '#394244';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      rr(ctx, kx + 11 + c * 19, ky + 44 + r * 19, 15, 15, 3);
      ctx.fill();
    }
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '600 11px Georgia, serif';
  ctx.fillText('LOCK 1', kx + 38, ky + 112);
  // Lock 2: dial plate, covered until the keypad opens.
  const dx = h.x + 122;
  const dy = h.y + 92;
  ctx.fillStyle = '#22282b';
  rr(ctx, dx, dy, 104, 118, 8);
  ctx.fill();
  ctx.strokeStyle = f.dialOpen ? PALETTE.good : PALETTE.brass;
  rr(ctx, dx, dy, 104, 118, 8);
  ctx.stroke();
  if (!f.keypadOpen) {
    ctx.fillStyle = '#394244';
    rr(ctx, dx + 8, dy + 8, 88, 84, 6);
    ctx.fill();
    drawSymbol(ctx, 'key', dx + 52, dy + 50, 22, 'rgba(239,227,200,0.5)');
  } else {
    for (let i = 0; i < 4; i++) {
      const cx = dx + 20 + (i % 2) * 64;
      const cy = dy + 32 + Math.floor(i / 2) * 52;
      ctx.fillStyle = '#14181a';
      circle(ctx, cx, cy, 21, true);
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 2;
      circle(ctx, cx, cy, 21, false);
      drawSymbol(ctx, DIAL_SYMBOLS[g.dials[i]], cx, cy, 12,
        f.dialOpen ? PALETTE.good : PALETTE.cream);
    }
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '600 11px Georgia, serif';
  ctx.fillText('LOCK 2', dx + 52, dy + 112);
  // Chain across the door until the dials release it.
  if (!f.chainOff) {
    ctx.strokeStyle = '#9aa4a8';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(h.x + 6, h.y + 268);
    ctx.quadraticCurveTo(h.x + h.w / 2, h.y + 306, h.x + h.w - 6, h.y + 268);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#394244';
    rr(ctx, h.x + h.w / 2 - 20, h.y + 282, 40, 34, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y + 282, 13, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(154,164,168,0.7)';
    ctx.lineWidth = 5;
    ctx.setLineDash([10, 6]);
    line(ctx, h.x + 10, h.y + 268, h.x + 10, h.y + 420);
    ctx.setLineDash([]);
  }
  // Lock 3: brass keyhole plate and handle.
  const hx = h.x + h.w - 52;
  const hy = h.y + 330;
  ctx.fillStyle = PALETTE.brassDark;
  rr(ctx, hx - 22, hy - 34, 44, 96, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  circle(ctx, hx, hy - 8, 13, true);
  ctx.fillStyle = PALETTE.ink;
  circle(ctx, hx, hy + 22, 6, true);
  ctx.fillRect(hx - 3, hy + 22, 6, 16);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '600 11px Georgia, serif';
  ctx.fillText('LOCK 3', hx, hy + 76);
  // Keyhole light: a thread of dawn under the door.
  ctx.fillStyle = `rgba(255,205,130,${0.5 + Math.sin(t * 2) * 0.12})`;
  ctx.fillRect(h.x + 4, h.y + h.h - 5, h.w - 8, 4);
}

export function drawScene(ctx, g, t, hoverId) {
  drawWallAndFloor(ctx, t);
  drawPainting(ctx, g, t);
  drawClock(ctx, g, t);
  drawBookshelf(ctx);
  drawVent(ctx, g);
  drawDoor(ctx, g, t);
  drawDesk(ctx, g, t);
  drawPlant(ctx, g, t);
  drawMusicBox(ctx, g, t);
  // Vignette.
  const v = ctx.createRadialGradient(640, 340, 380, 640, 360, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, ROOM.top, VIEW.width, ROOM.bottom - ROOM.top);
  // Hover and keyboard-focus outlines with a label tag.
  for (const h of HOTSPOTS) {
    const hovered = h.id === hoverId;
    const focused = h.id === g.focusId && g.phase === 'playing' && !g.overlay;
    if (!hovered && !focused) continue;
    ctx.save();
    ctx.strokeStyle = hovered ? PALETTE.glow : 'rgba(239,227,200,0.65)';
    ctx.lineWidth = hovered ? 3 : 2;
    if (!hovered) ctx.setLineDash([7, 6]);
    rr(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    if (hovered) {
      ctx.font = '600 15px Georgia, serif';
      const tw = ctx.measureText(h.label).width + 22;
      const tx = Math.min(Math.max(h.x, 8), VIEW.width - tw - 8);
      const ty = Math.max(ROOM.top + 6, h.y - 36);
      ctx.fillStyle = 'rgba(20,16,13,0.88)';
      rr(ctx, tx, ty, tw, 27, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.brassDark;
      ctx.lineWidth = 1.5;
      rr(ctx, tx, ty, tw, 27, 6);
      ctx.stroke();
      ctx.fillStyle = PALETTE.cream;
      ctx.textAlign = 'left';
      ctx.fillText(h.label, tx + 11, ty + 18);
    }
    ctx.restore();
  }
}

export function drawHud(ctx, g, t) {
  ctx.fillStyle = '#171310';
  ctx.fillRect(0, 0, VIEW.width, ROOM.top);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, ROOM.top - 2, VIEW.width, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 24px Georgia, serif';
  ctx.fillText('The Ninth Bell', 18, 30);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.72)';
  ctx.fillText(objectiveFor(g), 18, 50);
  ctx.textAlign = 'right';
  ctx.font = '700 20px ui-monospace, monospace';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(formatTime(g.elapsed), 856, 30);
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.72)';
  ctx.fillText(`score ${scoreFor(g)}`, 856, 50);
  // A stalled room makes the hint button breathe.
  const stalled = g.phase === 'playing' && t - g.lastProgressAt > 75;
  for (const b of HUD_BUTTONS) {
    const pulse = b.id === 'hint' && stalled ? 0.5 + Math.sin(t * 4) * 0.5 : 0;
    ctx.fillStyle = pulse > 0.5 ? '#5d4a1e' : '#26201a';
    rr(ctx, b.x, b.y, b.w, b.h, 7);
    ctx.fill();
    ctx.strokeStyle = pulse > 0.5 ? PALETTE.glow : PALETTE.brassDark;
    ctx.lineWidth = 1.5;
    rr(ctx, b.x, b.y, b.w, b.h, 7);
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'center';
    const label = b.id === 'sound' ? (g.soundOn ? 'Sound on' : 'Muted') : b.label;
    ctx.fillText(label, b.x + b.w / 2, b.y + 22);
  }
}

export function drawInventory(ctx, g) {
  ctx.fillStyle = '#171310';
  ctx.fillRect(0, ROOM.bottom, VIEW.width, VIEW.height - ROOM.bottom);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(0, ROOM.bottom, VIEW.width, 2);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '600 13px Georgia, serif';
  ctx.fillText('YOUR BAG', 18, ROOM.bottom + 24);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = 'rgba(239,227,200,0.92)';
  // Wrap the message into at most three short lines.
  const words = g.message.split(' ');
  const lines = [];
  let cur = '';
  for (const word of words) {
    if ((cur + ' ' + word).trim().length > 34 && cur) {
      lines.push(cur);
      cur = word;
    } else cur = (cur + ' ' + word).trim();
  }
  if (cur) lines.push(cur);
  lines.slice(0, 3).forEach((text, i) => ctx.fillText(text, 18, ROOM.bottom + 46 + i * 18));
  const ids = Object.keys(ITEMS);
  ids.forEach((id, i) => {
    const r = inventorySlotRect(i);
    const owned = g.inventory.includes(id);
    const held = g.selected === id;
    ctx.fillStyle = held ? '#4a3a16' : '#211b15';
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = held ? PALETTE.glow : 'rgba(201,162,75,0.35)';
    ctx.lineWidth = held ? 2.5 : 1.5;
    if (!owned) ctx.setLineDash([5, 5]);
    rr(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(239,227,200,0.55)';
    ctx.font = '600 11px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), r.x + 7, r.y + 15);
    if (owned) {
      drawItemIcon(ctx, ITEMS[id].icon, r.x + r.w / 2, r.y + 30, 42);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '600 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + r.h - 8);
    } else {
      ctx.fillStyle = 'rgba(239,227,200,0.28)';
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty', r.x + r.w / 2, r.y + 42);
    }
  });
}
