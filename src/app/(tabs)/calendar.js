import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, fonts, radius, spacing } from '../../theme';
import { Button, Card, DateButton, Muted, Row, Screen, Segmented } from '../../ui';
import { useStore } from '../../store';
import TotalsCard from '../../components/TotalsCard';
import { computeDays, computeRange, dayResult, timeOffFor } from '../../lib/calc';
import { holidayName } from '../../lib/holidays';
import { dateKey, formatHM, monthLabel, monthRange } from '../../lib/time';
import { reportFileName, sharePdf } from '../../lib/report';

const HEAD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function monthCells(year, month) {
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(year, month + 1, 0).getDate();
  const cells = Array(lead).fill(null);
  for (let d = 1; d <= count; d++) cells.push(dateKey(new Date(year, month, d)));
  while (cells.length % 7) cells.push(null);
  return cells;
}

export default function CalendarScreen() {
  const store = useStore();
  const { entries, timeOff, settings } = store;
  const today = dateKey();
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [mode, setMode] = useState('view');
  const [selected, setSelected] = useState(() => new Set());
  const [busy, setBusy] = useState(false);

  const cells = useMemo(() => monthCells(cursor.y, cursor.m), [cursor]);
  const monthKey = dateKey(new Date(cursor.y, cursor.m, 1));

  const monthTotals = useMemo(() => {
    const [s, e] = monthRange(monthKey);
    return computeRange(s, e, store).totals;
  }, [monthKey, store]);

  const selection = useMemo(() => computeDays([...selected].sort(), store), [selected, store]);

  function shift(n) {
    setCursor(({ y, m }) => {
      const d = new Date(y, m + n, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });
  }

  function jumpTo(key) {
    const [y, m] = key.split('-').map(Number);
    setCursor({ y, m: m - 1 });
    if (mode === 'view') router.push(`/day/${key}`);
  }

  function tap(key) {
    if (mode === 'view') {
      router.push(`/day/${key}`);
      return;
    }
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  async function shareSelection() {
    const keys = [...selected].sort();
    if (!keys.length) return;
    setBusy(true);
    try {
      await sharePdf(
        { title: 'Overtime Report', periodLabel: `${keys.length} selected day${keys.length === 1 ? '' : 's'}`, ...selection, settings },
        reportFileName(keys[0], keys[keys.length - 1]).replace('.pdf', '_selected.pdf'),
      );
    } catch (e) {
      Alert.alert('Could not create the report', e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen inTabs>
      <Segmented
        options={[
          { value: 'view', label: 'View & edit' },
          { value: 'select', label: 'Select days' },
        ]}
        value={mode}
        onChange={setMode}
      />

      <Card style={{ padding: spacing.md }}>
        <View style={s.monthBar}>
          <Pressable onPress={() => shift(-1)} hitSlop={12} style={s.arrow}>
            <MaterialCommunityIcons name="chevron-left" size={28} color={colors.primary} />
          </Pressable>
          <Pressable
            onPress={() => {
              const d = new Date();
              setCursor({ y: d.getFullYear(), m: d.getMonth() });
            }}
          >
            <Text style={s.month}>{monthLabel(cursor.y, cursor.m)}</Text>
          </Pressable>
          <Pressable onPress={() => shift(1)} hitSlop={12} style={s.arrow}>
            <MaterialCommunityIcons name="chevron-right" size={28} color={colors.primary} />
          </Pressable>
        </View>

        <View style={s.grid}>
          {HEAD.map((h, i) => (
            <Text key={h} style={[s.head, i >= 5 && { color: colors.weekend }]}>
              {h}
            </Text>
          ))}
          {cells.map((key, i) => {
            if (!key) return <View key={`x${i}`} style={s.cell} />;
            const entry = entries[key];
            const offs = timeOffFor(key, timeOff);
            const r = entry || offs.length ? dayResult(key, entry, offs, settings) : null;
            const ph = settings.holidays && holidayName(key);
            const isSel = selected.has(key);
            let tint = 'transparent';
            if (r?.worked != null) tint = r.category === 'weekend' ? colors.accentLight : colors.primaryLight;
            else if (offs.length) tint = colors.leaveLight;
            else if (r?.inProgress) tint = colors.positiveLight;
            const ot = r?.worked != null && r.overtime !== 0 ? formatHM(r.overtime, { signed: true }) : r?.inProgress ? '…' : offs.length ? 'off' : '';
            return (
              <Pressable key={key} onPress={() => tap(key)} style={s.cell}>
                <View style={[s.day, { backgroundColor: tint }, key === today && s.today, isSel && s.selected]}>
                  <Text style={[s.num, isSel && { color: '#fff' }]}>{Number(key.slice(8))}</Text>
                  <Text
                    style={[s.ot, { color: isSel ? '#fff' : offs.length && r?.worked == null ? colors.leave : r?.overtime < 0 ? colors.negative : colors.positive }]}
                    numberOfLines={1}
                  >
                    {ot}
                  </Text>
                  {ph ? <View style={[s.dot, isSel && { backgroundColor: '#fff' }]} /> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={s.legend}>
          <Legend color={colors.primaryLight} text="Weekday" />
          <Legend color={colors.accentLight} text="Weekend / PH" />
          <Legend color={colors.leaveLight} text="Time off" />
          <Legend dot text="Public holiday" />
        </View>
      </Card>

      {mode === 'view' ? (
        <>
          <DateButton label="Jump to a date" value={null} onChange={jumpTo} />
          <TotalsCard totals={monthTotals} title={monthLabel(cursor.y, cursor.m)} />
        </>
      ) : (
        <>
          {selected.size ? (
            <TotalsCard totals={selection.totals} title={`${selected.size} selected day${selected.size === 1 ? '' : 's'}`} />
          ) : (
            <Card>
              <Muted>Tap days on the calendar to add them up. You can move between months and keep selecting.</Muted>
            </Card>
          )}
          <Row>
            <Button title="Clear" icon="close" kind="secondary" style={{ flex: 1 }} disabled={!selected.size} onPress={() => setSelected(new Set())} />
            <Button title={busy ? 'Creating…' : 'Share PDF'} icon="share-variant" style={{ flex: 2 }} disabled={!selected.size || busy} onPress={shareSelection} />
          </Row>
        </>
      )}
    </Screen>
  );
}

function Legend({ color, text, dot }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {dot ? <View style={[s.dot, { position: 'relative', top: 0, right: 0 }]} /> : <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: color, borderWidth: 1, borderColor: colors.border }} />}
      <Text style={{ fontFamily: fonts.semi, fontSize: 12, color: colors.muted }}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { padding: spacing.xs },
  month: { fontFamily: fonts.heavy, fontSize: 18, color: colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  head: { width: '14.2857%', textAlign: 'center', fontFamily: fonts.bold, fontSize: 12, color: colors.muted, paddingVertical: spacing.xs },
  cell: { width: '14.2857%', aspectRatio: 0.9, padding: 2 },
  day: { flex: 1, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'transparent' },
  today: { borderColor: colors.primary, borderWidth: 2 },
  selected: { backgroundColor: colors.primary, borderColor: colors.primary },
  num: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  ot: { fontFamily: fonts.bold, fontSize: 10 },
  dot: { position: 'absolute', top: 4, right: 4, width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingTop: spacing.xs },
});
