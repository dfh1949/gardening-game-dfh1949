// Soil moisture: what a bed holds, what watering adds, and what a night takes away. A crop
// only grows while its bed is damp enough, so water carries between days and a dry bed is a
// lost day. Rain sets every bed to full.

import { MOISTURE } from './config.js';

/** Moisture after the watering can is used on a bed. */
export function watered(moisture) {
  return Math.min(MOISTURE.full, moisture + MOISTURE.waterAdd);
}

/** Moisture after one night, given the night's weather. Rain refills; sun and cloud dry out. */
export function overnight(moisture, weather) {
  if (weather && weather.waters) return MOISTURE.full;
  return Math.max(0, moisture - MOISTURE.dryPerDay);
}

/** True when the bed is damp enough for a crop to grow tonight. */
export function dampEnough(moisture) {
  return moisture >= MOISTURE.growthFloor;
}

/** How thirsty a bed looks, 0 (soaked) to 1 (bone dry), for the moisture bar. */
export function thirst(moisture) {
  return 1 - moisture / MOISTURE.full;
}
