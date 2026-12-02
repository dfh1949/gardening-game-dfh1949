// The seasons and the weather. A year is four seasons of seven days; the calendar strip at
// the top of the screen shows the seven days of the season you are in, with today marked.
// Weather is drawn each morning: rain waters every bed for free, sun dries them out.

import { DAYS_PER_SEASON, SEASON_NAMES } from './config.js';

export const WEATHER = {
  sunny: { id: 'sunny', name: 'Sunny', glyph: '☀', dry: true },
  cloudy: { id: 'cloudy', name: 'Cloudy', glyph: '☁', dry: false },
  rainy: { id: 'rainy', name: 'Rainy', glyph: '🌧', dry: false, waters: true },
};

/** The season index (0..3) of an absolute day number (1-based). */
export function seasonOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % 4;
}

/** The day within its season (1..7) of an absolute day number. */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** The season's name for an absolute day number. */
export function seasonName(day) {
  return SEASON_NAMES[seasonOf(day)];
}

/** True when the day is the last of its season. */
export function isSeasonEnd(day) {
  return dayInSeason(day) === DAYS_PER_SEASON;
}

/** Draw tomorrow's weather from the random source: mostly sun, sometimes cloud, sometimes rain. */
export function drawWeather(random) {
  const roll = random();
  if (roll < 0.55) return WEATHER.sunny;
  if (roll < 0.8) return WEATHER.cloudy;
  return WEATHER.rainy;
}

/** The seven calendar cells of the season holding `day`: each day's number and whether it is today. */
export function calendarDays(day) {
  const first = day - dayInSeason(day) + 1;
  const cells = [];
  for (let index = 0; index < DAYS_PER_SEASON; index += 1) {
    cells.push({ day: first + index, today: first + index === day });
  }
  return cells;
}
