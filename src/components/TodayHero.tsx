import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { format, parseISO } from "date-fns";
import { router } from "expo-router";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { DISCLAIMERS } from "@/content/disclaimers";
import type { CycleStatusSummary, PredictionRecord } from "@/types";

type Props = {
  status: CycleStatusSummary | null;
  prediction: PredictionRecord | null;
  showFertility: boolean;
};

function formatPeriodEstimate(prediction: PredictionRecord): string {
  if (prediction.range_start && prediction.range_end) {
    return `${format(parseISO(prediction.range_start), "MMM d")} – ${format(parseISO(prediction.range_end), "MMM d")}`;
  }
  return format(parseISO(prediction.next_period_start), "MMM d");
}

export function TodayHero({ status, prediction, showFertility }: Props) {
  const colors = useThemeColors();

  if (!status?.lastPeriodStart) {
    return (
      <View style={styles.wrap}>
        <Text style={[typography.display, { color: colors.text }]}>Welcome</Text>
        <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.md }]}>
          Log your first period to see cycle day and gentle estimates.
        </Text>
      </View>
    );
  }

  const cycleLine =
    status.cycleDay != null ? `Cycle day ${status.cycleDay}` : status.headline;

  return (
    <View style={styles.wrap}>
      <Text style={[typography.display, { color: colors.text }]}>{cycleLine}</Text>
      <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.sm }]}>{status.detail}</Text>
      {prediction ? (
        <Text style={[typography.body, { color: colors.text, marginTop: spacing.lg }]}>
          Next period likely {formatPeriodEstimate(prediction)}
        </Text>
      ) : null}
      {showFertility && prediction?.fertile_start && prediction?.fertile_end ? (
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>
          Fertile window estimate: {format(parseISO(prediction.fertile_start), "MMM d")} –{" "}
          {format(parseISO(prediction.fertile_end), "MMM d")}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push("/help")}
        style={styles.disclaimerLink}
      >
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {DISCLAIMERS.predictionsEstimate} · Learn more
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.section },
  disclaimerLink: { marginTop: spacing.md, minHeight: 44, justifyContent: "center" },
});
