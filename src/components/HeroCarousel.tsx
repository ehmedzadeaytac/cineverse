import { BACKDROP_BASE_URL, IMAGE_BASE_URL } from "@/api/tmdb";
import { useTheme } from "@/context/ThemeContext";
import type { Movie } from "@/types/movie";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

type Props = {
  label: string;
  movies: Movie[];
  onMoviePress: (movie: Movie) => void;
};

export function HeroCarousel({ label, movies, onMoviePress }: Props) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const [index, setIndex] = useState(0);

  const items = movies.slice(0, 6);
  const heroHeight = Math.min(width * 0.62, height * 0.7);
  const safeIndex = Math.min(index, items.length - 1);

  return (
    <View style={{ height: heroHeight }}>
      <FlatList
        key={width}
        data={items}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => String(item.id)}
        initialScrollIndex={safeIndex}
        getItemLayout={(_, i) => ({
          length: width,
          offset: width * i,
          index: i,
        })}
        onMomentumScrollEnd={(e) =>
          setIndex(Math.round(e.nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item }) => {
          const path = item.backdrop_path ?? item.poster_path;
          const base = item.backdrop_path ? BACKDROP_BASE_URL : IMAGE_BASE_URL;

          return (
            <Pressable
              onPress={() => onMoviePress(item)}
              style={{ width, height: heroHeight }}
            >
              {path ? (
                <Image
                  source={{ uri: base + path }}
                  style={StyleSheet.absoluteFill}
                  resizeMode="cover"
                />
              ) : (
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: colors.surface },
                  ]}
                />
              )}

              <LinearGradient
                colors={["transparent", "rgba(11,11,19,0.95)"]}
                style={styles.gradient}
              />

              <View style={styles.info}>
                <Text style={[styles.label, { color: colors.primary }]}>
                  {label}
                </Text>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color={colors.star} />
                  <Text style={styles.rating}>
                    {item.vote_average.toFixed(1)}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        }}
      />

      <View style={styles.dots}>
        {items.map((item, i) => (
          <View
            key={item.id}
            style={[
              styles.dot,
              {
                width: i === safeIndex ? 20 : 6,
                backgroundColor:
                  i === safeIndex ? colors.primary : "rgba(255,255,255,0.5)",
              },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  gradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "65%",
  },
  info: {
    position: "absolute",
    left: 16,
    right: 80,
    bottom: 18,
    gap: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "800",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rating: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  dots: {
    position: "absolute",
    right: 16,
    bottom: 22,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
});