import { useLanguage, type Language } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import {
  cancelReminder,
  ensureNotificationPermission,
  scheduleDailyReminder,
  sendTestNotification,
} from "@/utils/notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";

const NOTIF_KEY = "notif_settings";
const HOURS = [18, 20, 22];
const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: "az", label: "Azərbaycan" },
  { code: "en", label: "English" },
  { code: "ru", label: "Русский" },
];

type NotifSettings = {
  enabled: boolean;
  hour: number;
};

type OptionChipProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function OptionChip({ label, active, onPress }: OptionChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.background,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <Text
        style={{
          color: active ? "#FFFFFF" : colors.text,
          fontWeight: "600",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { colors, isDark, toggleMode } = useTheme();
  const { t, language, setLanguage } = useLanguage();

  const [notif, setNotif] = useState<NotifSettings>({
    enabled: false,
    hour: 20,
  });

  useEffect(() => {
    AsyncStorage.getItem(NOTIF_KEY)
      .then((raw) => {
        if (raw) setNotif(JSON.parse(raw) as NotifSettings);
      })
      .catch(() => {});
  }, []);

  const saveNotif = (next: NotifSettings) => {
    setNotif(next);
    AsyncStorage.setItem(NOTIF_KEY, JSON.stringify(next)).catch(() => {});
  };

  const toggleReminder = async (value: boolean) => {
    try {
      if (value) {
        const granted = await ensureNotificationPermission();

        if (!granted) {
          Alert.alert(t("error"), t("notificationsDenied"));
          return;
        }

        await scheduleDailyReminder(
          notif.hour,
          t("reminderTitle"),
          t("reminderBody"),
        );
      } else {
        await cancelReminder();
      }

      saveNotif({ ...notif, enabled: value });
    } catch {
      Alert.alert(t("error"), t("notificationsFailed"));
    }
  };

  const changeHour = async (hour: number) => {
    try {
      if (notif.enabled) {
        await scheduleDailyReminder(hour, t("reminderTitle"), t("reminderBody"));
      }

      saveNotif({ ...notif, hour });
    } catch {
      Alert.alert(t("error"), t("notificationsFailed"));
    }
  };

    const testNotification = async () => {
    try {
      const granted = await ensureNotificationPermission();

      if (!granted) {
        Alert.alert(t("error"), t("notificationsDenied"));
        return;
      }

      await sendTestNotification(t("reminderTitle"), t("testNotificationBody"));
    } catch (e) {
      console.warn("Notification error", e);
      Alert.alert(t("error"), String(e));
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      
      <Text style={[styles.sectionTitle, { color: colors.muted }]}>
        {t("appearance")}
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {t("darkMode")}
          </Text>
          <Switch
            value={isDark}
            onValueChange={toggleMode}
            trackColor={{ true: colors.primary }}
          />
        </View>
      </View>

      {/* Dil */}
      <Text style={[styles.sectionTitle, { color: colors.muted }]}>
        {t("language")}
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.chipRow}>
          {LANGUAGE_OPTIONS.map((option) => (
            <OptionChip
              key={option.code}
              label={option.label}
              active={language === option.code}
              onPress={() => setLanguage(option.code)}
            />
          ))}
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: colors.muted }]}>
        {t("notifications")}
      </Text>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.row}>
          <Text style={[styles.rowLabel, { color: colors.text }]}>
            {t("dailyReminder")}
          </Text>
          <Switch
            value={notif.enabled}
            onValueChange={toggleReminder}
            trackColor={{ true: colors.primary }}
          />
        </View>

        <Text style={{ color: colors.muted, marginTop: 16, marginBottom: 8 }}>
          {t("reminderTime")}
        </Text>

        <View style={styles.chipRow}>
          {HOURS.map((hour) => (
            <OptionChip
              key={hour}
              label={`${hour}:00`}
              active={notif.hour === hour}
              onPress={() => changeHour(hour)}
            />
          ))}
        </View>

        <Pressable
          onPress={testNotification}
          style={[styles.testButton, { borderColor: colors.primary }]}
        >
          <Text style={{ color: colors.primary, fontWeight: "700" }}>
            {t("testNotification")}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 48,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rowLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
    borderWidth: 1,
  },
  testButton: {
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
});
