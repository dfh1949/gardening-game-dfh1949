// The garden's rules and state, with no drawing and no browser in it: the beds, the seed and
// harvest inventories, the coins, the watering can, the days and the seasons. Actions return
// what happened as bit flags, so the caller can react (and play a sound) without the world
// knowing about screens or sound. Growth happens overnight: a crop grows only while its bed
// is damp, and the season moves both its growth and its price.

import { BEDS, CAN_CAPACITY, DAYS_PER_SEASON, MOISTURE, SEASON_GIFT, START_COINS, START_SEEDS, WEED_CHANCE } from './config.js';
import { CROPS, cropReady, growthPerDay, sellPrice } from './crops.js';
import { drawWeather, isSeasonEnd, seasonOf } from './seasons.js';
import { dampEnough, overnight, watered } from './soil.js';

export const TOOL_PLANT = 'plant';
export const TOOL_WATER = 'water';
export const TOOL_HARVEST = 'harvest';
export const TOOL_SHOVEL = 'shovel';

export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_SELL = 8;
export const EVENT_DAY = 16;
export const EVENT_SEASON = 32;
export const EVENT_YEAR = 64;
export const EVENT_FAIL = 128;
export const EVENT_WEED = 256;
export const EVENT_BUY = 512;
export const EVENT_REFILL = 1024;

const BED_COUNT = BEDS.cols * BEDS.rows;
const YEAR_DAYS = DAYS_PER_SEASON * 4;

function emptyBed() {
  return { crop: null, grown: 0, moisture: 40, weed: false };
}

export function createGarden(random) {
  const beds = [];
  for (let index = 0; index < BED_COUNT; index += 1) beds.push(emptyBed());

  const state = {
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, sunflower: 0, tomato: 0, pumpkin: 0 },
    beds,
    can: CAN_CAPACITY,
    weather: drawWeather(random),
    tool: TOOL_PLANT,
    seed: 'radish',
    hover: -1,
    cursor: { x: 0, y: 0, inside: false },
    particles: [],
    message: '',
    messageTime: 0,
    summary: null,
    yearOver: false,
    yearEarned: 0,
    totalPlanted: 0,
    totalHarvested: 0,
    totalSold: 0,
  };

  function reset() {
    state.day = 1;
    state.coins = START_COINS;
    state.seeds = { ...START_SEEDS };
    state.harvest = { radish: 0, sunflower: 0, tomato: 0, pumpkin: 0 };
    for (const bed of state.beds) {
      bed.crop = null;
      bed.grown = 0;
      bed.moisture = 40;
      bed.weed = false;
    }
    state.can = CAN_CAPACITY;
    state.weather = drawWeather(random);
    state.tool = TOOL_PLANT;
    state.seed = 'radish';
    state.hover = -1;
    state.particles.length = 0;
    state.message = '';
    state.messageTime = 0;
    state.summary = null;
    state.yearOver = false;
    state.yearEarned = 0;
    state.totalPlanted = 0;
    state.totalHarvested = 0;
    state.totalSold = 0;
  }

  function say(text) {
    state.message = text;
    state.messageTime = 3;
  }

  function burst(x, y, color, count) {
    for (let index = 0; index < count; index += 1) {
      state.particles.push({
        x,
        y,
        vx: (random() - 0.5) * 120,
        vy: -40 - random() * 90,
        life: 0.5 + random() * 0.4,
        max: 0.9,
        color,
        size: 3 + random() * 4,
      });
    }
  }

  /** The centre of a bed in field coordinates, for particles and the cursor. */
  function bedCentre(index) {
    const col = index % BEDS.cols;
    const row = Math.floor(index / BEDS.cols);
    return {
      x: BEDS.x + col * (BEDS.w + BEDS.gapX) + BEDS.w / 2,
      y: BEDS.y + row * (BEDS.h + BEDS.gapY) + BEDS.h / 2,
    };
  }

  function selectSeed(id) {
    if (!CROPS[id]) return;
    state.seed = id;
    state.tool = TOOL_PLANT;
  }

  function selectTool(tool) {
    state.tool = tool;
  }

  function buySeed(id) {
    const crop = CROPS[id];
    if (!crop) return EVENT_FAIL;
    if (state.coins < crop.seedPrice) {
      say(`Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`);
      return EVENT_FAIL;
    }
    state.coins -= crop.seedPrice;
    state.seeds[id] += 1;
    say(`Bought 1 ${crop.name} seed for ${crop.seedPrice}c.`);
    return EVENT_BUY;
  }

  function plantAt(index) {
    const bed = state.beds[index];
    if (!bed || bed.crop || bed.weed) {
      if (bed && bed.weed) say('A weed is in the way — clear it with the shovel.');
      return EVENT_FAIL;
    }
    if (state.seeds[state.seed] <= 0) {
      say(`No ${CROPS[state.seed].name} seeds left — buy more.`);
      return EVENT_FAIL;
    }
    state.seeds[state.seed] -= 1;
    bed.crop = state.seed;
    bed.grown = 0;
    state.totalPlanted += 1;
    const at = bedCentre(index);
    burst(at.x, at.y + 20, '#8a5a35', 8);
    return EVENT_PLANT;
  }

  function waterAt(index) {
    const bed = state.beds[index];
    if (!bed) return EVENT_FAIL;
    if (state.can <= 0) {
      say('The can is empty — refill it at the pond.');
      return EVENT_FAIL;
    }
    state.can -= 1;
    bed.moisture = watered(bed.moisture);
    const at = bedCentre(index);
    burst(at.x, at.y, '#3f9fd8', 12);
    return EVENT_WATER;
  }

  function harvestAt(index) {
    const bed = state.beds[index];
    if (!bed || !bed.crop) return EVENT_FAIL;
    const crop = CROPS[bed.crop];
    if (!cropReady(crop, bed.grown)) {
      say(`${crop.name} is not ready yet.`);
      return EVENT_FAIL;
    }
    state.harvest[bed.crop] += 1;
    state.totalHarvested += 1;
    bed.crop = null;
    bed.grown = 0;
    const at = bedCentre(index);
    burst(at.x, at.y, '#ffd94d', 10);
    return EVENT_HARVEST;
  }

  function clearAt(index) {
    const bed = state.beds[index];
    if (!bed) return EVENT_FAIL;
    if (bed.weed) {
      bed.weed = false;
      const at = bedCentre(index);
      burst(at.x, at.y, '#67994a', 8);
      return EVENT_WEED;
    }
    if (bed.crop) {
      bed.crop = null;
      bed.grown = 0;
      return EVENT_WEED;
    }
    return EVENT_FAIL;
  }

  function refillCan() {
    if (state.can === CAN_CAPACITY) return EVENT_FAIL;
    state.can = CAN_CAPACITY;
    say('Can refilled at the pond.');
    return EVENT_REFILL;
  }

  /** Sell everything in the harvest basket at today's season prices. */
  function sellHarvest() {
    const season = seasonOf(state.day);
    let total = 0;
    let count = 0;
    for (const id of Object.keys(state.harvest)) {
      const n = state.harvest[id];
      if (n > 0) {
        total += n * sellPrice(CROPS[id], season);
        count += n;
        state.harvest[id] = 0;
      }
    }
    if (count === 0) {
      say('The basket is empty — harvest something first.');
      return EVENT_FAIL;
    }
    state.coins += total;
    state.yearEarned += total;
    state.totalSold += total;
    say(`Sold ${count} crops for ${total} coins!`);
    return EVENT_SELL;
  }

  /** Use the selected tool on a bed. */
  function useTool(index) {
    if (state.tool === TOOL_PLANT) return plantAt(index);
    if (state.tool === TOOL_WATER) return waterAt(index);
    if (state.tool === TOOL_HARVEST) return harvestAt(index);
    return clearAt(index);
  }

  /** End the day: crops grow where the soil is damp, beds dry or soak, weeds sprout, and the
   * calendar turns. Returns the day's summary for the report screen. */
  function endDay() {
    const season = seasonOf(state.day);
    let grew = 0;
    let thirsty = 0;
    for (const bed of state.beds) {
      if (bed.crop) {
        if (dampEnough(bed.moisture)) {
          bed.grown += growthPerDay(CROPS[bed.crop], season);
          grew += 1;
        } else {
          thirsty += 1;
        }
      }
      bed.moisture = overnight(bed.moisture, state.weather);
    }
    const seasonEnded = isSeasonEnd(state.day);
    const harvestLeft = Object.values(state.harvest).reduce((sum, n) => sum + n, 0);
    state.summary = {
      day: state.day,
      grew,
      thirsty,
      harvestLeft,
      coins: state.coins,
      seasonEnded,
      season: seasonEnded ? (season + 1) % 4 : season,
    };
    state.day += 1;
    state.weather = drawWeather(random);
    if (state.day > YEAR_DAYS) {
      state.yearOver = true;
      return EVENT_DAY | EVENT_YEAR;
    }
    if (seasonEnded) {
      state.coins += SEASON_GIFT;
      state.yearEarned += SEASON_GIFT;
      state.summary.gift = SEASON_GIFT;
      for (const bed of state.beds) {
        if (!bed.crop && !bed.weed && random() < WEED_CHANCE) bed.weed = true;
      }
      return EVENT_DAY | EVENT_SEASON;
    }
    for (const bed of state.beds) {
      if (!bed.crop && !bed.weed && random() < WEED_CHANCE) bed.weed = true;
    }
    return EVENT_DAY;
  }

  /** Advance particles and the message timer by one fixed step. */
  function step(dt) {
    for (let index = state.particles.length - 1; index >= 0; index -= 1) {
      const p = state.particles[index];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(index, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
    }
    if (state.messageTime > 0) state.messageTime = Math.max(0, state.messageTime - dt);
  }

  /** Staging helpers for the screenshot scenes: set one bed exactly, or the whole garden. */
  function stageBed(index, crop, grown, moisture, weed) {
    const bed = state.beds[index];
    if (!bed) return;
    bed.crop = crop;
    bed.grown = grown;
    bed.moisture = moisture;
    bed.weed = !!weed;
  }

  function stageGarden(patch) {
    if (patch.day !== undefined) state.day = patch.day;
    if (patch.coins !== undefined) state.coins = patch.coins;
    if (patch.seeds) Object.assign(state.seeds, patch.seeds);
    if (patch.harvest) Object.assign(state.harvest, patch.harvest);
    if (patch.can !== undefined) state.can = patch.can;
    if (patch.tool) state.tool = patch.tool;
    if (patch.seed) state.seed = patch.seed;
    if (patch.weather) state.weather = patch.weather;
    if (patch.yearEarned !== undefined) state.yearEarned = patch.yearEarned;
    if (patch.totalPlanted !== undefined) state.totalPlanted = patch.totalPlanted;
    if (patch.totalHarvested !== undefined) state.totalHarvested = patch.totalHarvested;
    if (patch.message) say(patch.message);
  }

  reset();
  return {
    state,
    reset,
    bedCentre,
    selectSeed,
    selectTool,
    buySeed,
    plantAt,
    waterAt,
    harvestAt,
    clearAt,
    refillCan,
    sellHarvest,
    useTool,
    endDay,
    step,
    stageBed,
    stageGarden,
  };
}
