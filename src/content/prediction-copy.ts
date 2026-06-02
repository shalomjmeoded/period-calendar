import type { ConfidenceLevel } from "@/types";

export function formatConfidenceLevel(level: ConfidenceLevel): string {
  switch (level) {
    case "low":
      return "Low";
    case "medium":
      return "Medium";
    case "high":
      return "High";
    default:
      return "Low";
  }
}

export const PREDICTION_LABELS = {
  nextPeriodEstimate: "Next period (estimate)",
  ovulationEstimate: "Ovulation (estimate)",
  fertileWindowEstimate: "Fertile window (estimate)",
  confidence: "Estimate confidence",
} as const;
