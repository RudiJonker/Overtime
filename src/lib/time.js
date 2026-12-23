// Dates are stored as local 'YYYY-MM-DD' keys and times as 'HH:MM' strings.

const pad = (n) => String(n).padStart(2, '0');

export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key, days) {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + days);
  return dateKey(d);
}

/** Inclusive list of date keys from start to end. */
export function eachDay(startKey, endKey) {
  const out = [];
  if (!startKey || !endKey || startKey > endKey) return out;
  let k = startKey;
  while (k <= endKey) {
    out.push(k);
    k = addDays(k, 1);
  }
  return out;
}

/** 0 = Sunday … 6 = Saturday */
export function weekday(key) {
  return parseDateKey(key).getDay();
}

export function timeString(date = new Date()) {
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function timeToMinutes(t) {
  if (!t) return null;
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function timeToDate(t, base = new Date()) {
  const d = new Date(base);
  const mins = timeToMinutes(t) ?? 0;
  d.setHours(Math.floor(mins / 60), mins % 60, 0, 0);
  return d;
}

/** Minutes between start and end; an end before the start runs past midnight. */
export function spanMinutes(start, end) {
  const s = timeToMinutes(start);
  const e = timeToMinutes(end);
  if (s == null || e == null) return null;
  return e >= s ? e - s : e + 24 * 60 - s;
}

/** 135 -> "2h 15m", -30 -> "-0h 30m". signed adds "+" to positives. */
export function formatDuration(mins, { signed = false } = {}) {
  if (mins == null) return '–';
  const neg = mins < 0;
  const abs = Math.abs(Math.round(mins));
  const text = `${Math.floor(abs / 60)}h ${pad(abs % 60)}m`;
  if (neg) return `-${text}`;
  return signed && abs > 0 ? `+${text}` : text;
}

/** 135 -> "2:15" (for reports) */
export function formatHM(mins, { signed = false } = {}) {
  if (mins == null) return '';
  const neg = mins < 0;
  const abs = Math.abs(Math.round(mins));
  const text = `${Math.floor(abs / 60)}:${pad(abs % 60)}`;
  if (neg) return `-${text}`;
  return signed && abs > 0 ? `+${text}` : text;
}

export function formatDate(key, opts = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) {
  return parseDateKey(key).toLocaleDateString('en-ZA', opts);
}

export function formatDateLong(key) {
  return formatDate(key, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function monthLabel(year, month) {
  return new Date(year, month, 1).toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Start (Monday) and end (Sunday) of the week containing key. */
export function weekRange(key = dateKey()) {
  const wd = weekday(key);
  const start = addDays(key, wd === 0 ? -6 : 1 - wd);
  return [start, addDays(start, 6)];
}

export function monthRange(key = dateKey()) {
  const d = parseDateKey(key);
  return [dateKey(new Date(d.getFullYear(), d.getMonth(), 1)), dateKey(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
}

export function yearRange(key = dateKey()) {
  const y = parseDateKey(key).getFullYear();
  return [`${y}-01-01`, `${y}-12-31`];
}
