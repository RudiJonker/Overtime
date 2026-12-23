import { useEffect, useMemo, useState } from 'react';
import { AppState, Text } from 'react-native';
import { colors, fonts } from '../../theme';
import { Screen, Segmented } from '../../ui';
import { useStore } from '../../store';
import DayEditor from '../../components/DayEditor';
import TotalsCard from '../../components/TotalsCard';
import { computeRange, dataBounds } from '../../lib/calc';
import { dateKey, monthRange, weekRange, yearRange } from '../../lib/time';

const PERIODS = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
  { value: 'all', label: 'All' },
];

// Re-render when the app returns to the foreground on a new day.
function useToday() {
  const [today, setToday] = useState(dateKey());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setToday(dateKey());
    });
    return () => sub.remove();
  }, []);
  return today;
}

export default function Today() {
  const store = useStore();
  const today = useToday();
  const [period, setPeriod] = useState('week');

  const totals = useMemo(() => {
    let range;
    if (period === 'week') range = weekRange(today);
    else if (period === 'month') range = monthRange(today);
    else if (period === 'year') range = yearRange(today);
    else range = dataBounds(store) ?? [today, today];
    return computeRange(range[0], range[1], store, { includeBroughtForward: period === 'all' }).totals;
  }, [period, today, store]);

  const first = store.settings.profile.name.split(' ')[0];

  return (
    <Screen inTabs>
      <Text style={{ fontFamily: fonts.semi, fontSize: 15, color: colors.muted }}>Hi {first} 👋</Text>
      <DayEditor date={today} showClock />
      <TotalsCard totals={totals} title="Overtime summary">
        <Segmented options={PERIODS} value={period} onChange={setPeriod} />
      </TotalsCard>
    </Screen>
  );
}
