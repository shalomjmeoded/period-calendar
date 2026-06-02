import type { LifeStage } from "@/types";
import {
  TYPICAL_ADULT_CYCLE_MAX,
  TYPICAL_ADULT_CYCLE_MIN,
  TYPICAL_PERIOD_BLEED_MAX,
  TYPICAL_PERIOD_BLEED_MIN,
  TYPICAL_TEEN_CYCLE_MAX,
  TYPICAL_TEEN_CYCLE_MIN,
} from "@/modules/prediction/constants";

export const LIFE_STAGE_OPTIONS: { value: LifeStage; label: string; description: string }[] = [
  { value: "teen", label: "Teen / newer cycles", description: "Gentle guidance when cycles are still settling." },
  { value: "adult", label: "Adult", description: "Estimates based on common adult cycle patterns." },
  { value: "perimenopause", label: "Perimenopause", description: "Support when cycles and symptoms are changing." },
  { value: "ttc", label: "Trying to conceive", description: "Optional fertile-window estimates with clear limits." },
  { value: "tracking_only", label: "Tracking only", description: "Log periods and symptoms without fertility focus." },
];

export const WHEN_TO_SEEK_CARE =
  "Talk to a clinician for severe pain, very heavy bleeding, unexpected bleeding, or major cycle changes. Bleeding after 12 months without a period should be discussed with a clinician promptly. This app does not replace medical care.";

export function lifeStageEducation(stage: LifeStage): string {
  switch (stage) {
    case "teen":
      return `Early cycles are often irregular while your body adjusts. Many teens see cycles roughly every ${TYPICAL_TEEN_CYCLE_MIN}–${TYPICAL_TEEN_CYCLE_MAX} days, but wider variation can be normal. Estimates here are gentle guides—not rules.`;
    case "perimenopause":
      return "Perimenopause can cause irregular, lighter, heavier, shorter, or longer cycles. Hot flashes, night sweats, sleep changes, and mood changes are common. Predictions stay low-confidence when patterns vary.";
    case "ttc":
      return "Fertile-window and ovulation hints are estimates only. Confirm timing with ovulation tests or a clinician when trying to conceive. Do not rely on this app for contraception.";
    case "tracking_only":
      return "You can log periods and how you feel without fertility estimates on Today.";
    default:
      return `Many adults see cycles roughly every ${TYPICAL_ADULT_CYCLE_MIN}–${TYPICAL_ADULT_CYCLE_MAX} days, though healthy variation exists. Bleeding often lasts about ${TYPICAL_PERIOD_BLEED_MIN}–${TYPICAL_PERIOD_BLEED_MAX} days.`;
  }
}
