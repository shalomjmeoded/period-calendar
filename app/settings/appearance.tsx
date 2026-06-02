import React, { useCallback } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Stack, router } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenScaffold } from "@/components";
import { typography, spacing, COLOR_THEMES, canUseColorTheme, normalizeColorThemeId, type ColorThemeId } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { useSettingsStore } from "@/stores/settings-store";
import { useProStore } from "@/stores/pro-store";

export default function AppearanceSettingsScreen() {
  const colors = useThemeColors();
  const refresh = useSettingsStore((s) => s.refresh);
  const settings = useSettingsStore((s) => s.settings);
  const setColorTheme = useSettingsStore((s) => s.setColorTheme);
  const isProPreview = useProStore((s) => s.isProPreviewEnabled);

  const selectedId: ColorThemeId = normalizeColorThemeId(settings?.color_theme, settings?.theme);

  useFocusEffect(
    useCallback(() => {
      void refresh({ silent: true });
    }, [refresh]),
  );

  return (
    <>
      <Stack.Screen options={{ title: "Appearance", headerShown: true }} />
      <ScreenScaffold>
        {COLOR_THEMES.map((theme, index) => {
          const unlocked = canUseColorTheme(theme.id, isProPreview);
          const selected = selectedId === theme.id;
          return (
            <Pressable
              key={theme.id}
              accessibilityRole="button"
              onPress={() => {
                if (!unlocked) {
                  router.push("/pro");
                  return;
                }
                void setColorTheme(theme.id);
              }}
              style={({ pressed }) => [
                styles.row,
                index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                { opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <View style={[styles.strip, { backgroundColor: theme.preview[1] }]} />
              <View style={styles.labelBlock}>
                <Text style={[typography.body, { color: colors.text }]}>{theme.label}</Text>
                {theme.isPro ? (
                  <Text style={[typography.caption, { color: colors.textMuted }]}>Pro</Text>
                ) : null}
              </View>
              {selected ? <Ionicons name="checkmark" size={22} color={colors.primary} /> : null}
              {theme.isPro && !unlocked ? (
                <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
              ) : null}
            </Pressable>
          );
        })}
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  strip: {
    width: 40,
    height: 28,
    borderRadius: 6,
  },
  labelBlock: { flex: 1 },
});
