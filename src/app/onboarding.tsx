import { useLanguage } from "@/context/LanguageContext";
import { useOnboarding } from "@/context/OnboardingContext";
import { useTheme } from "@/context/ThemeContext";
import type { Translations } from "@/locales/az";
import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type Slide = {
  icon: "film-outline" | "search-outline" | "bookmark-outline";
  titleKey: keyof Translations;
  textKey: keyof Translations;
};

const SLIDES: Slide[] = [
  { icon: "film-outline", titleKey: "onboarding1Title", textKey: "onboarding1Text" },
  { icon: "search-outline", titleKey: "onboarding2Title", textKey: "onboarding2Text" },
  { icon: "bookmark-outline", titleKey: "onboarding3Title", textKey: "onboarding3Text" },
];

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { completeOnboarding } = useOnboarding();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const listRef = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);

  const isLandscape = width > height;
  const isLast = index === SLIDES.length - 1;
  const circleSize = isLandscape ? 90 : 160;

  const handleNext = () => {
    if (isLast) {
      completeOnboarding();
      return;
    }

    listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    setIndex(index + 1);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.top, { paddingTop: insets.top + 12 }]}>
        <Pressable onPress={completeOnboarding}>
          <Text style={{ color: colors.muted, fontWeight: "600" }}>
            {t("skip")}
          </Text>
        </Pressable>
      </View>

      <FlatList
        key={width}
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.titleKey}
        initialScrollIndex={index}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={(e) =>
          setIndex(Math.round(e.nativeEvent.contentOffset.x / width))
        }
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View
              style={[
                styles.circle,
                {
                  width: circleSize,
                  height: circleSize,
                  borderRadius: circleSize / 2,
                  backgroundColor: colors.surface,
                  borderColor: colors.primary,
                },
              ]}
            >
              <Ionicons
                name={item.icon}
                size={circleSize / 2}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              {t(item.titleKey)}
            </Text>
            <Text style={[styles.text, { color: colors.muted }]}>
              {t(item.textKey)}
            </Text>
          </View>
        )}
      />

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  width: i === index ? 24 : 8,
                  backgroundColor: i === index ? colors.primary : colors.border,
                },
              ]}
            />
          ))}
        </View>

        <Pressable
          onPress={handleNext}
          style={[styles.button, { backgroundColor: colors.primary }]}
        >
          <Text style={styles.buttonText}>
            {isLast ? t("getStarted") : t("next")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  top: {
    alignItems: "flex-end",
    paddingHorizontal: 24,
  },
  slide: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  circle: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    textAlign: "center",
  },
  text: {
    fontSize: 16,
    textAlign: "center",
    marginTop: 10,
    maxWidth: 420,
  },
  bottom: {
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 24,
  },
  dots: {
    flexDirection: "row",
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  button: {
    alignSelf: "stretch",
    maxWidth: 420,
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
  },
});