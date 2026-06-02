import { getDatabase } from "@/db/client";
import type { DailyLog, DailyLogDraft, FlowLevel, Mood, Symptom } from "@/types";

function newId(): string {
  return `log_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

type DailyLogRow = Omit<DailyLog, "symptom_ids">;

async function attachSymptomsBatch(
  db: Awaited<ReturnType<typeof getDatabase>>,
  rows: DailyLogRow[],
): Promise<DailyLog[]> {
  if (rows.length === 0) return [];

  const placeholders = rows.map(() => "?").join(",");
  const ids = rows.map((r) => r.id);
  const links = await db.getAllAsync<{ daily_log_id: string; symptom_id: string }>(
    `SELECT daily_log_id, symptom_id FROM daily_log_symptoms WHERE daily_log_id IN (${placeholders})`,
    ids,
  );

  const symptomsByLog = new Map<string, string[]>();
  for (const link of links) {
    const list = symptomsByLog.get(link.daily_log_id) ?? [];
    list.push(link.symptom_id);
    symptomsByLog.set(link.daily_log_id, list);
  }

  return rows.map((row) => ({
    ...row,
    symptom_ids: symptomsByLog.get(row.id) ?? [],
  }));
}

export async function listActiveMoods(): Promise<Mood[]> {
  const db = await getDatabase();
  return db.getAllAsync<Mood>("SELECT * FROM moods WHERE is_active = 1 ORDER BY valence DESC, label ASC");
}

export async function listActiveSymptoms(): Promise<Symptom[]> {
  const db = await getDatabase();
  return db.getAllAsync<Symptom>("SELECT * FROM symptoms WHERE is_active = 1 ORDER BY label ASC");
}

export async function getLogByDate(logDate: string): Promise<DailyLog | null> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<DailyLogRow>("SELECT * FROM daily_logs WHERE log_date = ?", [logDate]);
  if (!row) return null;
  const [log] = await attachSymptomsBatch(db, [row]);
  return log ?? null;
}

export async function listLogsInRange(startIso: string, endIso: string): Promise<DailyLog[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<DailyLogRow>(
    "SELECT * FROM daily_logs WHERE log_date >= ? AND log_date <= ? ORDER BY log_date DESC",
    [startIso, endIso],
  );
  return attachSymptomsBatch(db, rows);
}

export async function listAllLogs(limit = 200): Promise<DailyLog[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<DailyLogRow>(
    "SELECT * FROM daily_logs ORDER BY log_date DESC LIMIT ?",
    [limit],
  );
  return attachSymptomsBatch(db, rows);
}

export async function getLogDatesInRange(startIso: string, endIso: string): Promise<string[]> {
  const db = await getDatabase();
  const rows = await db.getAllAsync<{ log_date: string }>(
    "SELECT log_date FROM daily_logs WHERE log_date >= ? AND log_date <= ?",
    [startIso, endIso],
  );
  return rows.map((r) => r.log_date);
}

async function replaceSymptoms(db: Awaited<ReturnType<typeof getDatabase>>, logId: string, symptomIds: string[]) {
  await db.runAsync("DELETE FROM daily_log_symptoms WHERE daily_log_id = ?", [logId]);
  for (const symptomId of symptomIds) {
    await db.runAsync(
      "INSERT INTO daily_log_symptoms (daily_log_id, symptom_id) VALUES (?, ?)",
      [logId, symptomId],
    );
  }
}

export async function upsertDailyLog(draft: DailyLogDraft): Promise<DailyLog> {
  const db = await getDatabase();
  const existing = await getLogByDate(draft.logDate);
  const now = new Date().toISOString();
  const flow = draft.flowLevel as FlowLevel | null;

  if (existing) {
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `UPDATE daily_logs SET flow_level = ?, mood_id = ?, energy_level = ?, pain_level = ?, notes = ?, updated_at = ?
         WHERE id = ?`,
        [flow, draft.moodId, draft.energyLevel, draft.painLevel, draft.notes, now, existing.id],
      );
      await replaceSymptoms(db, existing.id, draft.symptomIds);
    });
    const updated = await getLogByDate(draft.logDate);
    if (!updated) throw new Error("Failed to update log");
    return updated;
  }

  const id = newId();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO daily_logs (id, log_date, flow_level, mood_id, energy_level, pain_level, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, draft.logDate, flow, draft.moodId, draft.energyLevel, draft.painLevel, draft.notes, now, now],
    );
    await replaceSymptoms(db, id, draft.symptomIds);
  });
  const created = await getLogByDate(draft.logDate);
  if (!created) throw new Error("Failed to create log");
  return created;
}

export async function deleteLogByDate(logDate: string): Promise<void> {
  const db = await getDatabase();
  const existing = await getLogByDate(logDate);
  if (!existing) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync("DELETE FROM daily_log_symptoms WHERE daily_log_id = ?", [existing.id]);
    await db.runAsync("DELETE FROM daily_logs WHERE id = ?", [existing.id]);
  });
}

export function isLogEmpty(draft: DailyLogDraft): boolean {
  return (
    draft.flowLevel === null &&
    draft.moodId === null &&
    draft.energyLevel === null &&
    draft.painLevel === null &&
    !draft.notes?.trim() &&
    draft.symptomIds.length === 0
  );
}
