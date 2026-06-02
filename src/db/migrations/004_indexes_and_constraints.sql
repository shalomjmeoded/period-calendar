CREATE INDEX IF NOT EXISTS idx_periods_start_date ON periods(start_date) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_periods_end_date ON periods(end_date) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_daily_logs_log_date ON daily_logs(log_date);
CREATE INDEX IF NOT EXISTS idx_cycles_period_start ON cycles(period_start_date);
CREATE INDEX IF NOT EXISTS idx_predictions_generated_at ON predictions(generated_at DESC);

CREATE TRIGGER IF NOT EXISTS trg_periods_no_overlap_insert
BEFORE INSERT ON periods
WHEN NEW.deleted_at IS NULL
BEGIN
  SELECT RAISE(ABORT, 'period_overlap')
  WHERE EXISTS (
    SELECT 1 FROM periods p
    WHERE p.deleted_at IS NULL
      AND date(NEW.start_date) <= date(p.end_date)
      AND date(NEW.end_date) >= date(p.start_date)
  );
END;

CREATE TRIGGER IF NOT EXISTS trg_periods_stale_predictions_insert
AFTER INSERT ON periods
BEGIN
  DELETE FROM predictions;
END;

CREATE TRIGGER IF NOT EXISTS trg_periods_stale_predictions_update
AFTER UPDATE ON periods
BEGIN
  DELETE FROM predictions;
END;

CREATE TRIGGER IF NOT EXISTS trg_periods_stale_predictions_delete
AFTER DELETE ON periods
BEGIN
  DELETE FROM predictions;
END;
