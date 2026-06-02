import { create } from "zustand";

type ProState = {
  /** Mock Pro entitlement for Phase 5 — no payment integration. */
  isProPreviewEnabled: boolean;
  setProPreviewEnabled: (enabled: boolean) => void;
};

export const useProStore = create<ProState>((set) => ({
  isProPreviewEnabled: false,
  setProPreviewEnabled: (enabled) => set({ isProPreviewEnabled: enabled }),
}));

export function isProFeatureUnlocked(isProPreviewEnabled: boolean): boolean {
  return isProPreviewEnabled;
}
