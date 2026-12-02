// Sunpetal Garden — boot and main loop.
// The canvas is a fixed 1280 x 720 logical stage (CSS scales it to the
// window), the day timer ticks only while the garden is open and unpaused,
// and the ?shot= query freezes a staged moment for screenshots.

import { SoundKit } from './audio.js';
import { makeInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { endDay, newGame } from './state.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const sound = new SoundKit();

// Surface any runtime error on the page itself, so a bad screenshot tells us
// what broke instead of leaving a blank canvas.
window.addEventListener('error', (event) => {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#7a1010';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 22px sans-serif';
  ctx.fillText(String(event.message || event.error), 40, 100);
  if (statusEl) statusEl.textContent = String(event.message || event.error);
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const state = shot ? stageShot(shot, seed) : newGame((Date.now() % 2147483647) || 1);
if (!shot) state.screen = 'title';

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

const { input, click, move, key } = makeInput(state, sound, announce);

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  move(x, y);
});
canvas.addEventListener('pointerleave', () => {
  input.mouse.inside = false;
  input.hoverPlot = null;
});
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGameCoords(event);
  move(x, y);
  click(x, y);
});
window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  key(event.key);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.time += dt;

  // Drifting petals loop around the screen.
  for (const p of state.petals) {
    p.x += dt * p.v * 0.3;
    if (p.x > 1300) p.x = -20;
  }
  // Particles and floating labels fade out.
  for (const pt of state.particles) {
    pt.life -= dt * 1.4;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 120 * dt;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);
  for (const f of state.floats) {
    f.life -= dt * 0.9;
    f.y -= 26 * dt;
  }
  state.floats = state.floats.filter((f) => f.life > 0);

  // The day timer runs only in live play, never in a staged screenshot.
  // Hitting zero ends the day once: endDay flips the screen to the summary,
  // so this branch cannot fire again until the next day begins.
  if (!shot && state.screen === 'play' && !state.paused && !state.helpOpen) {
    state.dayTimer -= dt;
    if (state.dayTimer <= 0) {
      state.dayTimer = 0;
      endDay(state);
      sound.dayEnd();
    }
  }

  // A sleepy bird chirps now and then while the garden is open.
  if (!shot && state.screen === 'play' && !sound.muted) {
    sound.birdTimer += dt;
    if (sound.birdTimer > 14) {
      sound.birdTimer = 0;
      sound.bird();
    }
  }

  draw(state, input, sound);
  requestAnimationFrame(frame);
}

announce('Sunpetal Garden loaded. Click to begin.');
// Paint once synchronously, so the first frame is already on the canvas
// even if the browser screenshots before the first animation frame.
draw(state, input, sound);
requestAnimationFrame(frame);
