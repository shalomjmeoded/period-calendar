import { differenceInCalendarDays, parseISO } from "date-fns";
import { detectIrregularity } from "@/modules/prediction/irregularity";
import { getCompletedCycleLengths, rollingAverage } from "@/modules/prediction/cycle-engine";
import type { CycleSettings, InsightsSummary, Period } from "@/types";

export function computeInsightsSummary(
  periods: Period[],
  cycleSettings: CycleSettings | null,
): InsightsSummary {
  const active = periods.filter((p) => !p.deleted_at);
  const cycleLengths = getCompletedCycleLengths(active);
  const completedCycleCount = cycleLengths.length;

  if (completedCycleCount === 0) {
    return {
      completedCycleCount: 0,
      avgCycleLengthDays: cycleSettings?.avg_cycle_length_days ?? null,
      avgPeriodLengthDays: cycleSettings?.avg_period_length_days ?? null,
      cycleVariabilityDays: null,
      isIrregular: false,
      canShowTrends: false,
    };
  }

  const periodLengths = active.map(
    (p) => differenceInCalendarDays(parseISO(p.end_date), parseISO(p.start_date)) + 1,
  );
  const avgCycleLengthDays =
    completedCycleCount >= 3 ? rollingAverage(cycleLengths, 6) : cycleSettings?.avg_cycle_length_days ?? null;
  const avgPeriodLengthDays = Math.round(
    periodLengths.reduce((sum, v) => sum + v, 0) / periodLengths.length,
  );
  const { isIrregular, spread } = detectIrregularity(cycleLengths.slice(-6));

  return {
    completedCycleCount,
    avgCycleLengthDays,
    avgPeriodLengthDays,
    cycleVariabilityDays: cycleLengths.length >= 2 ? spread : null,
    isIrregular,
    canShowTrends: completedCycleCount >= 3,
  };
}
