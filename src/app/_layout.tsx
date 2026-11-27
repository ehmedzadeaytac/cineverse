import { SplashView } from "@/components/SplashView";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { OnboardingProvider, useOnboarding } from "@/context/OnboardingContext";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { LibraryProvider } from "@/context/LibraryContext";

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const { user, isLoading } = useAuth();
  const { done, isLoading: onboardingLoading } = useOnboarding();

  const [minTimePassed, setMinTimePassed] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMinTimePassed(true), 1800);
    return () => clearTimeout(id);
  }, []);

  if (isLoading || onboardingLoading || !minTimePassed) {
    return <SplashView />;
  }

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={!done}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>

        <Stack.Protected guard={done && !user}>
          <Stack.Screen name="login" />
          <Stack.Screen name="register" />
        </Stack.Protected>

       <Stack.Protected guard={done && !!user}>
  <Stack.Screen name="(drawer)" />
  <Stack.Screen
    name="movie/[id]"
    options={{
      headerShown: true,
      title: "",
      headerStyle: { backgroundColor: colors.background },
      headerTintColor: colors.text,
      headerShadowVisible: false,
    }}
  />
</Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <OnboardingProvider>
          <AuthProvider>
            <LibraryProvider>
              <RootNavigator />
            </LibraryProvider>
          </AuthProvider>
        </OnboardingProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}