ALTER TABLE settings ADD COLUMN color_theme TEXT NOT NULL DEFAULT 'rose';

UPDATE settings SET color_theme = CASE
  WHEN theme = 'dark' THEN 'dark'
  WHEN theme = 'light' THEN 'rose'
  ELSE 'rose'
END;
