import { Stack } from "expo-router";

export default function SettingsLayout() {
  return (
    <>
      <Stack.Screen options={{ animation: "fade" }} />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}
