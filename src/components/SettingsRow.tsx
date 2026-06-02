import React from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type NavProps = {
  variant: "nav";
  label: string;
  value?: string;
  onPress: () => void;
  showDivider?: boolean;
};

type ToggleProps = {
  variant: "toggle";
  label: string;
  description?: string;
  value: boolean;
  onValueChange: (v: boolean) => void;
  showDivider?: boolean;
};

type Props = NavProps | ToggleProps;

export function SettingsRow(props: Props) {
  const colors = useThemeColors();
  const divider = props.showDivider !== false;

  if (props.variant === "toggle") {
    return (
      <View
        style={[
          styles.row,
          divider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
        ]}
      >
        <View style={styles.textBlock}>
          <Text style={[typography.body, { color: colors.text }]}>{props.label}</Text>
          {props.description ? (
            <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
              {props.description}
            </Text>
          ) : null}
        </View>
        <Switch
          value={props.value}
          onValueChange={props.onValueChange}
          trackColor={{ false: colors.border, true: colors.primary }}
        />
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.row,
        divider && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.textBlock}>
        <Text style={[typography.body, { color: colors.text }]}>{props.label}</Text>
        {props.value ? (
          <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]} numberOfLines={1}>
            {props.value}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    minHeight: 52,
    gap: spacing.sm,
  },
  textBlock: { flex: 1 },
});
