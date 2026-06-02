import { getDatabase } from "@/db/client";
import { CYCLE_SETTINGS_ID, PROFILE_ID, SETTINGS_ID } from "@/constants/ids";
import { trackingGoalForLifeStage } from "@/modules/life-stage/tracking-goal";
import { colorThemeToLegacyAppearance } from "@/theme";
import type { AppSettings, ColorThemeId, CycleSettings, LifeStage, ThemePreference, UserProfile } from "@/types";

export async function getAppSettings(): Promise<AppSettings | null> {
  const db = await getDatabase();
  return db.getFirstAsync<AppSettings>("SELECT * FROM settings WHERE id = ?", [SETTINGS_ID]);
}

export async function getCycleSettings(): Promise<CycleSettings | null> {
  const db = await getDatabase();
  return db.getFirstAsync<CycleSettings>("SELECT * FROM cycle_settings WHERE id = ?", [CYCLE_SETTINGS_ID]);
}

export async function getFirstDayOfWeek(): Promise<0 | 1> {
  const settings = await getAppSettings();
  return settings?.first_day_of_week ?? 0;
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const db = await getDatabase();
  return db.getFirstAsync<UserProfile>("SELECT * FROM user_profile WHERE id = ?", [PROFILE_ID]);
}

export async function updateTheme(theme: ThemePreference): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync("UPDATE settings SET theme = ?, updated_at = ? WHERE id = ?", [theme, now, SETTINGS_ID]);
}

export async function updateColorTheme(colorTheme: ColorThemeId): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const legacyTheme = colorThemeToLegacyAppearance(colorTheme);
  await db.runAsync(
    "UPDATE settings SET color_theme = ?, theme = ?, updated_at = ? WHERE id = ?",
    [colorTheme, legacyTheme, now, SETTINGS_ID],
  );
}

export async function updateFirstDayOfWeek(value: 0 | 1): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync("UPDATE settings SET first_day_of_week = ?, updated_at = ? WHERE id = ?", [
    value,
    now,
    SETTINGS_ID,
  ]);
}

export async function updateNotificationsEnabled(enabled: boolean): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync("UPDATE settings SET notifications_enabled = ?, updated_at = ? WHERE id = ?", [
    enabled ? 1 : 0,
    now,
    SETTINGS_ID,
  ]);
}

export async function updateLifeStage(lifeStage: LifeStage): Promise<UserProfile> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  const updateResult = await db.runAsync(
    "UPDATE user_profile SET life_stage = ?, updated_at = ? WHERE id = ?",
    [lifeStage, now, PROFILE_ID],
  );

  if (updateResult.changes === 0) {
    await db.runAsync(
      `INSERT INTO user_profile (id, created_at, updated_at, is_onboarded, life_stage, birth_year)
       VALUES (?, ?, ?, 1, ?, NULL)`,
      [PROFILE_ID, now, now, lifeStage],
    );
  }

  const trackingGoal = trackingGoalForLifeStage(lifeStage);
  const cycleResult = await db.runAsync(
    "UPDATE cycle_settings SET tracking_goal = ?, updated_at = ? WHERE id = ?",
    [trackingGoal, now, CYCLE_SETTINGS_ID],
  );

  if (cycleResult.changes === 0) {
    await db.runAsync(
      `INSERT INTO cycle_settings (
         id, profile_id, avg_cycle_length_days, avg_period_length_days,
         last_period_start, tracking_goal, updated_at
       ) VALUES (?, ?, 28, 5, NULL, ?, ?)`,
      [CYCLE_SETTINGS_ID, PROFILE_ID, trackingGoal, now],
    );
  }

  const profile = await getUserProfile();
  if (!profile) {
    throw new Error("Could not save life stage. Complete onboarding first.");
  }

  return profile;
}

export async function updateCycleDefaults(avgCycleLengthDays: number, avgPeriodLengthDays: number): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE cycle_settings SET avg_cycle_length_days = ?, avg_period_length_days = ?, updated_at = ? WHERE id = ?`,
    [avgCycleLengthDays, avgPeriodLengthDays, now, CYCLE_SETTINGS_ID],
  );
}
