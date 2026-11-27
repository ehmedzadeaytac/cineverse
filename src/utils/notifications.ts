import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

const CHANNEL_ID = "default";

let channelReady = false;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "android" && !channelReady) {
    try {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "CineVerse",
        importance: Notifications.AndroidImportance.DEFAULT,
      });
      channelReady = true;
    } catch (error) {
      console.warn("Could not create notification channel", error);
    }
  }

  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelReminder(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function scheduleDailyReminder(
  hour: number,
  title: string,
  body: string,
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute: 0,
      ...(channelReady ? { channelId: CHANNEL_ID } : {}),
    },
  });
}

export async function sendTestNotification(
  title: string,
  body: string,
): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 2,
      ...(channelReady ? { channelId: CHANNEL_ID } : {}),
    },
  });
}