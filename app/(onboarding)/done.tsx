import React, { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { ScreenScaffold, PrimaryButton, SecondaryButton, InlineError } from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { DISCLAIMERS } from "@/content/disclaimers";
import { lifeStageEducation } from "@/content/education";
import { validateOnboardingPayload } from "@/modules/validation/rules";
import { submitOnboarding } from "@/db/repositories/onboarding-repository";
import { useAppStore } from "@/stores/app-store";
import { useOnboardingStore } from "@/stores/onboarding-store";

export default function DoneScreen() {
  const colors = useThemeColors();
  const router = useRouter();
  const lifeStage = useOnboardingStore((s) => s.lifeStage);
  const toSubmitPayload = useOnboardingStore((s) => s.toSubmitPayload);
  const reset = useOnboardingStore((s) => s.reset);
  const setOnboarded = useAppStore((s) => s.setOnboarded);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <ScreenScaffold
      footer={
        <>
          <PrimaryButton
            label="Go to Today"
            loading={loading}
            onPress={async () => {
              try {
                const payload = toSubmitPayload();
                const validation = validateOnboardingPayload({
                  lifeStage: payload.lifeStage,
                  avgPeriodLengthDays: payload.avgPeriodLengthDays,
                  avgCycleLengthDays: payload.avgCycleLengthDays,
                  lastPeriodStart: payload.lastPeriodStart,
                });
                if (!validation.ok) {
                  setError(validation.message);
                  return;
                }
                setLoading(true);
                await submitOnboarding(payload);
                const { usePredictionStore } = await import("@/stores/prediction-store");
                const { useSettingsStore } = await import("@/stores/settings-store");
                await useSettingsStore.getState().refresh();
                await usePredictionStore.getState().recalculate();
                if (payload.notificationsEnabled) {
                  const { rescheduleAllReminders } = await import("@/services/notification-service");
                  await rescheduleAllReminders(true);
                }
                setOnboarded(true);
                reset();
                router.replace("/(tabs)/today");
              } catch (e) {
                setError(e instanceof Error ? e.message : "Could not save onboarding");
              } finally {
                setLoading(false);
              }
            }}
          />
          <SecondaryButton label="Back" onPress={() => router.push("/(onboarding)/reminders")} />
        </>
      }
    >
      <Text style={[typography.display, { color: colors.text }]}>You&apos;re set</Text>
      <Text style={[typography.body, { marginTop: spacing.lg }]}>
        {lifeStage ? lifeStageEducation(lifeStage) : "Your preferences stay on this device."}
      </Text>
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.lg }]}>
        {DISCLAIMERS.predictionsEstimate} {DISCLAIMERS.notContraception} {DISCLAIMERS.notMedicalAdvice}
      </Text>
      <InlineError message={error} />
    </ScreenScaffold>
  );
}
