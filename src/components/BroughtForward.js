import { useState } from 'react';
import { View } from 'react-native';
import { spacing } from '../theme';
import { Button, Card, DateButton, Field, Label, Muted, Segmented } from '../ui';
import { useStore } from '../store';
import { normalDayMinutes } from '../lib/calc';
import { addDays, dateKey, formatDuration } from '../lib/time';

const toNumber = (text) => {
  const n = parseFloat(String(text).replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : 0;
};
const show = (n) => (n ? String(Math.round(n * 100) / 100) : '');

/** Overtime worked before the app was used. Amounts are stored in minutes. */
export default function BroughtForward() {
  const { settings, saveSettings } = useStore();
  const bf = settings.broughtForward;
  const dayMins = normalDayMinutes(settings);
  const [unit, setUnit] = useState('hours');
  const per = unit === 'days' ? dayMins : 60;

  const [draft, setDraft] = useState(() => ({
    weekday: show(bf.weekday / 60),
    weekend: show(bf.weekend / 60),
    lieu: show(bf.lieu / 60),
    upTo: bf.upTo ?? addDays(dateKey(), -1),
    note: bf.note ?? '',
  }));

  // Switching unit converts what is typed so the amount stays the same.
  function changeUnit(next) {
    if (next === unit) return;
    const from = unit === 'days' ? dayMins : 60;
    const to = next === 'days' ? dayMins : 60;
    const conv = (v) => show((toNumber(v) * from) / to);
    setDraft((d) => ({ ...d, weekday: conv(d.weekday), weekend: conv(d.weekend), lieu: conv(d.lieu) }));
    setUnit(next);
  }

  const minutes = (v) => Math.round(toNumber(v) * per);
  const next = { weekday: minutes(draft.weekday), weekend: minutes(draft.weekend), lieu: minutes(draft.lieu), upTo: draft.upTo, note: draft.note.trim() };
  const dirty = next.weekday !== (bf.weekday || 0) || next.weekend !== (bf.weekend || 0) || next.lieu !== (bf.lieu || 0) || next.upTo !== bf.upTo || next.note !== (bf.note ?? '');
  const set = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }));
  const unitLabel = unit === 'days' ? 'days' : 'hours';
  const balance = next.weekday + next.weekend - next.lieu;

  return (
    <Card>
      <Label>Brought forward</Label>
      <Muted>
        Overtime you worked before you started using the app, for example from your handwritten notes. An estimate is fine. You can change it any time.
      </Muted>
      <Segmented
        options={[
          { value: 'hours', label: 'Hours' },
          { value: 'days', label: 'Days' },
        ]}
        value={unit}
        onChange={changeUnit}
      />
      {unit === 'days' ? <Muted>1 day = {formatDuration(dayMins)} (your normal working day)</Muted> : null}
      <Field label={`Weekday overtime (${unitLabel})`} value={draft.weekday} onChangeText={set('weekday')} keyboardType="decimal-pad" placeholder="0" />
      <Field label={`Weekend & public holiday overtime (${unitLabel})`} value={draft.weekend} onChangeText={set('weekend')} keyboardType="decimal-pad" placeholder="0" />
      <Field label={`Time off in lieu already taken (${unitLabel})`} value={draft.lieu} onChangeText={set('lieu')} keyboardType="decimal-pad" placeholder="0" />
      <DateButton label="Covers overtime up to" value={draft.upTo} onChange={set('upTo')} />
      <Field label="Note (optional)" value={draft.note} onChangeText={set('note')} placeholder="e.g. From my 2026 diary" autoCapitalize="sentences" />
      <View style={{ gap: spacing.xs }}>
        <Muted>
          Brought-forward balance: {formatDuration(balance)}. It is included in your All time totals and balance, and in reports when you switch it on.
        </Muted>
      </View>
      {dirty ? <Button title="Save brought forward" icon="check" onPress={() => saveSettings({ ...settings, broughtForward: next })} /> : null}
    </Card>
  );
}
