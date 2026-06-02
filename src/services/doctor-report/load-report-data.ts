import { differenceInCalendarDays, parseISO } from "date-fns";
import { LIFE_STAGE_OPTIONS } from "@/content/education";
import { listPeriods, listPeriodsInRange } from "@/db/repositories/period-repository";
import { getLatestPrediction } from "@/db/repositories/prediction-repository";
import { getCycleSettings, getUserProfile } from "@/db/repositories/settings-repository";
import { listActiveMoods, listActiveSymptoms, listAllLogs, listLogsInRange } from "@/db/repositories/log-repository";
import { computeInsightsSummary } from "@/utils/insights";
import { ALGORITHM_VERSION } from "@/constants/ids";
import type { DoctorReportDateRange } from "./report-range";
import type { DoctorReportData, DoctorReportLogRow, DoctorReportPeriodRow } from "./types";

function lifeStageLabel(stage: string | null): string {
  if (!stage) return "Not set";
  return LIFE_STAGE_OPTIONS.find((o) => o.value === stage)?.label ?? stage;
}

function flowLabel(flow: string | null): string {
  if (!flow || flow === "none") return "—";
  return flow.charAt(0).toUpperCase() + flow.slice(1);
}

function hasLogContent(log: {
  flow_level: string | null;
  mood_id: string | null;
  notes: string | null;
  symptom_ids?: string[];
}): boolean {
  if (log.flow_level && log.flow_level !== "none") return true;
  if (log.mood_id) return true;
  if (log.notes?.trim()) return true;
  if (log.symptom_ids && log.symptom_ids.length > 0) return true;
  return false;
}

export async function loadDoctorReportData(range: DoctorReportDateRange): Promise<DoctorReportData> {
  const profile = await getUserProfile();
  const cycleSettings = await getCycleSettings();
  const allPeriods = await listPeriods();
  const periodsInRange = await listPeriodsInRange(range.startIso, range.endIso);
  const prediction = await getLatestPrediction();
  const moods = await listActiveMoods();
  const symptoms = await listActiveSymptoms();
  const logsInRange = await listLogsInRange(range.startIso, range.endIso);
  const anyLog = await listAllLogs(1);

  const moodById = new Map(moods.map((m) => [m.id, m.label]));
  const symptomById = new Map(symptoms.map((s) => [s.id, s.label]));
  const insights = computeInsightsSummary(
    periodsInRange.length > 0 ? periodsInRange : allPeriods,
    cycleSettings,
  );

  const periodRows: DoctorReportPeriodRow[] = [...periodsInRange]
    .sort((a, b) => b.start_date.localeCompare(a.start_date))
    .map((p) => ({
      startDate: p.start_date,
      endDate: p.end_date,
      lengthDays: differenceInCalendarDays(parseISO(p.end_date), parseISO(p.start_date)) + 1,
      source: p.source,
    }));

  const logRows: DoctorReportLogRow[] = logsInRange
    .filter(hasLogContent)
    .slice(0, 120)
    .map((log) => ({
      date: log.log_date,
      flow: flowLabel(log.flow_level),
      mood: log.mood_id ? (moodById.get(log.mood_id) ?? "—") : "—",
      symptoms:
        (log.symptom_ids ?? [])
          .map((id) => symptomById.get(id))
          .filter(Boolean)
          .join(", ") || "—",
      notes: log.notes?.trim() ? log.notes.trim() : "—",
    }));

  const hasAnyDataEver = allPeriods.length > 0 || anyLog.length > 0;
  const isEmptyForRange = periodRows.length === 0 && logRows.length === 0;

  return {
    generatedAtIso: new Date().toISOString(),
    range,
    hasAnyDataEver,
    isEmptyForRange,
    lifeStage: profile?.life_stage ?? null,
    lifeStageLabel: lifeStageLabel(profile?.life_stage ?? null),
    avgCycleLengthDays: insights.avgCycleLengthDays ?? cycleSettings?.avg_cycle_length_days ?? null,
    avgPeriodLengthDays: insights.avgPeriodLengthDays ?? cycleSettings?.avg_period_length_days ?? null,
    insights,
    prediction,
    periods: periodRows,
    logs: logRows,
    algorithmVersion: prediction?.algorithm_version ?? ALGORITHM_VERSION,
  };
}
