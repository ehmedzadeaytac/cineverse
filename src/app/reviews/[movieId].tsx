import { fetchMovieReviews } from "@/api/library";
import { EmptyState } from "@/components/EmptyState";
import { ErrorView } from "@/components/ErrorView";
import { StarRating } from "@/components/StarRating";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLibrary } from "@/context/LibraryContext";
import { useTheme } from "@/context/ThemeContext";
import type { Review } from "@/types/library";
import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function ReviewsScreen() {
  const { movieId, title, poster } = useLocalSearchParams<{
    movieId: string;
    title?: string;
    poster?: string;
  }>();

  const { colors } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { deleteReview } = useLibrary();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      setError(false);

      fetchMovieReviews(Number(movieId))
        .then((data) => {
          if (active) setReviews(data);
        })
        .catch(() => {
          if (active) setError(true);
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, [movieId, reloadKey]),
  );

  const mine = reviews.find((review) => review.userId === user?.id);

  const openEdit = (review?: Review) => {
    router.push({
      pathname: "/review/edit",
      params: {
        movieId: String(movieId),
        title: title ?? "",
        poster: poster ?? "",
        reviewId: review ? String(review.id) : "",
      },
    });
  };

  const confirmDelete = (review: Review) => {
    Alert.alert(t("deleteReviewTitle"), t("deleteReviewText"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("delete"),
        style: "destructive",
        onPress: () => {
          deleteReview(review)
            .then(() =>
              setReviews((prev) => prev.filter((r) => r.id !== review.id)),
            )
            .catch(() => Alert.alert(t("error"), t("networkError")));
        },
      },
    ]);
  };

  const screenOptions = (
    <Stack.Screen
      options={{
        headerShown: true,
        title: t("reviews"),
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerShadowVisible: false,
      }}
    />
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        {screenOptions}
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {screenOptions}
        <ErrorView
          message={t("error")}
          retryLabel={t("retry")}
          onRetry={() => {
            setLoading(true);
            setReloadKey((k) => k + 1);
          }}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {screenOptions}

      <FlatList
        data={reviews}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
        ListHeaderComponent={
          title ? (
            <Text style={[styles.movieTitle, { color: colors.text }]}>
              {title}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState icon="chatbubbles-outline" text={t("noReviews")} />
        }
        renderItem={({ item }) => {
          const isMine = item.userId === user?.id;

          return (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: isMine ? colors.primary : colors.border,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={{ color: colors.text, fontWeight: "700" }}>
                  {item.userName}
                  {isMine ? ` (${t("you")})` : ""}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>
                  {new Date(item.updatedAt).toLocaleDateString()}
                </Text>
              </View>

              <View style={{ marginTop: 6 }}>
                <StarRating value={item.rating} size={18} />
              </View>

              <Text style={{ color: colors.text, marginTop: 8, lineHeight: 20 }}>
                {item.comment}
              </Text>

              {isMine ? (
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => openEdit(item)}
                    style={styles.actionButton}
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color={colors.primary}
                    />
                    <Text style={{ color: colors.primary, fontWeight: "600" }}>
                      {t("editReview")}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => confirmDelete(item)}
                    style={styles.actionButton}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={colors.danger}
                    />
                    <Text style={{ color: colors.danger, fontWeight: "600" }}>
                      {t("delete")}
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        }}
      />

      {!mine ? (
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <Pressable
            onPress={() => openEdit()}
            style={[styles.writeButton, { backgroundColor: colors.primary }]}
          >
            <Ionicons name="create-outline" size={20} color="#FFFFFF" />
            <Text style={{ color: "#FFFFFF", fontWeight: "700", marginLeft: 8 }}>
              {t("writeReview")}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  movieTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 4,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actions: {
    flexDirection: "row",
    gap: 20,
    marginTop: 12,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  writeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
});
