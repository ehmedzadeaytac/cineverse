import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  message: string;
  retryLabel: string;
  onRetry: () => void;
};

export function ErrorView({ message, retryLabel, onRetry }: Props) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Ionicons name="cloud-offline-outline" size={56} color={colors.muted} />
      <Text style={[styles.message, { color: colors.text }]}>{message}</Text>

      <Pressable
        onPress={onRetry}
        style={[styles.button, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.buttonText}>{retryLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 24,
  },
  message: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  button: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
});