import React from "react";
import { Text } from "react-native";
import { router } from "expo-router";
import { PremiumCard } from "./PremiumCard";
import { SectionHeader } from "./SectionHeader";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import type { InsightsSummary } from "@/types";

type Props = { summary: InsightsSummary | null };

export function JournalPatterns({ summary }: Props) {
  const colors = useThemeColors();

  if (!summary) {
    return null;
  }

  const lines: string[] = [];
  if (summary.canShowTrends && summary.avgCycleLengthDays != null) {
    lines.push(`Your recent cycles average about ${summary.avgCycleLengthDays} days (estimate).`);
  } else if (summary.avgCycleLengthDays != null) {
    lines.push(`Based on your setup, a typical cycle is about ${summary.avgCycleLengthDays} days (estimate).`);
  }
  if (summary.avgPeriodLengthDays != null) {
    lines.push(`Logged periods often last about ${summary.avgPeriodLengthDays} days.`);
  }
  if (summary.isIrregular) {
    lines.push("Your pattern looks variable lately—expect wider estimate windows, not exact dates.");
  }

  if (lines.length === 0) {
    return null;
  }

  return (
    <PremiumCard elevated tint="primary">
      <SectionHeader title="Snapshot" actionLabel="Insights" onAction={() => router.push("/(tabs)/insights")} />
      {lines.map((line) => (
        <Text key={line} style={[typography.body, { color: colors.text, marginTop: spacing.sm }]}>
          {line}
        </Text>
      ))}
    </PremiumCard>
  );
}
