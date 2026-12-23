// South African public holidays (Public Holidays Act 36 of 1994).
// A holiday on a Sunday moves to the following Monday.
import { addDays, dateKey, weekday } from './time';

const FIXED = [
  ['01-01', "New Year's Day"],
  ['03-21', 'Human Rights Day'],
  ['04-27', 'Freedom Day'],
  ['05-01', "Workers' Day"],
  ['06-16', 'Youth Day'],
  ['08-09', "National Women's Day"],
  ['09-24', 'Heritage Day'],
  ['12-16', 'Day of Reconciliation'],
  ['12-25', 'Christmas Day'],
  ['12-26', 'Day of Goodwill'],
];

// Anonymous Gregorian algorithm
function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dateKey(new Date(year, month - 1, day));
}

const cache = new Map();

export function holidaysForYear(year) {
  if (cache.has(year)) return cache.get(year);
  const map = new Map();
  for (const [md, name] of FIXED) {
    const key = `${year}-${md}`;
    map.set(key, name);
    if (weekday(key) === 0) {
      let observed = addDays(key, 1);
      while (map.has(observed)) observed = addDays(observed, 1);
      map.set(observed, `${name} (observed)`);
    }
  }
  const easter = easterSunday(year);
  map.set(addDays(easter, -2), 'Good Friday');
  map.set(addDays(easter, 1), 'Family Day');
  cache.set(year, map);
  return map;
}

/** Holiday name for a date key, or null. */
export function holidayName(key) {
  return holidaysForYear(Number(key.slice(0, 4))).get(key) ?? null;
}
