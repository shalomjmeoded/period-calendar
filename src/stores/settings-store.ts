import { create } from "zustand";
import {
  getAppSettings,
  getCycleSettings,
  getUserProfile,
  updateCycleDefaults,
  updateFirstDayOfWeek,
  updateLifeStage,
  updateNotificationsEnabled,
  updateColorTheme,
  updateTheme,
} from "@/db/repositories/settings-repository";
import { normalizeColorThemeId } from "@/theme";
import { useAppStore } from "@/stores/app-store";
import type { AppSettings, ColorThemeId, CycleSettings, LifeStage, ThemePreference, UserProfile } from "@/types";

async function syncReminders(enabled: boolean): Promise<void> {
  const { rescheduleAllReminders } = await import("@/services/notification-service");
  await rescheduleAllReminders(enabled);
}

type SettingsState = {
  profile: UserProfile | null;
  settings: AppSettings | null;
  cycleSettings: CycleSettings | null;
  lifeStage: LifeStage | null;
  loading: boolean;
  savingLifeStage: boolean;
  error: string | null;
  refresh: (options?: { silent?: boolean }) => Promise<void>;
  setTheme: (theme: ThemePreference) => Promise<void>;
  setColorTheme: (colorTheme: ColorThemeId) => Promise<void>;
  setFirstDayOfWeek: (value: 0 | 1) => Promise<void>;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  setLifeStage: (stage: LifeStage) => Promise<void>;
  setCycleDefaults: (cycleDays: number, periodDays: number) => Promise<void>;
};

export const useSettingsStore = create<SettingsState>((set, get) => ({
  profile: null,
  settings: null,
  cycleSettings: null,
  lifeStage: null,
  loading: false,
  savingLifeStage: false,
  error: null,

  refresh: async (options) => {
    const silent = options?.silent ?? false;
    if (!silent) {
      set({ loading: true, error: null });
    }
    try {
      const [profile, settings, cycleSettings] = await Promise.all([
        getUserProfile(),
        getAppSettings(),
        getCycleSettings(),
      ]);
      set({
        profile,
        settings,
        cycleSettings,
        lifeStage: profile?.life_stage ?? null,
        loading: false,
      });
      if (settings) {
        const colorThemeId = normalizeColorThemeId(settings.color_theme, settings.theme);
        useAppStore.getState().setColorTheme(colorThemeId);
      }
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : "Failed to load settings",
      });
    }
  },

  setTheme: async (theme) => {
    await updateTheme(theme);
    await get().refresh({ silent: true });
  },

  setColorTheme: async (colorTheme) => {
    await updateColorTheme(colorTheme);
    useAppStore.getState().setColorTheme(colorTheme);
    await get().refresh({ silent: true });
  },

  setFirstDayOfWeek: async (value) => {
    await updateFirstDayOfWeek(value);
    await get().refresh({ silent: true });
  },

  setNotificationsEnabled: async (enabled) => {
    await updateNotificationsEnabled(enabled);
    await syncReminders(enabled);
    await get().refresh({ silent: true });
  },

  setLifeStage: async (stage) => {
    const previous = get().lifeStage;
    set({ lifeStage: stage, savingLifeStage: true, error: null });
    try {
      const profile = await updateLifeStage(stage);
      const cycleSettings = await getCycleSettings();
      set({
        profile,
        lifeStage: profile.life_stage,
        cycleSettings,
        savingLifeStage: false,
      });
      void import("@/stores/prediction-store").then(({ usePredictionStore }) =>
        usePredictionStore.getState().recalculate(),
      );
    } catch (error) {
      set({
        lifeStage: previous,
        savingLifeStage: false,
        error: error instanceof Error ? error.message : "Failed to update life stage",
      });
      throw error;
    }
  },

  setCycleDefaults: async (cycleDays, periodDays) => {
    await updateCycleDefaults(cycleDays, periodDays);
    const { usePredictionStore } = await import("@/stores/prediction-store");
    await usePredictionStore.getState().recalculate();
    await get().refresh({ silent: true });
  },
}));
