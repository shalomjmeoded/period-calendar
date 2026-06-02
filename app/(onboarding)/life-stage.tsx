import React, { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import {
  ScreenScaffold,
  ProgressHeader,
  PrimaryButton,
  SecondaryButton,
  InlineError,
  ChipSelector,
} from "@/components";
import { typography } from "@/theme";
import { LIFE_STAGE_OPTIONS } from "@/content/education";
import { validateLifeStage } from "@/modules/validation/rules";
import { useOnboardingStore, ONBOARDING_TOTAL_STEPS } from "@/stores/onboarding-store";
import type { LifeStage } from "@/types";

export default function LifeStageScreen() {
  const router = useRouter();
  const lifeStage = useOnboardingStore((s) => s.lifeStage);
  const setLifeStage = useOnboardingStore((s) => s.setLifeStage);
  const [error, setError] = useState<string | null>(null);

  return (
    <ScreenScaffold
      footer={
        <>
          <PrimaryButton
            label="Continue"
            onPress={() => {
              const result = validateLifeStage(lifeStage);
              if (!result.ok) {
                setError(result.message);
                return;
              }
              setError(null);
              router.push("/(onboarding)/cycle-setup");
            }}
          />
          <SecondaryButton label="Back" onPress={() => router.push("/(onboarding)/privacy-promise")} />
        </>
      }
    >
      <ProgressHeader step={3} total={ONBOARDING_TOTAL_STEPS} title="Life stage" />
      <Text style={[typography.body]}>This tunes education and defaults—not a diagnosis.</Text>
      <ChipSelector
        options={LIFE_STAGE_OPTIONS.map((o) => ({ key: o.value, label: o.label }))}
        selectedKeys={lifeStage ? [lifeStage] : []}
        onToggle={(key) => setLifeStage(key as LifeStage)}
      />
      <InlineError message={error} />
    </ScreenScaffold>
  );
}
