import { EmptyState } from "@/components/EmptyState";
import { ErrorView } from "@/components/ErrorView";
import { MovieListItem } from "@/components/MovieListItem";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLibrary } from "@/context/LibraryContext";
import { useTheme } from "@/context/ThemeContext";
import type { WatchlistItem } from "@/types/library";
import { movieFromItem } from "@/utils/movieFromItem";
import { openMovieDetails } from "@/utils/openMovie";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function WatchlistScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const {
    watchlist,
    loading,
    error,
    reload,
    cycleStatus,
    removeFromWatchlist,
    toggleWatched,
    isWatched,
  } = useLibrary();

  const [refreshing, setRefreshing] = useState(false);

  const showNetworkError = () => Alert.alert(t("error"), t("networkError"));

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  };

  const markWatched = (item: WatchlistItem) => {
    if (isWatched(item.movieId)) {
      removeFromWatchlist(item).catch(showNetworkError);
      return;
    }

    toggleWatched(
      {
        id: item.movieId,
        title: item.title,
        poster_path: item.poster_path,
        vote_average: item.vote_average,
      },
      item.genres ?? [],
    ).catch(showNetworkError);
  };

  if (loading && watchlist.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && watchlist.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ErrorView
          message={t("error")}
          retryLabel={t("retry")}
          onRetry={reload}
        />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      data={watchlist}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
          progressBackgroundColor={colors.surface}
        />
      }
      ListEmptyComponent={
        <EmptyState icon="bookmark-outline" text={t("watchlistEmpty")} />
      }
      renderItem={({ item }) => {
        const watching = item.status === "watching";

        return (
          <MovieListItem
            title={item.title}
            posterPath={item.poster_path}
            rating={item.vote_average}
            subtitle={item.genres?.join(", ")}
            onPress={() => openMovieDetails(movieFromItem(item), user?.id)}
          >
            <View style={styles.actions}>
              <Pressable
                onPress={() => cycleStatus(item).catch(showNetworkError)}
                style={[
                  styles.statusChip,
                  {
                    backgroundColor: watching ? colors.primary : "transparent",
                    borderColor: watching ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: watching ? "#FFFFFF" : colors.text,
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  {watching ? t("statusWatching") : t("statusPlanned")}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => markWatched(item)}
                hitSlop={8}
                style={styles.iconButton}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={26}
                  color={colors.primary}
                />
              </Pressable>

              <Pressable
                onPress={() =>
                  removeFromWatchlist(item).catch(showNetworkError)
                }
                hitSlop={8}
                style={styles.iconButton}
              >
                <Ionicons name="trash-outline" size={24} color={colors.danger} />
              </Pressable>
            </View>
          </MovieListItem>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: "auto",
    paddingTop: 8,
    gap: 12,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
  },
  iconButton: {
    marginLeft: "auto",
  },
});
