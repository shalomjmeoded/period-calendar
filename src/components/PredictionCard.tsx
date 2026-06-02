import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { format, isValid, parseISO } from "date-fns";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { DISCLAIMERS, PREDICTION_SAFETY_BRIEF } from "@/content/disclaimers";
import { PREDICTION_LABELS, formatConfidenceLevel } from "@/content/prediction-copy";
import type { PredictionRecord } from "@/types";

type Props = {
  prediction: PredictionRecord;
  showFertility?: boolean;
};

function formatDisplayDate(iso: string): string {
  const date = parseISO(iso);
  if (!isValid(date)) return iso;
  return format(date, "MMM d, yyyy");
}

export function PredictionCard({ prediction, showFertility = false }: Props) {
  const colors = useThemeColors();
  const usesRange = Boolean(prediction.range_start && prediction.range_end);
  const periodLabel = usesRange
    ? `${formatDisplayDate(prediction.range_start!)} – ${formatDisplayDate(prediction.range_end!)}`
    : formatDisplayDate(prediction.next_period_start);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[typography.label, { color: colors.textMuted }]}>{PREDICTION_LABELS.nextPeriodEstimate}</Text>
      <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xs }]}>{periodLabel}</Text>
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
        {PREDICTION_LABELS.confidence}: {formatConfidenceLevel(prediction.confidence_level)}
        {usesRange ? " · wider window for variable or limited data" : ""}
      </Text>
      {showFertility && prediction.ovulation_date ? (
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>
          {PREDICTION_LABELS.ovulationEstimate}: {formatDisplayDate(prediction.ovulation_date)} (~14 days before estimated
          next period; timing varies)
        </Text>
      ) : null}
      {showFertility && prediction.fertile_start && prediction.fertile_end ? (
        <Text style={[typography.body, { color: colors.text, marginTop: spacing.sm }]}>
          {PREDICTION_LABELS.fertileWindowEstimate}: {formatDisplayDate(prediction.fertile_start)} –{" "}
          {formatDisplayDate(prediction.fertile_end)}
        </Text>
      ) : null}
      {showFertility ? (
        <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.sm }]}>
          {DISCLAIMERS.fertilityEstimate}
        </Text>
      ) : null}
      <DisclaimerBanner text={PREDICTION_SAFETY_BRIEF} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: spacing.md,
    marginTop: spacing.md,
  },
});
