import React, { useCallback, useState } from "react";
import { Text } from "react-native";
import { Stack } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenScaffold, LifeStagePicker, InlineError } from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { lifeStageEducation } from "@/content/education";
import { useSettingsStore } from "@/stores/settings-store";
import type { LifeStage } from "@/types";

export default function LifeStageSettingsScreen() {
  const colors = useThemeColors();
  const refresh = useSettingsStore((s) => s.refresh);
  const lifeStage = useSettingsStore((s) => s.lifeStage);
  const savingLifeStage = useSettingsStore((s) => s.savingLifeStage);
  const storeError = useSettingsStore((s) => s.error);
  const setLifeStage = useSettingsStore((s) => s.setLifeStage);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void refresh({ silent: true });
    }, [refresh]),
  );

  const onSelect = async (stage: LifeStage) => {
    if (stage === lifeStage && !savingLifeStage) return;
    setError(null);
    try {
      await setLifeStage(stage);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update life stage");
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: "Life stage", headerShown: true }} />
      <ScreenScaffold>
        <Text style={[typography.body, { color: colors.textMuted }]}>
          Helps tailor tips—not a diagnosis.
        </Text>
        <LifeStagePicker selected={lifeStage} onSelect={(stage) => void onSelect(stage)} />
        {lifeStage ? (
          <Text style={[typography.body, { color: colors.text, marginTop: spacing.section }]}>
            {lifeStageEducation(lifeStage)}
          </Text>
        ) : null}
        <InlineError message={error ?? storeError} />
      </ScreenScaffold>
    </>
  );
}
