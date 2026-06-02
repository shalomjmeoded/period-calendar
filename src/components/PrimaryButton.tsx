import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
};

export function PrimaryButton({ label, onPress, disabled, loading, accessibilityLabel }: Props) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: colors.primary, opacity: disabled || loading ? 0.5 : pressed ? 0.9 : 1 },
      ]}
    >
      {loading ? <ActivityIndicator color={colors.primaryText} /> : <Text style={[typography.bodyBold, { color: colors.primaryText }]}>{label}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { minHeight: 52, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.md },
});
