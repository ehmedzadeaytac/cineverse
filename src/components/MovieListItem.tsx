import { IMAGE_BASE_URL } from "@/api/tmdb";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  title: string;
  posterPath: string | null;
  rating: number;
  subtitle?: string;
  onPress: () => void;
  children?: ReactNode;
};

export function MovieListItem({
  title,
  posterPath,
  rating,
  subtitle,
  onPress,
  children,
}: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      {posterPath ? (
        <Image
          source={{ uri: `${IMAGE_BASE_URL}${posterPath}` }}
          style={styles.poster}
          resizeMode="cover"
        />
      ) : (
        <View
          style={[styles.poster, { backgroundColor: colors.background }]}
        />
      )}

      <View style={styles.info}>
        <Text
          numberOfLines={2}
          style={[styles.title, { color: colors.text }]}
        >
          {title}
        </Text>

        {subtitle ? (
          <Text numberOfLines={1} style={{ color: colors.muted, marginTop: 4 }}>
            {subtitle}
          </Text>
        ) : null}

        {rating > 0 ? (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={colors.star} />
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              {rating.toFixed(1)}
            </Text>
          </View>
        ) : null}

        {children}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 12,
  },
  poster: {
    width: 70,
    height: 105,
    borderRadius: 8,
  },
  info: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },
});
