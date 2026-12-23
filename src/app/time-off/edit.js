import { useState } from 'react';
import { Alert } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chips, DateButton, Field, Label, Muted, Row, Screen, Segmented } from '../../ui';
import { useStore } from '../../store';
import { offMinutes, TIME_OFF_TYPES, workDays } from '../../lib/calc';
import { dateKey, formatDuration } from '../../lib/time';

const TYPES = Object.entries(TIME_OFF_TYPES).map(([value, t]) => ({ value, label: t.label }));
const DURATIONS = [30, 60, 90, 120, 180, 240, 300, 360].map((m) => ({ value: m, label: m < 60 ? `${m} min` : `${m / 60} h` }));

export default function EditTimeOff() {
  const { id } = useLocalSearchParams();
  const { timeOff, settings, saveTimeOff, deleteTimeOff } = useStore();
  const existing = id ? timeOff.find((t) => String(t.id) === String(id)) : null;
  const today = dateKey();

  const [type, setType] = useState(existing?.type ?? 'lieu');
  const [partial, setPartial] = useState(existing?.minutes != null);
  const [startDate, setStartDate] = useState(existing?.startDate ?? today);
  const [endDate, setEndDate] = useState(existing?.endDate ?? today);
  const [minutes, setMinutes] = useState(existing?.minutes ?? 120);
  const [note, setNote] = useState(existing?.note ?? '');

  const item = { id: existing?.id, type, startDate, endDate: partial ? startDate : endDate, minutes: partial ? minutes : null, note: note.trim() };
  const days = workDays(item, settings);

  function changeStart(k) {
    setStartDate(k);
    if (endDate < k) setEndDate(k);
  }

  async function save() {
    await saveTimeOff(item);
    router.back();
  }

  function remove() {
    Alert.alert('Delete this time off?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteTimeOff(existing.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <Screen footer={<Button title="Save" icon="check" onPress={save} />}>
      <Stack.Screen options={{ title: existing ? 'Edit time off' : 'Add time off' }} />
      <Card>
        <Label>Type</Label>
        <Chips options={TYPES} value={type} onChange={setType} />
        <Muted>
          {TIME_OFF_TYPES[type].reducesBalance
            ? 'Taking back overtime: these hours are deducted from your balance.'
            : 'No hours are expected on these days, and your balance is not affected.'}
        </Muted>
      </Card>

      <Card>
        <Segmented
          options={[
            { value: false, label: 'Full day(s)' },
            { value: true, label: 'Part of a day' },
          ]}
          value={partial}
          onChange={setPartial}
        />
        {partial ? (
          <>
            <DateButton label="Date" value={startDate} onChange={changeStart} />
            <Label>Hours off</Label>
            <Chips options={DURATIONS} value={minutes} onChange={setMinutes} />
          </>
        ) : (
          <>
            <Row>
              <DateButton label="From" value={startDate} onChange={changeStart} />
              <DateButton label="To" value={endDate} onChange={setEndDate} minimumDate={startDate} />
            </Row>
            <Muted>
              {days} work day{days === 1 ? '' : 's'} · {formatDuration(offMinutes(item, settings))} of normal hours. Weekends and public holidays are not counted.
            </Muted>
          </>
        )}
      </Card>

      <Card>
        <Field label="Note (optional)" value={note} onChangeText={setNote} placeholder="e.g. Approved by manager" autoCapitalize="sentences" multiline />
      </Card>

      {existing ? <Button title="Delete" icon="trash-can-outline" kind="danger" onPress={remove} /> : null}
    </Screen>
  );
}
