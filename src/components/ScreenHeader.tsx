import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { format } from "date-fns";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  title?: string;
  showDate?: boolean;
  showSettings?: boolean;
};

export function ScreenHeader({ title, showDate = false, showSettings = true }: Props) {
  const colors = useThemeColors();
  const label = title ?? (showDate ? format(new Date(), "EEEE, MMM d") : "");

  return (
    <View style={styles.row}>
      <Text style={[typography.title, { color: colors.text, flex: 1 }]}>{label}</Text>
      {showSettings ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={() => router.push("/settings")}
          hitSlop={12}
          style={[styles.gear, { backgroundColor: colors.surfaceElevated }]}
        >
          <Ionicons name="settings-outline" size={22} color={colors.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.lg,
    minHeight: 48,
  },
  gear: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
});
