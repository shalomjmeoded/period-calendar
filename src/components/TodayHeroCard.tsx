import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { format, isValid, parseISO } from "date-fns";
import { PremiumCard } from "./PremiumCard";
import { DisclaimerBanner } from "./DisclaimerBanner";
import { typography, spacing, radii } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import { PREDICTION_SAFETY_BRIEF } from "@/content/disclaimers";
import { PREDICTION_LABELS, formatConfidenceLevel } from "@/content/prediction-copy";
import type { CycleStatusSummary, PredictionRecord } from "@/types";

type Props = {
  status: CycleStatusSummary | null;
  prediction: PredictionRecord | null;
  showFertilityEstimates?: boolean;
};

function formatNextPeriodEstimate(prediction: PredictionRecord): string {
  if (prediction.range_start && prediction.range_end) {
    const start = parseISO(prediction.range_start);
    const end = parseISO(prediction.range_end);
    if (isValid(start) && isValid(end)) {
      return `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
    }
  }
  const point = parseISO(prediction.next_period_start);
  if (!isValid(point)) return "—";
  return format(point, "MMM d");
}

function formatEstimateDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = parseISO(iso);
  if (!isValid(date)) return null;
  return format(date, "MMM d");
}

export function TodayHeroCard({ status, prediction, showFertilityEstimates = false }: Props) {
  const colors = useThemeColors();

  if (!status?.lastPeriodStart) {
    return (
      <PremiumCard elevated tint="primary">
        <Text style={[typography.label, { color: colors.primary }]}>Welcome</Text>
        <Text style={[typography.title, { color: colors.text, marginTop: spacing.sm }]}>
          Your private cycle journal
        </Text>
        <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.md }]}>
          Log a period to unlock cycle day tracking and optional estimates.
        </Text>
      </PremiumCard>
    );
  }

  const cycleDayNum = status.cycleDay ?? "—";
  const phaseLabel = status.onPeriod ? "On period" : status.phase === "between_periods" ? "Between periods" : "Tracking";

  const ovulationLabel = prediction ? formatEstimateDate(prediction.ovulation_date) : null;
  const fertileLabel =
    prediction?.fertile_start && prediction?.fertile_end
      ? `${formatEstimateDate(prediction.fertile_start)} – ${formatEstimateDate(prediction.fertile_end)}`
      : null;

  return (
    <PremiumCard elevated tint="primary">
      <Text style={[typography.label, { color: colors.primary }]}>{phaseLabel}</Text>
      <View style={styles.heroRow}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>Cycle day</Text>
        <Text style={[typography.hero, { color: colors.text }]}>{cycleDayNum}</Text>
      </View>
      <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.xs }]}>{status.detail}</Text>

      {prediction ? (
        <View style={[styles.metrics, { borderTopColor: colors.borderSubtle }]}>
          <View style={styles.metric}>
            <Text style={[typography.label, { color: colors.textSubtle }]}>{PREDICTION_LABELS.nextPeriodEstimate}</Text>
            <Text style={[typography.stat, { color: colors.text, fontSize: 22, lineHeight: 28 }]}>
              {formatNextPeriodEstimate(prediction)}
            </Text>
          </View>
          <View style={[styles.metric, styles.metricRight]}>
            <Text style={[typography.label, { color: colors.textSubtle }]}>{PREDICTION_LABELS.confidence}</Text>
            <View style={[styles.pill, { backgroundColor: colors.surfaceElevated }]}>
              <Text style={[typography.bodyBold, { color: colors.primary }]}>
                {formatConfidenceLevel(prediction.confidence_level)}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {showFertilityEstimates && prediction ? (
        <View style={styles.fertilityBlock}>
          {ovulationLabel ? (
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.md }]}>
              {PREDICTION_LABELS.ovulationEstimate}: ~{ovulationLabel} (often ~14 days before an estimated next period; timing
              varies)
            </Text>
          ) : null}
          {fertileLabel ? (
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
              {PREDICTION_LABELS.fertileWindowEstimate}: {fertileLabel}
            </Text>
          ) : null}
        </View>
      ) : null}

      {prediction ? (
        <DisclaimerBanner text={PREDICTION_SAFETY_BRIEF} style={styles.disclaimer} />
      ) : null}
    </PremiumCard>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  metrics: {
    flexDirection: "row",
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  metric: { flex: 1 },
  metricRight: { alignItems: "flex-end" },
  pill: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginTop: spacing.sm,
    alignSelf: "flex-start",
  },
  fertilityBlock: { marginTop: spacing.xs },
  disclaimer: { marginTop: spacing.md },
});
