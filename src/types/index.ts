export type LifeStage = "teen" | "adult" | "perimenopause" | "ttc" | "tracking_only";
export type TrackingGoal = "ttc" | "tracking_only" | "health_awareness";
export type ThemePreference = "system" | "light" | "dark";
export type ColorThemeId = "rose" | "dark" | "system" | "mint" | "lavender" | "ocean" | "sunset";
export type PeriodSource = "onboarding" | "manual" | "edit" | "import";
export type ReminderType = "period_expected" | "log_today" | "custom";
export type ConfidenceLevel = "low" | "medium" | "high";

export interface UserProfile {
  id: string;
  created_at: string;
  updated_at: string;
  is_onboarded: 0 | 1;
  life_stage: LifeStage;
  birth_year: number | null;
}

export interface CycleSettings {
  id: string;
  profile_id: string;
  avg_cycle_length_days: number;
  avg_period_length_days: number;
  last_period_start: string | null;
  tracking_goal: TrackingGoal;
  updated_at: string;
}

export interface AppSettings {
  id: string;
  profile_id: string;
  theme: ThemePreference;
  color_theme?: ColorThemeId;
  first_day_of_week: 0 | 1;
  notifications_enabled: 0 | 1;
  privacy_lock_enabled: 0 | 1;
  disclaimer_ack_at: string | null;
  updated_at: string;
}

export interface OnboardingSubmitPayload {
  lifeStage: LifeStage;
  birthYear?: number | null;
  lastPeriodStart: string | null;
  avgPeriodLengthDays: number;
  avgCycleLengthDays: number;
  notificationsEnabled: boolean;
  selectedSymptomKeys: string[];
  disclaimerAckAt: string;
  theme?: ThemePreference;
}

export type FlowLevel = "none" | "spotting" | "light" | "medium" | "heavy";

export interface Period {
  id: string;
  start_date: string;
  end_date: string;
  source: PeriodSource;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface PeriodDraft {
  startDate: string;
  endDate: string;
  source?: PeriodSource;
}

export interface Mood {
  id: string;
  key: string;
  label: string;
  valence: number;
  is_default: 0 | 1;
  is_active: 0 | 1;
}

export interface Symptom {
  id: string;
  key: string;
  label: string;
  category: string;
  life_stage_tags: string;
  is_default: 0 | 1;
  is_active: 0 | 1;
}

export interface DailyLog {
  id: string;
  log_date: string;
  flow_level: FlowLevel | null;
  mood_id: string | null;
  energy_level: number | null;
  pain_level: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  symptom_ids?: string[];
}

export interface DailyLogDraft {
  logDate: string;
  flowLevel: FlowLevel | null;
  moodId: string | null;
  energyLevel: number | null;
  painLevel: number | null;
  notes: string | null;
  symptomIds: string[];
}

export type CyclePhase = "on_period" | "between_periods" | "unknown";

export interface CycleStatusSummary {
  todayIso: string;
  phase: CyclePhase;
  onPeriod: boolean;
  periodDay: number | null;
  cycleDay: number | null;
  lastPeriodStart: string | null;
  lastPeriodEnd: string | null;
  daysUntilTypicalCycleEnd: number | null;
  avgCycleLengthDays: number;
  avgPeriodLengthDays: number;
  headline: string;
  detail: string;
}

export type HistoryListItem =
  | { kind: "period"; id: string; date: string; title: string; subtitle: string }
  | { kind: "cycle"; id: string; date: string; title: string; subtitle: string }
  | { kind: "log"; id: string; date: string; title: string; subtitle: string };

export interface PredictionRecord {
  id: string;
  generated_at: string;
  next_period_start: string;
  next_period_end: string;
  ovulation_date: string | null;
  fertile_start: string | null;
  fertile_end: string | null;
  confidence_level: ConfidenceLevel;
  range_start: string | null;
  range_end: string | null;
  input_cycle_count: number;
  algorithm_version: string;
}

export interface InsightsSummary {
  completedCycleCount: number;
  avgCycleLengthDays: number | null;
  avgPeriodLengthDays: number | null;
  cycleVariabilityDays: number | null;
  isIrregular: boolean;
  canShowTrends: boolean;
}

export interface CalendarDayMarkers {
  date: string;
  isPeriod: boolean;
  isPeriodStart: boolean;
  isPeriodEnd: boolean;
  hasLog: boolean;
  isToday: boolean;
  isFertileEstimate: boolean;
  isOvulationEstimate: boolean;
}
