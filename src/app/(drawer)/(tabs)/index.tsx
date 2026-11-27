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
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

const CACHE_KEYS = {
  trending: "cache_trending",
  popular: "cache_popular",
  topRated: "cache_top_rated",
} as const;

type MovieCache = {
  trending: Movie[];
  popular: Movie[];
  topRated: Movie[];
};

const EMPTY_CACHE: MovieCache = { trending: [], popular: [], topRated: [] };

async function readCache(key: string): Promise<Movie[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Movie[]) : [];
  } catch {
    return [];
  }
}

function writeCache(key: string, movies: Movie[]) {
  AsyncStorage.setItem(key, JSON.stringify(movies.slice(0, 20))).catch(
    () => {},
  );
}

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
  const [cache, setCache] = useState<MovieCache>(EMPTY_CACHE);

  useEffect(() => {
    let mounted = true;

    Promise.all([
      readCache(CACHE_KEYS.trending),
      readCache(CACHE_KEYS.popular),
      readCache(CACHE_KEYS.topRated),
    ]).then(([trendingCache, popularCache, topRatedCache]) => {
      if (mounted) {
        setCache({
          trending: trendingCache,
          popular: popularCache,
          topRated: topRatedCache,
        });
      }
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (trending.movies.length > 0) {
      writeCache(CACHE_KEYS.trending, trending.movies);
    }
  }, [trending.movies]);

  useEffect(() => {
    if (popular.movies.length > 0) {
      writeCache(CACHE_KEYS.popular, popular.movies);
    }
  }, [popular.movies]);

  useEffect(() => {
    if (topRated.movies.length > 0) {
      writeCache(CACHE_KEYS.topRated, topRated.movies);
    }
  }, [topRated.movies]);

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

  const hasCache =
    cache.trending.length > 0 ||
    cache.popular.length > 0 ||
    cache.topRated.length > 0;

  const offline = failed && hasCache;

  const trendingList = offline ? cache.trending : trending.movies;
  const popularList = offline ? cache.popular : popular.movies;
  const topRatedList = offline ? cache.topRated : topRated.movies;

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

  if (failed && !hasCache) {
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
      {offline && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            padding: 12,
            backgroundColor: colors.surface,
          }}
        >
          <Ionicons name="cloud-offline-outline" size={20} color={colors.danger} />
          <Text style={{ color: colors.text, flex: 1 }}>
            {t("offlineBanner")}
          </Text>
        </View>
      )}

      {trendingList.length > 0 && (
        <HeroCarousel
          label={t("trending")}
          movies={trendingList}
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

      {popularList.length > 0 && (
        <MovieRow
          title={t("popular")}
          movies={popularList}
          loadingMore={offline ? false : popular.loadingMore}
          onEndReached={offline ? undefined : popular.loadMore}
          onMoviePress={openMovie}
        />
      )}

      {topRatedList.length > 0 && (
        <MovieRow
          title={t("topRated")}
          movies={topRatedList}
          loadingMore={offline ? false : topRated.loadingMore}
          onEndReached={offline ? undefined : topRated.loadMore}
          onMoviePress={openMovie}
        />
      )}
    </ScrollView>
  );
}
