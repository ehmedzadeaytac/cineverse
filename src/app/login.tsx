import { FormInput } from "@/components/FormInput";
import { useAuth } from "@/context/AuthContext";
import { LANGUAGES, useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export default function LoginScreen() {
  const { colors } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { signIn } = useAuth();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) newErrors.email = t("fieldRequired");
    else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = t("invalidEmail");

    if (!password) newErrors.password = t("fieldRequired");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (busy || !validate()) return;

    setBusy(true);

    try {
      const ok = await signIn(email, password);

      if (!ok) {
        Alert.alert(t("login"), t("invalidCredentials"));
      }
    } catch (error) {
      console.error(error);
      Alert.alert(t("login"), t("networkError"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.box}>
          <View style={styles.languageRow}>
            {LANGUAGES.map((item) => (
              <Pressable
                key={item.code}
                onPress={() => setLanguage(item.code)}
                style={[
                  styles.chip,
                  {
                    backgroundColor:
                      language === item.code ? colors.primary : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: language === item.code ? "#FFFFFF" : colors.text,
                    fontSize: 12,
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.brand, { color: colors.primary }]}>
            {t("appName")}
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {t("loginSubtitle")}
          </Text>

          <FormInput
            label={t("email")}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="name@example.com"
            error={errors.email}
          />

          <FormInput
            label={t("password")}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••"
            error={errors.password}
          />

          <Pressable
            onPress={handleLogin}
            disabled={busy}
            style={[
              styles.button,
              { backgroundColor: colors.primary, opacity: busy ? 0.7 : 1 },
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>{t("login")}</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={{ color: colors.muted }}>{t("noAccount")} </Text>
            <Pressable onPress={() => router.push("/register")}>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                {t("register")}
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.hint, { color: colors.muted }]}>
            {t("demoHint")}
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  box: {
    width: "100%",
    maxWidth: 420,
  },
  languageRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 28,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  brand: {
    fontSize: 40,
    fontWeight: "800",
    textAlign: "center",
  },
  subtitle: {
    textAlign: "center",
    marginTop: 4,
    marginBottom: 28,
  },
  button: {
    marginTop: 18,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  hint: {
    textAlign: "center",
    marginTop: 14,
    fontSize: 12,
  },
});