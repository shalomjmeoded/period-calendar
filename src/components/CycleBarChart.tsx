import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { PremiumCard } from "./PremiumCard";
import { SectionHeader } from "./SectionHeader";
import { typography, spacing, radii } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  values: number[];
  title?: string;
};

export function CycleBarChart({ values, title = "Recent cycles" }: Props) {
  const colors = useThemeColors();
  const display = values.filter((v) => Number.isFinite(v) && v > 0).slice(-6);
  const max = Math.max(...display, 1);

  if (display.length === 0) {
    return null;
  }

  return (
    <PremiumCard elevated>
      <SectionHeader title={title} />
      <View style={styles.chart}>
        {display.map((days, index) => {
          const heightPct = Math.max(0.12, days / max);
          return (
            <View key={`${index}-${days}`} style={styles.barCol}>
              <View style={[styles.barTrack, { backgroundColor: colors.borderSubtle }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: Math.round(96 * heightPct),
                      backgroundColor: colors.primary,
                    },
                  ]}
                />
              </View>
              <Text style={[typography.micro, { color: colors.textMuted, marginTop: spacing.xs }]}>{days}</Text>
            </View>
          );
        })}
      </View>
    </PremiumCard>
  );
}

const styles = StyleSheet.create({
  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 120,
    gap: spacing.sm,
  },
  barCol: { flex: 1, alignItems: "center" },
  barTrack: {
    width: "100%",
    height: 96,
    borderRadius: radii.sm,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    borderRadius: radii.sm,
    minHeight: 8,
  },
});
