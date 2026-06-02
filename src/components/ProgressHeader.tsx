import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = { step: number; total: number; title: string };

export function ProgressHeader({ step, total, title }: Props) {
  const colors = useThemeColors();
  const progress = step / total;
  return (
    <View style={styles.wrap}>
      <Text style={[typography.caption, { color: colors.textMuted }]}>Step {step} of {total}</Text>
      <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xs }]}>{title}</Text>
      <View style={[styles.track, { backgroundColor: colors.border }]}>
        <View style={[styles.fill, { width: `${progress * 100}%`, backgroundColor: colors.primary }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg, marginTop: spacing.sm },
  track: { height: 6, borderRadius: 999, marginTop: spacing.md, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 999 },
});
