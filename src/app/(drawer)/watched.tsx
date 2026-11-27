import { EmptyState } from "@/components/EmptyState";
import { ErrorView } from "@/components/ErrorView";
import { MovieListItem } from "@/components/MovieListItem";
import { StarRating } from "@/components/StarRating";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLibrary } from "@/context/LibraryContext";
import { useTheme } from "@/context/ThemeContext";
import type { WatchedItem } from "@/types/library";
import { movieFromItem } from "@/utils/movieFromItem";
import { openMovieDetails } from "@/utils/openMovie";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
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

export default function WatchedScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { watched, myReviews, loading, error, reload, removeFromWatched } =
    useLibrary();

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

  const openReviews = (item: WatchedItem) => {
    router.push({
      pathname: "/reviews/[movieId]",
      params: {
        movieId: String(item.movieId),
        title: item.title,
        poster: item.poster_path ?? "",
      },
    });
  };

  if (loading && watched.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && watched.length === 0) {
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
      data={watched}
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
        <EmptyState icon="checkmark-done-outline" text={t("watchedEmpty")} />
      }
      renderItem={({ item }) => {
        const review = myReviews.find((r) => r.movieId === item.movieId);

        return (
          <MovieListItem
            title={item.title}
            posterPath={item.poster_path}
            rating={item.vote_average}
            subtitle={item.genres?.join(", ")}
            onPress={() => openMovieDetails(movieFromItem(item), user?.id)}
          >
            {review ? (
              <View style={{ marginTop: 6 }}>
                <StarRating value={review.rating} size={14} />
              </View>
            ) : null}

            <View style={styles.actions}>
              <Pressable
                onPress={() => openReviews(item)}
                hitSlop={8}
                style={styles.reviewButton}
              >
                <Ionicons
                  name="chatbubble-outline"
                  size={18}
                  color={colors.primary}
                />
                <Text style={{ color: colors.primary, fontWeight: "600" }}>
                  {t("reviews")}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => removeFromWatched(item).catch(showNetworkError)}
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
  },
  reviewButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconButton: {
    marginLeft: "auto",
  },
});
