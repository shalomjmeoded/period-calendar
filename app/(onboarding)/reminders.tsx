import React from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { ScreenScaffold, ProgressHeader, PrimaryButton, SecondaryButton, ToggleRow } from "@/components";
import { typography } from "@/theme";
import { useOnboardingStore, ONBOARDING_TOTAL_STEPS } from "@/stores/onboarding-store";

export default function RemindersScreen() {
  const router = useRouter();
  const notificationsEnabled = useOnboardingStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useOnboardingStore((s) => s.setNotificationsEnabled);

  return (
    <ScreenScaffold
      footer={
        <>
          <PrimaryButton label="Continue" onPress={() => router.push("/(onboarding)/done")} />
          <SecondaryButton label="Back" onPress={() => router.push("/(onboarding)/cycle-setup")} />
        </>
      }
    >
      <ProgressHeader step={5} total={ONBOARDING_TOTAL_STEPS} title="Reminders" />
      <Text style={[typography.body]}>Local notifications only—no account required.</Text>
      <ToggleRow label="Enable gentle reminders" description="Period heads-up and daily log nudge" value={notificationsEnabled} onValueChange={setNotificationsEnabled} />
    </ScreenScaffold>
  );
}
