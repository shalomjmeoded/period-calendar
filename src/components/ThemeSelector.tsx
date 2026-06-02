import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { COLOR_THEMES, canUseColorTheme, type ColorThemeId } from "@/theme";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  selectedId: ColorThemeId;
  isProUnlocked: boolean;
  onSelect: (id: ColorThemeId) => void;
};

export function ThemeSelector({ selectedId, isProUnlocked, onSelect }: Props) {
  const colors = useThemeColors();

  return (
    <View style={styles.grid}>
      {COLOR_THEMES.map((theme) => {
        const unlocked = canUseColorTheme(theme.id, isProUnlocked);
        const selected = selectedId === theme.id;

        return (
          <Pressable
            key={theme.id}
            accessibilityRole="button"
            accessibilityState={{ selected, disabled: !unlocked }}
            accessibilityLabel={`${theme.label} theme${theme.isPro ? ", Pro" : ""}`}
            onPress={() => {
              if (!unlocked) {
                router.push("/pro");
                return;
              }
              onSelect(theme.id);
            }}
            style={[
              styles.card,
              {
                borderColor: selected ? colors.primary : colors.border,
                backgroundColor: colors.surface,
                opacity: unlocked ? 1 : 0.85,
              },
            ]}
          >
            <View style={styles.swatches}>
              {theme.preview.map((swatch, index) => (
                <View
                  key={`${theme.id}-${index}`}
                  style={[styles.swatch, { backgroundColor: swatch, borderColor: colors.border }]}
                />
              ))}
            </View>
            <View style={styles.labelRow}>
              <Text style={[typography.bodyBold, { color: colors.text, flex: 1 }]}>{theme.label}</Text>
              {theme.isPro ? (
                <View style={[styles.proBadge, { backgroundColor: colors.banner }]}>
                  {unlocked ? (
                    <Text style={[typography.caption, { color: colors.primary }]}>Pro</Text>
                  ) : (
                    <Ionicons name="lock-closed" size={14} color={colors.primary} accessibilityLabel="Locked" />
                  )}
                </View>
              ) : null}
            </View>
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]} numberOfLines={2}>
              {theme.description}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  card: {
    width: "48%",
    flexGrow: 1,
    minWidth: 140,
    borderWidth: 2,
    borderRadius: 12,
    padding: spacing.md,
    minHeight: 44,
  },
  swatches: {
    flexDirection: "row",
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  proBadge: {
    borderRadius: 6,
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    minWidth: 28,
    alignItems: "center",
    justifyContent: "center",
  },
});
