import React, { useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { format, startOfMonth } from "date-fns";
import {
  InlineFlowLog,
  InlineError,
  MiniCalendarPreview,
  PrimaryButton,
  ScreenHeader,
  ScreenScaffold,
  TodayHeroCard,
} from "@/components";
import { shouldEmphasizeFertilityOnToday } from "@/modules/life-stage/policy";
import { useLoggingStore } from "@/stores/logging-store";
import { usePredictionStore } from "@/stores/prediction-store";
import { useSettingsStore } from "@/stores/settings-store";
import { periodEndFromStart } from "@/modules/validation/rules";

export default function TodayScreen() {
  const refresh = useLoggingStore((s) => s.refresh);
  const cycleStatus = useLoggingStore((s) => s.cycleStatus);
  const error = useLoggingStore((s) => s.error);
  const savePeriod = useLoggingStore((s) => s.savePeriod);
  const periods = useLoggingStore((s) => s.periods);
  const firstDayOfWeek = useLoggingStore((s) => s.firstDayOfWeek);
  const monthLogDates = useLoggingStore((s) => s.monthLogDates);
  const refreshMonthMarkers = useLoggingStore((s) => s.refreshMonthMarkers);
  const prediction = usePredictionStore((s) => s.prediction);
  const refreshPrediction = usePredictionStore((s) => s.refresh);
  const lifeStage = useSettingsStore((s) => s.lifeStage);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      void refreshPrediction();
      void refreshMonthMarkers(startOfMonth(new Date()));
    }, [refresh, refreshPrediction, refreshMonthMarkers]),
  );

  const onStartPeriod = async () => {
    const todayIso = format(new Date(), "yyyy-MM-dd");
    if (cycleStatus?.onPeriod) {
      router.push("/log/period-editor");
      return;
    }
    const len = cycleStatus?.avgPeriodLengthDays ?? 5;
    try {
      await savePeriod({ startDate: todayIso, endDate: periodEndFromStart(todayIso, len) });
      await refresh();
      await refreshPrediction();
    } catch {
      router.push({ pathname: "/log/period-editor", params: { start: todayIso } });
    }
  };

  const tracking = Boolean(cycleStatus?.lastPeriodStart);

  return (
    <ScreenScaffold
      stickyFooter={tracking}
      footer={
        tracking ? (
          <PrimaryButton
            label={cycleStatus?.onPeriod ? "Adjust period dates" : "Start period today"}
            onPress={onStartPeriod}
          />
        ) : undefined
      }
    >
      <ScreenHeader showDate />
      <TodayHeroCard
        status={cycleStatus}
        prediction={prediction}
        showFertilityEstimates={lifeStage ? shouldEmphasizeFertilityOnToday(lifeStage) : false}
      />
      {tracking ? (
        <>
          <InlineFlowLog />
          <MiniCalendarPreview periods={periods} logDates={monthLogDates} firstDayOfWeek={firstDayOfWeek} />
        </>
      ) : (
        <PrimaryButton label="Log your first period" onPress={() => router.push("/log/period-editor")} />
      )}
      {error ? <InlineError message={error} /> : null}
    </ScreenScaffold>
  );
}
