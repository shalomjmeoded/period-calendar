import { getDatabase } from "@/db/client";
import type { Period, PeriodDraft, PeriodSource } from "@/types";

function newId(): string {
  return `period_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export class PeriodOverlapError extends Error {
  constructor() {
    super("This period overlaps another logged period.");
    this.name = "PeriodOverlapError";
  }
}

async function findOverlappingPeriod(
  startDate: string,
  endDate: string,
  excludeId?: string,
): Promise<Period | null> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<Period>(
    `SELECT * FROM periods
     WHERE deleted_at IS NULL
       AND date(start_date) <= date(?)
       AND date(end_date) >= date(?)
     ORDER BY start_date DESC`,
    [endDate, startDate],
  );
  return rows.find((p) => p.id !== excludeId) ?? null;
}

export async function listPeriods(includeDeleted = false): Promise<Period[]> {
  const db = await getDatabase();
  if (includeDeleted) {
    return db.getAllAsync<Period>("SELECT * FROM periods ORDER BY start_date DESC");
  }
  return db.getAllAsync<Period>(
    "SELECT * FROM periods WHERE deleted_at IS NULL ORDER BY start_date DESC",
  );
}

export async function getPeriodById(id: string): Promise<Period | null> {
  const db = await getDatabase();
  return db.getFirstAsync<Period>("SELECT * FROM periods WHERE id = ? AND deleted_at IS NULL", [id]);
}

export async function listPeriodsInRange(startIso: string, endIso: string): Promise<Period[]> {
  const db = await getDatabase();
  return db.getAllAsync<Period>(
    `SELECT * FROM periods
     WHERE deleted_at IS NULL
       AND date(start_date) <= date(?)
       AND date(end_date) >= date(?)
     ORDER BY start_date ASC`,
    [endIso, startIso],
  );
}

export async function createPeriod(draft: PeriodDraft): Promise<Period> {
  const overlap = await findOverlappingPeriod(draft.startDate, draft.endDate);
  if (overlap) {
    throw new PeriodOverlapError();
  }
  const db = await getDatabase();
  const now = new Date().toISOString();
  const id = newId();
  const source: PeriodSource = draft.source ?? "manual";
  try {
    await db.runAsync(
      `INSERT INTO periods (id, start_date, end_date, source, created_at, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL)`,
      [id, draft.startDate, draft.endDate, source, now, now],
    );
  } catch (error) {
    if (error instanceof Error && error.message.includes("period_overlap")) {
      throw new PeriodOverlapError();
    }
    throw error;
  }
  const created = await getPeriodById(id);
  if (!created) throw new Error("Failed to create period");
  return created;
}

export async function updatePeriod(id: string, draft: PeriodDraft): Promise<Period> {
  const existing = await getPeriodById(id);
  if (!existing) {
    throw new Error("Period not found");
  }
  const overlap = await findOverlappingPeriod(draft.startDate, draft.endDate, id);
  if (overlap) {
    throw new PeriodOverlapError();
  }

  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE periods SET start_date = ?, end_date = ?, source = 'edit', updated_at = ? WHERE id = ?`,
    [draft.startDate, draft.endDate, now, id],
  );
  const updated = await getPeriodById(id);
  if (!updated) throw new Error("Failed to update period");
  return updated;
}

export async function deletePeriod(id: string): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync("UPDATE periods SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL", [
    now,
    now,
    id,
  ]);
}

export function isDateInPeriod(dateIso: string, period: Period): boolean {
  return dateIso >= period.start_date && dateIso <= period.end_date;
}
