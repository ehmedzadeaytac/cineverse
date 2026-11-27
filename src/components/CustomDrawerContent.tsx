import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { Ionicons } from "@expo/vector-icons";
import {
  type DrawerContentComponentProps,
  DrawerContentScrollView,
  DrawerItem,
  DrawerItemList,
} from "expo-router/drawer";
import { Image, StyleSheet, Text, View } from "react-native";

export function CustomDrawerContent(props: DrawerContentComponentProps) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { user, signOut } = useAuth();

  const initial = user?.name?.charAt(0).toUpperCase() ?? "?";

  return (
    <DrawerContentScrollView {...props}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        {user?.avatar ? (
          <Image source={{ uri: user.avatar }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Text style={styles.initial}>{initial}</Text>
          </View>
        )}

        <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
        <Text style={{ color: colors.muted }}>{user?.email}</Text>
      </View>

      <DrawerItemList {...props} />

      <DrawerItem
        label={t("logout")}
        labelStyle={{ color: colors.danger }}
        icon={({ size }) => (
          <Ionicons name="log-out-outline" size={size} color={colors.danger} />
        )}
        onPress={signOut}
      />
    </DrawerContentScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 20,
    marginBottom: 8,
    borderBottomWidth: 1,
    gap: 4,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  initial: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
  },
});