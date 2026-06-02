import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = { label: string; value: number; min: number; max: number; onChange: (value: number) => void };

export function NumberStepper({ label, value, min, max, onChange }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.wrap}>
      <Text style={[typography.label, { color: colors.text }]}>{label}</Text>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" onPress={() => onChange(Math.max(min, value - 1))} style={[styles.btn, { borderColor: colors.border }]}>
          <Text style={[typography.heading, { color: colors.primary }]}>−</Text>
        </Pressable>
        <Text style={[typography.heading, { color: colors.text }]}>{value}</Text>
        <Pressable accessibilityRole="button" onPress={() => onChange(Math.min(max, value + 1))} style={[styles.btn, { borderColor: colors.border }]}>
          <Text style={[typography.heading, { color: colors.primary }]}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginVertical: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.lg, marginTop: spacing.sm },
  btn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
});
