import {
  getPopularMovies,
  getTopRatedMovies,
  getTrendingMovies,
} from "@/api/tmdb";
import { ErrorView } from "@/components/ErrorView";
import { HeroCarousel } from "@/components/HeroCarousel";
import { MovieRow } from "@/components/MovieRow";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import {
  clearRecentMovies,
  getRecentMovies,
  subscribeRecent,
} from "@/database/recentRepository";
import { usePaginatedMovies } from "@/hooks/usePaginatedMovies";
import type { Movie } from "@/types/movie";
import { openMovieDetails } from "@/utils/openMovie";
import { getTmdbLocale } from "@/utils/tmdbLocale";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const locale = getTmdbLocale(language);

  const fetchTrending = useCallback(
    (page: number) => getTrendingMovies(page, locale),
    [locale],
  );
  const fetchPopular = useCallback(
    (page: number) => getPopularMovies(page, locale),
    [locale],
  );
  const fetchTopRated = useCallback(
    (page: number) => getTopRatedMovies(page, locale),
    [locale],
  );

  const trending = usePaginatedMovies(fetchTrending);
  const popular = usePaginatedMovies(fetchPopular);
  const topRated = usePaginatedMovies(fetchTopRated);

  const sections = [trending, popular, topRated];

  const [refreshing, setRefreshing] = useState(false);
  const [recent, setRecent] = useState<Movie[]>([]);

  // İlk açılışda oxu, sonra cədvəl dəyişəndə (film açılanda, təmizlənəndə) yenidən oxu
  useEffect(() => {
    if (!user) {
      setRecent([]);
      return;
    }

    let active = true;

    const load = () => {
      getRecentMovies(user.id)
        .then((data) => {
          if (active) setRecent(data);
        })
        .catch((error) => console.warn("Could not load recent movies", error));
    };

    load();
    const unsubscribe = subscribeRecent(load);

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      await Promise.all(sections.map((s) => s.refresh()));
    } finally {
      setRefreshing(false);
    }
  };

  const onRetry = () => {
    sections.forEach((s) => s.reload());
  };

  const openMovie = (movie: Movie) => openMovieDetails(movie, user?.id);

  const handleClearRecent = async () => {
    if (!user) return;

    try {
      await clearRecentMovies(user.id);
    } catch (error) {
      console.warn("Could not clear recent movies", error);
    }
  };

  const initialLoading = sections.every(
    (s) => s.loading && s.movies.length === 0,
  );
  const failed = sections.every(
    (s) => s.error !== null && s.movies.length === 0,
  );
  const empty = sections.every(
    (s) => !s.loading && s.error === null && s.movies.length === 0,
  );

  if (initialLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (failed) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ErrorView
          message={t("error")}
          retryLabel={t("retry")}
          onRetry={onRetry}
        />
      </View>
    );
  }

  if (empty) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.background,
        }}
      >
        <Text style={{ color: colors.muted }}>{t("noResults")}</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 32 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.surface}
        />
      }
    >
      {trending.movies.length > 0 && (
        <HeroCarousel
          label={t("trending")}
          movies={trending.movies}
          onMoviePress={openMovie}
        />
      )}

      {recent.length > 0 && (
        <MovieRow
          title={t("recentlyViewed")}
          movies={recent}
          onMoviePress={openMovie}
          actionLabel={t("clear")}
          onActionPress={handleClearRecent}
        />
      )}

      {popular.movies.length > 0 && (
        <MovieRow
          title={t("popular")}
          movies={popular.movies}
          loadingMore={popular.loadingMore}
          onEndReached={popular.loadMore}
          onMoviePress={openMovie}
        />
      )}

      {topRated.movies.length > 0 && (
        <MovieRow
          title={t("topRated")}
          movies={topRated.movies}
          loadingMore={topRated.loadingMore}
          onEndReached={topRated.loadMore}
          onMoviePress={openMovie}
        />
      )}
    </ScrollView>
  );
}