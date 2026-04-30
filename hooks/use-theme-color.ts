/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { COLORS } from "@/constants/Theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

type ColorKey = keyof typeof COLORS;

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: ColorKey,
) {
  const theme = useColorScheme() ?? "light";
  const colorFromProps = props[theme];

  if (colorFromProps) {
    return colorFromProps;
  }

  return COLORS[colorName];
}
