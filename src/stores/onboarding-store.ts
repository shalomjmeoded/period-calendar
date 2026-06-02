import { create } from "zustand";
import type { LifeStage, OnboardingSubmitPayload } from "@/types";

const TOTAL_STEPS = 5;

type OnboardingState = {
  step: number;
  lifeStage?: LifeStage;
  lastPeriodStart: string | null;
  skipLastPeriod: boolean;
  avgPeriodLengthDays: number;
  avgCycleLengthDays: number;
  notificationsEnabled: boolean;
  selectedSymptomKeys: string[];
  privacyAccepted: boolean;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  setLifeStage: (stage: LifeStage) => void;
  setLastPeriodStart: (iso: string | null) => void;
  setSkipLastPeriod: (skip: boolean) => void;
  setAvgPeriodLengthDays: (days: number) => void;
  setAvgCycleLengthDays: (days: number) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  toggleSymptomKey: (key: string) => void;
  setPrivacyAccepted: (accepted: boolean) => void;
  toSubmitPayload: () => OnboardingSubmitPayload;
  reset: () => void;
};

const initial = {
  step: 1,
  lifeStage: undefined as LifeStage | undefined,
  lastPeriodStart: null as string | null,
  skipLastPeriod: false,
  avgPeriodLengthDays: 5,
  avgCycleLengthDays: 28,
  notificationsEnabled: true,
  selectedSymptomKeys: ["cramps", "bloating", "fatigue", "headache"],
  privacyAccepted: false,
};

export const useOnboardingStore = create<OnboardingState>((set, get) => ({
  ...initial,
  setStep: (step) => set({ step: Math.min(Math.max(step, 1), TOTAL_STEPS) }),
  nextStep: () => set((s) => ({ step: Math.min(s.step + 1, TOTAL_STEPS) })),
  prevStep: () => set((s) => ({ step: Math.max(s.step - 1, 1) })),
  setLifeStage: (lifeStage) => set({ lifeStage }),
  setLastPeriodStart: (lastPeriodStart) => set({ lastPeriodStart }),
  setSkipLastPeriod: (skipLastPeriod) =>
    set((s) => ({ skipLastPeriod, lastPeriodStart: skipLastPeriod ? null : s.lastPeriodStart })),
  setAvgPeriodLengthDays: (avgPeriodLengthDays) => set({ avgPeriodLengthDays }),
  setAvgCycleLengthDays: (avgCycleLengthDays) => set({ avgCycleLengthDays }),
  setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
  toggleSymptomKey: (key) =>
    set((s) => ({
      selectedSymptomKeys: s.selectedSymptomKeys.includes(key)
        ? s.selectedSymptomKeys.filter((k) => k !== key)
        : [...s.selectedSymptomKeys, key],
    })),
  setPrivacyAccepted: (privacyAccepted) => set({ privacyAccepted }),
  toSubmitPayload: () => {
    const s = get();
    if (!s.lifeStage) throw new Error("life_stage_required");
    return {
      lifeStage: s.lifeStage,
      lastPeriodStart: s.skipLastPeriod ? null : s.lastPeriodStart,
      avgPeriodLengthDays: s.avgPeriodLengthDays,
      avgCycleLengthDays: s.avgCycleLengthDays,
      notificationsEnabled: s.notificationsEnabled,
      selectedSymptomKeys: s.selectedSymptomKeys,
      disclaimerAckAt: new Date().toISOString(),
      theme: "system",
    };
  },
  reset: () => set({ ...initial }),
}));

export const ONBOARDING_TOTAL_STEPS = TOTAL_STEPS;
