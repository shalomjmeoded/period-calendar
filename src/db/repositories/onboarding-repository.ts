import { getDatabase } from "@/db/client";
import {
  CYCLE_SETTINGS_ID,
  PROFILE_ID,
  SETTINGS_ID,
} from "@/constants/ids";
import { periodEndFromStart } from "@/modules/validation/rules";
import { trackingGoalForLifeStage } from "@/modules/life-stage/tracking-goal";
import type { OnboardingSubmitPayload } from "@/types";

function newId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function submitOnboarding(payload: OnboardingSubmitPayload): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO user_profile (id, created_at, updated_at, is_onboarded, life_stage, birth_year)
       VALUES (?, ?, ?, 1, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         updated_at = excluded.updated_at,
         is_onboarded = 1,
         life_stage = excluded.life_stage,
         birth_year = excluded.birth_year`,
      [PROFILE_ID, now, now, payload.lifeStage, payload.birthYear ?? null],
    );

    await db.runAsync(
      `INSERT INTO cycle_settings (
         id, profile_id, avg_cycle_length_days, avg_period_length_days,
         last_period_start, tracking_goal, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         avg_cycle_length_days = excluded.avg_cycle_length_days,
         avg_period_length_days = excluded.avg_period_length_days,
         last_period_start = excluded.last_period_start,
         tracking_goal = excluded.tracking_goal,
         updated_at = excluded.updated_at`,
      [
        CYCLE_SETTINGS_ID,
        PROFILE_ID,
        payload.avgCycleLengthDays,
        payload.avgPeriodLengthDays,
        payload.lastPeriodStart,
        trackingGoalForLifeStage(payload.lifeStage),
        now,
      ],
    );

    await db.runAsync(
      `INSERT INTO settings (
         id, profile_id, theme, color_theme, first_day_of_week, notifications_enabled,
         privacy_lock_enabled, disclaimer_ack_at, updated_at
       ) VALUES (?, ?, ?, 'rose', 0, ?, 0, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         theme = excluded.theme,
         notifications_enabled = excluded.notifications_enabled,
         disclaimer_ack_at = excluded.disclaimer_ack_at,
         updated_at = excluded.updated_at`,
      [
        SETTINGS_ID,
        PROFILE_ID,
        payload.theme ?? "system",
        payload.notificationsEnabled ? 1 : 0,
        payload.disclaimerAckAt,
        now,
      ],
    );

    if (payload.lastPeriodStart) {
      const end = periodEndFromStart(payload.lastPeriodStart, payload.avgPeriodLengthDays);
      const periodId = newId("period");
      await db.runAsync(
        `INSERT INTO periods (id, start_date, end_date, source, created_at, updated_at, deleted_at)
         VALUES (?, ?, ?, 'onboarding', ?, ?, NULL)`,
        [periodId, payload.lastPeriodStart, end, now, now],
      );
    }

    if (payload.notificationsEnabled) {
      const reminders = [
        {
          id: "reminder_period_expected",
          type: "period_expected",
          title: "Period may start soon",
          body: "Check your calendar and log if your period started.",
          hour: 9,
          minute: 0,
        },
        {
          id: "reminder_log_today",
          type: "log_today",
          title: "Log today",
          body: "Take a moment to log flow, mood, or symptoms.",
          hour: 20,
          minute: 0,
        },
      ];
      for (const r of reminders) {
        await db.runAsync(
          `INSERT INTO reminders (id, type, title, body, hour, minute, days_mask, is_enabled, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, NULL, 1, ?, ?)
           ON CONFLICT(id) DO UPDATE SET is_enabled = 1, updated_at = excluded.updated_at`,
          [r.id, r.type, r.title, r.body, r.hour, r.minute, now, now],
        );
      }
    }

    const keys = payload.selectedSymptomKeys;
    if (keys.length > 0) {
      const placeholders = keys.map(() => "?").join(",");
      await db.runAsync(`UPDATE symptoms SET is_active = 0 WHERE is_default = 1`);
      await db.runAsync(
        `UPDATE symptoms SET is_active = 1 WHERE key IN (${placeholders})`,
        keys,
      );
    }

    if (payload.lifeStage === "perimenopause") {
      await db.runAsync(
        `UPDATE symptoms SET is_active = 1 WHERE key IN ('hot_flashes','night_sweats','sleep_disruption','mood_swings')`,
      );
    }
  });
}
