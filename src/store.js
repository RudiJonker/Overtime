import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as SQLite from 'expo-sqlite';

export const DEFAULT_SETTINGS = {
  profile: { name: '', phone: '', email: '', employer: '' },
  schedule: {
    1: { start: '08:00', end: '17:00', work: true },
    2: { start: '08:00', end: '17:00', work: true },
    3: { start: '08:00', end: '17:00', work: true },
    4: { start: '08:00', end: '17:00', work: true },
    5: { start: '08:00', end: '17:00', work: true },
  },
  breakMinutes: 30,
  holidays: true,
  reminder: { enabled: false, time: '18:30' },
  // Overtime from before the app was used, in minutes, counted up to the date upTo.
  broughtForward: { weekday: 0, weekend: 0, lieu: 0, upTo: null, note: '' },
};

let dbPromise = null;
function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync('overtime.db');
      await db.execAsync(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL);
        CREATE TABLE IF NOT EXISTS entries (
          date TEXT PRIMARY KEY NOT NULL,
          start TEXT, end TEXT,
          break_min INTEGER NOT NULL DEFAULT 0,
          note TEXT NOT NULL DEFAULT '',
          holiday INTEGER,
          updated_at TEXT
        );
        CREATE TABLE IF NOT EXISTS time_off (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          start_date TEXT NOT NULL, end_date TEXT NOT NULL,
          type TEXT NOT NULL,
          minutes INTEGER,
          note TEXT NOT NULL DEFAULT ''
        );
      `);
      return db;
    })();
  }
  return dbPromise;
}

function mergeSettings(saved) {
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    profile: { ...DEFAULT_SETTINGS.profile, ...saved?.profile },
    schedule: { ...DEFAULT_SETTINGS.schedule, ...saved?.schedule },
    reminder: { ...DEFAULT_SETTINGS.reminder, ...saved?.reminder },
    broughtForward: { ...DEFAULT_SETTINGS.broughtForward, ...saved?.broughtForward },
  };
}

const rowToEntry = (r) => ({ date: r.date, start: r.start, end: r.end, breakMin: r.break_min, note: r.note, holiday: r.holiday });
const rowToOff = (r) => ({ id: r.id, startDate: r.start_date, endDate: r.end_date, type: r.type, minutes: r.minutes, note: r.note });

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [entries, setEntries] = useState({});
  const [timeOff, setTimeOff] = useState([]);
  const entriesRef = useRef({});
  const applyEntries = useCallback((next) => {
    entriesRef.current = next;
    setEntries(next);
  }, []);

  const reload = useCallback(async () => {
    const db = await getDb();
    const s = await db.getFirstAsync("SELECT value FROM settings WHERE key = 'app'");
    setSettings(mergeSettings(s ? JSON.parse(s.value) : null));
    const rows = await db.getAllAsync('SELECT * FROM entries');
    const map = {};
    for (const r of rows) map[r.date] = rowToEntry(r);
    applyEntries(map);
    const offs = await db.getAllAsync('SELECT * FROM time_off ORDER BY start_date DESC');
    setTimeOff(offs.map(rowToOff));
  }, [applyEntries]);

  useEffect(() => {
    reload().finally(() => setReady(true));
  }, [reload]);

  const saveSettings = useCallback(async (next) => {
    const merged = mergeSettings(next);
    setSettings(merged);
    const db = await getDb();
    await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('app', ?)", JSON.stringify(merged));
    return merged;
  }, []);

  const saveEntry = useCallback(async (date, fields) => {
    const saved = { date, start: null, end: null, breakMin: 0, note: '', holiday: null, ...entriesRef.current[date], ...fields };
    applyEntries({ ...entriesRef.current, [date]: saved });
    const db = await getDb();
    await db.runAsync(
      `INSERT OR REPLACE INTO entries (date, start, end, break_min, note, holiday, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      date, saved.start, saved.end, saved.breakMin ?? 0, saved.note ?? '', saved.holiday ?? null, new Date().toISOString(),
    );
    return saved;
  }, [applyEntries]);

  const deleteEntry = useCallback(async (date) => {
    const next = { ...entriesRef.current };
    delete next[date];
    applyEntries(next);
    const db = await getDb();
    await db.runAsync('DELETE FROM entries WHERE date = ?', date);
  }, [applyEntries]);

  const saveTimeOff = useCallback(async (item) => {
    const db = await getDb();
    const params = [item.startDate, item.endDate, item.type, item.minutes ?? null, item.note ?? ''];
    if (item.id) {
      await db.runAsync('UPDATE time_off SET start_date = ?, end_date = ?, type = ?, minutes = ?, note = ? WHERE id = ?', ...params, item.id);
    } else {
      await db.runAsync('INSERT INTO time_off (start_date, end_date, type, minutes, note) VALUES (?, ?, ?, ?, ?)', ...params);
    }
    const offs = await db.getAllAsync('SELECT * FROM time_off ORDER BY start_date DESC');
    setTimeOff(offs.map(rowToOff));
  }, []);

  const deleteTimeOff = useCallback(async (id) => {
    setTimeOff((prev) => prev.filter((t) => t.id !== id));
    const db = await getDb();
    await db.runAsync('DELETE FROM time_off WHERE id = ?', id);
  }, []);

  const exportData = useCallback(
    () => ({
      app: 'overtime-log',
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      entries: Object.values(entries),
      timeOff,
    }),
    [settings, entries, timeOff],
  );

  const importData = useCallback(
    async (data) => {
      if (data?.app !== 'overtime-log' || !Array.isArray(data.entries) || !Array.isArray(data.timeOff)) {
        throw new Error('This file is not an Overtime Log backup.');
      }
      const db = await getDb();
      await db.withTransactionAsync(async () => {
        await db.execAsync('DELETE FROM entries; DELETE FROM time_off;');
        await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES ('app', ?)", JSON.stringify(mergeSettings(data.settings)));
        for (const e of data.entries) {
          await db.runAsync(
            'INSERT OR REPLACE INTO entries (date, start, end, break_min, note, holiday, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
            e.date, e.start ?? null, e.end ?? null, e.breakMin ?? 0, e.note ?? '', e.holiday ?? null, new Date().toISOString(),
          );
        }
        for (const t of data.timeOff) {
          await db.runAsync(
            'INSERT INTO time_off (start_date, end_date, type, minutes, note) VALUES (?, ?, ?, ?, ?)',
            t.startDate, t.endDate, t.type, t.minutes ?? null, t.note ?? '',
          );
        }
      });
      await reload();
    },
    [reload],
  );

  const value = useMemo(
    () => ({ ready, settings, entries, timeOff, saveSettings, saveEntry, deleteEntry, saveTimeOff, deleteTimeOff, exportData, importData }),
    [ready, settings, entries, timeOff, saveSettings, saveEntry, deleteEntry, saveTimeOff, deleteTimeOff, exportData, importData],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
