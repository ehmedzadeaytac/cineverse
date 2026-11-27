import { BACKDROP_BASE_URL, IMAGE_BASE_URL } from "@/api/tmdb";
import { getMovieDetails } from "@/api/movieDetails";
import { ErrorView } from "@/components/ErrorView";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import type { MovieDetails } from "@/types/movieDetails";
import { getTmdbLocale } from "@/utils/tmdbLocale";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

export default function MovieDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const locale = getTmdbLocale(language);

  useEffect(() => {
    let mounted = true;

    setLoading(true);
    setError(false);

    getMovieDetails(Number(id), locale)
      .then((data) => {
        if (mounted) setMovie(data);
      })
      .catch(() => {
        if (mounted) setError(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id, locale, reloadKey]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !movie) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ErrorView
          message={t("error")}
          retryLabel={t("retry")}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      </View>
    );
  }

  const videos = movie.videos?.results ?? [];
  const trailer =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    videos.find((v) => v.site === "YouTube" && v.type === "Teaser");

  const cast = (movie.credits?.cast ?? []).slice(0, 15);
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "";

  const openTrailer = () => {
    if (!trailer) return;
    Linking.openURL(`https://www.youtube.com/watch?v=${trailer.key}`).catch(
      (e) => console.warn("Could not open trailer", e),
    );
  };

  const backdropHeight = isLandscape ? 200 : 230;
  const posterWidth = isLandscape ? 130 : 110;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* Arxa fon şəkli */}
      <View style={{ height: backdropHeight }}>
        {movie.backdrop_path ? (
          <Image
            source={{ uri: `${BACKDROP_BASE_URL}${movie.backdrop_path}` }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[StyleSheet.absoluteFill, { backgroundColor: colors.surface }]}
          />
        )}
        <LinearGradient
          colors={["transparent", colors.background]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Poster + əsas məlumat */}
      <View style={styles.headerRow}>
        {movie.poster_path ? (
          <Image
            source={{ uri: `${IMAGE_BASE_URL}${movie.poster_path}` }}
            style={[
              styles.poster,
              { width: posterWidth, height: posterWidth * 1.5 },
            ]}
            resizeMode="cover"
          />
        ) : (
          <View
            style={[
              styles.poster,
              {
                width: posterWidth,
                height: posterWidth * 1.5,
                backgroundColor: colors.surface,
              },
            ]}
          />
        )}

        <View style={styles.info}>
          <Text style={[styles.title, { color: colors.text }]}>
            {movie.title}
          </Text>

          <Text style={{ color: colors.muted, marginTop: 6 }}>
            {[
              year,
              movie.runtime ? `${movie.runtime} ${t("minutesShort")}` : "",
            ]
              .filter(Boolean)
              .join("  •  ")}
          </Text>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={18} color={colors.star} />
            <Text style={[styles.rating, { color: colors.text }]}>
              {movie.vote_average.toFixed(1)}
            </Text>
            <Text style={{ color: colors.muted }}> / 10</Text>
          </View>
        </View>
      </View>

      {/* Janrlar */}
      {movie.genres.length > 0 && (
        <View style={styles.genres}>
          {movie.genres.map((genre) => (
            <View
              key={genre.id}
              style={[
                styles.chip,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={{ color: colors.text, fontSize: 13 }}>
                {genre.name}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Trailer */}
      <View style={styles.section}>
        <Pressable
          onPress={openTrailer}
          disabled={!trailer}
          style={[
            styles.trailerButton,
            {
              backgroundColor: trailer ? colors.primary : colors.surface,
            },
          ]}
        >
          <Ionicons
            name="play-circle"
            size={22}
            color={trailer ? "#FFFFFF" : colors.muted}
          />
          <Text
            style={{
              color: trailer ? "#FFFFFF" : colors.muted,
              fontWeight: "700",
              marginLeft: 8,
            }}
          >
            {trailer ? t("watchTrailer") : t("noTrailer")}
          </Text>
        </Pressable>
      </View>

      {/* Təsvir */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t("overview")}
        </Text>
        <Text style={{ color: colors.muted, lineHeight: 22 }}>
          {movie.overview || t("noOverview")}
        </Text>
      </View>

      {/* Aktyorlar */}
      {cast.length > 0 && (
        <View style={{ marginTop: 24 }}>
          <Text
            style={[
              styles.sectionTitle,
              { color: colors.text, paddingHorizontal: 16 },
            ]}
          >
            {t("cast")}
          </Text>

          <FlatList
            horizontal
            data={cast}
            keyExtractor={(item) => String(item.id)}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 14 }}
            renderItem={({ item }) => (
              <View style={styles.castItem}>
                {item.profile_path ? (
                  <Image
                    source={{ uri: `${IMAGE_BASE_URL}${item.profile_path}` }}
                    style={styles.castPhoto}
                  />
                ) : (
                  <View
                    style={[
                      styles.castPhoto,
                      styles.castFallback,
                      { backgroundColor: colors.surface },
                    ]}
                  >
                    <Text style={{ color: colors.muted, fontSize: 24 }}>
                      {item.name.charAt(0)}
                    </Text>
                  </View>
                )}
                <Text
                  numberOfLines={2}
                  style={{
                    color: colors.text,
                    fontSize: 13,
                    fontWeight: "600",
                    textAlign: "center",
                    marginTop: 6,
                  }}
                >
                  {item.name}
                </Text>
                <Text
                  numberOfLines={2}
                  style={{
                    color: colors.muted,
                    fontSize: 12,
                    textAlign: "center",
                  }}
                >
                  {item.character}
                </Text>
              </View>
            )}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  headerRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: -60,
    gap: 16,
  },
  poster: {
    borderRadius: 12,
  },
  info: {
    flex: 1,
    justifyContent: "flex-end",
    paddingBottom: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  rating: {
    fontSize: 18,
    fontWeight: "800",
  },
  genres: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 10,
  },
  trailerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  castItem: {
    width: 90,
    alignItems: "center",
  },
  castPhoto: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  castFallback: {
    justifyContent: "center",
    alignItems: "center",
  },
});