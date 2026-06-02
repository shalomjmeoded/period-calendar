import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LIFE_STAGE_OPTIONS } from "@/content/education";
import { typography, spacing } from "@/theme";
import type { LifeStage } from "@/types";
import { useThemeColors } from "./useThemeColors";

type Props = {
  selected: LifeStage | null;
  onSelect: (stage: LifeStage) => void;
};

export function LifeStagePicker({ selected, onSelect }: Props) {
  const colors = useThemeColors();

  return (
    <View style={styles.list}>
      {LIFE_STAGE_OPTIONS.map((opt) => {
        const isSelected = selected === opt.value;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(opt.value)}
            unstable_pressDelay={Platform.OS === "web" ? 0 : undefined}
            style={({ pressed }) => [
              styles.option,
              {
                borderBottomColor: colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <View style={styles.optionBody}>
              <Text style={[typography.body, { color: colors.text }]}>{opt.label}</Text>
            </View>
            {isSelected ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: spacing.md,
    minHeight: 52,
    gap: spacing.sm,
  },
  optionBody: {
    flex: 1,
  },
});
