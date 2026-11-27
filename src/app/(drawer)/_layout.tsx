import { CustomDrawerContent } from "@/components/CustomDrawerContent";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function DrawerLayout() {
  const { colors } = useTheme();
  const { t } = useLanguage();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer
        drawerContent={(props) => <CustomDrawerContent {...props} />}
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          drawerActiveTintColor: colors.primary,
          drawerInactiveTintColor: colors.text,
          drawerStyle: { backgroundColor: colors.surface },
        }}
      >
        <Drawer.Screen
          name="(tabs)"
          options={{
            headerShown: false,
            drawerLabel: t("home"),
            drawerIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color as string} />
            ),
          }}
        />

        <Drawer.Screen
          name="watched"
          options={{
            title: t("watched"),
            drawerLabel: t("watched"),
            drawerIcon: ({ color, size }) => (
              <Ionicons name="eye-outline" size={size} color={color as string} />
            ),
          }}
        />

        <Drawer.Screen
          name="settings"
          options={{
            title: t("settings"),
            drawerLabel: t("settings"),
            drawerIcon: ({ color, size }) => (
              <Ionicons name="settings-outline" size={size} color={color as string} />
            ),
          }}
        />
      </Drawer>
    </GestureHandlerRootView>
  );
}