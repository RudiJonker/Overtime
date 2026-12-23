import { useMemo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, fonts, spacing } from '../../theme';
import { Badge, Button, Card, Label, Muted, Row, Screen, Stat } from '../../ui';
import { useStore } from '../../store';
import { computeRange, dataBounds, offMinutes, TIME_OFF_TYPES, workDays } from '../../lib/calc';
import { dateKey, formatDate, formatDuration, yearRange } from '../../lib/time';

export default function TimeOff() {
  const store = useStore();
  const { timeOff, settings } = store;
  const year = useMemo(() => {
    const [s, e] = yearRange(dateKey());
    return computeRange(s, e, store).totals;
  }, [store]);
  const all = useMemo(() => {
    const [s, e] = dataBounds(store) ?? [dateKey(), dateKey()];
    return computeRange(s, e, store, { includeBroughtForward: true }).totals;
  }, [store]);

  return (
    <Screen inTabs footer={<Button title="Add time off" icon="plus" onPress={() => router.push('/time-off/edit')} />}>
      <Row>
        <Stat label="Lieu taken this year" value={formatDuration(year.lieu)} color={colors.leave} tint={colors.leaveLight} />
        <Stat label="Overtime balance" value={formatDuration(all.balance)} color={colors.positive} tint={colors.positiveLight} />
      </Row>
      <Muted>
        Time off in lieu is taken from your overtime balance. Leave, sick days and other time off only mean no hours are expected that day.
      </Muted>

      {timeOff.length ? (
        <Card style={{ padding: 0, gap: 0 }}>
          {timeOff.map((t, i) => {
            const type = TIME_OFF_TYPES[t.type] ?? TIME_OFF_TYPES.other;
            const days = workDays(t, settings);
            const range = t.startDate === t.endDate ? formatDate(t.startDate) : `${formatDate(t.startDate)} – ${formatDate(t.endDate)}`;
            const amount = t.minutes != null ? `${formatDuration(t.minutes)} (part day)` : `${days} work day${days === 1 ? '' : 's'} · ${formatDuration(offMinutes(t, settings))}`;
            return (
              <Pressable
                key={t.id}
                onPress={() => router.push({ pathname: '/time-off/edit', params: { id: String(t.id) } })}
                style={({ pressed }) => [
                  { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.md },
                  i > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                  pressed && { backgroundColor: colors.surfaceMuted },
                ]}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Badge text={type.label} color={type.reducesBalance ? colors.leave : colors.primary} tint={type.reducesBalance ? colors.leaveLight : colors.primaryLight} />
                  <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.text }}>{range}</Text>
                  <Muted>{amount}</Muted>
                  {t.note ? <Muted style={{ fontStyle: 'italic' }}>{t.note}</Muted> : null}
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={colors.muted} />
              </Pressable>
            );
          })}
        </Card>
      ) : (
        <Card style={{ alignItems: 'center', paddingVertical: spacing.xxl }}>
          <MaterialCommunityIcons name="beach" size={40} color={colors.muted} />
          <Label>No time off recorded</Label>
        </Card>
      )}
    </Screen>
  );
}
