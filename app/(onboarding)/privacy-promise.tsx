import React, { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import {
  ScreenScaffold,
  ProgressHeader,
  PrimaryButton,
  SecondaryButton,
  InlineError,
  DisclaimerBanner,
  ToggleRow,
} from "@/components";
import { typography } from "@/theme";
import { DISCLAIMERS } from "@/content/disclaimers";
import { useOnboardingStore, ONBOARDING_TOTAL_STEPS } from "@/stores/onboarding-store";

export default function PrivacyPromiseScreen() {
  const router = useRouter();
  const privacyAccepted = useOnboardingStore((s) => s.privacyAccepted);
  const setPrivacyAccepted = useOnboardingStore((s) => s.setPrivacyAccepted);
  const [error, setError] = useState<string | null>(null);

  return (
    <ScreenScaffold
      footer={
        <>
          <PrimaryButton
            label="Continue"
            onPress={() => {
              if (!privacyAccepted) {
                setError("Please acknowledge the privacy promise to continue.");
                return;
              }
              setError(null);
              router.push("/(onboarding)/life-stage");
            }}
          />
          <SecondaryButton label="Back" onPress={() => router.push("/(onboarding)/welcome")} />
        </>
      }
    >
      <ProgressHeader step={2} total={ONBOARDING_TOTAL_STEPS} title="Privacy promise" />
      <Text style={[typography.body]}>{DISCLAIMERS.privacyOnDevice}</Text>
      <DisclaimerBanner text={DISCLAIMERS.notMedicalAdvice} />
      <ToggleRow label="I understand my data stays on this device" value={privacyAccepted} onValueChange={setPrivacyAccepted} />
      <InlineError message={error} />
    </ScreenScaffold>
  );
}
