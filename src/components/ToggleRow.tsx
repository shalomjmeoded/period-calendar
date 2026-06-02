import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = { label: string; description?: string; value: boolean; onValueChange: (value: boolean) => void };

export function ToggleRow({ label, description, value, onValueChange }: Props) {
  const colors = useThemeColors();
  return (
    <View style={[styles.row, { borderColor: colors.border, backgroundColor: colors.surface }]}>
      <View style={styles.copy}>
        <Text style={[typography.bodyBold, { color: colors.text }]}>{label}</Text>
        {description ? <Text style={[typography.caption, { color: colors.textMuted }]}>{description}</Text> : null}
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ true: colors.primary }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginVertical: spacing.sm,
    gap: spacing.md,
  },
  copy: { flex: 1, gap: spacing.xs },
});
