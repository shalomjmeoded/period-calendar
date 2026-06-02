import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { typography, spacing, radii, cardShadow } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  label: string;
  value: string;
  hint?: string;
};

export function StatCard({ label, value, hint }: Props) {
  const colors = useThemeColors();
  return (
    <View
      style={[
        styles.card,
        cardShadow(colors.shadow),
        { backgroundColor: colors.surfaceElevated, borderColor: colors.borderSubtle },
      ]}
    >
      <Text style={[typography.label, { color: colors.textSubtle }]}>{label}</Text>
      <Text style={[typography.stat, { color: colors.text, marginTop: spacing.sm }]}>{value}</Text>
      {hint ? (
        <Text style={[typography.micro, { color: colors.textMuted, marginTop: spacing.xs }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "48%",
    flexGrow: 1,
    minWidth: 150,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.card,
    marginBottom: spacing.sm,
  },
});
