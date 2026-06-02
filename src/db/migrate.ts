import { Asset } from "expo-asset";
import { Platform } from "react-native";
import type * as SQLite from "expo-sqlite";
import { getDatabase } from "./client";

const MIGRATION_MODULES: { version: string; moduleId: number }[] = [
  { version: "001_initial_core", moduleId: require("./migrations/001_initial_core.sql") },
  { version: "002_seed_reference_data", moduleId: require("./migrations/002_seed_reference_data.sql") },
  { version: "003_prediction_cache", moduleId: require("./migrations/003_prediction_cache.sql") },
  { version: "004_indexes_and_constraints", moduleId: require("./migrations/004_indexes_and_constraints.sql") },
  { version: "005_color_theme", moduleId: require("./migrations/005_color_theme.sql") },
];

let migrationsPromise: Promise<void> | null = null;

export function resetMigrationPromise(): void {
  migrationsPromise = null;
}

async function loadSql(moduleId: number): Promise<string> {
  const asset = Asset.fromModule(moduleId);
  await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  if (!uri) {
    throw new Error("Migration asset has no URI");
  }
  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error(`Failed to load migration (${response.status})`);
  }
  const text = await response.text();
  if (!text.trim()) {
    throw new Error("Migration file is empty");
  }
  return text;
}

/**
 * Split SQL on semicolons without breaking CREATE TRIGGER ... BEGIN ... END blocks.
 */
export function splitStatements(sql: string): string[] {
  const statements: string[] = [];
  let buffer = "";

  for (const part of sql.split(";")) {
    const trimmedPart = part.trim();
    if (!buffer && (!trimmedPart || trimmedPart.startsWith("--"))) {
      continue;
    }

    buffer = buffer ? `${buffer};${part}` : part;
    const normalized = buffer.replace(/\s+/g, " ").toUpperCase();
    const isTrigger = /CREATE\s+TRIGGER/.test(normalized);
    const endsTriggerBlock = /\bEND\s*$/i.test(buffer.trim());

    if (isTrigger && !endsTriggerBlock) {
      continue;
    }

    const statement = buffer.trim();
    if (statement.length > 0) {
      statements.push(statement);
    }
    buffer = "";
  }

  const trailing = buffer.trim();
  if (trailing.length > 0) {
    statements.push(trailing);
  }

  return statements;
}

async function hasTable(db: SQLite.SQLiteDatabase, tableName: string): Promise<boolean> {
  const row = await db.getFirstAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ? LIMIT 1",
    [tableName],
  );
  return Boolean(row?.name);
}

async function repairMigrationStateIfNeeded(db: SQLite.SQLiteDatabase): Promise<void> {
  if (await hasTable(db, "daily_logs")) {
    return;
  }

  if (await hasTable(db, "schema_migrations")) {
    await db.execAsync("DELETE FROM schema_migrations;");
  }
}

async function assertCoreSchema(db: SQLite.SQLiteDatabase): Promise<void> {
  if (!(await hasTable(db, "daily_logs"))) {
    throw new Error("Database schema incomplete after migrations");
  }
}

async function applyMigration(
  db: SQLite.SQLiteDatabase,
  statements: string[],
  version: string,
): Promise<void> {
  if (statements.length === 0) {
    throw new Error(`Migration ${version} produced no SQL statements`);
  }

  const stampMigration = async () => {
    await db.runAsync("INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)", [
      version,
      new Date().toISOString(),
    ]);
  };

  if (Platform.OS === "web") {
    for (const statement of statements) {
      await db.execAsync(`${statement};`);
    }
    await stampMigration();
    return;
  }

  await db.withTransactionAsync(async () => {
    for (const statement of statements) {
      await db.execAsync(`${statement};`);
    }
    await stampMigration();
  });
}

async function runMigrationsOnDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  await repairMigrationStateIfNeeded(db);

  await db.execAsync(
    "CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL);",
  );

  for (const migration of MIGRATION_MODULES) {
    const applied = await db.getFirstAsync<{ version: string }>(
      "SELECT version FROM schema_migrations WHERE version = ?",
      [migration.version],
    );
    if (applied) continue;

    const sql = await loadSql(migration.moduleId);
    const statements = splitStatements(sql);
    await applyMigration(db, statements, migration.version);
  }

  await assertCoreSchema(db);
}

export async function runMigrationsForDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  if (!migrationsPromise) {
    migrationsPromise = runMigrationsOnDatabase(db).catch((error) => {
      migrationsPromise = null;
      throw error;
    });
  }
  return migrationsPromise;
}

export async function runMigrations(): Promise<void> {
  const db = await getDatabase();
  return runMigrationsForDatabase(db);
}

export async function isOnboarded(): Promise<boolean> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ is_onboarded: number }>(
    "SELECT is_onboarded FROM user_profile WHERE is_onboarded = 1 LIMIT 1",
  );
  return Boolean(row?.is_onboarded);
}
