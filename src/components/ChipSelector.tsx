import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

export type ChipOption = { key: string; label: string };

type Props = { options: ChipOption[]; selectedKeys: string[]; onToggle: (key: string) => void };

export function ChipSelector({ options, selectedKeys, onToggle }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.wrap}>
      {options.map((opt) => {
        const selected = selectedKeys.includes(opt.key);
        return (
          <Pressable
            key={opt.key}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onToggle(opt.key)}
            style={[
              styles.chip,
              {
                backgroundColor: selected ? colors.primary : colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[typography.label, { color: selected ? colors.primaryText : colors.text }]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.sm },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
});
