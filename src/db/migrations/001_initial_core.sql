PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS user_profile (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_onboarded INTEGER NOT NULL DEFAULT 0 CHECK (is_onboarded IN (0, 1)),
  life_stage TEXT NOT NULL CHECK (life_stage IN ('teen', 'adult', 'perimenopause', 'ttc', 'tracking_only')),
  birth_year INTEGER
);

CREATE TABLE IF NOT EXISTS cycle_settings (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES user_profile(id) ON DELETE CASCADE,
  avg_cycle_length_days INTEGER NOT NULL CHECK (avg_cycle_length_days BETWEEN 15 AND 60),
  avg_period_length_days INTEGER NOT NULL CHECK (avg_period_length_days BETWEEN 1 AND 15),
  last_period_start TEXT,
  tracking_goal TEXT NOT NULL CHECK (tracking_goal IN ('ttc', 'tracking_only', 'health_awareness')),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS periods (
  id TEXT PRIMARY KEY,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('onboarding', 'manual', 'edit', 'import')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT,
  CHECK (date(end_date) >= date(start_date))
);

CREATE TABLE IF NOT EXISTS cycles (
  id TEXT PRIMARY KEY,
  period_start_date TEXT NOT NULL,
  next_period_start_date TEXT,
  cycle_length_days INTEGER,
  period_length_days INTEGER NOT NULL CHECK (period_length_days BETWEEN 1 AND 15),
  is_irregular INTEGER NOT NULL CHECK (is_irregular IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_logs (
  id TEXT PRIMARY KEY,
  log_date TEXT NOT NULL UNIQUE,
  flow_level TEXT CHECK (flow_level IN ('none', 'spotting', 'light', 'medium', 'heavy')),
  mood_id TEXT,
  energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 5),
  pain_level INTEGER CHECK (pain_level BETWEEN 0 AND 10),
  notes TEXT CHECK (length(notes) <= 1000),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS moods (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  valence INTEGER NOT NULL CHECK (valence BETWEEN -2 AND 2),
  is_default INTEGER NOT NULL CHECK (is_default IN (0, 1)),
  is_active INTEGER NOT NULL CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS symptoms (
  id TEXT PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  label TEXT NOT NULL,
  category TEXT NOT NULL,
  life_stage_tags TEXT NOT NULL,
  is_default INTEGER NOT NULL CHECK (is_default IN (0, 1)),
  is_active INTEGER NOT NULL CHECK (is_active IN (0, 1))
);

CREATE TABLE IF NOT EXISTS daily_log_symptoms (
  daily_log_id TEXT NOT NULL REFERENCES daily_logs(id) ON DELETE CASCADE,
  symptom_id TEXT NOT NULL REFERENCES symptoms(id) ON DELETE CASCADE,
  PRIMARY KEY (daily_log_id, symptom_id)
);

CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('period_expected', 'log_today', 'custom')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  hour INTEGER NOT NULL CHECK (hour BETWEEN 0 AND 23),
  minute INTEGER NOT NULL CHECK (minute BETWEEN 0 AND 59),
  days_mask TEXT,
  is_enabled INTEGER NOT NULL CHECK (is_enabled IN (0, 1)),
  last_scheduled_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS settings (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL UNIQUE REFERENCES user_profile(id) ON DELETE CASCADE,
  theme TEXT NOT NULL CHECK (theme IN ('system', 'light', 'dark')),
  first_day_of_week INTEGER NOT NULL CHECK (first_day_of_week IN (0, 1)),
  notifications_enabled INTEGER NOT NULL CHECK (notifications_enabled IN (0, 1)),
  privacy_lock_enabled INTEGER NOT NULL CHECK (privacy_lock_enabled IN (0, 1)),
  disclaimer_ack_at TEXT,
  updated_at TEXT NOT NULL
);
