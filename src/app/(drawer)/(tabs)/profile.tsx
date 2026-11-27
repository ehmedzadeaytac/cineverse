import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useLibrary } from "@/context/LibraryContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

type StatCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
};

function StatCard({ icon, label, value }: StatCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.statCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Ionicons name={icon} size={24} color={colors.primary} />
      <Text
        numberOfLines={1}
        style={[styles.statValue, { color: colors.text }]}
      >
        {value}
      </Text>
      <Text style={{ color: colors.muted, fontSize: 13, textAlign: "center" }}>
        {label}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { watched, watchlist, myReviews, avatar, changeAvatar } = useLibrary();

  const [uploading, setUploading] = useState(false);

  const stats = useMemo(() => {
    const counts = new Map<string, number>();

    watched.forEach((item) => {
      (item.genres ?? []).forEach((genre) => {
        counts.set(genre, (counts.get(genre) ?? 0) + 1);
      });
    });

    let topGenre = "-";
    let max = 0;

    counts.forEach((count, genre) => {
      if (count > max) {
        max = count;
        topGenre = genre;
      }
    });

    const average =
      myReviews.length > 0
        ? (
            myReviews.reduce((sum, review) => sum + review.rating, 0) /
            myReviews.length
          ).toFixed(1)
        : "-";

    return { topGenre, average };
  }, [watched, myReviews]);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(t("error"), t("photoPermission"));
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.3,
      base64: true,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    if (!asset.base64) return;

    setUploading(true);

    try {
      await changeAvatar(`data:image/jpeg;base64,${asset.base64}`);
    } catch {
      Alert.alert(t("error"), t("networkError"));
    } finally {
      setUploading(false);
    }
  };

  const initial = user?.name ? user.name.charAt(0).toUpperCase() : "?";

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      <Pressable onPress={pickImage} disabled={uploading}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.avatar} />
        ) : (
          <View
            style={[
              styles.avatar,
              styles.avatarFallback,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={styles.initial}>{initial}</Text>
          </View>
        )}

        <View
          style={[
            styles.cameraBadge,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          {uploading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <Ionicons name="camera" size={18} color={colors.text} />
          )}
        </View>
      </Pressable>

      <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
      <Text style={{ color: colors.muted, marginTop: 4 }}>{user?.email}</Text>

      <Pressable onPress={pickImage} disabled={uploading}>
        <Text style={{ color: colors.primary, fontWeight: "600", marginTop: 12 }}>
          {t("changePhoto")}
        </Text>
      </Pressable>

      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        {t("statistics")}
      </Text>

      <View style={styles.statsGrid}>
        <StatCard
          icon="checkmark-done-outline"
          label={t("totalWatched")}
          value={String(watched.length)}
        />
        <StatCard
          icon="pricetag-outline"
          label={t("topGenre")}
          value={stats.topGenre}
        />
        <StatCard
          icon="star-outline"
          label={t("avgRating")}
          value={stats.average}
        />
        <StatCard
          icon="chatbubbles-outline"
          label={t("totalReviews")}
          value={String(myReviews.length)}
        />
        <StatCard
          icon="bookmark-outline"
          label={t("inWatchlistCount")}
          value={String(watchlist.length)}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: "center",
    padding: 24,
    paddingBottom: 48,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  avatarFallback: {
    justifyContent: "center",
    alignItems: "center",
  },
  initial: {
    color: "#FFFFFF",
    fontSize: 48,
    fontWeight: "800",
  },
  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 16,
  },
  sectionTitle: {
    alignSelf: "flex-start",
    fontSize: 18,
    fontWeight: "800",
    marginTop: 32,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    width: "100%",
  },
  statCard: {
    flexGrow: 1,
    flexBasis: "45%",
    alignItems: "center",
    gap: 6,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
  },
});
