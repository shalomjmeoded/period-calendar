import {
  addDays,
  differenceInCalendarDays,
  format,
  parseISO,
  startOfToday,
} from "date-fns";
import type { CycleSettings, CycleStatusSummary, Period } from "@/types";
import { isDateInPeriod } from "@/db/repositories/period-repository";

function findPeriodForDate(dateIso: string, periods: Period[]): Period | null {
  for (const period of periods) {
    if (isDateInPeriod(dateIso, period)) return period;
  }
  return null;
}

function latestPeriodStart(periods: Period[]): Period | null {
  if (periods.length === 0) return null;
  return [...periods].sort((a, b) => b.start_date.localeCompare(a.start_date))[0] ?? null;
}

export function computeCycleStatus(periods: Period[], cycleSettings: CycleSettings | null): CycleStatusSummary {
  const today = startOfToday();
  const todayIso = format(today, "yyyy-MM-dd");
  const avgCycleLengthDays = cycleSettings?.avg_cycle_length_days ?? 28;
  const avgPeriodLengthDays = cycleSettings?.avg_period_length_days ?? 5;

  const activePeriod = findPeriodForDate(todayIso, periods);
  const lastPeriod = latestPeriodStart(periods);

  if (!lastPeriod) {
    return {
      todayIso,
      phase: "unknown",
      onPeriod: false,
      periodDay: null,
      cycleDay: null,
      lastPeriodStart: null,
      lastPeriodEnd: null,
      daysUntilTypicalCycleEnd: null,
      avgCycleLengthDays,
      avgPeriodLengthDays,
      headline: "No periods logged yet",
      detail: "Log your period to see cycle day and status here.",
    };
  }

  const onPeriod = Boolean(activePeriod);
  const periodDay = activePeriod
    ? differenceInCalendarDays(today, parseISO(activePeriod.start_date)) + 1
    : null;

  const cycleDay = differenceInCalendarDays(today, parseISO(lastPeriod.start_date)) + 1;
  const typicalCycleEnd = addDays(parseISO(lastPeriod.start_date), avgCycleLengthDays - 1);
  const daysUntilTypicalCycleEnd = onPeriod
    ? null
    : Math.max(0, differenceInCalendarDays(typicalCycleEnd, today));

  let headline: string;
  let detail: string;
  if (onPeriod && periodDay !== null) {
    headline = `Day ${periodDay} of your period`;
    detail = `Cycle day ${cycleDay} since ${lastPeriod.start_date}.`;
  } else {
    headline = `Cycle day ${cycleDay}`;
    detail =
      daysUntilTypicalCycleEnd !== null && daysUntilTypicalCycleEnd === 0
        ? "You are around your typical cycle length (not a prediction)."
        : daysUntilTypicalCycleEnd !== null
          ? `About ${daysUntilTypicalCycleEnd} days until your typical cycle length (${avgCycleLengthDays} days).`
          : "Keep logging to track your cycle.";
  }

  return {
    todayIso,
    phase: onPeriod ? "on_period" : "between_periods",
    onPeriod,
    periodDay,
    cycleDay,
    lastPeriodStart: lastPeriod.start_date,
    lastPeriodEnd: lastPeriod.end_date,
    daysUntilTypicalCycleEnd,
    avgCycleLengthDays,
    avgPeriodLengthDays,
    headline,
    detail,
  };
}
