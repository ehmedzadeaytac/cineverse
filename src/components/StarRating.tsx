import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";

type Props = {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
};

export function StarRating({ value, onChange, size = 24 }: Props) {
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: "row", gap: 4 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value;

        const icon = (
          <Ionicons
            name={filled ? "star" : "star-outline"}
            size={size}
            color={filled ? colors.star : colors.muted}
          />
        );

        if (!onChange) {
          return <View key={n}>{icon}</View>;
        }

        return (
          <Pressable key={n} onPress={() => onChange(n)} hitSlop={6}>
            {icon}
          </Pressable>
        );
      })}
    </View>
  );
}
