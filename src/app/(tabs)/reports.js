import { useMemo, useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import { colors, fonts, spacing } from '../../theme';
import { Button, Card, Chips, DateButton, Label, Muted, Row, Screen } from '../../ui';
import { useStore } from '../../store';
import TotalsCard from '../../components/TotalsCard';
import { broughtForward, computeRange, dataBounds } from '../../lib/calc';
import { addDays, dateKey, formatDate, formatDuration, monthRange, weekRange, yearRange } from '../../lib/time';
import { printReport, reportFileName, sharePdf } from '../../lib/report';

function presets(store) {
  const today = dateKey();
  const now = new Date();
  const monthStart = (offset) => dateKey(new Date(now.getFullYear(), now.getMonth() + offset, 1));
  return {
    week: weekRange(today),
    month: monthRange(today),
    lastMonth: [monthStart(-1), addDays(monthStart(0), -1)],
    last3: [monthStart(-2), today],
    year: yearRange(today),
    all: dataBounds(store) ?? [today, today],
  };
}

const PRESETS = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'lastMonth', label: 'Last month' },
  { value: 'last3', label: 'Last 3 months' },
  { value: 'year', label: 'This year' },
  { value: 'all', label: 'All time' },
];

export default function Reports() {
  const store = useStore();
  const [preset, setPreset] = useState('month');
  const [range, setRange] = useState(() => presets(store).month);
  const [busy, setBusy] = useState(false);
  const [withBF, setWithBF] = useState(false);
  const hasBF = !!broughtForward(store.settings);
  const [start, end] = range;

  const result = useMemo(() => computeRange(start, end, store, { includeBroughtForward: hasBF && withBF }), [start, end, store, hasBF, withBF]);

  function pick(p) {
    setPreset(p);
    setWithBF(p === 'all');
    setRange(presets(store)[p]);
  }

  const report = { title: 'Overtime Report', periodLabel: `${formatDate(start)} – ${formatDate(end)}`, ...result, settings: store.settings };

  async function run(fn) {
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      Alert.alert('Could not create the report', e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      inTabs
      footer={
        <Row>
          <Button title="Save / Print" icon="printer-outline" kind="secondary" style={{ flex: 1 }} disabled={busy} onPress={() => run(() => printReport(report))} />
          <Button title={busy ? 'Creating…' : 'Share PDF'} icon="share-variant" style={{ flex: 1 }} disabled={busy} onPress={() => run(() => sharePdf(report, reportFileName(start, end)))} />
        </Row>
      }
    >
      <Card>
        <Label>Report period</Label>
        <Chips options={PRESETS} value={preset} onChange={pick} />
        <Row>
          <DateButton
            label="From"
            value={start}
            onChange={(k) => {
              setPreset(null);
              setRange([k, k > end ? k : end]);
            }}
          />
          <DateButton
            label="To"
            value={end}
            minimumDate={start}
            onChange={(k) => {
              setPreset(null);
              setRange([start, k]);
            }}
          />
        </Row>
      </Card>

      {hasBF ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.text }}>Include brought forward</Text>
              <Muted>Overtime from before you used the app, up to {formatDate(store.settings.broughtForward.upTo)}.</Muted>
            </View>
            <Switch value={withBF} onValueChange={setWithBF} trackColor={{ true: colors.primary, false: '#C9D1DB' }} thumbColor="#fff" />
          </View>
        </Card>
      ) : null}

      <TotalsCard totals={result.totals} title="Preview" />

      <Card style={{ gap: spacing.sm }}>
        <Label>Days in this report ({result.days.length})</Label>
        {result.days.length ? (
          result.days.slice(0, 60).map((r) => (
            <View key={r.date} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 }}>
              <Text style={{ fontFamily: fonts.semi, fontSize: 14, color: colors.text }}>
                {formatDate(r.date)}
                {r.category === 'weekend' ? '  •' : ''}
              </Text>
              <Text style={{ fontFamily: fonts.bold, fontSize: 14, color: r.worked == null ? colors.leave : r.overtime < 0 ? colors.negative : colors.positive }}>
                {r.worked == null ? (r.offs.length ? 'Time off' : 'In progress') : formatDuration(r.overtime, { signed: true })}
              </Text>
            </View>
          ))
        ) : (
          <Muted>Nothing logged in this period.</Muted>
        )}
        {result.days.length > 60 ? <Muted>…and {result.days.length - 60} more in the PDF.</Muted> : null}
      </Card>
      <Muted>&quot;Share PDF&quot; sends the report by email, WhatsApp or Drive. &quot;Save / Print&quot; opens the print screen, where you can choose &quot;Save as PDF&quot; to keep a copy on the phone.</Muted>
    </Screen>
  );
}
