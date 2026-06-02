import { Appearance, Platform } from "react-native";
import { create } from "zustand";
import { getAppearanceForTheme, normalizeColorThemeId, type ColorScheme, type ColorThemeId } from "@/theme";
import { getDatabase } from "@/db/client";
import { isOnboarded } from "@/db/migrate";
import type { ThemePreference } from "@/types";

type AppState = {
  ready: boolean;
  onboarded: boolean;
  colorScheme: ColorScheme;
  colorThemeId: ColorThemeId;
  themePreference: ThemePreference;
  bootstrapError: string | null;
  bootstrap: () => Promise<void>;
  retryBootstrap: () => Promise<void>;
  setOnboarded: (value: boolean) => void;
  setColorTheme: (id: ColorThemeId) => void;
  /** @deprecated Use setColorTheme */
  setThemePreference: (theme: ThemePreference) => void;
};

let bootstrapPromise: Promise<void> | null = null;

function currentSystemScheme(): "light" | "dark" | null {
  return Appearance.getColorScheme() ?? "light";
}

function syncColorScheme(colorThemeId: ColorThemeId, systemScheme?: "light" | "dark" | null): ColorScheme {
  return getAppearanceForTheme(colorThemeId, systemScheme ?? currentSystemScheme());
}

async function runBootstrap(): Promise<{ onboarded: boolean }> {
  // Skip only during static web render (no DOM). Native has no `window` but must still migrate.
  if (Platform.OS === "web" && typeof window === "undefined") {
    return { onboarded: false };
  }

  await getDatabase();
  const onboarded = await isOnboarded();

  if (onboarded) {
    const { usePredictionStore } = await import("@/stores/prediction-store");
    const { useSettingsStore } = await import("@/stores/settings-store");
    await useSettingsStore.getState().refresh();
    await usePredictionStore.getState().recalculate();
    const settings = useSettingsStore.getState().settings;
    if (settings) {
      const colorThemeId = normalizeColorThemeId(settings.color_theme, settings.theme);
      useAppStore.getState().setColorTheme(colorThemeId);
    }
    if (settings?.notifications_enabled) {
      const { rescheduleAllReminders } = await import("@/services/notification-service");
      await rescheduleAllReminders(true);
    }
  }

  return { onboarded };
}

export const useAppStore = create<AppState>((set) => ({
  ready: false,
  onboarded: false,
  colorScheme: "light",
  colorThemeId: "rose",
  themePreference: "system",
  bootstrapError: null,
  bootstrap: async () => {
    if (!bootstrapPromise) {
      bootstrapPromise = runBootstrap()
        .then(({ onboarded }) => {
          set({ ready: true, onboarded, bootstrapError: null });
        })
        .catch((error) => {
          bootstrapPromise = null;
          set({
            ready: true,
            onboarded: false,
            bootstrapError: error instanceof Error ? error.message : "Failed to start app",
          });
        });
    }
    return bootstrapPromise;
  },
  retryBootstrap: async () => {
    bootstrapPromise = null;
    set({ ready: false, bootstrapError: null });
    await useAppStore.getState().bootstrap();
  },
  setOnboarded: (value) => set({ onboarded: value }),
  setColorTheme: (colorThemeId) =>
    set({
      colorThemeId,
      colorScheme: syncColorScheme(colorThemeId),
      themePreference:
        colorThemeId === "dark" ? "dark" : colorThemeId === "rose" ? "light" : "system",
    }),
  setThemePreference: (theme) => {
    const colorThemeId = normalizeColorThemeId(undefined, theme);
    set({
      themePreference: theme,
      colorThemeId,
      colorScheme: syncColorScheme(colorThemeId),
    });
  },
}));
