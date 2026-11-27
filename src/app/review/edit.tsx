import { StarRating } from "@/components/StarRating";
import { useLanguage } from "@/context/LanguageContext";
import { useLibrary } from "@/context/LibraryContext";
import { useTheme } from "@/context/ThemeContext";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const MIN_COMMENT_LENGTH = 5;

export default function EditReviewScreen() {
  const { movieId, title, reviewId } = useLocalSearchParams<{
    movieId: string;
    title?: string;
    poster?: string;
    reviewId?: string;
  }>();

  const { colors } = useTheme();
  const { t } = useLanguage();
  const { myReviews, saveReview, deleteReview } = useLibrary();

  const existing = reviewId
    ? myReviews.find((review) => review.id === Number(reviewId))
    : undefined;

  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [ratingError, setRatingError] = useState("");
  const [commentError, setCommentError] = useState("");
  const [saving, setSaving] = useState(false);

  const validate = () => {
    let valid = true;

    if (rating < 1) {
      setRatingError(t("ratingRequired"));
      valid = false;
    } else {
      setRatingError("");
    }

    if (comment.trim().length < MIN_COMMENT_LENGTH) {
      setCommentError(t("commentMin"));
      valid = false;
    } else {
      setCommentError("");
    }

    return valid;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);

    try {
      await saveReview({
        movieId: Number(movieId),
        movieTitle: title ?? "",
        rating,
        comment: comment.trim(),
        existing,
      });

      router.back();
    } catch {
      Alert.alert(t("error"), t("networkError"));
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!existing) return;

    Alert.alert(t("deleteReviewTitle"), t("deleteReviewText"), [
      { text: t("cancel"), style: "cancel" },
      {
        text: t("delete"),
        style: "destructive",
        onPress: () => {
          deleteReview(existing)
            .then(() => router.back())
            .catch(() => Alert.alert(t("error"), t("networkError")));
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <Stack.Screen
        options={{
          headerShown: true,
          title: existing ? t("editReview") : t("writeReview"),
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
        }}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {title ? (
          <Text style={[styles.movieTitle, { color: colors.text }]}>
            {title}
          </Text>
        ) : null}

        <Text style={[styles.label, { color: colors.text }]}>
          {t("yourRating")}
        </Text>
        <StarRating value={rating} onChange={setRating} size={36} />
        {ratingError ? (
          <Text style={[styles.error, { color: colors.danger }]}>
            {ratingError}
          </Text>
        ) : null}

        <Text style={[styles.label, { color: colors.text, marginTop: 24 }]}>
          {t("comment")}
        </Text>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder={t("commentPlaceholder")}
          placeholderTextColor={colors.muted}
          multiline
          textAlignVertical="top"
          style={[
            styles.input,
            {
              color: colors.text,
              backgroundColor: colors.surface,
              borderColor: commentError ? colors.danger : colors.border,
            },
          ]}
        />
        {commentError ? (
          <Text style={[styles.error, { color: colors.danger }]}>
            {commentError}
          </Text>
        ) : null}

        <Pressable
          onPress={handleSave}
          disabled={saving}
          style={[
            styles.saveButton,
            { backgroundColor: colors.primary, opacity: saving ? 0.6 : 1 },
          ]}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>
            {t("save")}
          </Text>
        </Pressable>

        {existing ? (
          <Pressable onPress={handleDelete} style={styles.deleteButton}>
            <Text style={{ color: colors.danger, fontWeight: "700" }}>
              {t("delete")}
            </Text>
          </Pressable>
        ) : null}

        <View style={{ height: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
  },
  movieTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },
  input: {
    minHeight: 120,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
  },
  error: {
    marginTop: 6,
    fontSize: 13,
  },
  saveButton: {
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  deleteButton: {
    marginTop: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
});
