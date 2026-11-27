import { discoverMovies, getGenres, searchMovies, type Genre } from "@/api/search";
import { EmptyState } from "@/components/EmptyState";
import { ErrorView } from "@/components/ErrorView";
import { MovieListItem } from "@/components/MovieListItem";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import type { Movie } from "@/types/movie";
import { openMovieDetails } from "@/utils/openMovie";
import { getTmdbLocale } from "@/utils/tmdbLocale";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const recentKey = (userId?: number) => `recent_searches_${userId ?? "guest"}`;
const RATING_OPTIONS = [0, 6, 7, 8];

type ChipProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

function Chip({ label, active, onPress }: ChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? colors.primary : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <Text
        style={{
          color: active ? "#FFFFFF" : colors.text,
          fontSize: 13,
          fontWeight: "600",
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function SearchScreen() {
  const { colors } = useTheme();
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const locale = getTmdbLocale(language);
  const userId = user?.id;
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [genres, setGenres] = useState<Genre[]>([]);
  const [genreId, setGenreId] = useState<number | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const [results, setResults] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);

  const requestId = useRef(0);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), 500);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    let mounted = true;

    getGenres(locale)
      .then((data) => {
        if (mounted) setGenres(data);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [locale]);

  useEffect(() => {
    let mounted = true;

    setRecentSearches([]);

    AsyncStorage.getItem(recentKey(userId))
      .then((raw) => {
        if (mounted && raw) setRecentSearches(JSON.parse(raw) as string[]);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [userId]);

  const rememberSearch = useCallback(
    (text: string) => {
      const value = text.trim();
      if (value.length < 2) return;

      setRecentSearches((prev) => {
        const next = [
          value,
          ...prev.filter((item) => item.toLowerCase() !== value.toLowerCase()),
        ].slice(0, 8);

        AsyncStorage.setItem(recentKey(userId), JSON.stringify(next)).catch(
          () => {},
        );
        return next;
      });
    },
    [userId],
  );

  const clearRecent = () => {
    setRecentSearches([]);
    AsyncStorage.removeItem(recentKey(userId)).catch(() => {});
  };

  const load = useCallback(
    async (pageToLoad: number, replace: boolean) => {
      const id = ++requestId.current;

      if (replace) {
        setLoading(true);
        setError(false);
      } else {
        setLoadingMore(true);
      }

      try {
        const text = debounced.trim();

        const data = text
          ? await searchMovies(text, pageToLoad, locale)
          : await discoverMovies({
              page: pageToLoad,
              locale,
              genreId,
              minRating,
            });

        if (id !== requestId.current) return;

        let list = data.results;

        if (text) {
          if (genreId) {
            list = list.filter((movie) => movie.genre_ids?.includes(genreId));
          }
          if (minRating > 0) {
            list = list.filter((movie) => movie.vote_average >= minRating);
          }
        }

        setResults((prev) => {
          if (replace) return list;

          const known = new Set(prev.map((movie) => movie.id));
          return [...prev, ...list.filter((movie) => !known.has(movie.id))];
        });
        setPage(data.page);
        setTotalPages(data.total_pages);
      } catch {
        if (id === requestId.current && replace) setError(true);
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [debounced, genreId, minRating, locale],
  );

  useEffect(() => {
    load(1, true);
  }, [load]);

  const loadMore = () => {
    if (loading || loadingMore || error || page >= totalPages) return;
    load(page + 1, false);
  };

  const openMovie = (movie: Movie) => {
    rememberSearch(debounced);
    openMovieDetails(movie, user?.id);
  };

  const showRecent = query.length === 0 && recentSearches.length > 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.header}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder={t("searchPlaceholder")}
            placeholderTextColor={colors.muted}
            style={[styles.input, { color: colors.text }]}
            returnKeyType="search"
            autoCorrect={false}
            onSubmitEditing={() => rememberSearch(query)}
          />
          {query.length > 0 && (
            <Pressable onPress={() => setQuery("")} hitSlop={8}>
              <Ionicons name="close-circle" size={20} color={colors.muted} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          <Chip
            label={t("allGenres")}
            active={genreId === null}
            onPress={() => setGenreId(null)}
          />
          {genres.map((genre) => (
            <Chip
              key={genre.id}
              label={genre.name}
              active={genreId === genre.id}
              onPress={() => setGenreId(genre.id)}
            />
          ))}
        </ScrollView>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {RATING_OPTIONS.map((value) => (
            <Chip
              key={value}
              label={value === 0 ? t("anyRating") : `★ ${value}+`}
              active={minRating === value}
              onPress={() => setMinRating(value)}
            />
          ))}
        </ScrollView>

        {showRecent && (
          <View style={{ marginTop: 4 }}>
            <View style={styles.recentHeader}>
              <Text style={{ color: colors.muted, fontWeight: "600" }}>
                {t("recentSearches")}
              </Text>
              <Pressable onPress={clearRecent}>
                <Text style={{ color: colors.primary, fontWeight: "600" }}>
                  {t("clear")}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
              keyboardShouldPersistTaps="handled"
            >
              {recentSearches.map((item) => (
                <Chip
                  key={item}
                  label={item}
                  active={false}
                  onPress={() => setQuery(item)}
                />
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <ErrorView
          message={t("error")}
          retryLabel={t("retry")}
          onRetry={() => load(1, true)}
        />
      ) : results.length === 0 ? (
        <EmptyState icon="film-outline" text={t("noResults")} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 12 }}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          renderItem={({ item }) => (
            <MovieListItem
              title={item.title}
              posterPath={item.poster_path}
              rating={item.vote_average}
              subtitle={item.release_date ? item.release_date.slice(0, 4) : ""}
              onPress={() => openMovie(item)}
            />
          )}
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator
                color={colors.primary}
                style={{ marginVertical: 16 }}
              />
            ) : undefined
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 12,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },
  chipRow: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginTop: 6,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
