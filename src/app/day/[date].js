import { Stack, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../ui';
import DayEditor from '../../components/DayEditor';
import { dateKey, formatDate } from '../../lib/time';

export default function DayScreen() {
  const { date } = useLocalSearchParams();
  const key = /^\d{4}-\d{2}-\d{2}$/.test(String(date)) ? String(date) : dateKey();
  return (
    <Screen>
      <Stack.Screen options={{ title: formatDate(key) }} />
      <DayEditor date={key} showClock={key === dateKey()} />
    </Screen>
  );
}
