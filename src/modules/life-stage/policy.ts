import type { LifeStage } from "@/types";

/** Caps prediction confidence by life stage (never implies clinical certainty). */
export function maxConfidenceForLifeStage(lifeStage: LifeStage): "low" | "medium" | "high" {
  if (lifeStage === "teen" || lifeStage === "perimenopause" || lifeStage === "tracking_only") {
    return "medium";
  }
  return "high";
}

export function shouldShowFertilityEstimates(lifeStage: LifeStage): boolean {
  return lifeStage === "ttc" || lifeStage === "adult";
}

export function shouldEmphasizeFertilityOnToday(lifeStage: LifeStage): boolean {
  return lifeStage === "ttc";
}

export function symptomTagsForLifeStage(lifeStage: LifeStage): string[] {
  if (lifeStage === "perimenopause") {
    return ["all", "perimenopause"];
  }
  return ["all"];
}
