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
import { typography, spacing } from "@/theme";
import { calendarColors } from "@/theme/calendar-colors";
import {
  isDateInFertileWindow,
  isDateInPredictedPeriod,
  isOvulationEstimateDay,
} from "@/db/repositories/prediction-repository";
import { isDateInPeriod } from "@/db/repositories/period-repository";
import type { ConfidenceLevel, Period, PredictionRecord } from "@/types";

const WEEKDAY_LABELS_SUN = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_LABELS_MON = ["M", "T", "W", "T", "F", "S", "S"];

const CELL_SIZE = 40;

type GridDay = {
  date: string;
  inMonth: boolean;
  isPeriod: boolean;
  isPredictedPeriod: boolean;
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
  confidenceLevel: ConfidenceLevel | null;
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
      isPredictedPeriod: !isPeriod && isDateInPredictedPeriod(dateIso, periods, prediction),
      isToday: isSameDay(day, today),
      hasLog: logDates.has(dateIso),
      isFertileEstimate:
        showFertilityMarkers && !isPeriod && isDateInFertileWindow(dateIso, prediction),
      isOvulationEstimate:
        showFertilityMarkers && isOvulationEstimateDay(dateIso, prediction),
    };
  });
}

function CalendarDayCell({
  day,
  lowConfidence,
  onPress,
}: {
  day: GridDay;
  lowConfidence: boolean;
  onPress: () => void;
}) {
  const dayNum = format(parseISO(day.date), "d");
  const showLogDot = day.hasLog && !day.isOvulationEstimate;
  const fertileOpacity = lowConfidence ? 0.42 : 1;

  const accessibilityParts = [day.date];
  if (day.isPeriod) accessibilityParts.push("period");
  if (day.isPredictedPeriod) accessibilityParts.push("predicted period");
  if (day.isFertileEstimate) accessibilityParts.push("fertile window");
  if (day.isOvulationEstimate) accessibilityParts.push("ovulation estimate");
  if (day.isToday) accessibilityParts.push("today");
  if (day.hasLog) accessibilityParts.push("logged");

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityParts.join(", ")}
      onPress={onPress}
      style={({ pressed }) => [styles.cellSlot, { opacity: pressed ? 0.88 : day.inMonth ? 1 : 0.32 }]}
    >
      {day.isFertileEstimate ? (
        <View
          style={[
            styles.fertileFill,
            {
              backgroundColor: calendarColors.fertileWindow,
              opacity: fertileOpacity,
            },
          ]}
        />
      ) : null}

      <View style={[styles.dayOuter, day.isToday && styles.todayRing]}>
        <View
          style={[
            styles.dayCircle,
            day.isPeriod && { backgroundColor: calendarColors.period },
            day.isPredictedPeriod && {
              backgroundColor: "transparent",
              borderWidth: 2,
              borderColor: calendarColors.predictedPeriod,
              borderStyle: lowConfidence ? "dashed" : "solid",
            },
          ]}
        >
          <Text
            style={[
              styles.dayNum,
              {
                color: day.isPeriod ? calendarColors.dayTextOnPeriod : calendarColors.dayText,
                opacity: day.inMonth ? 1 : 0.45,
              },
            ]}
          >
            {dayNum}
          </Text>
        </View>
      </View>

      {day.isOvulationEstimate ? (
        <Text style={styles.ovulationStar} accessibilityElementsHidden importantForAccessibility="no">
          ✦
        </Text>
      ) : null}

      {showLogDot ? <View style={styles.logDot} /> : null}
    </Pressable>
  );
}

export function CalendarMonthGrid({
  visibleMonth,
  firstDayOfWeek,
  periods,
  logDates,
  prediction,
  showFertilityMarkers,
  confidenceLevel,
  onDayPress,
}: Props) {
  const labels = firstDayOfWeek === 1 ? WEEKDAY_LABELS_MON : WEEKDAY_LABELS_SUN;
  const lowConfidence = confidenceLevel !== "high";
  const days = useMemo(
    () => buildGridDays(visibleMonth, firstDayOfWeek, periods, logDates, prediction, showFertilityMarkers),
    [visibleMonth, firstDayOfWeek, periods, logDates, prediction, showFertilityMarkers],
  );

  return (
    <View>
      <View style={styles.weekRow}>
        {labels.map((label, index) => (
          <Text key={`${label}-${index}`} style={styles.weekday}>
            {label}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {days.map((day) => (
          <CalendarDayCell
            key={day.date}
            day={day}
            lowConfidence={lowConfidence}
            onPress={() => onDayPress(day.date)}
          />
        ))}
      </View>
    </View>
  );
}

const cellWidth = `${100 / 7}%`;

const styles = StyleSheet.create({
  weekRow: { flexDirection: "row", marginBottom: spacing.sm, paddingHorizontal: 2 },
  weekday: {
    flex: 1,
    textAlign: "center",
    ...typography.micro,
    color: calendarColors.dayTextMuted,
    fontWeight: "500",
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cellSlot: {
    width: cellWidth,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  fertileFill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 12,
    margin: 3,
  },
  dayOuter: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: CELL_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircle: {
    width: CELL_SIZE - 4,
    height: CELL_SIZE - 4,
    borderRadius: (CELL_SIZE - 4) / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  todayRing: {
    borderWidth: 2,
    borderColor: calendarColors.todayRing,
  },
  dayNum: {
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: -0.2,
  },
  ovulationStar: {
    position: "absolute",
    bottom: 6,
    fontSize: 11,
    lineHeight: 12,
    color: calendarColors.ovulation,
    fontWeight: "600",
  },
  logDot: {
    position: "absolute",
    bottom: 8,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: calendarColors.logDot,
  },
});
