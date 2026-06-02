import { differenceInCalendarDays, parseISO } from "date-fns";
import { getDatabase } from "@/db/client";
import { detectIrregularity } from "@/modules/prediction/irregularity";
import { listPeriods } from "@/db/repositories/period-repository";
function newId(): string {
  return `cycle_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export async function rebuildCyclesFromPeriods(): Promise<void> {
  const periods = await listPeriods();
  const sorted = [...periods].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const db = await getDatabase();
  const now = new Date().toISOString();

  await db.runAsync("DELETE FROM cycles");

  const cycleLengths: number[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const period = sorted[i];
    const next = sorted[i + 1];
    const periodLengthDays =
      differenceInCalendarDays(parseISO(period.end_date), parseISO(period.start_date)) + 1;
    let cycleLengthDays: number | null = null;
    if (next) {
      cycleLengthDays = differenceInCalendarDays(parseISO(next.start_date), parseISO(period.start_date));
      if (cycleLengthDays > 0) cycleLengths.push(cycleLengthDays);
    }
    await db.runAsync(
      `INSERT INTO cycles (
         id, period_start_date, next_period_start_date, cycle_length_days,
         period_length_days, is_irregular, created_at
       ) VALUES (?, ?, ?, ?, ?, 0, ?)`,
      [
        newId(),
        period.start_date,
        next?.start_date ?? null,
        cycleLengthDays,
        periodLengthDays,
        now,
      ],
    );
  }

  const { isIrregular } = detectIrregularity(cycleLengths.slice(-6));
  if (isIrregular) {
    await db.runAsync("UPDATE cycles SET is_irregular = 1 WHERE cycle_length_days IS NOT NULL");
  }
}
