import { Platform } from "react-native";
import * as SQLite from "expo-sqlite";
import { DB_NAME } from "@/constants/ids";

function databaseName(): string {
  // Resolve at call time so web bundles never open the OPFS file database.
  return Platform.OS === "web" ? ":memory:" : DB_NAME;
}

let database: SQLite.SQLiteDatabase | null = null;
let openPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function isClientRuntime(): boolean {
  return typeof window !== "undefined";
}

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!isClientRuntime()) {
    throw new Error("Database is only available in the client runtime.");
  }

  if (database) {
    return database;
  }

  if (!openPromise) {
    openPromise = (async () => {
      const { resetMigrationPromise, runMigrationsForDatabase } = await import("@/db/migrate");
      resetMigrationPromise();
      const name = databaseName();
      try {
        const db = await SQLite.openDatabaseAsync(name);
        await db.execAsync("PRAGMA foreign_keys = ON;");
        await runMigrationsForDatabase(db);
        database = db;
        return db;
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(`Could not open SQLite (${name}): ${detail}`);
      }
    })().catch(async (error) => {
      openPromise = null;
      database = null;
      const { resetMigrationPromise } = await import("@/db/migrate");
      resetMigrationPromise();
      throw error;
    });
  }

  return openPromise;
}

export async function closeDatabase(): Promise<void> {
  if (!database && !openPromise) {
    return;
  }
  try {
    const db = database ?? (await openPromise);
    await db?.closeAsync();
  } catch {
    // ignore close errors during teardown
  } finally {
    database = null;
    openPromise = null;
    const { resetMigrationPromise } = await import("@/db/migrate");
    resetMigrationPromise();
  }
}
