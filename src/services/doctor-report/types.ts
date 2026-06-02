import type { ConfidenceLevel, InsightsSummary, LifeStage, PredictionRecord } from "@/types";
import type { DoctorReportDateRange } from "./report-range";

export type { DoctorReportDateRange, DoctorReportRangeKey } from "./report-range";

export type DoctorReportPeriodRow = {
  startDate: string;
  endDate: string;
  lengthDays: number;
  source: string;
};

export type DoctorReportLogRow = {
  date: string;
  flow: string;
  mood: string;
  symptoms: string;
  notes: string;
};

export type DoctorReportData = {
  generatedAtIso: string;
  range: DoctorReportDateRange;
  hasAnyDataEver: boolean;
  isEmptyForRange: boolean;
  lifeStage: LifeStage | null;
  lifeStageLabel: string;
  avgCycleLengthDays: number | null;
  avgPeriodLengthDays: number | null;
  insights: InsightsSummary | null;
  prediction: PredictionRecord | null;
  periods: DoctorReportPeriodRow[];
  logs: DoctorReportLogRow[];
  algorithmVersion: string | null;
};

export type DoctorReportExportResult =
  | { ok: true; uri: string }
  | { ok: false; message: string };

export function formatConfidenceForReport(level: ConfidenceLevel): string {
  return level.charAt(0).toUpperCase() + level.slice(1);
}
