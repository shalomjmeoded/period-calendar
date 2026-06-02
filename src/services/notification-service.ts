import Constants from "expo-constants";
import { Platform } from "react-native";
import { listReminders, type ReminderRow } from "@/db/repositories/reminder-repository";

type NotificationsModule = typeof import("expo-notifications");

let notificationsModule: NotificationsModule | null | undefined;
let handlerConfigured = false;

/** Push/local scheduling is not available in Expo Go (SDK 53+). */
export function areNotificationsSupported(): boolean {
  if (Platform.OS === "web") return false;
  return Constants.executionEnvironment !== "storeClient";
}

async function getNotifications(): Promise<NotificationsModule | null> {
  if (!areNotificationsSupported()) return null;
  if (notificationsModule !== undefined) return notificationsModule;

  try {
    notificationsModule = await import("expo-notifications");
    if (!handlerConfigured) {
      notificationsModule.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: false,
          shouldSetBadge: false,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });
      handlerConfigured = true;
    }
    return notificationsModule;
  } catch {
    notificationsModule = null;
    return null;
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  const Notifications = await getNotifications();
  if (!Notifications) return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

async function scheduleReminder(Notifications: NotificationsModule, row: ReminderRow): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: row.title,
      body: row.body,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: row.hour,
      minute: row.minute,
    },
  });
}

export async function cancelAllScheduledNotifications(): Promise<void> {
  const Notifications = await getNotifications();
  if (!Notifications) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function rescheduleAllReminders(notificationsEnabled: boolean): Promise<void> {
  await cancelAllScheduledNotifications();
  if (!notificationsEnabled) return;

  const Notifications = await getNotifications();
  if (!Notifications) return;

  const granted = await requestNotificationPermission();
  if (!granted) return;

  const reminders = await listReminders();
  for (const reminder of reminders) {
    if (reminder.is_enabled) {
      await scheduleReminder(Notifications, reminder);
    }
  }
}
