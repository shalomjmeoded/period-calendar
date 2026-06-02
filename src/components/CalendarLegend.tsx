import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { calendarColors } from "@/theme/calendar-colors";

type Props = { showFertility?: boolean };

type LegendItem = {
  label: string;
  sample: React.ReactNode;
};

function CircleSample({
  fill,
  border,
  dashed,
}: {
  fill?: string;
  border?: string;
  dashed?: boolean;
}) {
  return (
    <View
      style={[
        styles.sampleCircle,
        fill ? { backgroundColor: fill } : null,
        border
          ? {
              borderWidth: 2,
              borderColor: border,
              borderStyle: dashed ? "dashed" : "solid",
            }
          : null,
      ]}
    />
  );
}

export function CalendarLegend({ showFertility = false }: Props) {
  const items: LegendItem[] = [
    {
      label: "Period",
      sample: <CircleSample fill={calendarColors.period} />,
    },
    {
      label: "Predicted period",
      sample: <CircleSample border={calendarColors.predictedPeriod} dashed />,
    },
  ];

  if (showFertility) {
    items.push(
      {
        label: "Fertile window",
        sample: <View style={[styles.sampleFertile, { backgroundColor: calendarColors.fertileWindow }]} />,
      },
      {
        label: "Ovulation (est.)",
        sample: <Text style={styles.sampleStar}>✦</Text>,
      },
    );
  }

  items.push(
    {
      label: "Today",
      sample: <CircleSample border={calendarColors.todayRing} />,
    },
    {
      label: "Logged",
      sample: <View style={styles.sampleLogDot} />,
    },
  );

  return (
    <View style={styles.wrap}>
      {items.map((item) => (
        <View key={item.label} style={styles.item}>
          <View style={styles.sampleBox}>{item.sample}</View>
          <Text style={styles.label}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    paddingTop: spacing.lg,
    marginTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E7E5E4",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minWidth: "42%",
  },
  sampleBox: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  sampleCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  sampleFertile: {
    width: 22,
    height: 18,
    borderRadius: 6,
  },
  sampleStar: {
    fontSize: 14,
    color: calendarColors.ovulation,
    fontWeight: "600",
  },
  sampleLogDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: calendarColors.logDot,
  },
  label: {
    ...typography.caption,
    color: calendarColors.dayTextMuted,
    flexShrink: 1,
  },
});
