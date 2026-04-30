import { AuthProvider } from "@/hooks/AuthContext";
import * as NavigationBar from "expo-navigation-bar";
import { NavigationBarBehavior } from "expo-navigation-bar";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context"; // ✅ Added

// app/_layout.tsx

import { useAuth } from "@/hooks/AuthContext";
// ... other imports

function RootLayoutNav() {
  const { isAuthenticated, isLoading } = useAuth(); // Use the global state!
  const segments = useSegments();
  const router = useRouter();
  const appState = useRef(AppState.currentState);

  // 1. Navigation Bar Management (Keep this here)
  useEffect(() => {
    const hideNavBar = async () => {
      if (Platform.OS === "android") {
        try {
          await NavigationBar.setVisibilityAsync("hidden");
          await NavigationBar.setBehaviorAsync("sticky-immersive" as NavigationBarBehavior);
        } catch (e) { console.warn(e); }
      }
    };
    hideNavBar();
    const subscription = AppState.addEventListener("change", (next) => {
      if (appState.current.match(/inactive|background/) && next === "active") hideNavBar();
      appState.current = next;
    });
    return () => subscription.remove();
  }, []);

  // 2. Routing Logic - NOW DRIVEN BY CONTEXT
  useEffect(() => {
    if (isLoading) return; // Wait until AuthContext finished checking SecureStore

    const inAuthGroup = segments[0] === "(auth)";

    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, isLoading, segments]);

  if (isLoading) return null; // Show nothing or a splash screen while checking tokens

  return <Stack screenOptions={{ headerShown: false }} />;
}

// THE WRAPPER
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </SafeAreaProvider>
  );
}