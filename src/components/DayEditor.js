import { useEffect, useRef, useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import { colors, fonts, spacing } from '../theme';
import { Badge, Button, Card, Chips, Field, Label, Muted, Row, Stat, TimeButton } from '../ui';
import { useStore } from '../store';
import { dayResult, timeOffFor, TIME_OFF_TYPES } from '../lib/calc';
import { holidayName } from '../lib/holidays';
import { dateKey, formatDate, formatDuration, timeString, weekday } from '../lib/time';
import { cancelClockOutReminder, scheduleClockOutReminder } from '../lib/reminders';

const BREAKS = [0, 15, 30, 45, 60].map((m) => ({ value: m, label: m ? `${m} min` : 'None' }));
const QUICK_NOTES = ['Holiday season rush', 'Trucks offloading', 'Late collections', 'Stock count', 'Covering for staff', 'Month-end'];

export default function DayEditor({ date, showClock }) {
  const { entries, timeOff, settings, saveEntry, deleteEntry } = useStore();
  const entry = entries[date];
  const offs = timeOffFor(date, timeOff);
  const r = dayResult(date, entry, offs, settings);
  const wd = weekday(date);
  const isToday = date === dateKey();
  const autoHoliday = settings.holidays ? holidayName(date) : null;

  // Notes are saved shortly after she stops typing, and when the screen closes.
  const [note, setNote] = useState(entry?.note ?? '');
  const pending = useRef(null);
  const timer = useRef(null);
  useEffect(() => {
    setNote(entries[date]?.note ?? '');
    // only when switching days
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      pending.current?.();
    },
    [],
  );

  function changeNote(text) {
    setNote(text);
    const save = () => {
      pending.current = null;
      saveEntry(date, { note: text, ...(entries[date] ? null : { breakMin: settings.breakMinutes }) });
    };
    clearTimeout(timer.current);
    pending.current = save;
    timer.current = setTimeout(save, 500);
  }

  const withDefaults = (fields) => (entry ? fields : { breakMin: settings.breakMinutes, ...fields });

  async function clockIn() {
    await saveEntry(date, withDefaults({ start: timeString() }));
    if (isToday) scheduleClockOutReminder(settings.reminder);
  }
  async function clockOut() {
    await saveEntry(date, { end: timeString() });
    cancelClockOutReminder();
  }
  function setStart(t) {
    saveEntry(date, withDefaults({ start: t }));
    if (isToday && !entry?.end) scheduleClockOutReminder(settings.reminder);
  }
  function setEnd(t) {
    saveEntry(date, withDefaults({ end: t }));
    if (isToday) cancelClockOutReminder();
  }
  function addQuickNote(q) {
    const next = note.trim() ? `${note.trim()}, ${q.toLowerCase()}` : q;
    changeNote(next);
  }
  function clearDay() {
    Alert.alert('Clear this day?', 'The start and end times and the note for this day will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          clearTimeout(timer.current);
          pending.current = null;
          setNote('');
          deleteEntry(date);
          if (isToday) cancelClockOutReminder();
        },
      },
    ]);
  }

  const dayLabel = r.holidayName ?? (wd === 6 ? 'Saturday' : wd === 0 ? 'Sunday' : 'Weekday');
  const isWeekend = r.category === 'weekend';

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={{ gap: spacing.xs }}>
        <Text style={{ fontFamily: fonts.heavy, fontSize: 22, color: colors.text }}>{formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
          <Badge text={dayLabel} color={isWeekend ? '#8A5A12' : colors.primary} tint={isWeekend ? colors.accentLight : colors.primaryLight} />
          {offs.map((o) => (
            <Badge key={o.id} text={TIME_OFF_TYPES[o.type]?.label ?? o.type} color={colors.leave} tint={colors.leaveLight} />
          ))}
        </View>
      </View>

      {showClock ? (
        !entry?.start ? (
          <Button title="Clock in" icon="login" size="lg" kind="positive" onPress={clockIn} />
        ) : !entry?.end ? (
          <Button title="Clock out" icon="logout" size="lg" kind="accent" onPress={clockOut} />
        ) : null
      ) : null}

      <Card>
        <Label>Hours</Label>
        <Row>
          <TimeButton label="Start" value={entry?.start} onChange={setStart} />
          <TimeButton label="End" value={entry?.end} onChange={setEnd} placeholder={entry?.start ? 'Not yet' : 'Set time'} />
        </Row>
        <View style={{ gap: spacing.sm }}>
          <Muted>Unpaid break</Muted>
          <Chips options={BREAKS} value={entry ? entry.breakMin : settings.breakMinutes} onChange={(m) => saveEntry(date, { breakMin: m })} />
        </View>
        {wd !== 0 && wd !== 6 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.text }}>Public holiday</Text>
              <Muted>{autoHoliday ? `${autoHoliday}: every hour counts as overtime.` : 'Every hour worked counts as overtime.'}</Muted>
            </View>
            <Switch
              value={r.holiday}
              onValueChange={(v) => saveEntry(date, withDefaults({ holiday: v === !!autoHoliday ? null : v ? 1 : 0 }))}
              trackColor={{ true: colors.accent, false: '#C9D1DB' }}
              thumbColor="#fff"
            />
          </View>
        ) : null}
      </Card>

      <Row>
        <Stat label="Worked" value={r.inProgress ? 'In progress' : formatDuration(r.worked)} />
        <Stat label="Normal" value={isWeekend ? '–' : formatDuration(r.expected)} sub={r.timeOff ? `${formatDuration(r.timeOff)} time off` : undefined} />
        <Stat
          label="Overtime"
          value={r.worked == null ? '–' : formatDuration(r.overtime, { signed: true })}
          color={r.overtime < 0 ? colors.negative : colors.positive}
          tint={r.worked == null ? colors.surface : r.overtime < 0 ? colors.negativeLight : colors.positiveLight}
        />
      </Row>

      <Card>
        <Label>Notes</Label>
        <Field value={note} onChangeText={changeNote} placeholder="Why did you stay late?" multiline autoCapitalize="sentences" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {QUICK_NOTES.map((q) => (
            <Button key={q} title={q} size="sm" kind="secondary" onPress={() => addQuickNote(q)} />
          ))}
        </View>
      </Card>

      {entry ? <Button title="Clear this day" icon="trash-can-outline" kind="danger" onPress={clearDay} /> : null}
    </View>
  );
}
