// Synthesized WebAudio sound for The Ninth Bell: no audio files, every
// click, clunk and bell note is made here. The context is created lazily
// on the first user gesture so browsers never block it.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.15, gain = 0.2, at = 0, slide = null } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, gain = 0.15, at = 0, freq = 800, q = 1 } = {}) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// A struck bell: inharmonic partials over a slow decay.
function bell(freq, at = 0, gain = 0.22) {
  tone(freq, { dur: 1.6, gain, at });
  tone(freq * 2.02, { dur: 1.1, gain: gain * 0.55, at });
  tone(freq * 2.74, { dur: 0.7, gain: gain * 0.32, at });
  tone(freq * 4.1, { dur: 0.4, gain: gain * 0.16, at });
}

// The music-box tune: the four carved symbols as four notes, then home.
const TUNE = [659.25, 523.25, 783.99, 587.33, 659.25, 783.99, 1046.5];

export function playSound(name, enabled = true) {
  if (!enabled || !ensureAudio()) return;
  switch (name) {
    case 'click':
      noise({ dur: 0.05, gain: 0.12, freq: 1800, q: 2 });
      break;
    case 'tick':
      noise({ dur: 0.04, gain: 0.1, freq: 2400, q: 3 });
      tone(1200, { type: 'triangle', dur: 0.05, gain: 0.05 });
      break;
    case 'beep':
      tone(880, { type: 'square', dur: 0.09, gain: 0.06 });
      break;
    case 'buzz':
      tone(140, { type: 'sawtooth', dur: 0.32, gain: 0.12, slide: 110 });
      break;
    case 'locked':
      noise({ dur: 0.09, gain: 0.2, freq: 300, q: 1.5 });
      tone(90, { type: 'triangle', dur: 0.16, gain: 0.18, slide: 60 });
      break;
    case 'pickup':
      tone(1318.5, { dur: 0.18, gain: 0.12 });
      tone(1760, { dur: 0.28, gain: 0.1, at: 0.07 });
      break;
    case 'drawer':
      noise({ dur: 0.45, gain: 0.14, freq: 500, q: 0.8 });
      tone(196, { type: 'triangle', dur: 0.3, gain: 0.08, at: 0.3 });
      break;
    case 'reveal':
      tone(440, { dur: 0.9, gain: 0.07, slide: 880 });
      bell(1567.98, 0.15, 0.1);
      break;
    case 'unlock':
      noise({ dur: 0.12, gain: 0.25, freq: 260, q: 1.2 });
      tone(98, { type: 'triangle', dur: 0.4, gain: 0.22, slide: 65 });
      bell(783.99, 0.12, 0.16);
      bell(1046.5, 0.3, 0.14);
      break;
    case 'music':
      TUNE.forEach((f, i) => bell(f, i * 0.34, 0.16));
      break;
    case 'hint':
      tone(987.77, { dur: 0.25, gain: 0.08 });
      tone(1318.5, { dur: 0.35, gain: 0.08, at: 0.12 });
      break;
    case 'door':
      noise({ dur: 1.1, gain: 0.12, freq: 220, q: 4 });
      tone(130.81, { type: 'sawtooth', dur: 1.0, gain: 0.05, slide: 196 });
      bell(523.25, 0.7, 0.2);
      bell(659.25, 1.05, 0.2);
      bell(783.99, 1.4, 0.22);
      bell(1046.5, 1.85, 0.24);
      break;
    default:
      break;
  }
}
