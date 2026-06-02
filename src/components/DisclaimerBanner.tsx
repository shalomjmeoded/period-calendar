import React from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

export function DisclaimerBanner({ text, style }: { text: string; style?: StyleProp<ViewStyle> }) {
  const colors = useThemeColors();
  return (
    <View style={[styles.box, { backgroundColor: colors.banner, borderColor: colors.border }, style]}>
      <Text style={[typography.caption, { color: colors.text }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: 12, padding: spacing.md, marginVertical: spacing.md },
});
