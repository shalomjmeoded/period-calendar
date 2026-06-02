import React, { PropsWithChildren } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { cardShadow, radii, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = PropsWithChildren<{
  elevated?: boolean;
  tint?: "default" | "primary" | "period";
  style?: ViewStyle;
}>;

export function PremiumCard({ children, elevated = false, tint = "default", style }: Props) {
  const colors = useThemeColors();
  const backgroundColor =
    tint === "primary" ? colors.primarySoft : tint === "period" ? colors.period : colors.surfaceElevated;

  return (
    <View
      style={[
        styles.card,
        cardShadow(colors.shadow, elevated),
        {
          backgroundColor,
          borderColor: colors.borderSubtle,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.card,
    marginBottom: spacing.lg,
  },
});
