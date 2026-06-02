CREATE TABLE IF NOT EXISTS predictions (
  id TEXT PRIMARY KEY,
  generated_at TEXT NOT NULL,
  next_period_start TEXT NOT NULL,
  next_period_end TEXT NOT NULL,
  ovulation_date TEXT,
  fertile_start TEXT,
  fertile_end TEXT,
  confidence_level TEXT NOT NULL CHECK (confidence_level IN ('low', 'medium', 'high')),
  range_start TEXT,
  range_end TEXT,
  input_cycle_count INTEGER NOT NULL,
  algorithm_version TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS prediction_inputs (
  id TEXT PRIMARY KEY,
  prediction_id TEXT NOT NULL REFERENCES predictions(id) ON DELETE CASCADE,
  cycle_start TEXT NOT NULL,
  cycle_length_days INTEGER NOT NULL,
  period_length_days INTEGER NOT NULL
);
