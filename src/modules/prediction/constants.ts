/**
 * Prediction algorithm baselines (estimates only — not medical facts).
 *
 * Trusted-source orientation (for maintainers; not shown to users as citations):
 * - ACOG: adolescent menstruation — cycles often ~21–45 days early on; irregularity can be common.
 * - NHS / Mayo Clinic: perimenopause — cycles may become irregular, shorter/longer, lighter/heavier.
 * - Fertility awareness: ovulation timing varies; calendar/rhythm methods are limited for contraception.
 */

import type { LifeStage } from "@/types";

/** Completed cycles needed before personal rolling average replaces onboarding defaults. */
export const MIN_CYCLES_FOR_PERSONAL_AVERAGE = 3;

/** Rolling window for cycle-length average (most recent N completed cycles). */
export const ROLLING_CYCLE_WINDOW = 6;

/**
 * Ovulation is often approximated ~14 days before the next period start; timing varies widely.
 * Used only for optional fertile-window estimates, not contraception.
 */
export const OVULATION_DAYS_BEFORE_PREDICTED_PERIOD = 14;

/** Fertile-window estimate: ~5 days before through ~1 day after estimated ovulation (rough). */
export const FERTILE_DAYS_BEFORE_OVULATION_ESTIMATE = 5;
export const FERTILE_DAYS_AFTER_OVULATION_ESTIMATE = 1;

/** Typical cycle length ranges for education / limited-data margins (days). */
export const TYPICAL_ADULT_CYCLE_MIN = 21;
export const TYPICAL_ADULT_CYCLE_MAX = 35;
export const TYPICAL_TEEN_CYCLE_MIN = 21;
export const TYPICAL_TEEN_CYCLE_MAX = 45;
export const TYPICAL_PERIOD_BLEED_MIN = 2;
export const TYPICAL_PERIOD_BLEED_MAX = 7;

/** Default range margin when few logged cycles (days each side of point estimate). */
export function limitedDataMarginDays(lifeStage: LifeStage): number {
  switch (lifeStage) {
    case "teen":
      return 7;
    case "perimenopause":
      return 10;
    case "ttc":
    case "adult":
      return 5;
    default:
      return 6;
  }
}
