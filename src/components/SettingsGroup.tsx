import React, { PropsWithChildren } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PremiumCard } from "./PremiumCard";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = PropsWithChildren<{ title?: string }>;

export function SettingsGroup({ title, children }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.wrap}>
      {title ? (
        <Text style={[typography.label, styles.title, { color: colors.textSubtle }]}>{title}</Text>
      ) : null}
      <PremiumCard elevated style={styles.card}>
        <View style={styles.inner}>{children}</View>
      </PremiumCard>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.lg },
  title: { marginBottom: spacing.sm, marginLeft: spacing.xs },
  card: { marginBottom: 0, padding: 0 },
  inner: { overflow: "hidden" },
});
