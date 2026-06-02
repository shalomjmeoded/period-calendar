import React, { useEffect, useMemo, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { format, parseISO } from "date-fns";
import {
  DateField,
  InlineError,
  PrimaryButton,
  ScreenScaffold,
  SecondaryButton,
} from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { getPeriodById } from "@/db/repositories/period-repository";
import { getCycleSettings } from "@/db/repositories/settings-repository";
import { periodEndFromStart, validateCyclePeriodCrossField, validatePeriodDateRange } from "@/modules/validation/rules";
import { useLoggingStore } from "@/stores/logging-store";

export default function PeriodEditorScreen() {
  const colors = useThemeColors();
  const params = useLocalSearchParams<{ id?: string; start?: string }>();
  const periodId = typeof params.id === "string" ? params.id : undefined;
  const savePeriod = useLoggingStore((s) => s.savePeriod);
  const removePeriod = useLoggingStore((s) => s.removePeriod);
  const error = useLoggingStore((s) => s.error);
  const clearError = useLoggingStore((s) => s.clearError);

  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void (async () => {
      if (periodId) {
        const existing = await getPeriodById(periodId);
        if (existing) {
          setStartDate(existing.start_date);
          setEndDate(existing.end_date);
        }
      } else {
        const start = typeof params.start === "string" ? params.start : format(new Date(), "yyyy-MM-dd");
        const settings = await getCycleSettings();
        const periodLen = settings?.avg_period_length_days ?? 5;
        setStartDate(start);
        setEndDate(periodEndFromStart(start, periodLen));
      }
      setLoaded(true);
    })();
  }, [periodId, params.start]);

  const title = useMemo(() => (periodId ? "Edit period" : "Log period"), [periodId]);

  const onSave = async () => {
    if (!startDate || !endDate) {
      setLocalError("Select start and end dates.");
      return;
    }
    const range = validatePeriodDateRange(startDate, endDate);
    if (!range.ok) {
      setLocalError(range.message);
      return;
    }
    const settings = await getCycleSettings();
    if (settings) {
      const spanDays =
        Math.round((parseISO(endDate).getTime() - parseISO(startDate).getTime()) / 86400000) + 1;
      const cross = validateCyclePeriodCrossField(settings.avg_cycle_length_days, spanDays);
      if (!cross.ok) {
        setLocalError(cross.message);
        return;
      }
    }
    setSaving(true);
    clearError();
    setLocalError(null);
    try {
      await savePeriod({ startDate, endDate }, periodId);
      router.back();
    } catch {
      // store sets error
    } finally {
      setSaving(false);
    }
  };

  const onDelete = () => {
    if (!periodId) return;
    Alert.alert("Delete period", "Remove this period from your history?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          void removePeriod(periodId).then(() => router.back());
        },
      },
    ]);
  };

  if (!loaded) {
    return (
      <ScreenScaffold scroll={false}>
        <Text style={[typography.body, { color: colors.textMuted }]}>Loading…</Text>
      </ScreenScaffold>
    );
  }

  return (
    <ScreenScaffold
      footer={
        <View style={styles.footer}>
          <PrimaryButton label="Save period" onPress={onSave} loading={saving} />
          {periodId ? <SecondaryButton label="Delete period" onPress={onDelete} /> : null}
        </View>
      }
    >
      <Text style={[typography.title, { color: colors.text }]}>{title}</Text>
      <DateField label="Start date" value={startDate} onChange={setStartDate} maximumDate={new Date()} />
      <DateField label="End date" value={endDate} onChange={setEndDate} maximumDate={new Date()} />
      {localError ? <InlineError message={localError} /> : null}
      {error ? <InlineError message={error} /> : null}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  footer: { gap: spacing.sm },
});
