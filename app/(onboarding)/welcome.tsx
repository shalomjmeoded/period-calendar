import React from "react";
import { Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { ScreenScaffold, ProgressHeader, PrimaryButton, DisclaimerBanner } from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { DISCLAIMERS } from "@/content/disclaimers";
import { ONBOARDING_TOTAL_STEPS } from "@/stores/onboarding-store";

export default function WelcomeScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  return (
    <ScreenScaffold footer={<PrimaryButton label="Get started" onPress={() => router.push("/(onboarding)/privacy-promise")} />}>
      <ProgressHeader step={1} total={ONBOARDING_TOTAL_STEPS} title="Welcome" />
      <Text style={[typography.display, { color: colors.text }]}>Period Calendar</Text>
      <Text style={[typography.body, styles.tagline, { color: colors.textMuted }]}>
        A calm place to track your cycle. Private. No ads. No account.
      </Text>
      <DisclaimerBanner text={DISCLAIMERS.privacyOnDevice} />
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({ tagline: { marginTop: spacing.sm, marginBottom: spacing.md } });
