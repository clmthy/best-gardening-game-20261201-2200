// Every pixel of Sunpetal Garden is drawn here, with canvas shapes only: the
// sky and hills, the 24 beds, six crops at four growth stages, Pip the
// gardener with the watering can, and the whole interface — calendar, seed
// shelf, orders, basket, pond and tool belt. No images are loaded anywhere.

import { CROPS, cropById, stageName } from './crops.js';
import { SEASONS, GARDEN, LAYOUT, LEVEL_XP, plotRect } from './world.js';
import { basketCount, basketValue, isMature, plotCrop, seasonOf } from './state.js';

const FONT = '"Trebuchet MS", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 700} ${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, angle, len, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- Crops -----------------------------------------------------------------

function drawCrop(ctx, crop, stage, cx, baseY, s, time) {
  const sway = Math.sin(time * 1.4 + cx * 0.05) * 2;
  if (stage === 0) {
    circle(ctx, cx - 8, baseY - 4, 3.5, '#e8d8a8');
    circle(ctx, cx + 9, baseY - 6, 3.5, '#e8d8a8');
    ellipse(ctx, cx, baseY - 2, 16, 4, 'rgba(0,0,0,0.15)');
    return;
  }
  const h = stage === 1 ? 22 * s : stage === 2 ? 44 * s : 62 * s;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - h * 0.6, cx + sway, baseY - h);
  ctx.stroke();
  leaf(ctx, cx, baseY - h * 0.35, -0.7, 22 * s, crop.leaf);
  leaf(ctx, cx, baseY - h * 0.55, 0.7, 22 * s, crop.leaf);
  if (stage === 1) {
    leaf(ctx, cx + sway, baseY - h, -0.4, 16 * s, '#8fce6e');
    leaf(ctx, cx + sway, baseY - h, 0.4, 16 * s, '#8fce6e');
    return;
  }
  if (crop.id === 'pea') {
    for (let i = 0; i < (stage === 2 ? 2 : 4); i++) {
      const px = cx - 14 + i * 9 + sway * 0.5;
      const py = baseY - h + 6 + (i % 2) * 12;
      circle(ctx, px, py, 6 * s, crop.fruit);
      circle(ctx, px - 2, py - 2, 2, '#b8f09a');
    }
  } else if (crop.id === 'carrot') {
    leaf(ctx, cx + sway, baseY - h, -0.5, 26 * s, crop.leaf);
    leaf(ctx, cx + sway, baseY - h, 0.1, 26 * s, crop.leaf);
    leaf(ctx, cx + sway, baseY - h, 0.6, 26 * s, crop.leaf);
    if (stage === 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 12, baseY - 2);
      ctx.lineTo(cx + 12, baseY - 2);
      ctx.lineTo(cx + 3, baseY - 22);
      ctx.lineTo(cx - 3, baseY - 22);
      ctx.closePath();
      ctx.fill();
      circle(ctx, cx - 6, baseY - 10, 2, '#ffd166');
      circle(ctx, cx + 5, baseY - 14, 2, '#ffd166');
    }
  } else if (crop.id === 'sunpetal') {
    if (stage === 2) {
      circle(ctx, cx + sway, baseY - h, 9 * s, '#7ed957');
    } else {
      const fx = cx + sway, fy = baseY - h - 6;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ellipse(ctx, fx + Math.cos(a) * 13 * s, fy + Math.sin(a) * 13 * s, 9 * s, 5 * s, crop.fruit);
      }
      circle(ctx, fx, fy, 9 * s, '#7a4a21');
      circle(ctx, fx - 3, fy - 3, 2.5, '#3d2b1a');
      circle(ctx, fx + 3, fy + 2, 2.5, '#3d2b1a');
    }
  } else if (crop.id === 'moonberry') {
    for (let i = 0; i < (stage === 2 ? 3 : 6); i++) {
      const a = (i / 6) * Math.PI * 2 + 0.4;
      circle(ctx, cx + Math.cos(a) * 16 * s + sway * 0.4, baseY - 26 - Math.sin(a) * 14 * s, 7 * s, crop.leaf);
    }
    if (stage === 3) {
      for (let i = 0; i < 4; i++) {
        const px = cx - 12 + i * 8;
        const py = baseY - 34 + (i % 2) * 10;
        circle(ctx, px, py, 5.5 * s, crop.fruit);
        circle(ctx, px - 1.5, py - 1.5, 1.8, '#e8c8f5');
      }
      circle(ctx, cx, baseY - 52, 3, '#f5e6ff');
    }
  } else if (crop.id === 'pumpkin') {
    if (stage === 2) {
      circle(ctx, cx, baseY - 14, 12 * s, '#f4841e');
    } else {
      ellipse(ctx, cx, baseY - 18, 30 * s, 20 * s, crop.fruit);
      ctx.strokeStyle = '#c96a12';
      ctx.lineWidth = 2;
      for (const off of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.ellipse(cx + off * 0.6, baseY - 18, 8 * s, 19 * s, 0, -1.2, 1.2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#4a7c2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, baseY - 36);
      ctx.quadraticCurveTo(cx + 6, baseY - 44, cx + 12, baseY - 40);
      ctx.stroke();
    }
  } else if (crop.id === 'turnip') {
    leaf(ctx, cx, baseY - 20, -0.6, 24 * s, crop.leaf);
    leaf(ctx, cx, baseY - 20, 0.6, 24 * s, crop.leaf);
    if (stage === 3) {
      ellipse(ctx, cx, baseY - 10, 13 * s, 12 * s, crop.fruit);
      ctx.fillStyle = crop.accent;
      ctx.fillRect(cx - 13, baseY - 16, 26, 6);
    }
  }
  if (stage === 3) {
    const tw = 0.5 + 0.5 * Math.sin(time * 3 + cx);
    ctx.fillStyle = `rgba(255, 240, 150, ${0.35 + tw * 0.5})`;
    ctx.font = `700 ${14 * s}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('✦', cx - 20, baseY - h - 8);
    ctx.fillText('✦', cx + 22, baseY - h - 20);
  }
}

function drawWithered(ctx, cx, baseY) {
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx - 6, baseY - 26);
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx + 7, baseY - 22);
  ctx.moveTo(cx, baseY);
  ctx.lineTo(cx, baseY - 30);
  ctx.stroke();
  text(ctx, 'withered', cx, baseY + 16, 11, '#6b5a3a', 700, 'center');
}

// --- Pip, the gardener ------------------------------------------------------

function drawPip(ctx, x, y, s, holdingCan, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const bob = Math.sin(time * 2) * 1.5;
  // Legs and apron.
  ctx.fillStyle = '#5b7fa6';
  ctx.fillRect(-9, -34 + bob * 0, 18, 20);
  ctx.fillStyle = '#3f5f7d';
  ctx.fillRect(-9, -16, 7, 16);
  ctx.fillRect(2, -16, 7, 16);
  // Shirt.
  ctx.fillStyle = '#e8f0e4';
  rr(ctx, -13, -58, 26, 28, 8);
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#f4a259';
  rr(ctx, -10, -52, 20, 30, 6);
  ctx.fill();
  // Head.
  circle(ctx, 0, -68, 13, '#f2c89b');
  // Straw hat.
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(0, -76, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -88, 18, 12);
  ctx.fillStyle = '#bc6c25';
  ctx.fillRect(-9, -78, 18, 3);
  // Eyes and smile.
  circle(ctx, -5, -68, 1.6, '#2b2b2b');
  circle(ctx, 5, -68, 1.6, '#2b2b2b');
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -64, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Arm + watering can in hand.
  ctx.strokeStyle = '#e8f0e4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -50);
  ctx.lineTo(24, -40);
  ctx.stroke();
  if (holdingCan) {
    ctx.fillStyle = '#4a90b8';
    rr(ctx, 20, -52, 22, 16, 5);
    ctx.fill();
    ctx.strokeStyle = '#4a90b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(42, -46);
    ctx.lineTo(52, -34);
    ctx.stroke();
    ctx.fillStyle = '#7cc7ff';
    for (let i = 0; i < 3; i++) {
      const dy = ((time * 60 + i * 14) % 42);
      circle(ctx, 52 + i * 3, -32 + dy, 2, 'rgba(124,199,255,0.85)');
    }
  }
  ctx.restore();
}

// --- Panels ------------------------------------------------------------------

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(20, 40, 24, 0.82)';
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawWeatherIcon(ctx, id, x, y, s) {
  if (id === 'sunny') {
    circle(ctx, x, y, 10 * s, '#ffd23f');
    ctx.strokeStyle = '#ffd23f';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 14 * s, y + Math.sin(a) * 14 * s);
      ctx.lineTo(x + Math.cos(a) * 19 * s, y + Math.sin(a) * 19 * s);
      ctx.stroke();
    }
  } else if (id === 'cloudy' || id === 'rainy' || id === 'windy') {
    ctx.fillStyle = '#e8eef2';
    ellipse(ctx, x - 6, y + 2, 10 * s, 7 * s, '#e8eef2');
    ellipse(ctx, x + 6, y + 2, 11 * s, 8 * s, '#e8eef2');
    circle(ctx, x, y - 4, 8 * s, '#e8eef2');
    if (id === 'rainy') {
      ctx.strokeStyle = '#7cc7ff';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + i * 8, y + 10);
        ctx.lineTo(x + i * 8 - 2, y + 18);
        ctx.stroke();
      }
    }
    if (id === 'windy') {
      ctx.strokeStyle = '#bfe3ff';
      ctx.lineWidth = 2;
      for (const [yy, len] of [[y - 8, 22], [y + 2, 28]]) {
        ctx.beginPath();
        ctx.moveTo(x - 18, yy);
        ctx.lineTo(x - 18 + len, yy);
        ctx.stroke();
      }
    }
  }
}

function drawToolIcon(ctx, tool, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  if (tool === 'hoe') {
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.lineTo(8, -8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.lineTo(14, -2);
    ctx.lineTo(10, 2);
    ctx.lineTo(4, -4);
    ctx.closePath();
    ctx.fill();
  } else if (tool === 'seed') {
    ctx.fillRect(-8, -10, 16, 20);
    ctx.fillStyle = '#fff';
    circle(ctx, -3, -2, 2.5, '#fff');
    circle(ctx, 4, 3, 2.5, '#fff');
    circle(ctx, 0, 6, 2, '#fff');
  } else if (tool === 'can') {
    ctx.fillRect(-10, -6, 18, 12);
    ctx.beginPath();
    ctx.moveTo(8, -2);
    ctx.lineTo(16, 6);
    ctx.stroke();
    ctx.fillStyle = '#7cc7ff';
    circle(ctx, 17, 10, 2, '#7cc7ff');
    circle(ctx, 13, 12, 2, '#7cc7ff');
  } else if (tool === 'hand') {
    circle(ctx, 0, 0, 7, color);
    ctx.fillRect(-8, -8, 4, 10);
    ctx.fillRect(-2, -11, 4, 13);
    ctx.fillRect(4, -10, 4, 12);
  }
  ctx.restore();
}

// --- The main draw -----------------------------------------------------------

export function draw(state, input, sound) {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const time = state.time;
  const season = seasonOf(state);
  const W = 1280, H = 720;

  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sun, riding across the sky as the day timer runs down.
  const dayFrac = state.screen === 'play' ? 1 - state.dayTimer / 75 : 0.55;
  const sunX = 120 + dayFrac * 1040;
  const sunY = 200 - Math.sin(dayFrac * Math.PI) * 90;
  circle(ctx, sunX, sunY, 30, 'rgba(255, 214, 64, 0.9)');
  circle(ctx, sunX, sunY, 38, 'rgba(255, 214, 64, 0.25)');

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * (6 + i * 3) + i * 420) % 1400) - 60;
    const cy = 60 + i * 34;
    ellipse(ctx, cx, cy, 42, 15, 'rgba(255,255,255,0.85)');
    ellipse(ctx, cx + 30, cy + 4, 34, 12, 'rgba(255,255,255,0.85)');
  }

  // Hills and fence.
  ctx.fillStyle = season.hill;
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.quadraticCurveTo(320, 220, 640, 290);
  ctx.quadraticCurveTo(960, 350, 1280, 280);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 300, W, 420);
  ctx.strokeStyle = 'rgba(120, 84, 40, 0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 312);
  ctx.lineTo(1280, 312);
  ctx.stroke();
  for (let x = 40; x < 1280; x += 90) {
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(x, 292, 8, 34);
  }

  // Rain streaks on a rainy day.
  if (state.weather.id === 'rainy' && state.screen !== 'title') {
    ctx.strokeStyle = 'rgba(180, 210, 255, 0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const rx = ((i * 137 + time * 300) % 1300) - 10;
      const ry = ((i * 211 + time * 520) % 700);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 16);
      ctx.stroke();
    }
  }

  // Garden beds.
  for (let row = 0; row < GARDEN.rows; row++) {
    for (let col = 0; col < GARDEN.cols; col++) {
      const r = plotRect(col, row);
      const idx = row * GARDEN.cols + col;
      const plot = state.plots[idx];
      const cx = r.x + r.w / 2;
      const baseY = r.y + r.h - 16;
      ctx.fillStyle = plot.tilled ? (plot.watered ? '#5d3a22' : '#7a4a2b') : 'rgba(30, 60, 30, 0.35)';
      rr(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      if (plot.tilled) {
        ctx.strokeStyle = 'rgba(0,0,0,0.18)';
        ctx.lineWidth = 2;
        for (let i = 1; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(r.x + 10, r.y + i * 28);
          ctx.lineTo(r.x + r.w - 10, r.y + i * 28);
          ctx.stroke();
        }
        if (plot.watered) {
          ctx.fillStyle = 'rgba(124, 199, 255, 0.35)';
          ellipse(ctx, cx, r.y + r.h - 10, 34, 6, 'rgba(124,199,255,0.35)');
        }
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 2;
        for (const [ox, oy] of [[-30, -20], [20, -30], [0, 10], [-10, 30], [30, 20]]) {
          ctx.beginPath();
          ctx.moveTo(cx + ox, baseY + oy);
          ctx.lineTo(cx + ox - 3, baseY + oy - 10);
          ctx.moveTo(cx + ox, baseY + oy);
          ctx.lineTo(cx + ox + 3, baseY + oy - 10);
          ctx.stroke();
        }
      }
      if (plot.withered) {
        drawWithered(ctx, cx, baseY);
      } else if (plot.cropId) {
        const crop = cropById(plot.cropId);
        const stage = isMature(plot) ? 3 : plot.progress <= 0 ? 0 : plot.progress < crop.growDays * 0.34 ? 1 : 2;
        drawCrop(ctx, crop, stage, cx, baseY, 1, time);
        if (isMature(plot)) {
          ctx.fillStyle = 'rgba(255, 210, 63, 0.95)';
          rr(ctx, cx - 34, r.y + 6, 68, 18, 9);
          ctx.fill();
          text(ctx, 'READY', cx, r.y + 19, 11, '#5b3a00', 800, 'center');
        }
      }
      // Hover highlight.
      if (input.hoverPlot && input.hoverPlot.col === col && input.hoverPlot.row === row && state.screen === 'play') {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 12);
        ctx.stroke();
      }
    }
  }

  // Pip the gardener, standing beside the bed he last worked.
  const pipPlot = plotRect(state.pip.col, state.pip.row);
  drawPip(ctx, pipPlot.x + 8, pipPlot.y + pipPlot.h - 6, 0.85, state.tool === 'can', time);

  // Drifting petals / butterflies / snow.
  for (const p of state.petals) {
    const px = (p.x + time * p.v * 0.4 + Math.sin(time + p.y) * 6) % 1300;
    const py = (p.y + time * 6) % 730;
    if (season.name === 'Winter') {
      circle(ctx, px, py, 2.5, 'rgba(255,255,255,0.9)');
    } else {
      ctx.fillStyle = season.accent;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.ellipse(px, py, p.s, p.s * 0.6, time + p.x, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // Particles and floating labels.
  for (const pt of state.particles) {
    ctx.globalAlpha = Math.max(0, pt.life);
    circle(ctx, pt.x, pt.y, pt.size, pt.color);
  }
  ctx.globalAlpha = 1;
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, f.x, f.y, 17, f.color, 800, 'center');
  }
  ctx.globalAlpha = 1;

  drawHud(ctx, state);
  drawSeedPanel(ctx, state);
  drawOrdersPanel(ctx, state);
  drawPond(ctx, state);
  drawToolBelt(ctx, state);
  drawToast(ctx, state, input);

  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'summary' && state.summary) drawSummary(ctx, state);
  if (state.helpOpen) drawHelp(ctx, state);
  if (state.paused && state.screen === 'play') {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, 'PAUSED', 640, 360, 54, '#ffffff', 800, 'center');
    text(ctx, 'Press P to keep gardening', 640, 400, 18, '#e8f5d8', 700, 'center');
  }

  // Cursor tool: the can (or hoe, or hand) follows the mouse over the garden.
  if (input.mouse.inside && state.screen === 'play' && !state.helpOpen) {
    const { x, y } = input.mouse;
    if (x > GARDEN.x - 20 && x < 1010 && y > GARDEN.y - 20 && y < 640) {
      drawToolIcon(ctx, state.tool, x, y - 18, 1.6, state.tool === 'can' ? '#4a90b8' : '#ffffff');
      if (state.tool === 'seed') {
        const crop = cropById(state.selectedSeed);
        text(ctx, crop ? crop.short : '', x + 14, y - 6, 13, '#ffffff', 800, 'left');
      }
    }
  }
}

function drawHud(ctx, state) {
  const season = seasonOf(state);
  panel(ctx, 0, 0, 1280, 64, 'rgba(18, 38, 22, 0.88)');
  text(ctx, '🌻 Sunpetal Garden', 16, 40, 24, '#ffd23f', 800, 'left');
  // Season calendar: 16 day cells, four per season.
  const cal = LAYOUT.calendar;
  text(ctx, 'SEASON', cal.x - 8, 38, 12, '#bfe3b0', 800, 'right');
  for (let s = 0; s < 4; s++) {
    for (let d = 0; d < 4; d++) {
      const idx = s * 4 + d;
      const x = cal.x + idx * 26;
      const isToday = s === state.seasonIdx && d === state.dayInSeason - 1;
      const isPast = s < state.seasonIdx || (s === state.seasonIdx && d < state.dayInSeason - 1);
      ctx.fillStyle = isToday ? '#ffd23f' : isPast ? SEASONS[s].accent : 'rgba(255,255,255,0.16)';
      rr(ctx, x, cal.y, 22, 26, 5);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        rr(ctx, x, cal.y, 22, 26, 5);
        ctx.stroke();
      }
      text(ctx, String(d + 1), x + 11, cal.y + 18, 12, isToday ? '#3a2b00' : '#ffffff', 800, 'center');
    }
  }
  text(ctx, `${season.name} · Day ${state.dayInSeason}/4 · Year ${state.year}`, cal.x + 210, 62, 12, '#d8ecd0', 700, 'center');
  // Coins, weather, level, day timer.
  circle(ctx, 906, 32, 12, '#ffd23f');
  text(ctx, '¢', 906, 37, 15, '#7a5a00', 800, 'center');
  text(ctx, String(state.coins), 924, 40, 22, '#ffffff', 800, 'left');
  drawWeatherIcon(ctx, state.weather.id, 1010, 30, 1);
  text(ctx, state.weather.label, 1028, 36, 15, '#ffffff', 700, 'left');
  text(ctx, `Lv ${state.level}`, 1120, 30, 15, '#ffd23f', 800, 'left');
  const xpBase = LEVEL_XP[state.level - 1] || 0;
  const xpNext = LEVEL_XP[state.level] || xpBase + 100;
  const xpFrac = Math.max(0, Math.min(1, (state.xp - xpBase) / (xpNext - xpBase)));
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, 1120, 38, 90, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#7ed957';
  rr(ctx, 1120, 38, Math.max(4, 90 * xpFrac), 8, 4);
  ctx.fill();
  // Day timer as a small sun dial.
  const frac = state.dayTimer / 75;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1240, 32, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffd23f';
  ctx.beginPath();
  ctx.arc(1240, 32, 16, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
  ctx.stroke();
  text(ctx, `${Math.ceil(state.dayTimer)}s`, 1240, 58, 10, '#ffffff', 700, 'center');
}

function drawSeedPanel(ctx, state) {
  const p = LAYOUT.seedPanel;
  panel(ctx, p.x, p.y, p.w, p.h, 'rgba(20, 40, 24, 0.82)');
  text(ctx, 'SEED SHELF', p.x + 14, p.y + 26, 15, '#ffd23f', 800, 'left');
  text(ctx, 'click a row to buy + plant', p.x + 14, p.y + 44, 11, '#bfe3b0', 700, 'left');
  CROPS.forEach((crop, i) => {
    const y = LAYOUT.seedRowY + i * (LAYOUT.seedRowH + LAYOUT.seedRowGap);
    const locked = crop.unlockLevel > state.level;
    const selected = state.selectedSeed === crop.id && state.tool === 'seed';
    ctx.fillStyle = selected ? 'rgba(255, 210, 63, 0.28)' : locked ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.1)';
    rr(ctx, p.x + 8, y, p.w - 16, LAYOUT.seedRowH, 9);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 2;
      rr(ctx, p.x + 8, y, p.w - 16, LAYOUT.seedRowH, 9);
      ctx.stroke();
    }
    // Mini crop icon.
    drawCrop(ctx, crop, 3, p.x + 34, y + 54, 0.45, 0);
    text(ctx, crop.name, p.x + 58, y + 20, 14, locked ? '#8aa08a' : '#ffffff', 800, 'left');
    const fav = crop.seasons.length === 4 ? 'All seasons' : crop.seasons.join(' · ');
    text(ctx, locked ? `Unlocks at Lv ${crop.unlockLevel}` : `${crop.cost} coins · ${fav}`, p.x + 58, y + 37, 10.5, '#cfe8c8', 700, 'left');
    text(ctx, `x${state.seeds[crop.id] || 0}`, p.x + 58, y + 56, 14, '#ffd23f', 800, 'left');
    text(ctx, 'BUY', p.x + p.w - 26, y + 56, 11, '#7ed957', 800, 'right');
  });
}

function drawOrdersPanel(ctx, state) {
  const p = LAYOUT.ordersPanel;
  panel(ctx, p.x, p.y, p.w, p.h, 'rgba(20, 40, 24, 0.82)');
  text(ctx, 'MARKET ORDERS', p.x + 14, p.y + 26, 15, '#ffd23f', 800, 'left');
  state.orders.forEach((order, i) => {
    const y = p.y + 44 + i * 56;
    const crop = cropById(order.cropId);
    ctx.fillStyle = order.done ? 'rgba(126, 217, 87, 0.22)' : 'rgba(255,255,255,0.08)';
    rr(ctx, p.x + 10, y, p.w - 20, 48, 8);
    ctx.fill();
    text(ctx, `${order.done ? '✓ ' : ''}${crop.name}  ${order.have}/${order.need}`, p.x + 20, y + 20, 13.5, '#ffffff', 800, 'left');
    text(ctx, `+${order.rewardCoins} coins · +${order.rewardXp} XP`, p.x + 20, y + 38, 11.5, '#cfe8c8', 700, 'left');
  });
  const by = p.y + 44 + state.orders.length * 56 + 8;
  text(ctx, 'HARVEST BASKET', p.x + 14, by + 16, 15, '#ffd23f', 800, 'left');
  let bx = p.x + 14;
  let byLine = by + 40;
  let any = false;
  for (const crop of CROPS) {
    const n = state.basket[crop.id] || 0;
    if (n <= 0) continue;
    any = true;
    const label = `${crop.short} x${n}`;
    ctx.font = `700 13px ${FONT}`;
    const w = ctx.measureText(label).width;
    if (bx + w > p.x + p.w - 14) {
      bx = p.x + 14;
      byLine += 20;
    }
    text(ctx, label, bx, byLine, 13, '#ffffff', 700, 'left');
    bx += w + 14;
  }
  if (!any) text(ctx, 'Empty — harvest a ripe crop!', p.x + 14, by + 40, 12, '#9db89d', 700, 'left');
  text(ctx, `Basket value: ${basketValue(state)} coins`, p.x + 14, any ? byLine + 24 : by + 62, 13, '#ffd23f', 800, 'left');
  const sellY = p.y + p.h - 52;
  ctx.fillStyle = basketCount(state) > 0 ? '#2f9e44' : '#4a5a4a';
  rr(ctx, p.x + 12, sellY, p.w - 24, 40, 9);
  ctx.fill();
  text(ctx, `SELL ALL  (${basketCount(state)})`, p.x + p.w / 2, sellY + 26, 15, '#ffffff', 800, 'center');
}

function drawPond(ctx, state) {
  const p = LAYOUT.pond;
  panel(ctx, p.x, p.y, p.w, p.h, 'rgba(20, 40, 24, 0.82)');
  const cx = p.x + p.w / 2, cy = p.y + 78;
  ctx.fillStyle = '#3f8fc4';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 104, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(cx - 30 + i * 30, cy - 8 + i * 8, 18 + i * 4, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ellipse(ctx, cx - 62, cy + 26, 16, 7, '#4c9a3f');
  ellipse(ctx, cx + 66, cy + 20, 14, 6, '#4c9a3f');
  circle(ctx, cx - 62, cy + 20, 4, '#f7a8c4');
  text(ctx, 'THE POND', cx, p.y + 26, 15, '#bfe3ff', 800, 'center');
  text(ctx, `Watering can: ${state.can}/${8} — click to refill`, cx, p.y + p.h - 16, 13, '#ffffff', 700, 'center');
  // Can fill gauge.
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(ctx, p.x + 40, p.y + p.h - 44, p.w - 80, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#7cc7ff';
  rr(ctx, p.x + 40, p.y + p.h - 44, (p.w - 80) * (state.can / 8), 10, 5);
  ctx.fill();
}

function drawToolBelt(ctx, state) {
  const tools = [
    { id: 'hoe', label: 'Hoe', key: 'Q / 1' },
    { id: 'seed', label: 'Seeds', key: '2' },
    { id: 'can', label: 'Water', key: 'W / 3' },
    { id: 'hand', label: 'Harvest', key: 'E / 4' },
  ];
  tools.forEach((t, i) => {
    const x = LAYOUT.toolBar.x + i * (LAYOUT.toolW + 8);
    const y = LAYOUT.toolBar.y + 4;
    const selected = state.tool === t.id;
    ctx.fillStyle = selected ? '#ffd23f' : 'rgba(20, 40, 24, 0.85)';
    rr(ctx, x, y, LAYOUT.toolW, LAYOUT.toolH, 10);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      rr(ctx, x, y, LAYOUT.toolW, LAYOUT.toolH, 10);
      ctx.stroke();
    }
    drawToolIcon(ctx, t.id, x + 24, y + 22, 1.1, selected ? '#3a2b00' : '#ffffff');
    text(ctx, t.label, x + 46, y + 22, 14, selected ? '#3a2b00' : '#ffffff', 800, 'left');
    text(ctx, t.key, x + 46, y + 38, 10, selected ? '#5b4a1a' : '#9db89d', 700, 'left');
  });
  const b = LAYOUT.endDayBtn;
  ctx.fillStyle = '#e8590c';
  rr(ctx, b.x, b.y + 4, b.w, b.h - 4, 10);
  ctx.fill();
  text(ctx, '☀ End Day', b.x + b.w / 2, b.y + 32, 16, '#ffffff', 800, 'center');
  const labels = ['II', '♪', '?'];
  LAYOUT.smallBtnX.forEach((x, i) => {
    ctx.fillStyle = 'rgba(20, 40, 24, 0.85)';
    rr(ctx, x, LAYOUT.toolBar.y + 8, LAYOUT.smallBtnW, 44, 9);
    ctx.fill();
    text(ctx, labels[i], x + LAYOUT.smallBtnW / 2, LAYOUT.toolBar.y + 37, 17, '#ffffff', 800, 'center');
  });
  // Selected-seed reminder at the belt's right end.
  const crop = cropById(state.selectedSeed);
  if (crop) {
    text(ctx, `Planting: ${crop.name}  (x${state.seeds[crop.id] || 0} owned)`, 1000, LAYOUT.toolBar.y + 32, 14, '#ffffff', 700, 'left');
  }
}

function drawToast(ctx, state, input) {
  let line = state.message;
  if (input.hoverPlot && state.screen === 'play') {
    const plot = state.plots[input.hoverPlot.row * GARDEN.cols + input.hoverPlot.col];
    if (plot.cropId) {
      const crop = cropById(plot.cropId);
      const status = plot.withered ? 'withered — clear it with the hand'
        : isMature(plot) ? 'READY — harvest it!'
        : `${stageName(plot.progress, crop.growDays)} · ${plot.watered ? 'watered' : 'thirsty'}`;
      line = `${crop.name} — ${status}`;
    } else if (plot.tilled) {
      line = 'Tilled bed — plant a seed here.';
    } else {
      line = 'Wild grass — till it with the hoe.';
    }
  }
  const w = 620;
  ctx.fillStyle = state.messageKind === 'bad' ? 'rgba(160, 40, 30, 0.9)' : state.messageKind === 'good' ? 'rgba(30, 110, 50, 0.9)' : 'rgba(20, 40, 24, 0.85)';
  rr(ctx, 330, 616, w, 30, 15);
  ctx.fill();
  text(ctx, line, 330 + w / 2, 636, 14, '#ffffff', 700, 'center');
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10, 25, 14, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 110, 700, 470, 'rgba(16, 36, 20, 0.94)');
  drawPip(ctx, 378, 312, 1.5, true, state.time);
  text(ctx, 'SUNPETAL', 640, 200, 58, '#ffd23f', 800, 'center');
  text(ctx, 'G A R D E N', 640, 240, 30, '#ffffff', 800, 'center');
  text(ctx, 'A four-season gardening game', 640, 278, 18, '#bfe3b0', 700, 'center');
  const lines = [
    '1 · Hoe a bed, plant a seed, water it every day.',
    '2 · Each crop loves a season — plant it at the right time.',
    '3 · Harvest ripe crops, fill market orders, sell the rest.',
    '4 · Rain waters for free. The pond refills your can.',
  ];
  lines.forEach((l, i) => text(ctx, l, 640, 330 + i * 30, 16, '#e8f5d8', 700, 'center'));
  const pulse = 0.7 + 0.3 * Math.sin(state.time * 3);
  ctx.globalAlpha = pulse;
  text(ctx, '— Click anywhere to start —', 640, 500, 20, '#ffd23f', 800, 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'Mouse + keyboard · Q hoe · W water · E harvest · Enter ends the day', 640, 544, 13, '#9db89d', 700, 'center');
}

function drawSummary(ctx, state) {
  const s = state.summary;
  ctx.fillStyle = 'rgba(10, 25, 14, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 400, 130, 480, 380, 'rgba(16, 36, 20, 0.96)');
  text(ctx, `Day ${s.day} complete`, 640, 180, 30, '#ffd23f', 800, 'center');
  text(ctx, `${s.season}, Year ${s.year} · ${s.weather}`, 640, 208, 15, '#bfe3b0', 700, 'center');
  const rows = [
    ['Beds that grew', String(s.grew)],
    ['Crops harvested', String(s.harvested)],
    ['Coins earned today', `${s.earned}`],
    ['Crops now ripe', String(s.ready)],
    ['Crops withered', String(s.withered)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 246 + i * 32;
    text(ctx, label, 440, y, 16, '#e8f5d8', 700, 'left');
    text(ctx, value, 840, y, 16, '#ffffff', 800, 'right');
  });
  if (s.finishedSeason) {
    ctx.fillStyle = 'rgba(255, 210, 63, 0.2)';
    rr(ctx, 430, 400, 420, 34, 9);
    ctx.fill();
    text(ctx, `The ${s.season} season ends — ${s.nextSeason} is coming!`, 640, 422, 15, '#ffd23f', 800, 'center');
  }
  ctx.fillStyle = '#2f9e44';
  rr(ctx, 540, 430, 200, 60, 12);
  ctx.fill();
  text(ctx, 'Continue  ⏎', 640, 468, 19, '#ffffff', 800, 'center');
}

function drawHelp(ctx, state) {
  ctx.fillStyle = 'rgba(10, 25, 14, 0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 340, 120, 600, 440, 'rgba(16, 36, 20, 0.97)');
  text(ctx, 'How to play', 640, 170, 28, '#ffd23f', 800, 'center');
  const lines = [
    ['Hoe (Q / 1)', 'Click wild grass to till a bed.'],
    ['Seeds (2)', 'Click a seed row to buy one, then click a tilled bed.'],
    ['Water (W / 3)', 'Click a planted bed. The can holds 8 waters.'],
    ['Harvest (E / 4)', 'Click a ripe crop. Ripe beds glow READY.'],
    ['Pond', 'Click the pond to refill the watering can.'],
    ['End Day (Enter)', 'Crops grow overnight — watered beds grow fastest.'],
    ['Orders', 'Harvest what the market asks for to earn bonus coins.'],
    ['Seasons', 'Spring, Summer, Autumn, Winter — 4 days each.'],
    ['Withered crops', 'Two dry days wither a crop. Clear it with the hand.'],
    ['Sell (S)', 'Sell the whole basket at the market board.'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 210 + i * 32;
    text(ctx, k, 380, y, 15, '#ffd23f', 800, 'left');
    text(ctx, v, 560, y, 15, '#e8f5d8', 700, 'left');
  });
  text(ctx, 'Click anywhere or press Esc to close', 640, 530, 14, '#9db89d', 700, 'center');
}
