import { Dimensions, Platform } from "react-native";

const { width: W, height: H } = Dimensions.get("window");
export const scale = (n: number) => Math.round((W / 390) * n);
export const vscale = (n: number) => Math.round((H / 844) * n);

export const COLORS = {
  bg: "#111111",
  white: "#FFFFFF",
  accent: "#29ABDB",
  orange: "#F97316",
  transactions: "#3D7EDB",
  iconBg: "#EFEFEF",
  pillBg: "#E4E4E4",
  text: "#111111",
  textMuted: "#777777",
  textGrey: "#888888",
  card: "#FFFFFF",
  cardBg: "#F9F9F9",
  income: "#22C55E",
} as const;

export const TAB_CLEARANCE = Platform.select({
  ios: scale(64) + scale(28) + 8,
  android: scale(64) + scale(16) + 8,
  default: 100,
});