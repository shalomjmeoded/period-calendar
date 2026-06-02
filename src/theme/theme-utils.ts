import type { ThemeColors } from "./tokens";

/** Ensures every theme has the full premium token set. */
export function enrichTheme(colors: ThemeColors): ThemeColors {
  return {
    ...colors,
    backgroundAlt: colors.backgroundAlt ?? colors.background,
    surfaceElevated: colors.surfaceElevated ?? colors.surface,
    textSubtle: colors.textSubtle ?? colors.textMuted,
    primarySoft: colors.primarySoft ?? `${colors.primary}22`,
    borderSubtle: colors.borderSubtle ?? colors.border,
    period: colors.period ?? colors.banner,
    periodStrong: colors.periodStrong ?? colors.period ?? colors.banner,
    fertile: colors.fertile ?? colors.border,
    shadow: colors.shadow ?? "#1C1917",
    banner: colors.banner ?? colors.period,
  };
}
