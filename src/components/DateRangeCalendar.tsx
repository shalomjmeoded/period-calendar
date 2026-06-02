import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { typography, spacing, radii } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { formatRangeLabel } from "@/services/doctor-report";

const WEEKDAY_LABELS_SUN = ["S", "M", "T", "W", "T", "F", "S"];
const WEEKDAY_LABELS_MON = ["M", "T", "W", "T", "F", "S", "S"];

type Props = {
  startIso: string;
  endIso: string;
  onChange: (startIso: string, endIso: string) => void;
  firstDayOfWeek?: 0 | 1;
  maximumDate?: Date;
};

function isInRange(dateIso: string, startIso: string, endIso: string): boolean {
  const d = parseISO(dateIso);
  const start = parseISO(startIso);
  const end = parseISO(endIso);
  return !isBefore(d, start) && !isAfter(d, end);
}

export function DateRangeCalendar({
  startIso,
  endIso,
  onChange,
  firstDayOfWeek = 0,
  maximumDate = new Date(),
}: Props) {
  const colors = useThemeColors();
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(parseISO(endIso)));
  const [pickingEnd, setPickingEnd] = useState(false);

  const weekdayLabels = firstDayOfWeek === 1 ? WEEKDAY_LABELS_MON : WEEKDAY_LABELS_SUN;
  const maxIso = format(maximumDate, "yyyy-MM-dd");

  const days = useMemo(() => {
    const monthStart = startOfMonth(visibleMonth);
    const monthEnd = endOfMonth(visibleMonth);
    const gridStart = startOfWeek(monthStart, { weekStartsOn: firstDayOfWeek });
    const gridEnd = endOfWeek(monthEnd, { weekStartsOn: firstDayOfWeek });

    return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((day) => {
      const dateIso = format(day, "yyyy-MM-dd");
      const disabled = isAfter(day, maximumDate);
      const isStart = dateIso === startIso;
      const isEnd = dateIso === endIso;
      const inRange = !disabled && isInRange(dateIso, startIso, endIso);
      return {
        dateIso,
        dayNum: format(day, "d"),
        inMonth: isSameMonth(day, visibleMonth),
        disabled,
        isStart,
        isEnd,
        inRange,
      };
    });
  }, [visibleMonth, firstDayOfWeek, startIso, endIso, maximumDate]);

  const onDayPress = (dateIso: string) => {
    if (dateIso > maxIso) return;

    if (!pickingEnd) {
      onChange(dateIso, dateIso);
      setPickingEnd(true);
      return;
    }

    let nextStart = startIso;
    let nextEnd = dateIso;
    if (isBefore(parseISO(dateIso), parseISO(startIso))) {
      nextStart = dateIso;
      nextEnd = startIso;
    }
    onChange(nextStart, nextEnd);
    setPickingEnd(false);
  };

  const hint = pickingEnd ? "Select end date" : "Select start date";
  const summary =
    startIso && endIso ? formatRangeLabel(startIso, endIso) : "Tap your start date, then your end date";

  return (
    <View style={[styles.wrap, { borderColor: colors.border, backgroundColor: colors.background }]}>
      <View style={styles.summaryRow}>
        <View style={styles.summaryBlock}>
          <Text style={[typography.micro, { color: colors.textSubtle }]}>From</Text>
          <Text style={[typography.bodyBold, { color: colors.text }]}>{format(parseISO(startIso), "MMM d, yyyy")}</Text>
        </View>
        <Ionicons name="arrow-forward" size={18} color={colors.textMuted} />
        <View style={styles.summaryBlock}>
          <Text style={[typography.micro, { color: colors.textSubtle }]}>To</Text>
          <Text style={[typography.bodyBold, { color: colors.text }]}>{format(parseISO(endIso), "MMM d, yyyy")}</Text>
        </View>
      </View>
      <Text style={[typography.micro, { color: colors.primary, marginBottom: spacing.sm }]}>{hint}</Text>
      <Text style={[typography.micro, { color: colors.textMuted, marginBottom: spacing.md }]}>{summary}</Text>

      <View style={styles.monthNav}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          onPress={() => setVisibleMonth((m) => subMonths(m, 1))}
          style={styles.navBtn}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={[typography.bodyBold, { color: colors.text }]}>{format(visibleMonth, "MMMM yyyy")}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          onPress={() => setVisibleMonth((m) => addMonths(m, 1))}
          style={styles.navBtn}
          disabled={isSameMonth(visibleMonth, maximumDate)}
        >
          <Ionicons
            name="chevron-forward"
            size={22}
            color={isSameMonth(visibleMonth, maximumDate) ? colors.textSubtle : colors.text}
          />
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {weekdayLabels.map((label, index) => (
          <Text key={`${label}-${index}`} style={[styles.weekday, { color: colors.textSubtle }]}>
            {label}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {days.map((day) => {
          const roundedLeft = day.isStart;
          const roundedRight = day.isEnd;
          const rangeFill = day.inRange && !day.isStart && !day.isEnd;

          return (
            <Pressable
              key={day.dateIso}
              accessibilityRole="button"
              accessibilityState={{ selected: day.isStart || day.isEnd }}
              disabled={day.disabled}
              onPress={() => onDayPress(day.dateIso)}
              style={({ pressed }) => [
                styles.cellOuter,
                {
                  opacity: day.inMonth ? (pressed && !day.disabled ? 0.85 : 1) : 0.35,
                  backgroundColor: rangeFill ? colors.primarySoft : "transparent",
                  borderTopLeftRadius: roundedLeft ? radii.md : 0,
                  borderBottomLeftRadius: roundedLeft ? radii.md : 0,
                  borderTopRightRadius: roundedRight ? radii.md : 0,
                  borderBottomRightRadius: roundedRight ? radii.md : 0,
                },
              ]}
            >
              <View
                style={[
                  styles.cellInner,
                  (day.isStart || day.isEnd) && {
                    backgroundColor: colors.primary,
                  },
                ]}
              >
                <Text
                  style={[
                    typography.bodyBold,
                    {
                      color: day.isStart || day.isEnd ? colors.primaryText : colors.text,
                      fontSize: 15,
                    },
                  ]}
                >
                  {day.dayNum}
                </Text>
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
  wrap: {
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
    marginTop: spacing.sm,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  summaryBlock: { flex: 1 },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  navBtn: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  weekRow: { flexDirection: "row", marginBottom: spacing.sm },
  weekday: { flex: 1, textAlign: "center", ...typography.micro },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cellOuter: {
    width: cellWidth,
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 2,
  },
  cellInner: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
