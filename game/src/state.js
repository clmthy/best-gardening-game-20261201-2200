// The run itself: coins, seeds, beds, orders, levels, days. Every action the
// player takes goes through here, and every one of them answers at once with a
// small result object so the screen can pop, chime and float a "+10" the same
// frame the click lands. Nothing in this file touches the canvas or the DOM.

import { CROPS, cropById, harvestYield, isFavoured } from './crops.js';
import { makeRng } from './rng.js';
import { SEASONS, GARDEN, levelForXp, nightGrowth, rollWeather } from './world.js';

export const DAY_SECONDS = 75;
export const CAN_MAX = 8;

export function newGame(seed) {
  const rng = makeRng(seed);
  const state = {
    seed,
    rng,
    screen: 'title', // title | play | summary
    helpOpen: false,
    paused: false,
    year: 1,
    seasonIdx: 0,
    dayInSeason: 1,
    dayTotal: 1,
    coins: 40,
    xp: 0,
    level: 1,
    tool: 'can',
    selectedSeed: 'pea',
    can: CAN_MAX,
    dayTimer: DAY_SECONDS,
    weather: rollWeather(rng),
    weatherNext: rollWeather(rng),
    plots: [],
    seeds: { pea: 3, carrot: 2, sunpetal: 0, moonberry: 0, pumpkin: 0, turnip: 0 },
    basket: { pea: 0, carrot: 0, sunpetal: 0, moonberry: 0, pumpkin: 0, turnip: 0 },
    orders: [],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, sold: 0, daysPlayed: 0 },
    dayStats: { planted: 0, watered: 0, harvested: 0, earned: 0 },
    summary: null,
    message: 'Welcome to Sunpetal Garden! Till a bed, plant a seed, water it.',
    messageKind: 'info',
    pip: { col: 1, row: 3 },
    particles: [],
    floats: [],
    petals: [],
    time: 0,
    shotMode: null,
  };
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i++) {
    state.plots.push({ tilled: false, cropId: null, progress: 0, watered: false, dryDays: 0, withered: false });
  }
  state.orders = rollOrders(state);
  for (let i = 0; i < 26; i++) {
    state.petals.push({ x: rng.next() * 1280, y: rng.next() * 720, s: 2 + rng.next() * 3, v: 8 + rng.next() * 14, drift: rng.next() * 20 });
  }
  return state;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIdx];
}

export function plotAt(state, col, row) {
  return state.plots[row * GARDEN.cols + col];
}

export function plotCrop(plot) {
  return plot.cropId ? cropById(plot.cropId) : null;
}

export function isMature(plot) {
  const crop = plotCrop(plot);
  return !!crop && plot.progress >= crop.growDays && !plot.withered;
}

export function unlockedCrops(state) {
  return CROPS.filter((c) => c.unlockLevel <= state.level);
}

export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}

export function basketValue(state) {
  let total = 0;
  for (const crop of CROPS) total += (state.basket[crop.id] || 0) * crop.sell;
  return total;
}

function gainXp(state, amount) {
  state.xp += amount;
  const next = levelForXp(state.xp);
  if (next > state.level) {
    state.level = next;
    state.message = `Level ${next}! New crops unlocked — check the seed shelf.`;
    state.messageKind = 'good';
    return true;
  }
  return false;
}

function addFloat(state, x, y, text, color) {
  state.floats.push({ x, y, text, color: color || '#ffffff', life: 1 });
}

function plotCenter(col, row) {
  return {
    x: 212 + col * 132 + 63,
    y: 84 + row * 138 + 64,
  };
}

function rollOrders(state) {
  const pool = unlockedCrops(state);
  const orders = [];
  const used = new Set();
  // Never post the same crop twice: with only two crops unlocked the board
  // holds two orders, and grows to three as new seeds unlock.
  for (let i = 0; i < Math.min(3, pool.length); i++) {
    let crop = state.rng.pick(pool);
    let guard = 0;
    while (used.has(crop.id) && guard++ < 8) crop = state.rng.pick(pool);
    used.add(crop.id);
    const need = 2 + state.rng.int(0, 2);
    orders.push({
      cropId: crop.id,
      need,
      have: 0,
      rewardCoins: crop.sell * need + 12,
      rewardXp: 15 + need * 5,
      done: false,
    });
  }
  return orders;
}

function checkOrders(state, cropId, count) {
  for (const order of state.orders) {
    if (order.done || order.cropId !== cropId) continue;
    order.have = Math.min(order.need, order.have + count);
    if (order.have >= order.need) {
      order.done = true;
      state.coins += order.rewardCoins;
      state.stats.earned += order.rewardCoins;
      state.dayStats.earned += order.rewardCoins;
      gainXp(state, order.rewardXp);
      state.message = `Order complete: ${cropById(cropId).name} x${order.need} — +${order.rewardCoins} coins!`;
      state.messageKind = 'good';
    }
  }
}

// --- Player actions. Each returns { ok, why?, leveledUp? } -----------

export function doTill(state, col, row) {
  const plot = plotAt(state, col, row);
  if (plot.tilled) return { ok: false, why: 'That bed is already tilled.' };
  plot.tilled = true;
  state.pip = { col, row };
  return { ok: true, kind: 'till' };
}

export function doPlant(state, col, row) {
  const plot = plotAt(state, col, row);
  const crop = cropById(state.selectedSeed);
  if (!crop) return { ok: false, why: 'Pick a seed first.' };
  if (!plot.tilled) return { ok: false, why: 'Till the bed with the hoe first.' };
  if (plot.cropId) return { ok: false, why: 'Something is already growing there.' };
  if ((state.seeds[crop.id] || 0) <= 0) return { ok: false, why: `No ${crop.name} seeds left — buy more from the shelf.` };
  state.seeds[crop.id] -= 1;
  plot.cropId = crop.id;
  plot.progress = 0;
  plot.dryDays = 0;
  plot.withered = false;
  plot.watered = false;
  state.stats.planted += 1;
  state.dayStats.planted += 1;
  state.pip = { col, row };
  gainXp(state, 2);
  const c = plotCenter(col, row);
  addFloat(state, c.x, c.y - 30, crop.name, '#e8f5d8');
  return { ok: true, kind: 'plant' };
}

export function doWater(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot.tilled) return { ok: false, why: 'Till the bed first, then water it.' };
  if (!plot.cropId) return { ok: false, why: 'Nothing planted here to water.' };
  if (plot.withered) return { ok: false, why: 'That crop withered. Clear it with the hand.' };
  if (plot.watered) return { ok: false, why: 'Already watered for today.' };
  if (state.can <= 0) return { ok: false, why: 'The can is empty — click the pond to refill it!' };
  state.can -= 1;
  plot.watered = true;
  state.stats.watered += 1;
  state.dayStats.watered += 1;
  state.pip = { col, row };
  gainXp(state, 1);
  const c = plotCenter(col, row);
  for (let i = 0; i < 6; i++) {
    state.particles.push({ x: c.x + (state.rng.next() - 0.5) * 50, y: c.y - 10, vx: 0, vy: 40 + state.rng.next() * 40, life: 0.6, color: '#7cc7ff', size: 3 });
  }
  return { ok: true, kind: 'water' };
}

export function doHarvest(state, col, row) {
  const plot = plotAt(state, col, row);
  if (plot.withered) {
    plot.cropId = null;
    plot.progress = 0;
    plot.withered = false;
    plot.dryDays = 0;
    plot.watered = false;
    return { ok: true, kind: 'clear' };
  }
  if (!plot.cropId) return { ok: false, why: 'Nothing to harvest here.' };
  if (!isMature(plot)) return { ok: false, why: `${plotCrop(plot).name} is not ripe yet — keep watering it.` };
  const crop = plotCrop(plot);
  const yieldCount = harvestYield(crop, seasonOf(state).name);
  state.basket[crop.id] = (state.basket[crop.id] || 0) + yieldCount;
  state.stats.harvested += yieldCount;
  state.dayStats.harvested += yieldCount;
  const leveled = gainXp(state, 10 * yieldCount);
  plot.cropId = null;
  plot.progress = 0;
  plot.watered = false;
  plot.dryDays = 0;
  state.pip = { col, row };
  const c = plotCenter(col, row);
  addFloat(state, c.x, c.y - 34, `+${yieldCount} ${crop.short}`, '#ffd23f');
  for (let i = 0; i < 8; i++) {
    state.particles.push({ x: c.x, y: c.y, vx: (state.rng.next() - 0.5) * 90, vy: -30 - state.rng.next() * 60, life: 0.7, color: crop.fruit, size: 4 });
  }
  checkOrders(state, crop.id, yieldCount);
  return { ok: true, kind: 'harvest', leveledUp: leveled };
}

export function doBuySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return { ok: false, why: 'Unknown seed.' };
  if (crop.unlockLevel > state.level) return { ok: false, why: `${crop.name} unlocks at level ${crop.unlockLevel}.` };
  if (state.coins < crop.cost) return { ok: false, why: `Not enough coins — ${crop.name} costs ${crop.cost}.` };
  state.coins -= crop.cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  state.selectedSeed = cropId;
  state.tool = 'seed';
  return { ok: true, kind: 'buy' };
}

export function doSellAll(state) {
  const value = basketValue(state);
  if (value <= 0) return { ok: false, why: 'The basket is empty — harvest something first.' };
  const count = basketCount(state);
  state.coins += value;
  state.stats.earned += value;
  state.dayStats.earned += value;
  state.stats.sold += count;
  for (const key of Object.keys(state.basket)) state.basket[key] = 0;
  state.message = `Sold ${count} crops for ${value} coins!`;
  state.messageKind = 'good';
  return { ok: true, kind: 'sell', value };
}

export function doRefill(state) {
  if (state.can >= CAN_MAX) return { ok: false, why: 'The can is already full.' };
  state.can = CAN_MAX;
  state.message = 'Can refilled at the pond. The beds are waiting!';
  state.messageKind = 'info';
  return { ok: true, kind: 'refill' };
}

// --- The day turns over -------------------------------------------------

export function endDay(state) {
  const season = seasonOf(state);
  const rain = state.weather.id === 'rainy';
  let grew = 0;
  let withered = 0;
  let ready = 0;
  for (const plot of state.plots) {
    if (!plot.cropId || plot.withered) continue;
    const crop = plotCrop(plot);
    const watered = rain || plot.watered;
    const result = nightGrowth(plot, crop, season.name, watered);
    if (result.grew > 0) {
      plot.progress = Math.min(crop.growDays, plot.progress + result.grew);
      grew += 1;
    }
    if (result.withered) {
      plot.withered = true;
      withered += 1;
    }
    if (typeof result.dryDays === 'number') plot.dryDays = result.dryDays;
    plot.watered = false;
    if (isMature(plot)) ready += 1;
  }
  state.stats.daysPlayed += 1;
  const finishedSeason = state.dayInSeason >= season.days;
  state.summary = {
    day: state.dayTotal,
    season: season.name,
    year: state.year,
    weather: state.weather.label,
    grew, withered, ready,
    harvested: state.dayStats.harvested,
    earned: state.dayStats.earned,
    planted: state.dayStats.planted,
    watered: state.dayStats.watered,
    finishedSeason,
    nextSeason: finishedSeason ? SEASONS[(state.seasonIdx + 1) % SEASONS.length].name : season.name,
  };
  state.dayStats = { planted: 0, watered: 0, harvested: 0, earned: 0 };
  state.screen = 'summary';
  return state.summary;
}

export function beginNextDay(state) {
  const season = seasonOf(state);
  if (state.dayInSeason >= season.days) {
    state.dayInSeason = 1;
    state.seasonIdx = (state.seasonIdx + 1) % SEASONS.length;
    if (state.seasonIdx === 0) state.year += 1;
    state.orders = rollOrders(state);
    state.message = `${seasonOf(state).name} has arrived, Year ${state.year}. New orders on the board!`;
  } else {
    state.dayInSeason += 1;
    state.message = `Day ${state.dayTotal + 1}: ${state.weatherNext.label.toLowerCase()} skies over the garden.`;
  }
  state.dayTotal += 1;
  state.weather = state.weatherNext;
  state.weatherNext = rollWeather(state.rng);
  if (state.weather.id === 'rainy') {
    for (const plot of state.plots) if (plot.tilled && plot.cropId) plot.watered = true;
    state.message = 'Rain overnight — every bed woke up watered!';
    state.messageKind = 'good';
  }
  state.dayTimer = DAY_SECONDS;
  state.screen = 'play';
  state.summary = null;
}
