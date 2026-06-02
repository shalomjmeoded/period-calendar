import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = { showFertility?: boolean };

export function CalendarLegend({ showFertility = false }: Props) {
  const colors = useThemeColors();
  const items = [
    { label: "Period", color: colors.banner },
    { label: "Log", color: colors.primary },
  ];
  if (showFertility) {
    items.push({ label: "Fertile (est.)", color: colors.border });
    items.push({ label: "Ovulation (est.)", color: colors.primary });
  }
  return (
    <View style={styles.wrap}>
      {items.map((item) => (
        <View key={item.label} style={styles.item}>
          <View style={[styles.dot, { backgroundColor: item.color }]} />
          <Text style={[typography.caption, { color: colors.textMuted }]}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginTop: spacing.md, marginBottom: spacing.sm },
  item: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
