import { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, spacing } from '../theme';
import { Button, Card, Chips, Field, Label, Muted, Row, Screen, TimeButton } from '../ui';
import { useStore } from '../store';
import { addDays, dateKey } from '../lib/time';

export default function Welcome() {
  const { settings, saveSettings } = useStore();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState(settings.profile);
  const [start, setStart] = useState(settings.schedule[1].start);
  const [end, setEnd] = useState(settings.schedule[1].end);
  const [breakMinutes, setBreak] = useState(settings.breakMinutes);
  const [estimate, setEstimate] = useState('');
  const set = (k) => (v) => setProfile((p) => ({ ...p, [k]: v }));

  async function finish() {
    const schedule = {};
    for (const d of [1, 2, 3, 4, 5]) schedule[d] = { start, end, work: true };
    const hours = parseFloat(estimate.replace(',', '.'));
    const broughtForward = { ...settings.broughtForward, upTo: addDays(dateKey(), -1) };
    if (Number.isFinite(hours) && hours > 0) broughtForward.weekday = Math.round(hours * 60);
    await saveSettings({ ...settings, profile: { ...profile, name: profile.name.trim() }, schedule, breakMinutes, broughtForward });
    router.replace('/today');
  }

  return (
    <Screen
      footer={<Button title="Get started" icon="arrow-right" onPress={finish} disabled={!profile.name.trim()} />}
    >
      <StatusBar style="dark" />
      <View style={{ paddingTop: insets.top + spacing.lg, alignItems: 'center', gap: spacing.sm }}>
        <View style={{ width: 72, height: 72, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
          <MaterialCommunityIcons name="clock-plus-outline" size={40} color="#fff" />
        </View>
        <Text style={{ fontFamily: fonts.heavy, fontSize: 26, color: colors.text }}>Overtime Log</Text>
        <Muted style={{ textAlign: 'center' }}>A simple record of the extra hours you put in. Your details appear on your reports.</Muted>
      </View>

      <Card>
        <Label>Your details</Label>
        <Field label="Full name" value={profile.name} onChangeText={set('name')} placeholder="Name and surname" autoCapitalize="words" autoComplete="name" />
        <Field label="Phone" value={profile.phone} onChangeText={set('phone')} placeholder="Mobile number" keyboardType="phone-pad" autoComplete="tel" />
        <Field label="Email" value={profile.email} onChangeText={set('email')} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
        <Field label="Company name" value={profile.employer} onChangeText={set('employer')} placeholder="Shown on your reports" autoCapitalize="words" />
      </Card>

      <Card>
        <Label>Normal working hours (Mon–Fri)</Label>
        <Row>
          <TimeButton label="Start" value={start} onChange={setStart} />
          <TimeButton label="End" value={end} onChange={setEnd} />
        </Row>
        <Muted>Unpaid lunch break</Muted>
        <Chips options={[0, 15, 30, 45, 60].map((m) => ({ value: m, label: m ? `${m} min` : 'None' }))} value={breakMinutes} onChange={setBreak} />
        <Muted>You can set different hours for each day later in Settings.</Muted>
      </Card>

      <Card>
        <Label>Overtime from before (optional)</Label>
        <Field value={estimate} onChangeText={setEstimate} placeholder="Estimated hours, e.g. 40" keyboardType="decimal-pad" />
        <Muted>A rough total is fine. You can correct it, or split it into weekday and weekend hours, under Settings → Brought forward.</Muted>
      </Card>
    </Screen>
  );
}
