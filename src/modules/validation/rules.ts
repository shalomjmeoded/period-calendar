import { addDays, differenceInCalendarDays, isAfter, parseISO, startOfToday } from "date-fns";
import type { LifeStage } from "@/types";

export const CYCLE_LENGTH_MIN = 15;
export const CYCLE_LENGTH_MAX = 60;
export const PERIOD_LENGTH_MIN = 1;
export const PERIOD_LENGTH_MAX = 15;
/** Education / soft guidance — logging still allows wider bounds in DB constraints. */
export const TYPICAL_CYCLE_MIN = 21;
export const TYPICAL_CYCLE_MAX = 35;
export const TYPICAL_TEEN_CYCLE_MIN = 21;
export const TYPICAL_TEEN_CYCLE_MAX = 45;

export type ValidationResult = { ok: true } | { ok: false; message: string };

export function validateLifeStage(value: string | undefined): ValidationResult {
  const allowed: LifeStage[] = ["teen", "adult", "perimenopause", "ttc", "tracking_only"];
  if (!value || !allowed.includes(value as LifeStage)) {
    return { ok: false, message: "Choose the life stage that fits you best." };
  }
  return { ok: true };
}

export function validatePeriodLength(days: number): ValidationResult {
  if (!Number.isInteger(days) || days < PERIOD_LENGTH_MIN || days > PERIOD_LENGTH_MAX) {
    return { ok: false, message: `Period length must be between ${PERIOD_LENGTH_MIN} and ${PERIOD_LENGTH_MAX} days.` };
  }
  return { ok: true };
}

export function validateCycleLength(days: number, lifeStage?: LifeStage): ValidationResult {
  if (!Number.isInteger(days) || days < CYCLE_LENGTH_MIN || days > CYCLE_LENGTH_MAX) {
    return { ok: false, message: `Cycle length must be between ${CYCLE_LENGTH_MIN} and ${CYCLE_LENGTH_MAX} days.` };
  }
  return { ok: true };
}

export function validateLastPeriodDate(isoDate: string | null, required = false): ValidationResult {
  if (!isoDate) {
    return required ? { ok: false, message: "Select your last period start date." } : { ok: true };
  }
  let parsed: Date;
  try {
    parsed = parseISO(isoDate);
  } catch {
    return { ok: false, message: "Enter a valid date." };
  }
  const today = startOfToday();
  if (isAfter(parsed, today)) {
    return { ok: false, message: "Last period start cannot be in the future." };
  }
  if (differenceInCalendarDays(today, parsed) > 365) {
    return { ok: false, message: "Choose a date within the last year for better estimates." };
  }
  return { ok: true };
}

export function periodEndFromStart(startIso: string, periodLengthDays: number): string {
  return addDays(parseISO(startIso), periodLengthDays - 1).toISOString().slice(0, 10);
}

export function validateOnboardingPayload(input: {
  lifeStage?: string;
  avgPeriodLengthDays: number;
  avgCycleLengthDays: number;
  lastPeriodStart: string | null;
}): ValidationResult {
  const life = validateLifeStage(input.lifeStage);
  if (!life.ok) return life;
  const period = validatePeriodLength(input.avgPeriodLengthDays);
  if (!period.ok) return period;
  const cycle = validateCycleLength(input.avgCycleLengthDays, input.lifeStage as LifeStage);
  if (!cycle.ok) return cycle;
  const last = validateLastPeriodDate(input.lastPeriodStart, false);
  if (!last.ok) return last;
  return { ok: true };
}


export function validatePeriodDateRange(startIso: string, endIso: string): ValidationResult {
  let start: Date;
  let end: Date;
  try {
    start = parseISO(startIso);
    end = parseISO(endIso);
  } catch {
    return { ok: false, message: "Enter valid start and end dates." };
  }
  if (isAfter(start, end)) {
    return { ok: false, message: "End date must be on or after the start date." };
  }
  const today = startOfToday();
  if (isAfter(start, today)) {
    return { ok: false, message: "Period start cannot be in the future." };
  }
  if (isAfter(end, today)) {
    return { ok: false, message: "Period end cannot be in the future." };
  }
  const span = differenceInCalendarDays(end, start) + 1;
  if (span < PERIOD_LENGTH_MIN || span > PERIOD_LENGTH_MAX) {
    return {
      ok: false,
      message: `Period span must be between ${PERIOD_LENGTH_MIN} and ${PERIOD_LENGTH_MAX} days.`,
    };
  }
  return { ok: true };
}

export function validateCyclePeriodCrossField(cycleDays: number, periodDays: number): ValidationResult {
  const period = validatePeriodLength(periodDays);
  if (!period.ok) return period;
  const cycle = validateCycleLength(cycleDays);
  if (!cycle.ok) return cycle;
  if (cycleDays < periodDays + 5) {
    return { ok: false, message: "Cycle length should be at least 5 days longer than period length." };
  }
  return { ok: true };
}

const FLOW_LEVELS = ["none", "spotting", "light", "medium", "heavy"] as const;

export function validateDailyLogDraft(draft: {
  flowLevel: string | null;
  energyLevel: number | null;
  painLevel: number | null;
  notes: string | null;
}): ValidationResult {
  if (draft.flowLevel !== null && !FLOW_LEVELS.includes(draft.flowLevel as (typeof FLOW_LEVELS)[number])) {
    return { ok: false, message: "Choose a valid flow level." };
  }
  if (draft.energyLevel !== null && (!Number.isInteger(draft.energyLevel) || draft.energyLevel < 1 || draft.energyLevel > 5)) {
    return { ok: false, message: "Energy must be between 1 and 5." };
  }
  if (draft.painLevel !== null && (!Number.isInteger(draft.painLevel) || draft.painLevel < 0 || draft.painLevel > 10)) {
    return { ok: false, message: "Pain must be between 0 and 10." };
  }
  if (draft.notes && draft.notes.length > 1000) {
    return { ok: false, message: "Notes must be 1000 characters or fewer." };
  }
  return { ok: true };
}

export function datesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart <= bEnd && aEnd >= bStart;
}
