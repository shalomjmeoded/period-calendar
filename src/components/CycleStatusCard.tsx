import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import type { CycleStatusSummary } from "@/types";

type Props = { status: CycleStatusSummary };

export function CycleStatusCard({ status }: Props) {
  const colors = useThemeColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[typography.heading, { color: colors.text }]}>{status.headline}</Text>
      <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.sm }]}>{status.detail}</Text>
      {status.lastPeriodStart ? (
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.md }]}>
          Last period: {status.lastPeriodStart} – {status.lastPeriodEnd}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
});
