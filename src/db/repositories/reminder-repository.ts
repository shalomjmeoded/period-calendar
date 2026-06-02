import { getDatabase } from "@/db/client";

export interface ReminderRow {
  id: string;
  type: string;
  title: string;
  body: string;
  hour: number;
  minute: number;
  days_mask: string | null;
  is_enabled: number;
  last_scheduled_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function listReminders(): Promise<ReminderRow[]> {
  const db = await getDatabase();
  return db.getAllAsync<ReminderRow>("SELECT * FROM reminders ORDER BY type ASC");
}

export async function setReminderEnabled(id: string, enabled: boolean): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync("UPDATE reminders SET is_enabled = ?, updated_at = ? WHERE id = ?", [
    enabled ? 1 : 0,
    now,
    id,
  ]);
}

export async function updateReminderTime(id: string, hour: number, minute: number): Promise<void> {
  const db = await getDatabase();
  const now = new Date().toISOString();
  await db.runAsync("UPDATE reminders SET hour = ?, minute = ?, updated_at = ? WHERE id = ?", [
    hour,
    minute,
    now,
    id,
  ]);
}
