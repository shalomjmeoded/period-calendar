import { palette } from "./palette";
import { enrichTheme } from "./theme-utils";
import type { ThemeColors } from "./tokens";

export type ColorThemeId = "rose" | "dark" | "system" | "mint" | "lavender" | "ocean" | "sunset";

export type ColorThemeDefinition = {
  id: ColorThemeId;
  label: string;
  description: string;
  isPro: boolean;
  preview: [string, string, string];
  light: ThemeColors;
  dark: ThemeColors;
};

const roseLight: ThemeColors = enrichTheme({
  background: "#F0EBE3",
  backgroundAlt: "#E6DFD5",
  surface: "#FFFCF7",
  surfaceElevated: "#FFFFFF",
  text: palette.stone900,
  textMuted: palette.stone600,
  textSubtle: "#A8A29E",
  primary: palette.sage500,
  primarySoft: "#D8E8E0",
  primaryText: palette.white,
  border: "#E0D8CE",
  borderSubtle: "#EDE7DD",
  error: palette.error,
  period: "#EDD5DC",
  periodStrong: "#DFB8C4",
  fertile: "#DCE8E4",
  shadow: "#3D3830",
  banner: "#EDD5DC",
});

const roseDark: ThemeColors = enrichTheme({
  background: "#121110",
  backgroundAlt: "#1A1917",
  surface: "#1F1E1C",
  surfaceElevated: "#282725",
  text: "#F5F2ED",
  textMuted: "#A8A29E",
  textSubtle: "#78716C",
  primary: "#6FA08C",
  primarySoft: "#2A3D35",
  primaryText: "#F5F2ED",
  border: "#3A3835",
  borderSubtle: "#2E2C29",
  error: "#FDA29B",
  period: "#4A3540",
  periodStrong: "#5C4249",
  fertile: "#2A3532",
  shadow: "#000000",
  banner: "#4A3540",
});

export const COLOR_THEMES: ColorThemeDefinition[] = [
  {
    id: "rose",
    label: "Light",
    description: "Warm neutral with sage accent",
    isPro: false,
    preview: [palette.stone50, palette.sage500, palette.white],
    light: roseLight,
    dark: roseDark,
  },
  {
    id: "dark",
    label: "Dark",
    description: "Calm dark mode",
    isPro: false,
    preview: ["#141413", palette.sage500, "#1F1E1D"],
    light: roseDark,
    dark: roseDark,
  },
  {
    id: "system",
    label: "System",
    description: "Matches device light or dark",
    isPro: false,
    preview: [palette.stone100, palette.sage500, palette.stone900],
    light: roseLight,
    dark: roseDark,
  },
  {
    id: "mint",
    label: "Mint",
    description: "Fresh teal greens",
    isPro: true,
    preview: ["#F0FDF9", "#14B8A6", "#0F766E"],
    light: enrichTheme({
      background: "#F0FDF9",
      backgroundAlt: "#E6FAF5",
      surface: "#FFFFFF",
      surfaceElevated: "#FFFFFF",
      text: "#134E4A",
      textMuted: "#5B8A85",
      textSubtle: "#7AA39C",
      primary: "#14B8A6",
      primarySoft: "#CCFBF1",
      primaryText: "#FFFFFF",
      border: "#CCFBF1",
      borderSubtle: "#E6FAF5",
      error: palette.error,
      period: "#CCFBF1",
      periodStrong: "#99F6E4",
      fertile: "#D1FAE5",
      shadow: "#134E4A",
      banner: "#CCFBF1",
    }),
    dark: enrichTheme({
      background: "#042F2E",
      backgroundAlt: "#0A3D3B",
      surface: "#0D3D3B",
      surfaceElevated: "#115E59",
      text: "#ECFDF5",
      textMuted: "#99F6E4",
      textSubtle: "#5EEAD4",
      primary: "#5EEAD4",
      primarySoft: "#134E4A",
      primaryText: "#042F2E",
      border: "#115E59",
      borderSubtle: "#0D3D3B",
      error: "#FDA29B",
      period: "#134E4A",
      periodStrong: "#1A5049",
      fertile: "#1A403C",
      shadow: "#000000",
      banner: "#134E4A",
    }),
  },
  {
    id: "lavender",
    label: "Lavender",
    description: "Calm purple tones",
    isPro: true,
    preview: ["#F5F3FF", "#8B5CF6", "#5B21B6"],
    light: enrichTheme({
      background: "#F5F3FF",
      backgroundAlt: "#EDE9FE",
      surface: "#FFFFFF",
      surfaceElevated: "#FFFFFF",
      text: "#2E1065",
      textMuted: "#7C6A9E",
      textSubtle: "#9B8AB8",
      primary: "#8B5CF6",
      primarySoft: "#EDE9FE",
      primaryText: "#FFFFFF",
      border: "#EDE9FE",
      borderSubtle: "#F5F3FF",
      error: palette.error,
      period: "#EDE9FE",
      periodStrong: "#DDD6FE",
      fertile: "#E0E7FF",
      shadow: "#2E1065",
      banner: "#EDE9FE",
    }),
    dark: enrichTheme({
      background: "#1E1B4B",
      backgroundAlt: "#252247",
      surface: "#312E81",
      surfaceElevated: "#3730A3",
      text: "#EDE9FE",
      textMuted: "#C4B5FD",
      textSubtle: "#A78BFA",
      primary: "#C4B5FD",
      primarySoft: "#312E81",
      primaryText: "#1E1B4B",
      border: "#4338CA",
      borderSubtle: "#312E81",
      error: "#FDA29B",
      period: "#4C1D95",
      periodStrong: "#5B21B6",
      fertile: "#312E81",
      shadow: "#000000",
      banner: "#312E81",
    }),
  },
  {
    id: "ocean",
    label: "Ocean",
    description: "Cool blue waves",
    isPro: true,
    preview: ["#EFF6FF", "#3B82F6", "#1D4ED8"],
    light: enrichTheme({
      background: "#EFF6FF",
      backgroundAlt: "#DBEAFE",
      surface: "#FFFFFF",
      surfaceElevated: "#FFFFFF",
      text: "#1E3A8A",
      textMuted: "#64748B",
      textSubtle: "#94A3B8",
      primary: "#3B82F6",
      primarySoft: "#DBEAFE",
      primaryText: "#FFFFFF",
      border: "#DBEAFE",
      borderSubtle: "#EFF6FF",
      error: palette.error,
      period: "#DBEAFE",
      periodStrong: "#BFDBFE",
      fertile: "#E0F2FE",
      shadow: "#1E3A8A",
      banner: "#DBEAFE",
    }),
    dark: enrichTheme({
      background: "#0F172A",
      backgroundAlt: "#1E293B",
      surface: "#1E293B",
      surfaceElevated: "#334155",
      text: "#F8FAFC",
      textMuted: "#93C5FD",
      textSubtle: "#64748B",
      primary: "#60A5FA",
      primarySoft: "#1E3A8A",
      primaryText: "#0F172A",
      border: "#334155",
      borderSubtle: "#1E293B",
      error: "#FDA29B",
      period: "#1E3A8A",
      periodStrong: "#1D4ED8",
      fertile: "#1E293B",
      shadow: "#000000",
      banner: "#1E3A8A",
    }),
  },
  {
    id: "sunset",
    label: "Sunset",
    description: "Warm peach glow",
    isPro: true,
    preview: ["#FFF7ED", "#F97316", "#C2410C"],
    light: enrichTheme({
      background: "#FFF7ED",
      backgroundAlt: "#FFEDD5",
      surface: "#FFFFFF",
      surfaceElevated: "#FFFFFF",
      text: "#7C2D12",
      textMuted: "#9A6B4F",
      textSubtle: "#B8956F",
      primary: "#F97316",
      primarySoft: "#FFEDD5",
      primaryText: "#FFFFFF",
      border: "#FFEDD5",
      borderSubtle: "#FFF7ED",
      error: palette.error,
      period: "#FFEDD5",
      periodStrong: "#FED7AA",
      fertile: "#FEF3C7",
      shadow: "#7C2D12",
      banner: "#FFEDD5",
    }),
    dark: enrichTheme({
      background: "#431407",
      backgroundAlt: "#5C2A0E",
      surface: "#7C2D12",
      surfaceElevated: "#9A3412",
      text: "#FFF7ED",
      textMuted: "#FDBA74",
      textSubtle: "#FB923C",
      primary: "#FB923C",
      primarySoft: "#7C2D12",
      primaryText: "#431407",
      border: "#9A3412",
      borderSubtle: "#7C2D12",
      error: "#FDA29B",
      period: "#9A3412",
      periodStrong: "#C2410C",
      fertile: "#78350F",
      shadow: "#000000",
      banner: "#7C2D12",
    }),
  },
];

const themeById = new Map(COLOR_THEMES.map((t) => [t.id, t]));

export function getColorThemeDefinition(id: ColorThemeId): ColorThemeDefinition {
  return themeById.get(id) ?? themeById.get("rose")!;
}

export function resolveAppearanceScheme(
  colorThemeId: ColorThemeId,
  systemScheme: "light" | "dark" | null | undefined,
): "light" | "dark" {
  if (colorThemeId === "dark") return "dark";
  if (colorThemeId === "rose") return "light";
  const system = systemScheme === "dark" ? "dark" : "light";
  return system;
}

export function resolveThemeColors(
  colorThemeId: ColorThemeId,
  appearanceScheme: "light" | "dark",
): ThemeColors {
  const def = getColorThemeDefinition(colorThemeId);
  return enrichTheme(appearanceScheme === "dark" ? def.dark : def.light);
}

export function isColorThemePro(id: ColorThemeId): boolean {
  return getColorThemeDefinition(id).isPro;
}

export function canUseColorTheme(id: ColorThemeId, isProUnlocked: boolean): boolean {
  return !isColorThemePro(id) || isProUnlocked;
}

export function colorThemeToLegacyAppearance(id: ColorThemeId): "system" | "light" | "dark" {
  if (id === "dark") return "dark";
  if (id === "rose") return "light";
  return "system";
}

export function legacyAppearanceToColorTheme(theme: "system" | "light" | "dark"): ColorThemeId {
  if (theme === "dark") return "dark";
  if (theme === "light") return "rose";
  return "rose";
}

export function normalizeColorThemeId(
  colorTheme: string | null | undefined,
  legacyTheme: "system" | "light" | "dark" | undefined,
): ColorThemeId {
  const ids = COLOR_THEMES.map((t) => t.id);
  if (colorTheme && ids.includes(colorTheme as ColorThemeId)) {
    return colorTheme as ColorThemeId;
  }
  return legacyAppearanceToColorTheme(legacyTheme ?? "system");
}
