import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { format } from "date-fns";
import { PremiumCard } from "./PremiumCard";
import { SectionHeader } from "./SectionHeader";
import { typography, spacing, radii } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { loadDailyLogDraft, useLoggingStore } from "@/stores/logging-store";
import type { FlowLevel } from "@/types";

const OPTIONS: { key: FlowLevel; label: string }[] = [
  { key: "none", label: "None" },
  { key: "spotting", label: "Spotting" },
  { key: "light", label: "Light" },
  { key: "medium", label: "Medium" },
  { key: "heavy", label: "Heavy" },
];

export function InlineFlowLog() {
  const colors = useThemeColors();
  const todayIso = format(new Date(), "yyyy-MM-dd");
  const saveDailyLog = useLoggingStore((s) => s.saveDailyLog);
  const [flow, setFlow] = useState<FlowLevel | null>(null);
  const [savingKey, setSavingKey] = useState<FlowLevel | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  const loadToday = useCallback(async () => {
    const draft = await loadDailyLogDraft(todayIso);
    setFlow(draft.flowLevel);
  }, [todayIso]);

  useEffect(() => {
    void loadToday();
  }, [loadToday]);

  const onSelect = async (level: FlowLevel) => {
    setSavingKey(level);
    setFlow(level);
    try {
      await saveDailyLog({
        logDate: todayIso,
        flowLevel: level,
        moodId: null,
        energyLevel: null,
        painLevel: null,
        notes: null,
        symptomIds: [],
      });
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1500);
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <PremiumCard elevated>
      <View style={styles.header}>
        <SectionHeader title="Quick log" />
        {savedFlash ? (
          <Text style={[typography.caption, { color: colors.primary }]}>Saved</Text>
        ) : savingKey ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : null}
      </View>
      <View style={styles.chips}>
        {OPTIONS.map((opt) => {
          const selected = flow === opt.key;
          const saving = savingKey === opt.key;
          return (
            <Pressable
              key={opt.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => void onSelect(opt.key)}
              disabled={savingKey !== null}
              style={({ pressed }) => [
                styles.chip,
                {
                  backgroundColor: selected ? colors.primary : colors.surface,
                  borderColor: selected ? colors.primary : colors.borderSubtle,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              {saving ? (
                <ActivityIndicator size="small" color={selected ? colors.primaryText : colors.primary} />
              ) : (
                <Text
                  style={[
                    typography.bodyBold,
                    { color: selected ? colors.primaryText : colors.text, fontSize: 15 },
                  ]}
                >
                  {opt.label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push(`/log/day/${todayIso}`)}
        style={styles.moreLink}
      >
        <Text style={[typography.body, { color: colors.primary }]}>Add mood & symptoms →</Text>
      </Pressable>
    </PremiumCard>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: -spacing.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  moreLink: { marginTop: spacing.lg, minHeight: 44, justifyContent: "center" },
});
