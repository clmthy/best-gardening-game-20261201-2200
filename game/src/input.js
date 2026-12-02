// Pointer and keyboard input for Sunpetal Garden.
// Clicks are resolved top-down: modal panels first, then the seed shelf, the
// orders board, the pond and the tool belt, and finally the garden beds. The
// hovered plot is tracked every move so the render can highlight it and show
// what is growing there.

import { CROPS } from './crops.js';
import { LAYOUT, plotAt } from './world.js';
import {
  doBuySeed, doHarvest, doPlant, doRefill, doSellAll, doTill, doWater,
  endDay, beginNextDay,
} from './state.js';

export function makeInput(state, sound, announce) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
    hoverPlot: null,
    hoverSeed: null,
  };

  function say(text, kind) {
    state.message = text;
    state.messageKind = kind || 'info';
    if (announce) announce(text);
  }

  function handleAction(result) {
    if (!result) return;
    if (!result.ok) {
      say(result.why, 'bad');
      sound.error();
      return;
    }
    if (result.kind === 'till') sound.till();
    if (result.kind === 'plant') sound.plant();
    if (result.kind === 'water') sound.water();
    if (result.kind === 'harvest') sound.harvest();
    if (result.kind === 'sell') sound.coin();
    if (result.kind === 'buy') sound.coin();
    if (result.kind === 'refill') sound.refill();
    if (result.kind === 'clear') sound.till();
    if (result.leveledUp) sound.levelUp();
  }

  function useToolOnPlot(col, row) {
    if (state.tool === 'hoe') handleAction(doTill(state, col, row));
    else if (state.tool === 'seed') handleAction(doPlant(state, col, row));
    else if (state.tool === 'can') handleAction(doWater(state, col, row));
    else handleAction(doHarvest(state, col, row));
  }

  function seedRowAt(px, py) {
    const p = LAYOUT.seedPanel;
    if (px < p.x || px > p.x + p.w) return -1;
    for (let i = 0; i < CROPS.length; i++) {
      const y = LAYOUT.seedRowY + i * (LAYOUT.seedRowH + LAYOUT.seedRowGap);
      if (py >= y && py < y + LAYOUT.seedRowH) return i;
    }
    return -1;
  }

  function inRect(px, py, r) {
    return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
  }

  function toolAt(px, py) {
    if (py < LAYOUT.toolBar.y || py > LAYOUT.toolBar.y + LAYOUT.toolBar.h) return null;
    const tools = ['hoe', 'seed', 'can', 'hand'];
    for (let i = 0; i < tools.length; i++) {
      const x = LAYOUT.toolBar.x + i * (LAYOUT.toolW + 8);
      if (px >= x && px < x + LAYOUT.toolW) return tools[i];
    }
    return null;
  }

  function click(px, py) {
    sound.ensure();
    if (state.screen === 'title') {
      state.screen = 'play';
      sound.dayEnd();
      say('Day 1, Spring. Till a bed with the hoe, then plant a seed!', 'info');
      return;
    }
    if (state.screen === 'summary') {
      // Clicking the summary panel's Continue button, or anywhere on it.
      if (py > 430 && py < 490 && px > 540 && px < 740) {
        beginNextDay(state);
        sound.click();
      }
      return;
    }
    if (state.helpOpen) {
      state.helpOpen = false;
      sound.click();
      return;
    }
    // Tool belt.
    const tool = toolAt(px, py);
    if (tool) {
      state.tool = tool;
      sound.click();
      return;
    }
    if (inRect(px, py, LAYOUT.endDayBtn)) {
      endDay(state);
      sound.dayEnd();
      say(`Day ${state.summary.day} done — ${state.summary.grew} beds grew.`, 'good');
      return;
    }
    // Small buttons: pause, sound, help, in a row after End Day.
    const smallY = LAYOUT.toolBar.y + 4;
    const small = [
      { x: LAYOUT.smallBtnX[0], action: () => { state.paused = !state.paused; say(state.paused ? 'Paused. Press P to keep gardening.' : 'Back to the garden!'); } },
      { x: LAYOUT.smallBtnX[1], action: () => { sound.muted = !sound.muted; say(sound.muted ? 'Sound off.' : 'Sound on.'); } },
      { x: LAYOUT.smallBtnX[2], action: () => { state.helpOpen = true; } },
    ];
    for (const b of small) {
      if (px >= b.x && px < b.x + LAYOUT.smallBtnW && py >= smallY && py < smallY + 44) {
        b.action();
        sound.click();
        return;
      }
    }
    // Seed shelf: click a row to buy one seed and select it.
    const row = seedRowAt(px, py);
    if (row >= 0) {
      const crop = CROPS[row];
      if (crop.unlockLevel > state.level) {
        say(`${crop.name} unlocks at level ${crop.unlockLevel}. Keep harvesting!`, 'bad');
        sound.error();
        return;
      }
      if ((state.seeds[crop.id] || 0) > 0) {
        state.selectedSeed = crop.id;
        state.tool = 'seed';
        sound.click();
      } else {
        handleAction(doBuySeed(state, crop.id));
      }
      return;
    }
    // Orders panel: the Sell button lives at its foot.
    const op = LAYOUT.ordersPanel;
    if (inRect(px, py, { x: op.x + 12, y: op.y + op.h - 52, w: op.w - 24, h: 40 })) {
      handleAction(doSellAll(state));
      return;
    }
    // The pond refills the can.
    if (inRect(px, py, LAYOUT.pond)) {
      handleAction(doRefill(state));
      return;
    }
    // The garden itself.
    const plot = plotAt(px, py);
    if (plot) useToolOnPlot(plot.col, plot.row);
  }

  function move(px, py) {
    input.mouse = { x: px, y: py, inside: true };
    input.hoverPlot = state.screen === 'play' ? plotAt(px, py) : null;
    input.hoverSeed = seedRowAt(px, py) >= 0 ? CROPS[seedRowAt(px, py)] : null;
  }

  function key(k) {
    if (state.screen === 'title') {
      if (k === 'Enter' || k === ' ') { state.screen = 'play'; sound.ensure(); }
      return;
    }
    if (state.screen === 'summary') {
      if (k === 'Enter' || k === ' ') { beginNextDay(state); sound.click(); }
      return;
    }
    if (k === 'Escape' || k === 'h' || k === 'H') { state.helpOpen = !state.helpOpen; return; }
    if (state.helpOpen) return;
    if (k === 'p' || k === 'P') { state.paused = !state.paused; return; }
    if (k === 'm' || k === 'M') { sound.muted = !sound.muted; return; }
    if (k === 'r' || k === 'R') { handleAction(doRefill(state)); return; }
    if (k === 'Enter') { endDay(state); sound.dayEnd(); return; }
    if (k === 'q' || k === 'Q' || k === '1') state.tool = 'hoe';
    if (k === 'w' || k === 'W' || k === '3') state.tool = 'can';
    if (k === 'e' || k === 'E' || k === '4') state.tool = 'hand';
    if (k === '2') state.tool = 'seed';
    const seedKeys = ['5', '6', '7', '8', '9', '0'];
    const idx = seedKeys.indexOf(k);
    if (idx >= 0 && idx < CROPS.length) {
      state.selectedSeed = CROPS[idx].id;
      state.tool = 'seed';
      sound.click();
    }
    if (k === 's' || k === 'S') handleAction(doSellAll(state));
  }

  return { input, click, move, key };
}
