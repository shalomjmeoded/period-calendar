/**
 * Irregularity detection uses spread (max − min) and standard deviation over recent cycles.
 * Calendar/rhythm methods are unreliable when cycles vary (see fertility-awareness limitations).
 */

const SPREAD_THRESHOLD_DAYS = 7;
const SD_THRESHOLD_DAYS = 3;

export function computeStdDev(values: number[]): number {
  if (values.length === 0) return 0;
  const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
  const variance = values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

export function detectIrregularity(cycleLengths: number[]): {
  isIrregular: boolean;
  spread: number;
  sd: number;
} {
  if (cycleLengths.length < 2) {
    return { isIrregular: false, spread: 0, sd: 0 };
  }
  const min = Math.min(...cycleLengths);
  const max = Math.max(...cycleLengths);
  const spread = max - min;
  const sd = computeStdDev(cycleLengths);
  const isIrregular = spread >= SPREAD_THRESHOLD_DAYS || sd >= SD_THRESHOLD_DAYS;
  return { isIrregular, spread, sd };
}
