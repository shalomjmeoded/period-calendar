import React, { useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { format, isValid, parseISO } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import {
  ChipSelector,
  FlowSelector,
  InlineError,
  MoodPicker,
  NotesInput,
  PrimaryButton,
  ScreenScaffold,
  SecondaryButton,
} from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { loadDailyLogDraft, useLoggingStore } from "@/stores/logging-store";
import { isLogEmpty } from "@/db/repositories/log-repository";
import type { DailyLogDraft, FlowLevel } from "@/types";

export default function DailyLogScreen() {
  const colors = useThemeColors();
  const { date } = useLocalSearchParams<{ date: string }>();
  const logDate = typeof date === "string" ? date : "";
  const moods = useLoggingStore((s) => s.moods);
  const symptoms = useLoggingStore((s) => s.symptoms);
  const saveDailyLog = useLoggingStore((s) => s.saveDailyLog);
  const removeDailyLog = useLoggingStore((s) => s.removeDailyLog);
  const error = useLoggingStore((s) => s.error);
  const clearError = useLoggingStore((s) => s.clearError);
  const refresh = useLoggingStore((s) => s.refresh);

  const [draft, setDraft] = useState<DailyLogDraft | null>(null);
  const [saving, setSaving] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!logDate) return;
    void loadDailyLogDraft(logDate).then((loaded) => {
      setDraft(loaded);
      const hasMore =
        loaded.symptomIds.length > 0 || Boolean(loaded.notes) || loaded.energyLevel != null || loaded.painLevel != null;
      setMoreOpen(hasMore);
    });
  }, [logDate]);

  const symptomOptions = symptoms.map((s) => ({ key: s.id, label: s.label }));
  const parsedLogDate = logDate ? parseISO(logDate) : null;
  const hasValidDate = Boolean(parsedLogDate && isValid(parsedLogDate));
  const title = hasValidDate && parsedLogDate ? format(parsedLogDate, "EEEE, MMM d") : "";

  const onToggleSymptom = (symptomId: string) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const has = prev.symptomIds.includes(symptomId);
      return {
        ...prev,
        symptomIds: has ? prev.symptomIds.filter((id) => id !== symptomId) : [...prev.symptomIds, symptomId],
      };
    });
  };

  const onSave = useCallback(async () => {
    if (!draft) return;
    setSaving(true);
    clearError();
    try {
      if (isLogEmpty(draft)) {
        await removeDailyLog(draft.logDate);
      } else {
        await saveDailyLog(draft);
      }
      router.back();
    } finally {
      setSaving(false);
    }
  }, [draft, clearError, removeDailyLog, saveDailyLog]);

  if (!logDate || !hasValidDate) {
    return (
      <ScreenScaffold scroll={false}>
        <Text style={[typography.body, { color: colors.text }]}>This day link is invalid.</Text>
        <SecondaryButton label="Go back" onPress={() => router.back()} />
      </ScreenScaffold>
    );
  }

  if (!draft) {
    return (
      <ScreenScaffold scroll={false}>
        <Text style={[typography.body, { color: colors.textMuted }]}>Loading…</Text>
      </ScreenScaffold>
    );
  }

  return (
    <ScreenScaffold
      stickyFooter
      footer={<PrimaryButton label="Save" onPress={onSave} loading={saving} />}
    >
      <Text style={[typography.title, { color: colors.text }]}>{title}</Text>
      <FlowSelector
        value={draft.flowLevel}
        onChange={(flow: FlowLevel) => setDraft({ ...draft, flowLevel: flow })}
      />
      <MoodPicker moods={moods} value={draft.moodId} onChange={(moodId) => setDraft({ ...draft, moodId })} />
      <Pressable
        accessibilityRole="button"
        onPress={() => setMoreOpen((v) => !v)}
        style={styles.moreToggle}
      >
        <Text style={[typography.bodyBold, { color: colors.text }]}>More</Text>
        <Ionicons name={moreOpen ? "chevron-up" : "chevron-down"} size={22} color={colors.textMuted} />
      </Pressable>
      {moreOpen ? (
        <View style={styles.moreSection}>
          <Text style={[typography.label, { color: colors.textMuted, marginBottom: spacing.sm }]}>Symptoms</Text>
          <ChipSelector options={symptomOptions} selectedKeys={draft.symptomIds} onToggle={onToggleSymptom} />
          <NotesInput value={draft.notes ?? ""} onChange={(notes) => setDraft({ ...draft, notes: notes || null })} />
        </View>
      ) : null}
      {error ? <InlineError message={error} /> : null}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  moreToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 52,
    marginTop: spacing.section,
  },
  moreSection: { marginTop: spacing.md },
});
