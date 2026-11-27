import { getMovieDetails } from "@/api/movieDetails";
import { BACKDROP_BASE_URL, IMAGE_BASE_URL } from "@/api/tmdb";
import { ErrorView } from "@/components/ErrorView";
import { StarRating } from "@/components/StarRating";
import { useLanguage } from "@/context/LanguageContext";
import { useLibrary } from "@/context/LibraryContext";
import { useTheme } from "@/context/ThemeContext";
import type { MovieDetails } from "@/types/movieDetails";
import { getTmdbLocale } from "@/utils/tmdbLocale";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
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

type ActionButtonProps = {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  active: boolean;
  onPress: () => void;
};


function ActionButton({ label, icon, active, onPress }: ActionButtonProps) {
  const { colors } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, {
        toValue: 1.12,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    onPress();
  };

  return (
    <Animated.View style={{ flex: 1, transform: [{ scale }] }}>
      <Pressable
        onPress={handlePress}
        style={[
          styles.actionButton,
          {
            backgroundColor: active ? colors.primary : colors.surface,
            borderColor: active ? colors.primary : colors.border,
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={20}
          color={active ? "#FFFFFF" : colors.text}
        />
        <Text
          numberOfLines={1}
          style={{
            color: active ? "#FFFFFF" : colors.text,
            fontWeight: "700",
            marginLeft: 6,
            fontSize: 13,
          }}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export default function MovieDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const { width, height } = useWindowDimensions();
  const { myReviews, isInWatchlist, isWatched, toggleWatchlist, toggleWatched } =
    useLibrary();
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

  const summary = {
    id: movie.id,
    title: movie.title,
    poster_path: movie.poster_path,
    vote_average: movie.vote_average,
  };
  const genreNames = movie.genres.map((genre) => genre.name);
  const myReview = myReviews.find((review) => review.movieId === movie.id);

  const showNetworkError = () => Alert.alert(t("error"), t("networkError"));

  const onToggleWatchlist = () => {
    toggleWatchlist(summary, genreNames).catch(showNetworkError);
  };

  const onToggleWatched = () => {
    toggleWatched(summary, genreNames).catch(showNetworkError);
  };

  const openTrailer = () => {
    if (!trailer) return;
    Linking.openURL(`https://www.youtube.com/watch?v=${trailer.key}`).catch(
      (e) => console.warn("Could not open trailer", e),
    );
  };

  const openReviews = () => {
    router.push({
      pathname: "/reviews/[movieId]",
      params: {
        movieId: String(movie.id),
        title: movie.title,
        poster: movie.poster_path ?? "",
      },
    });
  };

  const backdropHeight = isLandscape ? 200 : 230;
  const posterWidth = isLandscape ? 130 : 110;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
     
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

      <View style={[styles.section, styles.actionRow]}>
        <ActionButton
          label={
            isInWatchlist(movie.id) ? t("inWatchlist") : t("addToWatchlist")
          }
          icon={isInWatchlist(movie.id) ? "bookmark" : "bookmark-outline"}
          active={isInWatchlist(movie.id)}
          onPress={onToggleWatchlist}
        />
        <ActionButton
          label={isWatched(movie.id) ? t("watchedDone") : t("markWatched")}
          icon={
            isWatched(movie.id)
              ? "checkmark-circle"
              : "checkmark-circle-outline"
          }
          active={isWatched(movie.id)}
          onPress={onToggleWatched}
        />
      </View>

      <View style={[styles.section, { marginTop: 12 }]}>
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

      <View style={[styles.section, { marginTop: 12 }]}>
        <Pressable
          onPress={openReviews}
          style={[
            styles.reviewsButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="chatbubbles-outline" size={22} color={colors.text} />

          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={{ color: colors.text, fontWeight: "700" }}>
              {t("reviews")}
            </Text>

            {myReview ? (
              <View style={{ marginTop: 4 }}>
                <StarRating value={myReview.rating} size={14} />
              </View>
            ) : (
              <Text style={{ color: colors.muted, marginTop: 2, fontSize: 13 }}>
                {t("writeReview")}
              </Text>
            )}
          </View>

          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
      </View>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t("overview")}
        </Text>
        <Text style={{ color: colors.muted, lineHeight: 22 }}>
          {movie.overview || t("noOverview")}
        </Text>
      </View>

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
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  trailerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  reviewsButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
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
