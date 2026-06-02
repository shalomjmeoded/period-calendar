import { useColorScheme } from "react-native";
import { getAppearanceForTheme, getColorsForTheme } from "@/theme";
import { useAppStore } from "@/stores/app-store";

export function useThemeColors() {
  const system = useColorScheme();
  const colorThemeId = useAppStore((s) => s.colorThemeId);
  return getColorsForTheme(colorThemeId, system);
}

export function useAppearanceScheme(): "light" | "dark" {
  const system = useColorScheme();
  const colorThemeId = useAppStore((s) => s.colorThemeId);
  return getAppearanceForTheme(colorThemeId, system);
}
