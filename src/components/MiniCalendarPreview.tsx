import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { eachDayOfInterval, endOfWeek, format, isSameDay, startOfWeek } from "date-fns";
import { PremiumCard } from "./PremiumCard";
import { SectionHeader } from "./SectionHeader";
import { typography, spacing, radii } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { isDateInPeriod } from "@/db/repositories/period-repository";
import type { Period } from "@/types";

const WEEKDAY_LABELS_SUN = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_LABELS_MON = ["M", "T", "W", "T", "F", "S", "S"];

type Props = {
  periods: Period[];
  logDates: Set<string>;
  firstDayOfWeek: 0 | 1;
};

export function MiniCalendarPreview({ periods, logDates, firstDayOfWeek }: Props) {
  const colors = useThemeColors();
  const today = new Date();
  const todayKey = format(today, "yyyy-MM-dd");
  const weekdayLabels = firstDayOfWeek === 1 ? WEEKDAY_LABELS_MON : WEEKDAY_LABELS_SUN;
  const weekStart = startOfWeek(today, { weekStartsOn: firstDayOfWeek });
  const weekEnd = endOfWeek(today, { weekStartsOn: firstDayOfWeek });
  const days = useMemo(
    () =>
      eachDayOfInterval({ start: weekStart, end: weekEnd }).map((day) => {
        const iso = format(day, "yyyy-MM-dd");
        return {
          iso,
          num: format(day, "d"),
          isToday: isSameDay(day, today),
          isPeriod: periods.some((p) => isDateInPeriod(iso, p)),
          hasLog: logDates.has(iso),
        };
      }),
    [weekStart, weekEnd, periods, logDates, today, todayKey],
  );

  return (
    <PremiumCard elevated>
      <SectionHeader title="This week" actionLabel="Calendar" onAction={() => router.push("/(tabs)/calendar")} />
      <View style={styles.weekLabels}>
        {weekdayLabels.map((l, i) => (
          <Text key={`${l}-${i}`} style={[typography.micro, styles.weekLabel, { color: colors.textSubtle }]}>
            {l}
          </Text>
        ))}
      </View>
      <View style={styles.row}>
        {days.map((day) => (
          <Pressable
            key={day.iso}
            accessibilityRole="button"
            onPress={() => router.push("/(tabs)/calendar")}
            style={[
              styles.day,
              day.isPeriod && { backgroundColor: colors.periodStrong },
              day.isToday && {
                borderWidth: 2,
                borderColor: colors.primary,
              },
            ]}
          >
            <Text
              style={[
                typography.bodyBold,
                {
                  color: day.isPeriod ? colors.text : colors.text,
                  fontSize: 15,
                },
              ]}
            >
              {day.num}
            </Text>
            {day.hasLog ? <View style={[styles.dot, { backgroundColor: colors.primary }]} /> : null}
          </Pressable>
        ))}
      </View>
    </PremiumCard>
  );
}

const styles = StyleSheet.create({
  weekLabels: { flexDirection: "row", marginBottom: spacing.sm },
  weekLabel: { flex: 1, textAlign: "center" },
  row: { flexDirection: "row", gap: spacing.xs },
  day: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: radii.md,
    alignItems: "center",
    justifyContent: "center",
    maxHeight: 44,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 2,
  },
});
