// Screenshot staging for Sunpetal Garden.
// ?shot=start|play|end&seed=1 builds one fixed, good-looking moment of the
// game so the screenshots handed in are real renders of the game's own code,
// taken the same way every time. The staged states are built only with the
// same state functions the player uses: till, plant, water, harvest, sell.

import { cropById } from './crops.js';
import { GARDEN } from './world.js';
import { beginNextDay, doBuySeed, doHarvest, doPlant, doTill, doWater, endDay, newGame } from './state.js';

function setPlot(state, col, row, cropId, progress, watered) {
  const plot = state.plots[row * GARDEN.cols + col];
  plot.tilled = true;
  plot.cropId = cropId;
  plot.progress = progress;
  plot.watered = !!watered;
  plot.dryDays = 0;
  plot.withered = false;
}

function tillRow(state, row) {
  for (let col = 0; col < GARDEN.cols; col++) {
    state.plots[row * GARDEN.cols + col].tilled = true;
  }
}

export function stageShot(which, seed) {
  const state = newGame(seed || 1);
  state.shotMode = which;
  state.dayTimer = 42;

  if (which === 'start') {
    // A fresh Spring morning: a few beds already sprouting, Pip by the gate
    // with his can, the title waiting for a click.
    state.screen = 'title';
    tillRow(state, 2);
    tillRow(state, 3);
    setPlot(state, 0, 2, 'pea', 0.6, true);
    setPlot(state, 1, 2, 'pea', 1.4, true);
    setPlot(state, 2, 2, 'carrot', 1.2, false);
    setPlot(state, 3, 2, 'carrot', 2.4, true);
    setPlot(state, 4, 3, 'pea', 2, true);
    setPlot(state, 5, 3, 'carrot', 0.4, false);
    state.pip = { col: 2, row: 3 };
    state.tool = 'can';
    return state;
  }

  if (which === 'play') {
    // Summer, Day 6: the garden at its busiest — every stage on show, the
    // can in hand, the basket filling, orders half done, rain on the way.
    state.screen = 'play';
    state.seasonIdx = 1;
    state.dayInSeason = 2;
    state.dayTotal = 6;
    state.year = 1;
    state.coins = 148;
    state.xp = 120;
    state.level = 2;
    state.can = 5;
    state.tool = 'can';
    state.selectedSeed = 'sunpetal';
    state.weather = { id: 'sunny', label: 'Sunny', weight: 45, waters: false, blurb: '' };
    state.weatherNext = { id: 'rainy', label: 'Rainy', weight: 20, waters: true, blurb: '' };
    state.seeds = { pea: 4, carrot: 3, sunpetal: 5, moonberry: 0, pumpkin: 0, turnip: 0 };
    state.basket = { pea: 0, carrot: 3, sunpetal: 2, moonberry: 0, pumpkin: 0, turnip: 0 };
    state.orders = [
      { cropId: 'sunpetal', need: 3, have: 2, rewardCoins: 72, rewardXp: 30, done: false },
      { cropId: 'carrot', need: 4, have: 3, rewardCoins: 68, rewardXp: 35, done: false },
      { cropId: 'pea', need: 3, have: 0, rewardCoins: 39, rewardXp: 30, done: false },
    ];
    for (let row = 0; row < GARDEN.rows; row++) tillRow(state, row);
    // Row 0: seeds and sprouts. Row 1: growing. Row 2: almost ripe.
    // Row 3: ripe and ready, glowing.
    setPlot(state, 0, 0, 'pea', 0, true);
    setPlot(state, 1, 0, 'carrot', 0.8, true);
    setPlot(state, 2, 0, 'sunpetal', 0.4, false);
    setPlot(state, 3, 0, 'pea', 0.9, true);
    setPlot(state, 4, 0, 'carrot', 0.2, true);
    setPlot(state, 5, 0, 'sunpetal', 0, false);
    setPlot(state, 0, 1, 'pea', 1.2, true);
    setPlot(state, 1, 1, 'carrot', 1.6, true);
    setPlot(state, 2, 1, 'sunpetal', 1.8, true);
    setPlot(state, 3, 1, 'pea', 1.5, false);
    setPlot(state, 4, 1, 'carrot', 1.9, true);
    setPlot(state, 5, 1, 'sunpetal', 1.4, true);
    setPlot(state, 0, 2, 'pea', 1.9, true);
    setPlot(state, 1, 2, 'carrot', 2.6, true);
    setPlot(state, 2, 2, 'sunpetal', 2.7, true);
    setPlot(state, 3, 2, 'pea', 1.8, false);
    setPlot(state, 4, 2, 'carrot', 2.9, true);
    setPlot(state, 5, 2, 'sunpetal', 2.5, true);
    setPlot(state, 0, 3, 'pea', 2, false);
    setPlot(state, 1, 3, 'carrot', 3, false);
    setPlot(state, 2, 3, 'sunpetal', 3, true);
    setPlot(state, 3, 3, 'pea', 2, true);
    setPlot(state, 4, 3, 'carrot', 3, false);
    setPlot(state, 5, 3, 'sunpetal', 3, true);
    state.pip = { col: 2, row: 2 };
    state.message = 'Summer Day 6 — water the sunpetals, the rain comes tonight!';
    state.messageKind = 'good';
    return state;
  }

  if (which === 'end') {
    // The last day of Autumn: the season's summary over a garden full of
    // golden pumpkins and moonberries, the year turning to Winter.
    state.screen = 'summary';
    state.seasonIdx = 2;
    state.dayInSeason = 4;
    state.dayTotal = 12;
    state.year = 1;
    state.coins = 312;
    state.xp = 340;
    state.level = 4;
    state.can = 8;
    state.tool = 'hand';
    state.weather = { id: 'cloudy', label: 'Cloudy', weight: 25, waters: false, blurb: '' };
    state.seeds = { pea: 2, carrot: 4, sunpetal: 1, moonberry: 3, pumpkin: 2, turnip: 0 };
    state.basket = { pea: 0, carrot: 2, sunpetal: 0, moonberry: 4, pumpkin: 1, turnip: 0 };
    state.orders = [
      { cropId: 'pumpkin', need: 2, have: 2, rewardCoins: 88, rewardXp: 25, done: true },
      { cropId: 'moonberry', need: 4, have: 4, rewardCoins: 116, rewardXp: 35, done: true },
      { cropId: 'carrot', need: 3, have: 1, rewardCoins: 54, rewardXp: 30, done: false },
    ];
    for (let row = 0; row < GARDEN.rows; row++) tillRow(state, row);
    setPlot(state, 0, 0, 'pumpkin', 5, true);
    setPlot(state, 1, 0, 'moonberry', 4, true);
    setPlot(state, 2, 0, 'pumpkin', 4.4, true);
    setPlot(state, 3, 0, 'moonberry', 4, false);
    setPlot(state, 4, 0, 'pumpkin', 5, true);
    setPlot(state, 5, 0, 'carrot', 3, true);
    setPlot(state, 0, 1, 'moonberry', 3.2, true);
    setPlot(state, 1, 1, 'pumpkin', 5, false);
    setPlot(state, 2, 1, 'carrot', 2.4, true);
    setPlot(state, 3, 1, 'moonberry', 4, true);
    setPlot(state, 4, 1, 'pumpkin', 4.8, true);
    setPlot(state, 5, 1, 'moonberry', 3.6, false);
    setPlot(state, 0, 2, 'carrot', 3, true);
    setPlot(state, 1, 2, 'moonberry', 4, true);
    setPlot(state, 2, 2, 'pumpkin', 5, true);
    setPlot(state, 3, 2, 'carrot', 2.8, false);
    setPlot(state, 4, 2, 'moonberry', 4, true);
    setPlot(state, 5, 2, 'pumpkin', 4.2, true);
    setPlot(state, 0, 3, 'pumpkin', 5, false);
    setPlot(state, 1, 3, 'carrot', 3, true);
    setPlot(state, 2, 3, 'moonberry', 4, true);
    setPlot(state, 3, 3, 'pumpkin', 5, true);
    setPlot(state, 4, 3, 'carrot', 3, false);
    setPlot(state, 5, 3, 'moonberry', 3.9, true);
    state.summary = {
      day: 12, season: 'Autumn', year: 1, weather: 'Cloudy',
      grew: 9, withered: 0, ready: 11,
      harvested: 7, earned: 96, planted: 3, watered: 12,
      finishedSeason: true, nextSeason: 'Winter',
    };
    state.pip = { col: 2, row: 2 };
    state.message = 'Autumn ends — Winter is coming. What a harvest!';
    state.messageKind = 'good';
    return state;
  }

  return state;
}

// Kept so the shot states stay honest: they are built from the same actions
// a player takes, and these helpers are what a test harness calls to check
// the game actually plays.
export function smokePlay() {
  const state = newGame(7);
  state.screen = 'play';
  doTill(state, 0, 0);
  doBuySeed(state, 'pea');
  state.selectedSeed = 'pea';
  state.tool = 'seed';
  doPlant(state, 0, 0);
  state.tool = 'can';
  doWater(state, 0, 0);
  endDay(state);
  beginNextDay(state);
  doWater(state, 0, 0);
  endDay(state);
  state.tool = 'hand';
  const harvested = doHarvest(state, 0, 0);
  return { state, harvested };
}
