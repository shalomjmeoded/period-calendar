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
import { typography, spacing } from "@/theme";
import { calendarColors } from "@/theme/calendar-colors";
import { useThemeColors } from "@/components/useThemeColors";
import { useLoggingStore } from "@/stores/logging-store";
import { usePredictionStore } from "@/stores/prediction-store";
import { useSettingsStore } from "@/stores/settings-store";
import { shouldShowFertilityEstimates } from "@/modules/life-stage/policy";
import { isDateInPeriod } from "@/db/repositories/period-repository";
import type { ConfidenceLevel } from "@/types";

function ConfidenceBadge({ level }: { level: ConfidenceLevel | null }) {
  const isHigh = level === "high";
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isHigh ? calendarColors.confidenceHighBg : calendarColors.confidenceLowBg,
        },
      ]}
    >
      <Text
        style={[
          typography.micro,
          {
            color: isHigh ? calendarColors.confidenceHighText : calendarColors.confidenceLowText,
            fontWeight: "600",
          },
        ]}
      >
        {isHigh ? "High confidence" : "Low confidence"}
      </Text>
    </View>
  );
}

export default function CalendarScreen() {
  const colors = useThemeColors();
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()));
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
  const confidenceLevel = prediction?.confidence_level ?? null;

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
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={[typography.title, { color: colors.text }]}>{monthLabel}</Text>
            {prediction ? <ConfidenceBadge level={confidenceLevel} /> : null}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            onPress={() => setVisibleMonth((m) => addMonths(m, 1))}
            style={styles.navBtn}
          >
            <Ionicons name="chevron-forward" size={22} color={colors.text} />
          </Pressable>
        </View>

        <CalendarMonthGrid
          visibleMonth={visibleMonth}
          firstDayOfWeek={firstDayOfWeek}
          periods={periods}
          logDates={monthLogDates}
          prediction={prediction}
          showFertilityMarkers={showFertilityMarkers}
          confidenceLevel={confidenceLevel}
          onDayPress={(dateIso) => setSheetDate(dateIso)}
        />

        <CalendarLegend showFertility={showFertilityMarkers} />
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
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  headerCenter: { flex: 1, alignItems: "center", gap: spacing.sm },
  navBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
