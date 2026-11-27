import { IMAGE_BASE_URL } from "@/api/tmdb";
import { useTheme } from "@/context/ThemeContext";
import type { Movie } from "@/types/movie";
import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  movie: Movie;
  width: number;
  onPress: () => void;
};

export function MovieCard({ movie, width, onPress }: Props) {
  const { colors } = useTheme();
  const posterStyle = {
    width,
    height: width * 1.5,
    borderRadius: 12,
    backgroundColor: colors.surface,
  };

  return (
    <Pressable onPress={onPress} style={{ width }}>
      {movie.poster_path ? (
        <Image
          source={{ uri: IMAGE_BASE_URL + movie.poster_path }}
          style={posterStyle}
        />
      ) : (
        <View style={[posterStyle, styles.noPoster]}>
          <Ionicons name="film-outline" size={32} color={colors.muted} />
        </View>
      )}

      <Text numberOfLines={2} style={[styles.title, { color: colors.text }]}>
        {movie.title}
      </Text>

      <View style={styles.ratingRow}>
        <Ionicons name="star" size={13} color={colors.star} />
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          {movie.vote_average.toFixed(1)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  noPoster: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "600",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
});