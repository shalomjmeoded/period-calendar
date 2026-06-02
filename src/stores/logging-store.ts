import { create } from "zustand";
import { differenceInCalendarDays, format, endOfMonth, parseISO, startOfMonth } from "date-fns";
import {
  createPeriod,
  deletePeriod,
  listPeriods,
  listPeriodsInRange,
  PeriodOverlapError,
  updatePeriod,
} from "@/db/repositories/period-repository";
import {
  deleteLogByDate,
  getLogByDate,
  getLogDatesInRange,
  listActiveMoods,
  listActiveSymptoms,
  listAllLogs,
  listLogsInRange,
  upsertDailyLog,
} from "@/db/repositories/log-repository";
import { getCycleSettings, getFirstDayOfWeek } from "@/db/repositories/settings-repository";
import { computeCycleStatus } from "@/utils/cycle-status";
import { validateDailyLogDraft, validatePeriodDateRange } from "@/modules/validation/rules";
import { usePredictionStore } from "@/stores/prediction-store";
import type {
  CycleStatusSummary,
  DailyLog,
  DailyLogDraft,
  HistoryListItem,
  Mood,
  Period,
  PeriodDraft,
  Symptom,
} from "@/types";

type LoggingState = {
  loading: boolean;
  error: string | null;
  periods: Period[];
  cycleStatus: CycleStatusSummary | null;
  firstDayOfWeek: 0 | 1;
  moods: Mood[];
  symptoms: Symptom[];
  monthLogDates: Set<string>;
  refresh: () => Promise<void>;
  refreshMonthMarkers: (visibleMonth: Date) => Promise<void>;
  savePeriod: (draft: PeriodDraft, id?: string) => Promise<void>;
  removePeriod: (id: string) => Promise<void>;
  saveDailyLog: (draft: DailyLogDraft) => Promise<DailyLog>;
  removeDailyLog: (logDate: string) => Promise<void>;
  getHistoryItems: () => Promise<HistoryListItem[]>;
  clearError: () => void;
};

function flowLabel(flow: string | null): string {
  if (!flow || flow === "none") return "No flow logged";
  return flow.charAt(0).toUpperCase() + flow.slice(1);
}

export const useLoggingStore = create<LoggingState>((set, get) => ({
  loading: false,
  error: null,
  periods: [],
  cycleStatus: null,
  firstDayOfWeek: 0,
  moods: [],
  symptoms: [],
  monthLogDates: new Set(),
  clearError: () => set({ error: null }),

  refresh: async () => {
    set({ loading: true, error: null });
    try {
      const [periods, cycleSettings, firstDayOfWeek, moods, symptoms] = await Promise.all([
        listPeriods(),
        getCycleSettings(),
        getFirstDayOfWeek(),
        listActiveMoods(),
        listActiveSymptoms(),
      ]);
      const cycleStatus = computeCycleStatus(periods, cycleSettings);
      const now = new Date();
      const monthStart = format(startOfMonth(now), "yyyy-MM-dd");
      const monthEnd = format(endOfMonth(now), "yyyy-MM-dd");
      const logDates = await getLogDatesInRange(monthStart, monthEnd);
      set({
        periods,
        cycleStatus,
        firstDayOfWeek,
        moods,
        symptoms,
        monthLogDates: new Set(logDates),
        loading: false,
      });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : "Failed to load data",
      });
    }
  },

  refreshMonthMarkers: async (visibleMonth: Date) => {
    try {
      const start = format(startOfMonth(visibleMonth), "yyyy-MM-dd");
      const end = format(endOfMonth(visibleMonth), "yyyy-MM-dd");
      const dates = await getLogDatesInRange(start, end);
      set({ monthLogDates: new Set(dates) });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Failed to load calendar markers",
      });
    }
  },

  savePeriod: async (draft, id) => {
    const validation = validatePeriodDateRange(draft.startDate, draft.endDate);
    if (!validation.ok) {
      set({ error: validation.message });
      throw new Error(validation.message);
    }
    try {
      if (id) {
        await updatePeriod(id, draft);
      } else {
        await createPeriod(draft);
      }
      await usePredictionStore.getState().recalculate();
      await get().refresh();
    } catch (error) {
      const message =
        error instanceof PeriodOverlapError
          ? error.message
          : error instanceof Error
            ? error.message
            : "Failed to save period";
      set({ error: message });
      throw error;
    }
  },

  removePeriod: async (id) => {
    await deletePeriod(id);
    await usePredictionStore.getState().recalculate();
    await get().refresh();
  },

  saveDailyLog: async (draft) => {
    const validation = validateDailyLogDraft(draft);
    if (!validation.ok) {
      set({ error: validation.message });
      throw new Error(validation.message);
    }
    const saved = await upsertDailyLog(draft);
    await get().refresh();
    return saved;
  },

  removeDailyLog: async (logDate) => {
    await deleteLogByDate(logDate);
    await get().refresh();
  },

  getHistoryItems: async () => {
    const [periods, logs, moods] = await Promise.all([listPeriods(), listAllLogs(), listActiveMoods()]);
    const moodById = new Map(moods.map((m) => [m.id, m.label]));
    const items: HistoryListItem[] = [];
    const sortedPeriods = [...periods].sort((a, b) => b.start_date.localeCompare(a.start_date));

    for (let i = 0; i < sortedPeriods.length; i += 1) {
      const period = sortedPeriods[i];
      const older = sortedPeriods[i + 1];
      if (older) {
        const cycleLen = differenceInCalendarDays(
          parseISO(period.start_date),
          parseISO(older.start_date),
        );
        items.push({
          kind: "cycle",
          id: `cycle-${period.id}`,
          date: period.start_date,
          title: `Cycle starting ${period.start_date}`,
          subtitle: cycleLen ? `${cycleLen} days since previous period start` : "Cycle length",
        });
      }
      items.push({
        kind: "period",
        id: period.id,
        date: period.start_date,
        title: `Period ${period.start_date} – ${period.end_date}`,
        subtitle: `Source: ${period.source}`,
      });
    }

    for (const log of logs) {
      const mood = log.mood_id ? moodById.get(log.mood_id) : null;
      const parts = [flowLabel(log.flow_level), mood].filter(Boolean);
      items.push({
        kind: "log",
        id: log.id,
        date: log.log_date,
        title: `Daily log · ${log.log_date}`,
        subtitle: parts.join(" · ") || "Symptoms or notes logged",
      });
    }

    items.sort((a, b) => b.date.localeCompare(a.date));
    return items;
  },
}));

export async function loadDailyLogDraft(logDate: string): Promise<DailyLogDraft> {
  const existing = await getLogByDate(logDate);
  if (!existing) {
    return {
      logDate,
      flowLevel: null,
      moodId: null,
      energyLevel: null,
      painLevel: null,
      notes: null,
      symptomIds: [],
    };
  }
  return {
    logDate,
    flowLevel: existing.flow_level,
    moodId: existing.mood_id,
    energyLevel: existing.energy_level,
    painLevel: existing.pain_level,
    notes: existing.notes,
    symptomIds: existing.symptom_ids ?? [],
  };
}

export async function loadPeriodsForCalendarRange(startIso: string, endIso: string): Promise<Period[]> {
  return listPeriodsInRange(startIso, endIso);
}

export async function loadLogsForCalendarRange(startIso: string, endIso: string): Promise<DailyLog[]> {
  return listLogsInRange(startIso, endIso);
}
