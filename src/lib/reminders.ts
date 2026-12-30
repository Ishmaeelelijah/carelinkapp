import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Med } from '../screens/MedicationScreens';

// Show reminders even while the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

/** "09:00", "6:30 pm" and similar. Returns undefined if the time can't be read. */
export function parseTime(text: string) {
  const match = text.match(/^\s*(\d{1,2}):(\d{2})\s*(am|pm)?\s*$/i);
  if (!match) return undefined;
  let hour = Number(match[1]) % (match[3] ? 12 : 24);
  if (match[3]?.toLowerCase() === 'pm') hour += 12;
  const minute = Number(match[2]);
  return minute < 60 ? { hour, minute } : undefined;
}

async function allowed() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('medication', {
      name: 'Medication reminders', importance: Notifications.AndroidImportance.MAX,
    });
  }
  if ((await Notifications.getPermissionsAsync()).granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

const content = (m: Med) => ({ title: 'Medicine reminder', body: `${m.name} ${m.dose}, ${m.note}`, data: { medId: m.id } });

/** Replaces all scheduled reminders with one daily reminder per medicine. */
export async function syncReminders(meds: Med[]) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  // Weekly and as-needed medicines have no daily time, so they are left out
  const daily = meds.filter((m) => !/^(weekly|as needed)/i.test(m.note) && parseTime(m.time));
  if (!daily.length || !(await allowed())) return;
  for (const m of daily) {
    await Notifications.scheduleNotificationAsync({
      content: content(m),
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, ...parseTime(m.time)!, channelId: 'medication' },
    });
  }
}

/** One extra reminder at the next occurrence of a time such as "2:30 PM". */
export async function remindAt(med: Med, time: string) {
  const at = parseTime(time);
  if (!at || !(await allowed())) return false;
  const date = new Date();
  date.setHours(at.hour, at.minute, 0, 0);
  if (date <= new Date()) date.setDate(date.getDate() + 1);
  await Notifications.scheduleNotificationAsync({
    content: content(med),
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: 'medication' },
  });
  return true;
}
