INSERT OR IGNORE INTO moods (id, key, label, valence, is_default, is_active) VALUES
  ('mood_calm', 'calm', 'Calm', 1, 1, 1),
  ('mood_happy', 'happy', 'Happy', 2, 1, 1),
  ('mood_neutral', 'neutral', 'Neutral', 0, 1, 1),
  ('mood_irritable', 'irritable', 'Irritable', -1, 1, 1),
  ('mood_sad', 'sad', 'Sad', -2, 1, 1),
  ('mood_anxious', 'anxious', 'Anxious', -1, 1, 1);

INSERT OR IGNORE INTO symptoms (id, key, label, category, life_stage_tags, is_default, is_active) VALUES
  ('sym_cramps', 'cramps', 'Cramps', 'pain', 'all', 1, 1),
  ('sym_bloating', 'bloating', 'Bloating', 'digestive', 'all', 1, 1),
  ('sym_headache', 'headache', 'Headache', 'pain', 'all', 1, 1),
  ('sym_breast_tenderness', 'breast_tenderness', 'Breast tenderness', 'physical', 'all', 1, 1),
  ('sym_acne', 'acne', 'Acne', 'skin', 'all', 1, 1),
  ('sym_fatigue', 'fatigue', 'Fatigue', 'energy', 'all', 1, 1),
  ('sym_cravings', 'cravings', 'Cravings', 'digestive', 'all', 1, 1),
  ('sym_sleep_changes', 'sleep_changes', 'Sleep changes', 'sleep', 'all', 1, 1),
  ('sym_back_pain', 'back_pain', 'Back pain', 'pain', 'all', 1, 1),
  ('sym_hot_flashes', 'hot_flashes', 'Hot flashes', 'hormonal', 'perimenopause', 1, 0),
  ('sym_night_sweats', 'night_sweats', 'Night sweats', 'hormonal', 'perimenopause', 1, 0),
  ('sym_sleep_disruption', 'sleep_disruption', 'Sleep disruption', 'sleep', 'perimenopause', 1, 0),
  ('sym_mood_swings', 'mood_swings', 'Mood swings', 'mood', 'perimenopause', 1, 0);
