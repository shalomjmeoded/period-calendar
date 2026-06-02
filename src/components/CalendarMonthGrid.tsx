import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { typography, spacing, radii } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { isDateInPeriod } from "@/db/repositories/period-repository";
import {
  isDateInFertileWindow,
  isOvulationEstimateDay,
} from "@/db/repositories/prediction-repository";
import type { Period, PredictionRecord } from "@/types";

const WEEKDAY_LABELS_SUN = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_LABELS_MON = ["M", "T", "W", "T", "F", "S", "S"];

type GridDay = {
  date: string;
  inMonth: boolean;
  isPeriod: boolean;
  isToday: boolean;
  hasLog: boolean;
  isFertileEstimate: boolean;
  isOvulationEstimate: boolean;
};

type Props = {
  visibleMonth: Date;
  firstDayOfWeek: 0 | 1;
  periods: Period[];
  logDates: Set<string>;
  prediction: PredictionRecord | null;
  showFertilityMarkers: boolean;
  onDayPress: (dateIso: string) => void;
};

function buildGridDays(
  visibleMonth: Date,
  firstDayOfWeek: 0 | 1,
  periods: Period[],
  logDates: Set<string>,
  prediction: PredictionRecord | null,
  showFertilityMarkers: boolean,
): GridDay[] {
  const monthStart = startOfMonth(visibleMonth);
  const monthEnd = endOfMonth(visibleMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: firstDayOfWeek });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: firstDayOfWeek });
  const today = new Date();

  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((day) => {
    const dateIso = format(day, "yyyy-MM-dd");
    const isPeriod = periods.some((p) => isDateInPeriod(dateIso, p));
    return {
      date: dateIso,
      inMonth: isSameMonth(day, visibleMonth),
      isPeriod,
      isToday: isSameDay(day, today),
      hasLog: logDates.has(dateIso),
      isFertileEstimate: showFertilityMarkers && isDateInFertileWindow(dateIso, prediction),
      isOvulationEstimate: showFertilityMarkers && isOvulationEstimateDay(dateIso, prediction),
    };
  });
}

export function CalendarMonthGrid({
  visibleMonth,
  firstDayOfWeek,
  periods,
  logDates,
  prediction,
  showFertilityMarkers,
  onDayPress,
}: Props) {
  const colors = useThemeColors();
  const labels = firstDayOfWeek === 1 ? WEEKDAY_LABELS_MON : WEEKDAY_LABELS_SUN;
  const days = useMemo(
    () => buildGridDays(visibleMonth, firstDayOfWeek, periods, logDates, prediction, showFertilityMarkers),
    [visibleMonth, firstDayOfWeek, periods, logDates, prediction, showFertilityMarkers],
  );

  return (
    <View>
      <View style={styles.weekRow}>
        {labels.map((label, index) => (
          <Text key={`${label}-${index}`} style={[styles.weekday, { color: colors.textSubtle }]}>
            {label}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {days.map((day) => {
          const dayNum = format(parseISO(day.date), "d");
          let backgroundColor = "transparent";
          if (day.isPeriod) backgroundColor = colors.periodStrong;
          else if (day.isFertileEstimate) backgroundColor = colors.fertile;

          return (
            <Pressable
              key={day.date}
              accessibilityRole="button"
              accessibilityLabel={`${day.date}${day.isPeriod ? ", period" : ""}${day.hasLog ? ", logged" : ""}`}
              onPress={() => onDayPress(day.date)}
              style={({ pressed }) => [
                styles.cell,
                {
                  opacity: pressed ? 0.85 : day.inMonth ? 1 : 0.28,
                  backgroundColor,
                  borderWidth: day.isToday ? 2 : 0,
                  borderColor: day.isToday ? colors.primary : "transparent",
                },
              ]}
            >
              <Text
                style={[
                  typography.bodyBold,
                  {
                    color: colors.text,
                    textAlign: "center",
                    fontSize: 16,
                    opacity: day.inMonth ? 1 : 0.5,
                  },
                ]}
              >
                {dayNum}
              </Text>
              <View style={styles.markers}>
                {day.hasLog ? <View style={[styles.logDot, { backgroundColor: colors.primary }]} /> : null}
                {day.isOvulationEstimate ? (
                  <View style={[styles.ovulationDot, { backgroundColor: colors.primary }]} />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const cellWidth = `${100 / 7}%`;

const styles = StyleSheet.create({
  weekRow: { flexDirection: "row", marginBottom: spacing.md, paddingHorizontal: 2 },
  weekday: { flex: 1, textAlign: "center", ...typography.micro },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  cell: {
    width: cellWidth,
    aspectRatio: 1,
    borderRadius: radii.md,
    padding: spacing.xs,
    justifyContent: "center",
    marginBottom: 4,
  },
  markers: { height: 8, alignItems: "center", justifyContent: "center", marginTop: 2 },
  logDot: { width: 5, height: 5, borderRadius: 3 },
  ovulationDot: { width: 6, height: 6, borderRadius: 3 },
});
