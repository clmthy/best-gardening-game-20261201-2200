// The world of Sunpetal Garden: four seasons, the weather that waters the
// beds for free, and the geometry of the 6 x 4 plot grid. This file holds the
// facts that never change during a run; state.js holds the run itself.

import { weightedPick } from './rng.js';

export const SEASONS = [
  { name: 'Spring', skyTop: '#8ec9ee', skyBottom: '#dff3d8', hill: '#7fb069', grass: '#79b264', accent: '#f7a8c4', days: 4 },
  { name: 'Summer', skyTop: '#5fb2f0', skyBottom: '#fff3c4', hill: '#5da24f', grass: '#66a854', accent: '#ffd23f', days: 4 },
  { name: 'Autumn', skyTop: '#e8a56b', skyBottom: '#fdeec8', hill: '#b07a3e', grass: '#a08a4a', accent: '#f4841e', days: 4 },
  { name: 'Winter', skyTop: '#a8c4de', skyBottom: '#eef4f8', hill: '#8fa8bf', grass: '#9db8a4', accent: '#cfe8ff', days: 4 },
];

export const WEATHERS = [
  { id: 'sunny', label: 'Sunny', weight: 45, waters: false, blurb: 'Clear skies. The beds will dry out by dusk.' },
  { id: 'cloudy', label: 'Cloudy', weight: 25, waters: false, blurb: 'Soft grey light. A gentle day for growing.' },
  { id: 'rainy', label: 'Rainy', weight: 20, waters: true, blurb: 'Rain! Every tilled bed is watered for free.' },
  { id: 'windy', label: 'Windy', weight: 10, waters: false, blurb: 'Petals on the wind. The can stays full a little longer.' },
];

export function rollWeather(rng) {
  return weightedPick(rng, WEATHERS.map((w) => [w, w.weight]));
}

export function weatherById(id) {
  return WEATHERS.find((w) => w.id === id) || WEATHERS[0];
}

// Garden geometry, in the game's 1280 x 720 logical pixels.
export const GARDEN = {
  x: 212, y: 84, cols: 6, rows: 4,
  plotW: 126, plotH: 128, gapX: 6, gapY: 10,
};

export function plotRect(col, row) {
  return {
    x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gapY),
    w: GARDEN.plotW,
    h: GARDEN.plotH,
  };
}

export function plotAt(px, py) {
  for (let row = 0; row < GARDEN.rows; row++) {
    for (let col = 0; col < GARDEN.cols; col++) {
      const r = plotRect(col, row);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return { col, row };
    }
  }
  return null;
}

// Growth for one night: a watered bed grows a full day in its favourite
// season and half a day outside it; a dry bed stalls, and two dry days in a
// row wither the crop. Rain counts as watering the whole garden.
export function nightGrowth(plot, crop, seasonName, watered) {
  if (!crop || plot.withered) return { grew: 0, withered: plot.withered };
  if (!watered) {
    const dry = (plot.dryDays || 0) + 1;
    return { grew: 0, withered: dry >= 2, dryDays: dry };
  }
  const favoured = crop.seasons.includes(seasonName);
  return { grew: favoured ? 1 : 0.5, withered: false, dryDays: 0 };
}

// Shared UI layout, in the game's 1280 x 720 logical pixels. input.js hit-tests
// against these rectangles and render.js draws into them, so the two agree.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  calendar: { x: 430, y: 10, w: 420, h: 44 },
  seedPanel: { x: 8, y: 76, w: 192, h: 484 },
  seedRowY: 128, seedRowH: 66, seedRowGap: 4,
  ordersPanel: { x: 1016, y: 76, w: 256, h: 380 },
  pond: { x: 1016, y: 468, w: 256, h: 172 },
  toolBar: { x: 212, y: 652, w: 792, h: 52 },
  toolW: 92, toolH: 48,
  endDayBtn: { x: 620, y: 656, w: 128, h: 48 },
  smallBtnX: [756, 816, 876],
  smallBtnW: 52,
};

export const LEVEL_XP = [0, 60, 150, 300, 500, 800, 1200];

export function levelForXp(xp) {
  let level = 1;
  for (let i = 0; i < LEVEL_XP.length; i++) {
    if (xp >= LEVEL_XP[i]) level = i + 1;
  }
  return level;
}
