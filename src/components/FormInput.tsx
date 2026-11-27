import { useTheme } from "@/context/ThemeContext";
import { StyleSheet, Text, TextInput, TextInputProps } from "react-native";

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export function FormInput({ label, error, style, ...rest }: Props) {
  const { colors } = useTheme();

  return (
    <>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>

      <TextInput
        placeholderTextColor={colors.muted}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            color: colors.text,
            borderColor: error ? colors.danger : colors.border,
          },
          style,
        ]}
        {...rest}
      />

      {error ? (
        <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 6,
  },
  error: {
    fontSize: 12,
    marginBottom: 6,
  },
});