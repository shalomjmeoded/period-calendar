import React, { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import {
  ScreenScaffold,
  ProgressHeader,
  PrimaryButton,
  SecondaryButton,
  InlineError,
  DateField,
  ToggleRow,
  NumberStepper,
} from "@/components";
import { typography, spacing } from "@/theme";
import {
  validateLastPeriodDate,
  validatePeriodLength,
  validateCycleLength,
  PERIOD_LENGTH_MAX,
  PERIOD_LENGTH_MIN,
} from "@/modules/validation/rules";
import { useOnboardingStore, ONBOARDING_TOTAL_STEPS } from "@/stores/onboarding-store";

export default function CycleSetupScreen() {
  const router = useRouter();
  const lastPeriodStart = useOnboardingStore((s) => s.lastPeriodStart);
  const skipLastPeriod = useOnboardingStore((s) => s.skipLastPeriod);
  const avgPeriodLengthDays = useOnboardingStore((s) => s.avgPeriodLengthDays);
  const avgCycleLengthDays = useOnboardingStore((s) => s.avgCycleLengthDays);
  const lifeStage = useOnboardingStore((s) => s.lifeStage);
  const setLastPeriodStart = useOnboardingStore((s) => s.setLastPeriodStart);
  const setSkipLastPeriod = useOnboardingStore((s) => s.setSkipLastPeriod);
  const setAvgPeriodLengthDays = useOnboardingStore((s) => s.setAvgPeriodLengthDays);
  const setAvgCycleLengthDays = useOnboardingStore((s) => s.setAvgCycleLengthDays);
  const [error, setError] = useState<string | null>(null);

  return (
    <ScreenScaffold
      footer={
        <>
          <PrimaryButton
            label="Continue"
            onPress={() => {
              const dateResult = validateLastPeriodDate(skipLastPeriod ? null : lastPeriodStart, false);
              if (!dateResult.ok) {
                setError(dateResult.message);
                return;
              }
              const periodResult = validatePeriodLength(avgPeriodLengthDays);
              if (!periodResult.ok) {
                setError(periodResult.message);
                return;
              }
              const cycleResult = validateCycleLength(avgCycleLengthDays, lifeStage);
              if (!cycleResult.ok) {
                setError(cycleResult.message);
                return;
              }
              setError(null);
              router.push("/(onboarding)/reminders");
            }}
          />
          <SecondaryButton label="Back" onPress={() => router.push("/(onboarding)/life-stage")} />
        </>
      }
    >
      <ProgressHeader step={4} total={ONBOARDING_TOTAL_STEPS} title="Your cycle" />
      <Text style={[typography.body, { marginBottom: spacing.lg }]}>
        A rough starting point helps your first estimates. You can change this anytime.
      </Text>
      <ToggleRow label="Skip last period for now" value={skipLastPeriod} onValueChange={setSkipLastPeriod} />
      {!skipLastPeriod ? (
        <DateField
          label="First day of last period"
          value={lastPeriodStart}
          onChange={setLastPeriodStart}
          maximumDate={new Date()}
        />
      ) : null}
      <NumberStepper
        label="Average period length (days)"
        value={avgPeriodLengthDays}
        min={PERIOD_LENGTH_MIN}
        max={PERIOD_LENGTH_MAX}
        onChange={setAvgPeriodLengthDays}
      />
      <NumberStepper
        label="Average cycle length (days)"
        value={avgCycleLengthDays}
        min={21}
        max={45}
        onChange={setAvgCycleLengthDays}
      />
      <InlineError message={error} />
    </ScreenScaffold>
  );
}
