import type { ColorThemeId } from "./palettes";
import { resolveAppearanceScheme, resolveThemeColors } from "./palettes";
import { palette } from "./palette";
import type { ThemeColors } from "./tokens";

export { palette };

export type ColorScheme = "light" | "dark";

export type { ThemeColors } from "./tokens";

/** @deprecated Prefer resolveThemeColors(colorThemeId, scheme). */
export function getColors(scheme: ColorScheme): ThemeColors {
  return resolveThemeColors(scheme === "dark" ? "dark" : "rose", scheme);
}

export function getColorsForTheme(
  colorThemeId: ColorThemeId,
  systemScheme: "light" | "dark" | null | undefined,
): ThemeColors {
  const appearance = resolveAppearanceScheme(colorThemeId, systemScheme);
  return resolveThemeColors(colorThemeId, appearance);
}

export function getAppearanceForTheme(
  colorThemeId: ColorThemeId,
  systemScheme: "light" | "dark" | null | undefined,
): ColorScheme {
  return resolveAppearanceScheme(colorThemeId, systemScheme);
}
