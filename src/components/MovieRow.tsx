import { useTheme } from "@/context/ThemeContext";
import type { Movie } from "@/types/movie";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { MovieCard } from "./MovieCard";

type Props = {
  title: string;
  movies: Movie[];
  onMoviePress: (movie: Movie) => void;
  loadingMore?: boolean;
  onEndReached?: () => void;
  actionLabel?: string;
  onActionPress?: () => void;
};

export function MovieRow({
  title,
  movies,
  onMoviePress,
  loadingMore = false,
  onEndReached,
  actionLabel,
  onActionPress,
}: Props) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();

  const cardWidth = width > height ? 150 : 130;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

        {actionLabel && onActionPress ? (
          <Pressable onPress={onActionPress}>
            <Text style={{ color: colors.primary, fontWeight: "600" }}>
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        horizontal
        data={movies}
        keyExtractor={(item) => String(item.id)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
        onEndReached={onEndReached}
        onEndReachedThreshold={0.5}
        renderItem={({ item }) => (
          <MovieCard
            movie={item}
            width={cardWidth}
            onPress={() => onMoviePress(item)}
          />
        )}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator color={colors.primary} style={styles.loader} />
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
  },
  list: {
    paddingHorizontal: 16,
    gap: 12,
  },
  loader: {
    marginHorizontal: 16,
    alignSelf: "center",
  },
});