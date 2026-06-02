import type { LifeStage, TrackingGoal } from "@/types";

export function trackingGoalForLifeStage(stage: LifeStage): TrackingGoal {
  if (stage === "ttc") return "ttc";
  if (stage === "tracking_only") return "tracking_only";
  return "health_awareness";
}
