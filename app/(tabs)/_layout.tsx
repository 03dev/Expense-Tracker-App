/**
 * app/(tabs)/_layout.tsx
 *
 * Responsive bottom tab bar — works on iPhone SE (375×667) up to large Android.
 * Tab bar is NOT rendered inside any screen component.
 */

import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { Dimensions, Platform, StyleSheet, View } from "react-native";

// ─── Screen dimensions (used for responsive sizing) ───────────────────────────
const SCREEN_W = Dimensions.get("window").width;

// ─── Responsive scale helper ──────────────────────────────────────────────────
// Base design width = 390 (iPhone 14). Scale down proportionally for SE (375).
const scale = (size: number) => Math.round((SCREEN_W / 390) * size);

// ─── Tab bar measurements (all derived from screen width) ─────────────────────
const TAB_BAR_HORIZONTAL_MARGIN = scale(16); // left & right margin from screen edge
const TAB_BAR_HEIGHT = scale(60); // pill height
const ICON_CIRCLE_SIZE = scale(42); // each icon circle diameter
const ICON_SIZE = scale(22); // ionicon glyph size

// ─── Tab config ───────────────────────────────────────────────────────────────
type IoniconsName = React.ComponentProps<typeof Ionicons>["name"];

const TABS: { name: string; icon: IoniconsName; activeIcon: IoniconsName }[] = [
  { name: "index", icon: "home-outline", activeIcon: "home" },
  { name: "budget", icon: "podium-outline", activeIcon: "podium" },
  { name: "stats", icon: "bar-chart-outline", activeIcon: "bar-chart" },
  {
    name: "transactions",
    icon: "swap-horizontal-outline",
    activeIcon: "swap-horizontal",
  },
  { name: "setting", icon: "settings-outline", activeIcon: "settings" },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#000000",
        tabBarInactiveTintColor: "#888888",
        tabBarStyle: styles.tabBar,
        // KEY FIX: do not set height here — it fights with the tabBar height
        // and causes vertical misalignment. Only center the content.
        tabBarItemStyle: styles.tabItem,
      }}
    >
      {TABS.map(({ name, icon, activeIcon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <View
                style={[
                  styles.iconWrapper,
                  focused ? styles.activeCircle : styles.inactiveCircle,
                ]}
              >
                <Ionicons
                  name={focused ? activeIcon : icon}
                  size={ICON_SIZE}
                  color={color}
                />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: scale(28),
    marginBottom: Platform.select({ ios: scale(28), android: scale(20) }),

    height: TAB_BAR_HEIGHT,
    borderRadius: TAB_BAR_HEIGHT / 2,

    backgroundColor: "#1A1A1A",
    borderTopWidth: 0,
    paddingBottom: 18,
    paddingTop: 0,

    // Shadow iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,

    // Shadow Android
    elevation: 0, // Lowered slightly to prevent top-heavy visual shift
  },

  tabItem: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 0,
    // THE FIX: Move the entire icon unit UP by 5-8 pixels
    transform: [{ translateY: Platform.OS === "android" ? -5 : 0 }],
  },

  iconWrapper: {
    width: ICON_CIRCLE_SIZE,
    height: ICON_CIRCLE_SIZE,
    borderRadius: ICON_CIRCLE_SIZE / 2,
    justifyContent: "center",
    alignItems: "center",
    padding: 0,
    margin: 0,
  },
  activeCircle: {
    backgroundColor: "#FFFFFF",
  },
  inactiveCircle: {
    backgroundColor: "rgba(255,255,255,0.08)",
  },
});
