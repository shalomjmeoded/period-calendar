import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { PremiumCard } from "./PremiumCard";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = { title: string; message: string; icon?: keyof typeof Ionicons.glyphMap };

export function EmptyStateCard({ title, message, icon = "leaf-outline" }: Props) {
  const colors = useThemeColors();
  return (
    <PremiumCard tint="primary">
      <View style={styles.inner}>
        <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
          <Ionicons name={icon} size={28} color={colors.primary} />
        </View>
        <Text style={[typography.sectionTitle, { color: colors.text, marginTop: spacing.lg }]}>{title}</Text>
        <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing.sm, textAlign: "center" }]}>
          {message}
        </Text>
      </View>
    </PremiumCard>
  );
}

const styles = StyleSheet.create({
  inner: { alignItems: "center", paddingVertical: spacing.lg },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
});
