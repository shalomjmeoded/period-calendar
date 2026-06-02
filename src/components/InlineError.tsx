import React from "react";
import { StyleSheet, Text } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

export function InlineError({ message }: { message?: string | null }) {
  const colors = useThemeColors();
  if (!message) return null;
  return <Text style={[typography.caption, styles.err, { color: colors.error }]} accessibilityRole="alert">{message}</Text>;
}

const styles = StyleSheet.create({ err: { marginTop: spacing.sm } });
