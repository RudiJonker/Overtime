import { useState } from 'react';
import { Alert, Switch, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { colors, fonts, spacing } from '../../theme';
import { Button, Card, Chips, Divider, Field, Label, Muted, Screen, TimeButton } from '../../ui';
import { useStore } from '../../store';
import { dateKey, DAY_NAMES, formatDuration, spanMinutes } from '../../lib/time';
import { requestReminderPermission, syncTodayReminder } from '../../lib/reminders';
import { pickBackup, shareBackup } from '../../lib/backup';
import BroughtForward from '../../components/BroughtForward';

function Toggle({ title, sub, value, onValueChange }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.bold, fontSize: 15, color: colors.text }}>{title}</Text>
        {sub ? <Muted>{sub}</Muted> : null}
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: colors.primary, false: '#C9D1DB' }} thumbColor="#fff" />
    </View>
  );
}

export default function Settings() {
  const { settings, entries, saveSettings, exportData, importData } = useStore();
  const [profile, setProfile] = useState(settings.profile);
  const dirty = JSON.stringify(profile) !== JSON.stringify(settings.profile);
  const set = (k) => (v) => setProfile((p) => ({ ...p, [k]: v }));

  const update = (patch) => saveSettings({ ...settings, ...patch });
  const setDay = (d, patch) => update({ schedule: { ...settings.schedule, [d]: { ...settings.schedule[d], ...patch } } });

  function copyMonday() {
    const mon = settings.schedule[1];
    const schedule = {};
    for (const d of [1, 2, 3, 4, 5]) schedule[d] = { ...mon };
    update({ schedule });
  }

  // Saving the reminder also (re)schedules today's, if she is clocked in but not out.
  function setReminder(reminder) {
    update({ reminder });
    syncTodayReminder(entries[dateKey()], reminder);
  }

  async function toggleReminder(enabled) {
    if (enabled) {
      const ok = await requestReminderPermission();
      if (!ok) {
        Alert.alert('Notifications are off', 'Allow notifications for Overtime Log in your phone settings to get reminders.');
        return;
      }
    }
    setReminder({ ...settings.reminder, enabled });
  }

  async function backup() {
    try {
      await shareBackup(exportData());
    } catch (e) {
      Alert.alert('Backup failed', e.message);
    }
  }

  async function restore() {
    try {
      const data = await pickBackup();
      if (!data) return;
      const count = data.entries?.length ?? 0;
      Alert.alert('Restore this backup?', `It has ${count} logged day${count === 1 ? '' : 's'}. Everything in the app now will be replaced.`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restore',
          style: 'destructive',
          onPress: async () => {
            try {
              await importData(data);
              setProfile(data.settings?.profile ?? settings.profile);
              Alert.alert('Restored', 'Your backup has been restored.');
            } catch (e) {
              Alert.alert('Restore failed', e.message);
            }
          },
        },
      ]);
    } catch (e) {
      Alert.alert('Restore failed', e.message);
    }
  }

  return (
    <Screen inTabs>
      <Card>
        <Label>Your details</Label>
        <Field label="Full name" value={profile.name} onChangeText={set('name')} autoCapitalize="words" />
        <Field label="Phone" value={profile.phone} onChangeText={set('phone')} keyboardType="phone-pad" />
        <Field label="Email" value={profile.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" />
        <Field label="Company name (shown on reports)" value={profile.employer} onChangeText={set('employer')} placeholder="Company name" autoCapitalize="words" />
        {dirty ? <Button title="Save details" icon="check" disabled={!profile.name.trim()} onPress={() => update({ profile: { ...profile, name: profile.name.trim() } })} /> : null}
      </Card>

      <Card>
        <Label>Normal working hours</Label>
        {[1, 2, 3, 4, 5].map((d, i) => {
          const day = settings.schedule[d];
          const mins = Math.max(0, (spanMinutes(day.start, day.end) ?? 0) - settings.breakMinutes);
          return (
            <View key={d} style={{ gap: spacing.sm }}>
              {i > 0 ? <Divider /> : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: fonts.bold, fontSize: 16, color: colors.text }}>{DAY_NAMES[d]}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <Muted>{day.work ? formatDuration(mins) : 'Day off'}</Muted>
                  <Switch value={day.work} onValueChange={(work) => setDay(d, { work })} trackColor={{ true: colors.primary, false: '#C9D1DB' }} thumbColor="#fff" />
                </View>
              </View>
              {day.work ? (
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <TimeButton label="Start" value={day.start} onChange={(start) => setDay(d, { start })} />
                  <TimeButton label="End" value={day.end} onChange={(end) => setDay(d, { end })} />
                </View>
              ) : null}
            </View>
          );
        })}
        <Button title="Copy Monday to all weekdays" icon="content-copy" kind="secondary" size="sm" onPress={copyMonday} />
        <Divider />
        <Muted>Unpaid lunch break (deducted from normal hours, and the default for each day you log)</Muted>
        <Chips options={[0, 15, 30, 45, 60].map((m) => ({ value: m, label: m ? `${m} min` : 'None' }))} value={settings.breakMinutes} onChange={(breakMinutes) => update({ breakMinutes })} />
      </Card>

      <BroughtForward key={JSON.stringify(settings.broughtForward)} />

      <Card>
        <Toggle
          title="South African public holidays"
          sub="Mark them on the calendar and count every hour worked on them as overtime."
          value={settings.holidays}
          onValueChange={(holidays) => update({ holidays })}
        />
        <Divider />
        <Toggle
          title="Clock-out reminder"
          sub="If you clocked in but not out, get a reminder at this time."
          value={settings.reminder.enabled}
          onValueChange={toggleReminder}
        />
        {settings.reminder.enabled ? (
          <TimeButton label="Remind me at" value={settings.reminder.time} onChange={(time) => setReminder({ ...settings.reminder, time })} />
        ) : null}
      </Card>

      <Card>
        <Label>Backup</Label>
        <Muted>Your records are stored only on this phone. Save a backup now and then, for example to Google Drive or by email to yourself.</Muted>
        <Button title="Save a backup" icon="cloud-upload-outline" onPress={backup} />
        <Button title="Restore from backup" icon="cloud-download-outline" kind="secondary" onPress={restore} />
      </Card>

      <Button title="Help & user guide" icon="help-circle-outline" kind="secondary" onPress={() => router.push('/help')} />

      <Muted style={{ textAlign: 'center' }}>Overtime Log {Constants.expoConfig?.version}</Muted>
    </Screen>
  );
}
