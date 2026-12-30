import { AuthProvider } from "@/hooks/AuthContext";
import * as NavigationBar from "expo-navigation-bar";
import { NavigationBarBehavior } from "expo-navigation-bar";
import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect, useRef } from "react";
import { AppState, Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useAuth } from "@/hooks/AuthContext";
import { useSmsSync } from "@/hooks/useSmsSync";

function RootLayoutNav() {
  const { isAuthenticated, isLoading } = useAuth();
  useSmsSync();
  const segments = useSegments();
  const router = useRouter();
  const appState = useRef(AppState.currentState);

  // 1. Navigation Bar Management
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

  // 2. Routing Logic
  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === "(auth)";
    if (!isAuthenticated && !inAuthGroup) {
      router.replace("/(auth)/login");
    } else if (isAuthenticated && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated, isLoading, segments]);



  if (isLoading) return null;
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </SafeAreaProvider>
  );
}