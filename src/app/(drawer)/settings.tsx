import { Placeholder } from "@/components/Placeholder";
import { useLanguage } from "@/context/LanguageContext";
import { useOnboarding } from "@/context/OnboardingContext";
import { useTheme } from "@/context/ThemeContext";
import { Pressable, Text } from "react-native";

export default function SettingsScreen() {
  const { t } = useLanguage();
  const { colors, toggleMode } = useTheme();
  const { resetOnboarding } = useOnboarding();

  return (
    <Placeholder title={t("settings")}>
      <Pressable
        onPress={toggleMode}
        style={{ backgroundColor: colors.primary, padding: 12, borderRadius: 10 }}
      >
        <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
          {t("changeTheme")}
        </Text>
      </Pressable>

      <Pressable
        onPress={resetOnboarding}
        style={{
          borderColor: colors.primary,
          borderWidth: 1,
          padding: 12,
          borderRadius: 10,
        }}
      >
        <Text style={{ color: colors.primary, fontWeight: "700" }}>
          Reset onboarding
        </Text>
      </Pressable>
    </Placeholder>
  );
}