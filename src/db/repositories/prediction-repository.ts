import { format } from "date-fns";
import { getDatabase } from "@/db/client";
import { computePrediction } from "@/modules/prediction/cycle-engine";
import { isDateInPeriod, listPeriods } from "@/db/repositories/period-repository";
import { getCycleSettings, getUserProfile } from "@/db/repositories/settings-repository";
import { shouldShowFertilityEstimates } from "@/modules/life-stage/policy";
import type { PredictionOutput } from "@/modules/prediction/cycle-engine";
import type { Period, PredictionRecord } from "@/types";

function newId(): string {
  return `prediction_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function getLatestPrediction(): Promise<PredictionRecord | null> {
  const db = await getDatabase();
  return db.getFirstAsync<PredictionRecord>(
    "SELECT * FROM predictions ORDER BY generated_at DESC LIMIT 1",
  );
}

export async function savePrediction(output: PredictionOutput): Promise<PredictionRecord> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  const id = newId();
  await db.runAsync(
    `INSERT INTO predictions (
       id, generated_at, next_period_start, next_period_end,
       ovulation_date, fertile_start, fertile_end, confidence_level,
       range_start, range_end, input_cycle_count, algorithm_version
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      now,
      output.next_period_start,
      output.next_period_end,
      output.ovulation_date,
      output.fertile_start,
      output.fertile_end,
      output.confidence_level,
      output.range_start,
      output.range_end,
      output.input_cycle_count,
      output.algorithm_version,
    ],
  );
  const saved = await getLatestPrediction();
  if (!saved) throw new Error("Failed to save prediction");
  return saved;
}

export async function recalculatePredictions(): Promise<PredictionRecord | null> {
  const db = await getDatabase();
  const [periods, cycleSettings, profile] = await Promise.all([
    listPeriods(),
    getCycleSettings(),
    getUserProfile(),
  ]);
  const lifeStage = profile?.life_stage ?? "adult";
  const output = computePrediction({
    periods,
    cycleSettings,
    lifeStage,
    showFertility: shouldShowFertilityEstimates(lifeStage),
  });
  if (!output) {
    await db.runAsync("DELETE FROM predictions");
    return null;
  }
  await db.runAsync("DELETE FROM predictions");
  return savePrediction(output);
}

export function isDateInFertileWindow(dateIso: string, prediction: PredictionRecord | null): boolean {
  if (!prediction?.fertile_start || !prediction?.fertile_end) return false;
  return dateIso >= prediction.fertile_start && dateIso <= prediction.fertile_end;
}

export function isOvulationEstimateDay(dateIso: string, prediction: PredictionRecord | null): boolean {
  return Boolean(prediction?.ovulation_date && prediction.ovulation_date === dateIso);
}

/** Future estimated period window (excludes days already logged as bleeding). */
export function isDateInPredictedPeriod(
  dateIso: string,
  periods: Period[],
  prediction: PredictionRecord | null,
): boolean {
  if (!prediction) return false;
  if (periods.some((p) => isDateInPeriod(dateIso, p))) return false;

  const start = prediction.range_start ?? prediction.next_period_start;
  const end = prediction.range_end ?? prediction.next_period_end;
  if (!start || !end) return false;

  const today = format(new Date(), "yyyy-MM-dd");
  if (dateIso < today) return false;

  return dateIso >= start && dateIso <= end;
}
