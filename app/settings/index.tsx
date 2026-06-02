import React, { useCallback } from "react";
import { Text } from "react-native";
import { Stack, router } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenScaffold, SettingsGroup, SettingsRow } from "@/components";
import { typography, spacing, normalizeColorThemeId, getColorThemeDefinition } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { LIFE_STAGE_OPTIONS } from "@/content/education";
import { useSettingsStore } from "@/stores/settings-store";
import type { LifeStage } from "@/types";

function lifeStageLabel(stage: LifeStage | null): string {
  if (!stage) return "Not set";
  return LIFE_STAGE_OPTIONS.find((o) => o.value === stage)?.label ?? stage;
}

export default function SettingsScreen() {
  const colors = useThemeColors();
  const refresh = useSettingsStore((s) => s.refresh);
  const settings = useSettingsStore((s) => s.settings);
  const lifeStage = useSettingsStore((s) => s.lifeStage);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const themeLabel = getColorThemeDefinition(
    normalizeColorThemeId(settings?.color_theme, settings?.theme),
  ).label;

  useFocusEffect(
    useCallback(() => {
      void refresh({ silent: true });
    }, [refresh]),
  );

  return (
    <>
      <Stack.Screen options={{ title: "Settings", headerShown: true }} />
      <ScreenScaffold>
        <SettingsGroup title="Personalization">
          <SettingsRow
            variant="nav"
            label="Appearance"
            value={themeLabel}
            onPress={() => router.push("/settings/appearance")}
          />
          <SettingsRow
            variant="nav"
            label="Life stage"
            value={lifeStageLabel(lifeStage)}
            onPress={() => router.push("/settings/life-stage")}
            showDivider={false}
          />
        </SettingsGroup>

        <SettingsGroup title="Reminders">
          <SettingsRow
            variant="toggle"
            label="Notifications"
            description="Gentle heads-up on this device"
            value={Boolean(settings?.notifications_enabled)}
            onValueChange={(v) => void setNotificationsEnabled(v)}
          />
          <SettingsRow
            variant="nav"
            label="Reminder times"
            onPress={() => router.push("/reminders")}
            showDivider={false}
          />
        </SettingsGroup>

        <SettingsGroup title="Support">
          <SettingsRow variant="nav" label="Privacy" onPress={() => router.push("/privacy")} />
          <SettingsRow variant="nav" label="Help & education" onPress={() => router.push("/help")} />
          <SettingsRow
            variant="nav"
            label="About Pro"
            onPress={() => router.push("/pro")}
            showDivider={false}
          />
        </SettingsGroup>

        <Text style={[typography.micro, { color: colors.textSubtle, marginTop: spacing.xl, textAlign: "center" }]}>
          Private · On device only
        </Text>
      </ScreenScaffold>
    </>
  );
}
