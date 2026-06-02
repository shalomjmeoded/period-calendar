import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import {
  CycleBarChart,
  DoctorReportExportButton,
  EmptyStateCard,
  PremiumCard,
  ScreenHeader,
  ScreenScaffold,
  SectionHeader,
  StatCard,
} from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { listPeriods } from "@/db/repositories/period-repository";
import { getCycleSettings } from "@/db/repositories/settings-repository";
import { getCompletedCycleLengths } from "@/modules/prediction/cycle-engine";
import { computeInsightsSummary } from "@/utils/insights";
import { useProStore } from "@/stores/pro-store";
import type { InsightsSummary } from "@/types";

export default function InsightsScreen() {
  const colors = useThemeColors();
  const isProPreview = useProStore((s) => s.isProPreviewEnabled);
  const [summary, setSummary] = useState<InsightsSummary | null>(null);
  const [cycleLengths, setCycleLengths] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      setLoaded(false);
      void (async () => {
        try {
          const periods = await listPeriods();
          const settings = await getCycleSettings();
          setSummary(computeInsightsSummary(periods, settings));
          setCycleLengths(getCompletedCycleLengths(periods));
        } finally {
          setLoaded(true);
        }
      })();
    }, []),
  );

  return (
    <ScreenScaffold>
      <ScreenHeader title="Insights" showSettings />

      {loaded && !summary?.canShowTrends ? (
        <EmptyStateCard
          title="Patterns emerge over time"
          message="Log at least 3 complete cycles to unlock charts and variability insights."
          icon="analytics-outline"
        />
      ) : null}

      {loaded ? (
      <View style={styles.grid}>
        <StatCard
          label="Avg cycle"
          value={summary?.avgCycleLengthDays != null ? `${summary.avgCycleLengthDays}d` : "—"}
          hint="Recent average"
        />
        <StatCard
          label="Avg period"
          value={summary?.avgPeriodLengthDays != null ? `${summary.avgPeriodLengthDays}d` : "—"}
          hint="Bleeding length"
        />
        <StatCard
          label="Variability"
          value={
            summary?.cycleVariabilityDays != null ? `±${summary.cycleVariabilityDays}d` : "—"
          }
          hint="Cycle spread"
        />
        <StatCard label="Cycles logged" value={`${summary?.completedCycleCount ?? 0}`} hint="Completed" />
      </View>
      ) : null}

      {loaded ? <CycleBarChart values={cycleLengths} /> : null}

      {loaded && summary?.isIrregular ? (
        <PremiumCard tint="period">
          <Text style={[typography.body, { color: colors.text }]}>
            Your recent cycles look variable. The app shows wider estimate windows—not a single exact date.
          </Text>
        </PremiumCard>
      ) : null}

      <PremiumCard>
        <SectionHeader title="Clinician summary" />
        {isProPreview ? (
          <>
            <Text style={[typography.body, { color: colors.textMuted, marginBottom: spacing.md }]}>
              Export a PDF of your logged cycles and estimates to share with a healthcare professional. Data stays on
              this device until you choose to share.
            </Text>
            <DoctorReportExportButton />
          </>
        ) : (
          <>
            <Text style={[typography.body, { color: colors.textMuted }]}>
              Unlock PDF export, deeper variability views, and personalized estimate ranges with Pro.
            </Text>
            <Pressable accessibilityRole="button" onPress={() => router.push("/pro")} style={styles.proLink}>
              <Text style={[typography.bodyBold, { color: colors.primary }]}>Explore Pro →</Text>
            </Pressable>
          </>
        )}
      </PremiumCard>
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  proLink: { marginTop: spacing.md, minHeight: 44, justifyContent: "center" },
});
