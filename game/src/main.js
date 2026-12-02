// Boot and the game loop. The loop runs on a fixed 60 Hz step so the garden behaves the
// same on any display. Clicks and key presses are taken once per frame and applied to the
// garden; the renderer then paints the result. `?shot=<name>` stages one screenshot scene
// instead of starting the title screen, and raises window.__shotReady once it is painted.

import { BEST_KEY, STEP } from './config.js';
import { createInput, ACTION_CONFIRM, ACTION_PAUSE, ACTION_END_DAY, ACTION_SELL, ACTION_REFILL } from './input.js';
import { createRandom } from './random.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_SUMMARY, SCREEN_YEAR } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';
import { createGarden, EVENT_BUY, EVENT_DAY, EVENT_FAIL, EVENT_HARVEST, EVENT_PLANT, EVENT_REFILL, EVENT_SELL, EVENT_WATER, EVENT_WEED, EVENT_YEAR } from './world.js';

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') || '', 10);
const seed = Number.isFinite(seedParam) ? seedParam : (Math.random() * 2147483647) | 0;
const shot = params.get('shot') || '';

const canvas = document.getElementById('game');
const garden = createGarden(createRandom(seed));
const renderer = createRenderer(canvas);
const input = createInput(canvas, garden);
const sound = createSound();

let best = 0;
try {
  best = Number.parseInt(window.localStorage.getItem(BEST_KEY) || '0', 10) || 0;
} catch {
  best = 0;
}

let screen = SCREEN_TITLE;
let hover = -1;
let lastMove = 0;
let frames = 0;

function saveBest() {
  try {
    window.localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // Private browsing or storage off: the game still plays.
  }
}

function playSound(event) {
  if (event & EVENT_PLANT) sound.plant();
  else if (event & EVENT_WATER) sound.water();
  else if (event & EVENT_HARVEST) sound.harvest();
  else if (event & EVENT_SELL) sound.sell();
  else if (event & EVENT_BUY) sound.sell();
  else if (event & EVENT_REFILL) sound.water();
  else if (event & EVENT_DAY) sound.day();
  else if (event & EVENT_FAIL) sound.fail();
  else if (event & EVENT_WEED) sound.plant();
}

function endDay() {
  const event = garden.endDay();
  playSound(event);
  if (event & EVENT_YEAR) {
    screen = SCREEN_YEAR;
    if (garden.state.yearEarned > best) {
      best = garden.state.yearEarned;
      saveBest();
    }
  } else {
    screen = SCREEN_SUMMARY;
  }
}

function applyClick(click) {
  sound.unlock();
  let event = 0;
  if (click.kind === 'bed') {
    garden.state.hover = click.index;
    event = garden.useTool(click.index);
  } else if (click.kind === 'seed') {
    garden.selectSeed(click.id);
    return;
  } else if (click.kind === 'buy') {
    event = garden.buySeed(click.id);
  } else if (click.kind === 'tool') {
    garden.selectTool(click.tool);
    return;
  } else if (click.kind === 'pond') {
    event = garden.refillCan();
  } else if (click.kind === 'endday') {
    endDay();
    return;
  } else if (click.kind === 'sell') {
    event = garden.sellHarvest();
  }
  playSound(event);
}

function applyActions(actions) {
  if (actions & ACTION_CONFIRM) {
    sound.unlock();
    if (screen === SCREEN_TITLE) {
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_SUMMARY) {
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_YEAR) {
      garden.reset();
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_PLAY && hover >= 0) {
      playSound(garden.useTool(hover));
    }
  }
  if (actions & ACTION_PAUSE) {
    if (screen === SCREEN_PLAY) screen = SCREEN_PAUSED;
    else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
  }
  if (actions & ACTION_END_DAY && screen === SCREEN_PLAY) endDay();
  if (actions & ACTION_SELL && screen === SCREEN_PLAY) playSound(garden.sellHarvest());
  if (actions & ACTION_REFILL && screen === SCREEN_PLAY) playSound(garden.refillCan());
}

/** Move the keyboard bed cursor by one bed, staying inside the 4x3 grid. */
function moveHover(dx, dy) {
  if (hover < 0) hover = 0;
  const col = hover % 4;
  const row = Math.floor(hover / 4);
  const nextCol = Math.min(3, Math.max(0, col + dx));
  const nextRow = Math.min(2, Math.max(0, row + dy));
  hover = nextRow * 4 + nextCol;
  garden.state.hover = hover;
}

let last = performance.now();
let accumulator = 0;

function frame(now) {
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  accumulator += elapsed;
  while (accumulator >= STEP) {
    accumulator -= STEP;
    garden.step(STEP);
  }

  if (input.moved()) {
    const bed = input.hoverBed();
    if (bed >= 0) {
      hover = bed;
      garden.state.hover = bed;
    }
  }
  const direction = input.direction();
  if ((direction.x !== 0 || direction.y !== 0) && screen === SCREEN_PLAY) {
    if (now - lastMove > 180) {
      moveHover(direction.x, direction.y);
      lastMove = now;
    }
  } else {
    lastMove = 0;
  }

  for (const click of input.takeClicks()) {
    if (screen === SCREEN_TITLE) {
      sound.unlock();
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_SUMMARY) {
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_YEAR) {
      garden.reset();
      screen = SCREEN_PLAY;
    } else if (screen === SCREEN_PLAY) {
      applyClick(click);
    }
  }
  applyActions(input.takeActions());

  renderer.draw(garden, screen, best);
  frames += 1;
  if (shot && frames >= 2) window.__shotReady = true;
  if (!shot || frames < 3) requestAnimationFrame(frame);
}

// A screenshot scene stages a fixed garden and paints it synchronously — no rAF needed,
// so a headless capture at page load already sees the finished frame.
if (shot) {
  const staged = stageShot(garden, shot);
  if (staged) {
    screen = staged;
    renderer.draw(garden, screen, best);
    window.__shotReady = true;
    document.title = 'shot-ready';
  } else {
    document.title = `Unknown shot: ${shot}`;
  }
} else {
  requestAnimationFrame(frame);
}
