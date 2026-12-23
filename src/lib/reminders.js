// A one-off "clock out" reminder for today, scheduled when she clocks in and
// cancelled when she clocks out, so it only ever fires when she forgot.
import * as Notifications from 'expo-notifications';
import { timeToDate } from './time';

const CHANNEL = 'reminders';
const ID = 'clock-out-reminder';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

let channelReady = false;
async function ensureChannel() {
  if (channelReady) return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Clock-out reminders',
    importance: 6, // AndroidImportance.HIGH
  });
  channelReady = true;
}

export async function requestReminderPermission() {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

export async function scheduleClockOutReminder(reminder) {
  await cancelClockOutReminder();
  if (!reminder?.enabled) return;
  const when = timeToDate(reminder.time);
  if (when <= new Date()) return;
  try {
    await ensureChannel();
    const perm = await Notifications.getPermissionsAsync();
    if (!perm.granted) return;
    await Notifications.scheduleNotificationAsync({
      identifier: ID,
      content: { title: 'Still at work?', body: "You haven't clocked out yet today. Tap to log your end time." },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId: CHANNEL },
    });
  } catch {
    // Reminders are a convenience; never block logging hours.
  }
}

/** Schedule or cancel today's reminder to match today's entry and the current settings. */
export async function syncTodayReminder(todayEntry, reminder) {
  if (todayEntry?.start && !todayEntry?.end) await scheduleClockOutReminder(reminder);
  else await cancelClockOutReminder();
}

export async function cancelClockOutReminder() {
  try {
    await Notifications.cancelScheduledNotificationAsync(ID);
  } catch {
    // nothing scheduled
  }
}
