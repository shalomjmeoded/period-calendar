import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { format } from "date-fns";
import { FlowSelector } from "./FlowSelector";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";
import { InlineError } from "./InlineError";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { useLoggingStore } from "@/stores/logging-store";
import type { FlowLevel } from "@/types";

export function QuickLogBar() {
  const colors = useThemeColors();
  const todayIso = format(new Date(), "yyyy-MM-dd");
  const saveDailyLog = useLoggingStore((s) => s.saveDailyLog);
  const error = useLoggingStore((s) => s.error);
  const clearError = useLoggingStore((s) => s.clearError);
  const [flow, setFlow] = useState<FlowLevel | null>(null);
  const [saving, setSaving] = useState(false);

  const onSave = async () => {
    if (!flow) return;
    setSaving(true);
    clearError();
    try {
      await saveDailyLog({
        logDate: todayIso,
        flowLevel: flow,
        moodId: null,
        energyLevel: null,
        painLevel: null,
        notes: null,
        symptomIds: [],
      });
      setFlow(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.wrap, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <Text style={[typography.bodyBold, { color: colors.text }]}>Quick log</Text>
      <FlowSelector value={flow} onChange={setFlow} />
      <View style={styles.actions}>
        <PrimaryButton label="Save flow" onPress={onSave} disabled={!flow} loading={saving} />
        <SecondaryButton label="Full daily log" onPress={() => router.push(`/log/day/${todayIso}`)} />
      </View>
      {error ? <InlineError message={error} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  actions: { marginTop: spacing.md, gap: spacing.sm },
});
