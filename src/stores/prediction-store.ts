import { create } from "zustand";
import { rebuildCyclesFromPeriods } from "@/db/repositories/cycle-repository";
import {
  getLatestPrediction,
  recalculatePredictions,
} from "@/db/repositories/prediction-repository";
import type { PredictionRecord } from "@/types";

type PredictionState = {
  prediction: PredictionRecord | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  recalculate: () => Promise<void>;
};

export const usePredictionStore = create<PredictionState>((set) => ({
  prediction: null,
  loading: false,
  error: null,

  refresh: async () => {
    set({ loading: true, error: null });
    try {
      const prediction = await getLatestPrediction();
      set({ prediction, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : "Failed to load predictions",
      });
    }
  },

  recalculate: async () => {
    set({ loading: true, error: null });
    try {
      await rebuildCyclesFromPeriods();
      const prediction = await recalculatePredictions();
      set({ prediction, loading: false });
    } catch (error) {
      set({
        loading: false,
        error: error instanceof Error ? error.message : "Failed to update predictions",
      });
    }
  },
}));
