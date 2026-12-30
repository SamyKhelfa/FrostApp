import {
  DarkTheme,
  DefaultTheme,
  Stack,
  ThemeProvider,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";

import { InstallScreen } from "@/components/pwa/InstallScreen";
import { PageTitle } from "@/components/pwa/PageTitle";
import { ServerWakeNotice } from "@/components/ui/ServerWakeNotice";
import { SUBSCRIPTION_OPEN } from "@/constants/features";
import { AlertHost } from "@/core/alert";
import { AuthProvider, useAuth } from "@/core/context/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { Provider } from "react-redux";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { store } from "@/core/redux";
import { wakeServer } from "@/infra/http";
import { TourProvider } from "@/core/tour/TourContext";
import { TourOverlay } from "@/components/tour/TourOverlay";

export const unstable_settings = {
  anchor: "(tabs)",
};


function AuthGate() {
  const { isAuthenticated, isInitializing, isLogging } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const navState = useRootNavigationState();

  useEffect(() => {
    if (!navState?.key) return;

    if (isInitializing || isLogging) return;

    const first = segments[0];

    const anonymousOnly =
        first === "login" ||
        first === "register" ||
        first === "forgot-password" ||
        first === "reset-password";

    const alwaysReachable = first === "verify-email";

    if (!isAuthenticated && !anonymousOnly && !alwaysReachable) {
      router.replace("/login");
    } else if (isAuthenticated && anonymousOnly) {
      router.replace("/(tabs)");
    }
  }, [
    isAuthenticated,
    isInitializing,
    isLogging,
    segments,
    router,
    navState?.key,
  ]);

  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(wakeServer, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
      <AuthProvider>
        <TourProvider>
        <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
            <Stack.Screen name="forgot-password" />
            <Stack.Screen name="edit-profile" />
            <Stack.Screen name="change-password" />
            <Stack.Screen name="delete-account" />
            <Stack.Protected guard={SUBSCRIPTION_OPEN}>
              <Stack.Screen name="subscription" />
            </Stack.Protected>
            <Stack.Screen name="terms" />
            <Stack.Screen name="privacy" />
            <Stack.Screen name="reset-password" />
            <Stack.Screen name="verify-email" />
            <Stack.Screen name="lesson/[id]" />
            <Stack.Screen name="subchapter/[id]" />
            <Stack.Screen name="conversation/[id]/index" />
            <Stack.Screen name="conversation/[id]/settings" />
            <Stack.Screen name="community/new" />
            <Stack.Screen name="notifications" />
          </Stack>
          <PageTitle />
          <AuthGate />
          <ServerWakeNotice />
          <InstallScreen />
          <TourOverlay />
          <AlertHost />
          <StatusBar style="auto" />
        </ThemeProvider>
        </TourProvider>
      </AuthProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}
