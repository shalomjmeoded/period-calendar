import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import { ALGORITHM_VERSION } from "@/constants/ids";
import { maxConfidenceForLifeStage } from "@/modules/life-stage/policy";
import {
  FERTILE_DAYS_AFTER_OVULATION_ESTIMATE,
  FERTILE_DAYS_BEFORE_OVULATION_ESTIMATE,
  limitedDataMarginDays,
  MIN_CYCLES_FOR_PERSONAL_AVERAGE,
  OVULATION_DAYS_BEFORE_PREDICTED_PERIOD,
  ROLLING_CYCLE_WINDOW,
} from "@/modules/prediction/constants";
import { detectIrregularity } from "@/modules/prediction/irregularity";
import type { ConfidenceLevel, CycleSettings, LifeStage, Period, PredictionRecord } from "@/types";

export type PredictionOutput = Omit<PredictionRecord, "id" | "generated_at">;

export function getCompletedCycleLengths(periods: Period[]): number[] {
  const sorted = [...periods]
    .filter((p) => !p.deleted_at)
    .sort((a, b) => a.start_date.localeCompare(b.start_date));
  const lengths: number[] = [];
  for (let i = 1; i < sorted.length; i += 1) {
    const days = differenceInCalendarDays(parseISO(sorted[i].start_date), parseISO(sorted[i - 1].start_date));
    if (days > 0) {
      lengths.push(days);
    }
  }
  return lengths;
}

export function rollingAverage(values: number[], maxCycles = ROLLING_CYCLE_WINDOW): number {
  const window = values.slice(-maxCycles);
  if (window.length === 0) return 28;
  return Math.round(window.reduce((sum, v) => sum + v, 0) / window.length);
}

function capConfidence(level: ConfidenceLevel, lifeStage: LifeStage): ConfidenceLevel {
  const cap = maxConfidenceForLifeStage(lifeStage);
  const order: ConfidenceLevel[] = ["low", "medium", "high"];
  return order[Math.min(order.indexOf(level), order.indexOf(cap))] ?? "low";
}

export function computeConfidence(
  cycleCount: number,
  isIrregular: boolean,
  lifeStage: LifeStage,
): ConfidenceLevel {
  if (cycleCount < MIN_CYCLES_FOR_PERSONAL_AVERAGE || isIrregular) {
    return "low";
  }

  if (lifeStage === "tracking_only") {
    return "low";
  }

  if (lifeStage === "perimenopause") {
    return isIrregular ? "low" : capConfidence("medium", lifeStage);
  }

  if (lifeStage === "teen") {
    return capConfidence(cycleCount >= 6 ? "medium" : "low", lifeStage);
  }

  if (cycleCount >= 6) {
    return capConfidence("high", lifeStage);
  }

  return capConfidence("medium", lifeStage);
}

function buildDateRange(predictedStart: Date, marginDays: number): { start: string; end: string } {
  const margin = Math.max(2, marginDays);
  return {
    start: format(addDays(predictedStart, -margin), "yyyy-MM-dd"),
    end: format(addDays(predictedStart, margin), "yyyy-MM-dd"),
  };
}

function irregularMarginDays(cycleLengths: number[], avgLength: number, sd: number): number {
  if (cycleLengths.length === 0) return 5;
  const deviations = cycleLengths.map((len) => Math.abs(len - avgLength));
  const maxDeviation = Math.max(...deviations, 0);
  return Math.max(2, maxDeviation, Math.ceil(sd));
}

export function computePrediction(input: {
  periods: Period[];
  cycleSettings: CycleSettings | null;
  lifeStage: LifeStage;
  showFertility: boolean;
}): PredictionOutput | null {
  const { periods, cycleSettings, lifeStage, showFertility } = input;
  const activePeriods = periods.filter((p) => !p.deleted_at);
  if (activePeriods.length === 0) return null;

  const lastPeriod = [...activePeriods].sort((a, b) => b.start_date.localeCompare(a.start_date))[0];
  const completedLengths = getCompletedCycleLengths(activePeriods);
  const baselineCycle = cycleSettings?.avg_cycle_length_days ?? 28;
  const baselinePeriod = cycleSettings?.avg_period_length_days ?? 5;

  const hasPersonalAverage = completedLengths.length >= MIN_CYCLES_FOR_PERSONAL_AVERAGE;
  const effectiveCycleLength = hasPersonalAverage
    ? rollingAverage(completedLengths, ROLLING_CYCLE_WINDOW)
    : baselineCycle;
  const effectivePeriodLength = baselinePeriod;

  const lastStart = parseISO(lastPeriod.start_date);
  const predictedStart = addDays(lastStart, effectiveCycleLength);
  const predictedEnd = addDays(predictedStart, effectivePeriodLength - 1);

  const recentForIrregularity = completedLengths.slice(-ROLLING_CYCLE_WINDOW);
  const { isIrregular, sd } = detectIrregularity(recentForIrregularity);
  const confidence = computeConfidence(completedLengths.length, isIrregular, lifeStage);

  let rangeStart: string | null = null;
  let rangeEnd: string | null = null;

  if (isIrregular && completedLengths.length >= 2) {
    const margin = irregularMarginDays(recentForIrregularity, effectiveCycleLength, sd);
    const range = buildDateRange(predictedStart, margin);
    rangeStart = range.start;
    rangeEnd = range.end;
  } else if (!hasPersonalAverage) {
    const range = buildDateRange(predictedStart, limitedDataMarginDays(lifeStage));
    rangeStart = range.start;
    rangeEnd = range.end;
  }

  let ovulationDate: string | null = null;
  let fertileStart: string | null = null;
  let fertileEnd: string | null = null;

  if (showFertility) {
    const ovulation = addDays(predictedStart, -OVULATION_DAYS_BEFORE_PREDICTED_PERIOD);
    ovulationDate = format(ovulation, "yyyy-MM-dd");
    fertileStart = format(addDays(ovulation, -FERTILE_DAYS_BEFORE_OVULATION_ESTIMATE), "yyyy-MM-dd");
    fertileEnd = format(addDays(ovulation, FERTILE_DAYS_AFTER_OVULATION_ESTIMATE), "yyyy-MM-dd");
  }

  return {
    next_period_start: format(predictedStart, "yyyy-MM-dd"),
    next_period_end: format(predictedEnd, "yyyy-MM-dd"),
    ovulation_date: ovulationDate,
    fertile_start: fertileStart,
    fertile_end: fertileEnd,
    confidence_level: confidence,
    range_start: rangeStart,
    range_end: rangeEnd,
    input_cycle_count: completedLengths.length,
    algorithm_version: ALGORITHM_VERSION,
  };
}
