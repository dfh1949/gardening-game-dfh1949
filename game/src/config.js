// Every tuning number and colour for Sunpetal Acres in one place. The garden is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends on
// the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Beds: 3 rows of 4, laid out in the middle of the field. */
export const BEDS = {
  cols: 4,
  rows: 3,
  x: 224,
  y: 92,
  w: 196,
  h: 148,
  gapX: 14,
  gapY: 14,
};

/** The left sidebar (seeds and tools) and the right sidebar (harvest and day). */
export const SIDEBAR_LEFT = { x: 12, y: 76, w: 198 };
export const SIDEBAR_RIGHT = { x: 1046, y: 76, w: 222 };

/** The pond the watering can refills from, at the bottom of the garden area. */
export const POND = { x: 224, y: 652, w: 220, h: 52 };

/** The rectangles of every clickable control, in field coordinates. The input and the
 * renderer both read these, so a button is drawn where a click lands. */
export const UI = {
  topBar: { x: 0, y: 0, w: 1280, h: 64 },
  calendar: { x: 400, y: 10, w: 480, h: 44 },
  seedPanel: { x: 12, y: 76, w: 198, h: 316 },
  seedRows: { x: 20, y: 108, w: 182, h: 62, gap: 8 },
  buyButton: { w: 52, h: 26 },
  toolPanel: { x: 12, y: 404, w: 198, h: 216 },
  toolRows: { x: 20, y: 436, w: 182, h: 40, gap: 8 },
  harvestPanel: { x: 1046, y: 76, w: 222, h: 220 },
  harvestRows: { x: 1054, y: 108, w: 206, h: 38, gap: 6 },
  sellButton: { x: 1054, y: 302, w: 206, h: 44 },
  seasonPanel: { x: 1046, y: 360, w: 222, h: 120 },
  endDayButton: { x: 1046, y: 620, w: 222, h: 64 },
  hintBar: { x: 460, y: 652, w: 580, h: 52 },
};

/** A season lasts this many days; a year is the four seasons in order. */
export const DAYS_PER_SEASON = 7;
export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];

/** Moisture: a bed watered to full, the floor under which nothing grows, and what a day costs. */
export const MOISTURE = { full: 100, growthFloor: 25, dryPerDay: 30, rainPerDay: 0, waterAdd: 55 };

/** The watering can holds this many waterings before the pond must refill it. */
export const CAN_CAPACITY = 6;

/** A weed appears on an empty bed at the start of a day with this chance. */
export const WEED_CHANCE = 0.15;

/** Coins and seeds the gardener starts with. */
export const START_COINS = 40;
export const START_SEEDS = { radish: 3, sunflower: 2, tomato: 1, pumpkin: 0 };

/** Gift coins on the first morning of a new season. */
export const SEASON_GIFT = 10;

export const PALETTE = {
  backdrop: '#20261f',
  sky: '#bfe3c0',
  skyTop: '#a8d8e8',
  soilDark: '#6b4a2f',
  soil: '#8a5a35',
  soilLight: '#a9743f',
  bedEdge: '#5d3d24',
  grass: '#7cb35c',
  grassDark: '#67994a',
  path: '#d9c48a',
  panel: '#fff8e7',
  panelEdge: '#c9a86a',
  ink: '#2e3a26',
  muted: '#6f7a63',
  coin: '#e8a91c',
  coinDark: '#b57e0e',
  water: '#3f9fd8',
  waterDark: '#2b7cb0',
  leaf: '#4d9b3a',
  leafDark: '#357a26',
  stem: '#3f7d2e',
  radishRed: '#d94f5c',
  tomatoRed: '#e2483a',
  pumpkin: '#e8821e',
  sunflower: '#f2c230',
  petal: '#f7d774',
  white: '#ffffff',
  shadow: 'rgba(30, 40, 20, 0.25)',
  highlight: '#ffd94d',
  danger: '#c0392b',
  good: '#2e7d32',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best year total is kept between visits (this browser only). */
export const BEST_KEY = 'sunpetal-acres.best';
