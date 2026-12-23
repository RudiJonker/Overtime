// Overtime rules
// - Weekdays: overtime = hours worked - normal hours (can be negative on a short day).
// - Saturdays, Sundays and public holidays: every hour worked is overtime.
// - Time off reduces the normal hours expected that day, so it never shows as negative.
// - "Time off in lieu" also counts as overtime taken back, which reduces the balance.
// - Days with nothing logged are ignored.
import { holidayName } from './holidays';
import { eachDay, spanMinutes, weekday } from './time';

export const TIME_OFF_TYPES = {
  lieu: { label: 'Time off in lieu', short: 'Lieu', reducesBalance: true },
  leave: { label: 'Annual leave', short: 'Leave', reducesBalance: false },
  sick: { label: 'Sick leave', short: 'Sick', reducesBalance: false },
  family: { label: 'Family responsibility', short: 'Family', reducesBalance: false },
  other: { label: 'Other', short: 'Other', reducesBalance: false },
};

export function isHoliday(key, entry, settings) {
  if (entry && entry.holiday != null) return !!entry.holiday;
  return !!settings.holidays && !!holidayName(key);
}

export function normalMinutes(key, settings, entry) {
  const wd = weekday(key);
  if (wd === 0 || wd === 6 || isHoliday(key, entry, settings)) return 0;
  const day = settings.schedule?.[wd];
  if (!day || !day.work) return 0;
  return Math.max(0, (spanMinutes(day.start, day.end) ?? 0) - (settings.breakMinutes || 0));
}

export function workedMinutes(entry) {
  if (!entry || !entry.start || !entry.end) return null;
  return Math.max(0, spanMinutes(entry.start, entry.end) - (entry.breakMin || 0));
}

export function timeOffFor(key, timeOff) {
  return timeOff.filter((t) => t.startDate <= key && key <= t.endDate);
}

export function dayResult(key, entry, offs, settings) {
  const wd = weekday(key);
  const holiday = isHoliday(key, entry, settings);
  const category = wd === 0 || wd === 6 || holiday ? 'weekend' : 'weekday';
  const full = normalMinutes(key, settings, entry);

  let off = 0;
  let lieu = 0;
  for (const o of offs) {
    const m = Math.max(0, Math.min(o.minutes ?? full, full - off));
    off += m;
    if (TIME_OFF_TYPES[o.type]?.reducesBalance) lieu += m;
  }
  const expected = full - off;
  const worked = workedMinutes(entry);
  const inProgress = !!entry?.start && !entry?.end;
  const overtime = worked == null ? 0 : category === 'weekend' ? worked : worked - expected;

  return {
    date: key,
    entry,
    offs,
    category,
    holiday,
    holidayName: holiday ? holidayName(key) || 'Public holiday' : null,
    normal: full,
    expected,
    timeOff: off,
    lieu,
    worked,
    inProgress,
    overtime,
  };
}

export function emptyTotals() {
  return { weekday: 0, weekend: 0, total: 0, lieu: 0, balance: 0, worked: 0, daysWorked: 0, weekendDays: 0, offDays: 0 };
}

export function addToTotals(t, r) {
  if (r.worked != null) {
    t.worked += r.worked;
    t.daysWorked += 1;
    if (r.category === 'weekend') {
      t.weekend += r.overtime;
      t.weekendDays += 1;
    } else {
      t.weekday += r.overtime;
    }
  }
  if (r.offs.length) t.offDays += 1;
  t.lieu += r.lieu;
  t.total = t.weekday + t.weekend;
  t.balance = t.total - t.lieu;
  return t;
}

/** Results for the given date keys; only days with an entry or time off are returned. */
export function computeDays(keys, { entries, timeOff, settings }) {
  const days = [];
  const totals = emptyTotals();
  for (const key of keys) {
    const entry = entries[key];
    const offs = timeOffFor(key, timeOff);
    if (!entry && !offs.length) continue;
    const r = dayResult(key, entry, offs, settings);
    days.push(r);
    addToTotals(totals, r);
  }
  return { days, totals };
}

/**
 * Results for every day from start to end. Overtime brought forward from before
 * the app was used is added only when asked (All time, or a report that opts in).
 */
export function computeRange(startKey, endKey, data, { includeBroughtForward = false } = {}) {
  const result = computeDays(eachDay(startKey, endKey), data);
  const bf = broughtForward(data.settings);
  if (bf && includeBroughtForward) {
    const t = result.totals;
    t.broughtForward = bf;
    t.weekday += bf.weekday;
    t.weekend += bf.weekend;
    t.lieu += bf.lieu;
    t.total = t.weekday + t.weekend;
    t.balance = t.total - t.lieu;
  }
  return result;
}

/** Brought-forward amounts (minutes) if any were entered, else null. */
export function broughtForward(settings) {
  const bf = settings?.broughtForward;
  if (!bf || !bf.upTo || !(bf.weekday || bf.weekend || bf.lieu)) return null;
  return { weekday: bf.weekday || 0, weekend: bf.weekend || 0, lieu: bf.lieu || 0, upTo: bf.upTo, note: bf.note || '' };
}

/** Average normal working day, used to turn "days" into hours. */
export function normalDayMinutes(settings) {
  const days = [1, 2, 3, 4, 5].map((d) => settings.schedule[d]).filter((d) => d?.work);
  if (!days.length) return 8 * 60;
  const total = days.reduce((sum, d) => sum + Math.max(0, (spanMinutes(d.start, d.end) ?? 0) - (settings.breakMinutes || 0)), 0);
  return Math.round(total / days.length);
}

/** First and last date that has any data, for "All time". */
export function dataBounds({ entries, timeOff, settings }) {
  const keys = Object.keys(entries);
  for (const t of timeOff) keys.push(t.startDate, t.endDate);
  if (!keys.length) return null;
  keys.sort();
  return [keys[0], keys[keys.length - 1]];
}

/** Total minutes a time-off item covers (part day, or normal hours of each work day). */
export function offMinutes(item, settings) {
  if (item.minutes != null) return item.minutes;
  return eachDay(item.startDate, item.endDate).reduce((sum, k) => sum + normalMinutes(k, settings), 0);
}

export function workDays(item, settings) {
  return eachDay(item.startDate, item.endDate).filter((k) => normalMinutes(k, settings) > 0).length;
}
