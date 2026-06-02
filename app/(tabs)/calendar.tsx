import React, { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { addMonths, format, startOfMonth, subMonths } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import {
  CalendarLegend,
  CalendarMonthGrid,
  DayActionSheet,
  InlineError,
  PremiumCard,
  ScreenHeader,
  ScreenScaffold,
} from "@/components";
import { typography, spacing, radii } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { useLoggingStore } from "@/stores/logging-store";
import { usePredictionStore } from "@/stores/prediction-store";
import { useSettingsStore } from "@/stores/settings-store";
import { shouldShowFertilityEstimates } from "@/modules/life-stage/policy";
import { isDateInPeriod } from "@/db/repositories/period-repository";

export default function CalendarScreen() {
  const colors = useThemeColors();
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()));
  const [legendOpen, setLegendOpen] = useState(false);
  const [sheetDate, setSheetDate] = useState<string | null>(null);
  const periods = useLoggingStore((s) => s.periods);
  const firstDayOfWeek = useLoggingStore((s) => s.firstDayOfWeek);
  const monthLogDates = useLoggingStore((s) => s.monthLogDates);
  const refresh = useLoggingStore((s) => s.refresh);
  const refreshMonthMarkers = useLoggingStore((s) => s.refreshMonthMarkers);
  const error = useLoggingStore((s) => s.error);
  const prediction = usePredictionStore((s) => s.prediction);
  const refreshPrediction = usePredictionStore((s) => s.refresh);
  const lifeStage = useSettingsStore((s) => s.lifeStage);

  const showFertilityMarkers = lifeStage ? shouldShowFertilityEstimates(lifeStage) : false;
  const sheetPeriod = sheetDate ? periods.find((p) => isDateInPeriod(sheetDate, p)) : undefined;

  useFocusEffect(
    useCallback(() => {
      void refresh();
      void refreshPrediction();
      void refreshMonthMarkers(visibleMonth);
    }, [refresh, refreshPrediction, refreshMonthMarkers, visibleMonth]),
  );

  const monthLabel = useMemo(() => format(visibleMonth, "MMMM yyyy"), [visibleMonth]);

  return (
    <ScreenScaffold scroll={false}>
      <ScreenHeader title="Calendar" showSettings />
      <PremiumCard elevated style={styles.calendarCard}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            onPress={() => setVisibleMonth((m) => subMonths(m, 1))}
            style={styles.navBtn}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={[typography.title, { color: colors.text }]}>{monthLabel}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            onPress={() => setVisibleMonth((m) => addMonths(m, 1))}
            style={styles.navBtn}
          >
            <Ionicons name="chevron-forward" size={24} color={colors.text} />
          </Pressable>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setLegendOpen((v) => !v)}
          style={[styles.legendToggle, { backgroundColor: colors.backgroundAlt, borderRadius: radii.pill }]}
        >
          <Ionicons name="information-circle-outline" size={16} color={colors.textMuted} />
          <Text style={[typography.caption, { color: colors.textMuted, marginLeft: spacing.xs }]}>
            {legendOpen ? "Hide legend" : "Legend"}
          </Text>
        </Pressable>
        {legendOpen ? <CalendarLegend showFertility={showFertilityMarkers} /> : null}
        <CalendarMonthGrid
          visibleMonth={visibleMonth}
          firstDayOfWeek={firstDayOfWeek}
          periods={periods}
          logDates={monthLogDates}
          prediction={prediction}
          showFertilityMarkers={showFertilityMarkers}
          onDayPress={(dateIso) => setSheetDate(dateIso)}
        />
      </PremiumCard>
      {error ? <InlineError message={error} /> : null}
      {sheetDate ? (
        <DayActionSheet
          visible
          dateIso={sheetDate}
          onClose={() => setSheetDate(null)}
          onLogDay={() => router.push(`/log/day/${sheetDate}`)}
          onEditPeriod={
            sheetPeriod
              ? () => router.push({ pathname: "/log/period-editor", params: { id: sheetPeriod.id } })
              : undefined
          }
          onAddPeriod={
            !sheetPeriod
              ? () => router.push({ pathname: "/log/period-editor", params: { start: sheetDate } })
              : undefined
          }
        />
      ) : null}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  calendarCard: { flex: 1, marginBottom: spacing.md },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  navBtn: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  legendToggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    minHeight: 36,
    marginBottom: spacing.md,
  },
});
