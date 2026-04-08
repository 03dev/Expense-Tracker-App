import * as NavigationBar from "expo-navigation-bar";
import { NavigationBarBehavior } from "expo-navigation-bar";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useRef, useState } from "react";
import { AppState, Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context"; // ✅ Added

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const segments = useSegments();
  const router = useRouter();
  const appState = useRef(AppState.currentState);

  // 1. Auth Check
  useEffect(() => {
    const checkAuth = async () => {
      const token = await SecureStore.getItemAsync("accessToken");
      setIsAuthenticated(!!token);
      setIsReady(true);
    };
    checkAuth();
  }, []);

  // 2. Navigation Bar Management
  useEffect(() => {
    const hideNavBar = async () => {
      if (Platform.OS === "android") {
        try {
          await NavigationBar.setVisibilityAsync("hidden");
          await NavigationBar.setBehaviorAsync(
            "sticky-immersive" as NavigationBarBehavior,
          );
        } catch (e) {
          console.warn("NavigationBar error:", e);
        }
      }
    };

    hideNavBar();

    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        hideNavBar();
      }
      appState.current = nextAppState;
    });

    return () => subscription.remove();
  }, []);

  // 3. Routing Logic
  useEffect(() => {
    if (!isReady) return;
    const inAuthGroup = segments[0] === "(auth)";
    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, isReady, segments]);

  if (!isReady) return null;

  // ✅ SafeAreaProvider wraps everything so SafeAreaView works
  // correctly on every screen — handles notch, Dynamic Island,
  // camera cutout, and status bar on both iOS and Android
  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
