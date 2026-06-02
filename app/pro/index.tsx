import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import { DisclaimerBanner, ScreenScaffold, ToggleRow } from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { DISCLAIMERS } from "@/content/disclaimers";
import { useProStore } from "@/stores/pro-store";

const PRO_FEATURES = [
  "Advanced cycle insights",
  "Variability breakdowns",
  "Personalized prediction ranges",
  "PDF clinician summary (Insights tab)",
  "Custom reminder slots",
  "Premium themes",
  "Advanced export options",
  "Future encrypted backup — Optional",
];

export default function ProScreen() {
  const colors = useThemeColors();
  const isProPreview = useProStore((s) => s.isProPreviewEnabled);
  const setProPreview = useProStore((s) => s.setProPreviewEnabled);

  return (
    <>
      <Stack.Screen options={{ title: "Pro", headerShown: true }} />
      <ScreenScaffold>
        <Text style={[typography.title, { color: colors.text }]}>Make Cycle Journal yours</Text>
        <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.sm }]}>
          Unlock deeper cycle insights, personalized prediction ranges, custom reminders, premium themes, advanced
          export, and future encrypted backup.
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {PRO_FEATURES.map((feature) => (
            <Text key={feature} style={[typography.body, { color: colors.text, marginTop: spacing.sm }]}>
              • {feature}
            </Text>
          ))}
        </View>
        <ToggleRow
          label="Enable Pro preview"
          description="Try premium themes and deeper pattern views on this device"
          value={isProPreview}
          onValueChange={setProPreview}
        />
        <DisclaimerBanner
          text={`${DISCLAIMERS.predictionsEstimate} ${DISCLAIMERS.notContraception} ${DISCLAIMERS.notMedicalAdvice}`}
        />
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
});
