import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";
import type { FlowLevel } from "@/types";

const OPTIONS: { key: FlowLevel; label: string }[] = [
  { key: "none", label: "None" },
  { key: "spotting", label: "Spotting" },
  { key: "light", label: "Light" },
  { key: "medium", label: "Medium" },
  { key: "heavy", label: "Heavy" },
];

type Props = { value: FlowLevel | null; onChange: (value: FlowLevel) => void };

export function FlowSelector({ value, onChange }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.wrap}>
      <Text style={[typography.label, { color: colors.text }]}>Flow</Text>
      <View style={styles.row}>
        {OPTIONS.map((opt) => {
          const selected = value === opt.key;
          return (
            <Pressable
              key={opt.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(opt.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? colors.primary : colors.surface,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[typography.caption, { color: selected ? colors.primaryText : colors.text }]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md },
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.sm },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 44,
    justifyContent: "center",
  },
});
