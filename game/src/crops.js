// The crops: what each one costs, how long it takes, what it sells for, and which season
// loves it. The choice that matters is the schedule: radish is fast and cheap, pumpkin is
// slow and rich, and the season you plant in moves both the growth and the price.

export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Radish',
    plural: 'Radishes',
    seedPrice: 5,
    sellPrice: 12,
    days: 2,
    // Growth multiplier by season: Spring, Summer, Autumn, Winter.
    growth: [1.5, 1.0, 1.0, 1.0],
    // Sell-price multiplier by season.
    price: [1.1, 1.0, 1.0, 1.2],
    blurb: 'Fast and cheap. Loves spring.',
    root: '#d94f5c',
    leaf: '#57a83e',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    plural: 'Sunflowers',
    seedPrice: 8,
    sellPrice: 20,
    days: 3,
    growth: [1.0, 1.5, 1.0, 0.5],
    price: [1.0, 1.25, 1.0, 1.2],
    blurb: 'Sunny and steady. Loves summer.',
    root: '#8a5a35',
    leaf: '#4d9b3a',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    plural: 'Tomatoes',
    seedPrice: 12,
    sellPrice: 32,
    days: 4,
    growth: [1.0, 1.5, 0.5, 0.5],
    price: [1.0, 1.25, 1.0, 1.2],
    blurb: 'A patient earner. Loves summer.',
    root: '#e2483a',
    leaf: '#3f7d2e',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    plural: 'Pumpkins',
    seedPrice: 25,
    sellPrice: 70,
    days: 6,
    growth: [0.5, 1.0, 1.5, 0.5],
    price: [1.0, 1.0, 1.5, 1.2],
    blurb: 'Slow and rich. Loves autumn.',
    root: '#e8821e',
    leaf: '#357a26',
  },
};

/** The order the seed packets show in. */
export const CROP_ORDER = ['radish', 'sunflower', 'tomato', 'pumpkin'];

/** Growth stages a crop passes through, by fraction of its days done. */
export const STAGES = [
  { id: 'seed', name: 'Seed', until: 0.01 },
  { id: 'sprout', name: 'Sprout', until: 0.34 },
  { id: 'growing', name: 'Growing', until: 0.67 },
  { id: 'mature', name: 'Ready!', until: 1.01 },
];

/** The stage of a crop that has grown `grown` days of `days` in all. */
export function cropStage(crop, grown) {
  const fraction = grown / crop.days;
  for (const stage of STAGES) {
    if (fraction < stage.until) return stage;
  }
  return STAGES[STAGES.length - 1];
}

/** True when the crop has finished growing. */
export function cropReady(crop, grown) {
  return grown >= crop.days;
}

/** Days of growth one night adds, for this crop in this season (0 Spring .. 3 Winter). */
export function growthPerDay(crop, season) {
  return crop.growth[season] ?? 1;
}

/** Coins one harvested crop sells for in this season. */
export function sellPrice(crop, season) {
  return Math.round(crop.sellPrice * (crop.price[season] ?? 1));
}
