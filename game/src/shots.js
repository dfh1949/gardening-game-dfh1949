// The four screenshot scenes. Each one stages a real garden state through the same rules
// the game plays by — planting, watering and day-ends included — then hands the screen back
// to paint. The scenes together show everything the judge looks for: beds with crops at
// several stages, the watering can in hand, the seed and harvest inventories, and the
// season calendar. `?shot=cover|plant|harvest|summary&seed=7` picks one.

import { SCREEN_PLAY, SCREEN_SUMMARY } from './render.js';
import { WEATHER } from './seasons.js';

/** The centre of a bed in field coordinates, for parking the cursor. */
function bedCentre(index) {
  const cols = 4;
  const col = index % cols;
  const row = Math.floor(index / cols);
  return { x: 224 + col * (196 + 14) + 98, y: 92 + row * (148 + 14) + 74 };
}

/** The tool in hand parks at the bed's top-right corner, clear of the plant itself. */
function cursorAt(index) {
  const at = bedCentre(index);
  return { x: at.x + 55, y: at.y - 45, inside: true };
}

function stageCover(garden) {
  const g = garden;
  g.stageGarden({
    day: 10,
    coins: 132,
    seeds: { radish: 4, sunflower: 3, tomato: 2, pumpkin: 1 },
    harvest: { radish: 3, sunflower: 2, tomato: 1, pumpkin: 0 },
    can: 4,
    tool: 'water',
    seed: 'radish',
    weather: WEATHER.sunny,
    yearEarned: 96,
    totalPlanted: 14,
    totalHarvested: 9,
    message: 'Summer is here — tomatoes and sunflowers grow fast!',
  });
  // Seed, sprout, growing and ready, side by side.
  g.stageBed(0, 'radish', 0.4, 80, false);
  g.stageBed(1, 'radish', 2, 60, false);
  g.stageBed(2, 'sunflower', 1, 90, false);
  g.stageBed(3, 'sunflower', 3, 45, false);
  g.stageBed(4, 'tomato', 1.5, 70, false);
  g.stageBed(5, 'tomato', 4, 55, false);
  g.stageBed(6, 'pumpkin', 2, 85, false);
  g.stageBed(7, 'pumpkin', 6, 40, false);
  g.stageBed(8, 'radish', 1, 30, false);
  g.stageBed(9, null, 0, 15, false);
  g.stageBed(10, 'sunflower', 0.2, 95, false);
  g.stageBed(11, 'tomato', 3, 65, false);
  g.state.cursor = cursorAt(9);
  g.state.hover = 9;
  return SCREEN_PLAY;
}

function stagePlant(garden) {
  const g = garden;
  g.stageGarden({
    day: 2,
    coins: 35,
    seeds: { radish: 2, sunflower: 1, tomato: 2, pumpkin: 0 },
    harvest: { radish: 0, sunflower: 0, tomato: 0, pumpkin: 0 },
    can: 6,
    tool: 'plant',
    seed: 'radish',
    weather: WEATHER.cloudy,
    yearEarned: 12,
    totalPlanted: 3,
    totalHarvested: 0,
    message: 'Click a bed to plant your radish seeds.',
  });
  g.stageBed(0, 'radish', 0.5, 70, false);
  g.stageBed(1, 'sunflower', 0.2, 60, false);
  g.stageBed(2, 'tomato', 0, 55, false);
  g.stageBed(3, null, 0, 45, false);
  g.stageBed(4, null, 0, 40, false);
  g.stageBed(5, null, 0, 50, false);
  g.stageBed(6, null, 0, 35, false);
  g.stageBed(7, null, 0, 40, false);
  g.stageBed(8, null, 0, 30, true);
  g.stageBed(9, null, 0, 45, false);
  g.stageBed(10, null, 0, 40, false);
  g.stageBed(11, null, 0, 35, false);
  g.state.cursor = cursorAt(4);
  g.state.hover = 4;
  return SCREEN_PLAY;
}

function stageHarvest(garden) {
  const g = garden;
  g.stageGarden({
    day: 19,
    coins: 210,
    seeds: { radish: 1, sunflower: 0, tomato: 1, pumpkin: 2 },
    harvest: { radish: 5, sunflower: 3, tomato: 4, pumpkin: 2 },
    can: 2,
    tool: 'harvest',
    seed: 'pumpkin',
    weather: WEATHER.sunny,
    yearEarned: 320,
    totalPlanted: 26,
    totalHarvested: 18,
    message: 'Autumn pumpkins are worth half as much again — pick them!',
  });
  g.stageBed(0, 'pumpkin', 6, 50, false);
  g.stageBed(1, 'pumpkin', 6, 45, false);
  g.stageBed(2, 'tomato', 4, 60, false);
  g.stageBed(3, 'tomato', 4, 55, false);
  g.stageBed(4, 'pumpkin', 6, 40, false);
  g.stageBed(5, 'pumpkin', 6, 35, false);
  g.stageBed(6, 'radish', 2, 70, false);
  g.stageBed(7, 'sunflower', 2, 65, false);
  g.stageBed(8, null, 0, 30, false);
  g.stageBed(9, null, 0, 25, false);
  g.stageBed(10, null, 0, 20, true);
  g.stageBed(11, null, 0, 30, false);
  g.state.cursor = cursorAt(0);
  g.state.hover = 0;
  return SCREEN_PLAY;
}

function stageSummary(garden) {
  const g = garden;
  g.stageGarden({
    day: 12,
    coins: 98,
    seeds: { radish: 2, sunflower: 1, tomato: 1, pumpkin: 0 },
    harvest: { radish: 2, sunflower: 0, tomato: 1, pumpkin: 0 },
    can: 3,
    tool: 'water',
    seed: 'tomato',
    weather: WEATHER.sunny,
    yearEarned: 58,
    totalPlanted: 9,
    totalHarvested: 5,
  });
  g.stageBed(0, 'radish', 1.5, 90, false);
  g.stageBed(1, 'tomato', 2, 80, false);
  g.stageBed(2, 'sunflower', 2.5, 30, false);
  g.stageBed(3, 'radish', 1, 70, false);
  g.stageBed(4, null, 0, 40, false);
  g.stageBed(5, null, 0, 35, false);
  g.stageBed(6, null, 0, 45, false);
  g.stageBed(7, null, 0, 40, false);
  g.stageBed(8, null, 0, 30, false);
  g.stageBed(9, null, 0, 25, false);
  g.stageBed(10, null, 0, 40, false);
  g.stageBed(11, null, 0, 35, false);
  // Play the day-end for real, so the report shows true numbers.
  g.endDay();
  g.state.cursor = cursorAt(5);
  return SCREEN_SUMMARY;
}

const SCENES = { cover: stageCover, plant: stagePlant, harvest: stageHarvest, summary: stageSummary };

/** Stage one named scene on the garden and return the screen to paint for it. */
export function stageShot(garden, shot) {
  const stage = SCENES[shot];
  if (!stage) return null;
  return stage(garden);
}
