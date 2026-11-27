import { FormInput } from "@/components/FormInput";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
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

type Errors = {
  name?: string;
  email?: string;
  password?: string;
  confirm?: string;
};

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { signUp } = useAuth();
  const insets = useSafeAreaInsets();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const validate = () => {
    const newErrors: Errors = {};

    if (!name.trim()) newErrors.name = t("fieldRequired");

    if (!email.trim()) newErrors.email = t("fieldRequired");
    else if (!EMAIL_REGEX.test(email.trim())) newErrors.email = t("invalidEmail");

    if (!password) newErrors.password = t("fieldRequired");
    else if (password.length < 6) newErrors.password = t("passwordMin");

    if (confirm !== password) newErrors.confirm = t("passwordsNotMatch");

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (busy || !validate()) return;

    setBusy(true);

    try {
      await signUp(name, email, password);
    } catch (error: any) {
      if (error?.message === "EMAIL_TAKEN") {
        setErrors((prev) => ({ ...prev, email: t("emailTaken") }));
      } else {
        console.error(error);
        Alert.alert(t("register"), t("networkError"));
      }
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
          <Text style={[styles.brand, { color: colors.primary }]}>
            {t("appName")}
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            {t("registerSubtitle")}
          </Text>

          <FormInput
            label={t("name")}
            value={name}
            onChangeText={setName}
            error={errors.name}
          />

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

          <FormInput
            label={t("confirmPassword")}
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
            placeholder="••••••"
            error={errors.confirm}
          />

          <Pressable
            onPress={handleRegister}
            disabled={busy}
            style={[
              styles.button,
              { backgroundColor: colors.primary, opacity: busy ? 0.7 : 1 },
            ]}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>{t("register")}</Text>
            )}
          </Pressable>

          <View style={styles.footer}>
            <Text style={{ color: colors.muted }}>{t("haveAccount")} </Text>
            <Pressable onPress={() => router.back()}>
              <Text style={{ color: colors.primary, fontWeight: "700" }}>
                {t("login")}
              </Text>
            </Pressable>
          </View>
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
});