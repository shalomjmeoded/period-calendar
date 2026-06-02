import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import { DisclaimerBanner, ScreenScaffold } from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { DISCLAIMERS } from "@/content/disclaimers";

export default function PrivacyScreen() {
  const colors = useThemeColors();
  const sections = [
    {
      title: "On your device",
      body: DISCLAIMERS.privacyOnDevice,
    },
    {
      title: "No account required",
      body: "We do not ask you to sign in. Your profile and cycle data are stored locally in SQLite on this phone.",
    },
    {
      title: "No ads or trackers",
      body: "This app does not include advertising SDKs or third-party analytics that upload your health data.",
    },
    {
      title: "Export",
      body: "You control exports manually. Encrypted cloud backup is not available in this version.",
    },
  ];

  return (
    <>
      <Stack.Screen options={{ title: "Privacy", headerShown: true }} />
      <ScreenScaffold>
        <DisclaimerBanner text={DISCLAIMERS.notMedicalAdvice} />
        {sections.map((s) => (
          <View key={s.title} style={[styles.block, { borderColor: colors.border, backgroundColor: colors.surface }]}>
            <Text style={[typography.bodyBold, { color: colors.text }]}>{s.title}</Text>
            <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.sm }]}>{s.body}</Text>
          </View>
        ))}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  block: {
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.md,
  },
});
