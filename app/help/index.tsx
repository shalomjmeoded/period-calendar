import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import { DisclaimerBanner, ScreenScaffold } from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { DISCLAIMERS } from "@/content/disclaimers";
import { WHEN_TO_SEEK_CARE, lifeStageEducation } from "@/content/education";
import {
  TYPICAL_ADULT_CYCLE_MAX,
  TYPICAL_ADULT_CYCLE_MIN,
  TYPICAL_PERIOD_BLEED_MAX,
  TYPICAL_PERIOD_BLEED_MIN,
  TYPICAL_TEEN_CYCLE_MAX,
  TYPICAL_TEEN_CYCLE_MIN,
} from "@/modules/prediction/constants";

export default function HelpScreen() {
  const colors = useThemeColors();
  const topics = [
    {
      title: "Adult cycles",
      body: `Many adults see cycles about every ${TYPICAL_ADULT_CYCLE_MIN}–${TYPICAL_ADULT_CYCLE_MAX} days, though healthy variation exists. Period bleeding often lasts about ${TYPICAL_PERIOD_BLEED_MIN}–${TYPICAL_PERIOD_BLEED_MAX} days.`,
    },
    { title: "Teen cycles", body: lifeStageEducation("teen") },
    { title: "Perimenopause", body: lifeStageEducation("perimenopause") },
    {
      title: "Ovulation & fertile window",
      body: "The app may estimate ovulation about 14 days before an estimated next period and show a rough fertile window. These are not exact and must not be used for contraception.",
    },
    {
      title: "Predictions",
      body: `${DISCLAIMERS.predictionsEstimate} ${DISCLAIMERS.notContraception} ${DISCLAIMERS.notMedicalAdvice}`,
    },
    { title: "When to seek care", body: WHEN_TO_SEEK_CARE },
    { title: "Bleeding after menopause", body: DISCLAIMERS.bleedingAfter12Months },
  ];

  return (
    <>
      <Stack.Screen options={{ title: "Help", headerShown: true }} />
      <ScreenScaffold>
        <DisclaimerBanner text={`${DISCLAIMERS.notMedicalAdvice} ${DISCLAIMERS.seekCare}`} />
        {topics.map((t) => (
          <View key={t.title} style={styles.block}>
            <Text style={[typography.bodyBold, { color: colors.text }]}>{t.title}</Text>
            <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.sm }]}>{t.body}</Text>
          </View>
        ))}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  block: { marginBottom: spacing.section },
});
