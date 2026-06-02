import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = { value: string; onChange: (value: string) => void; maxLength?: number };

export function NotesInput({ value, onChange, maxLength = 1000 }: Props) {
  const colors = useThemeColors();
  return (
    <View style={styles.wrap}>
      <Text style={[typography.label, { color: colors.text }]}>Notes</Text>
      <TextInput
        accessibilityLabel="Notes"
        multiline
        value={value}
        onChangeText={onChange}
        maxLength={maxLength}
        placeholder="Optional notes for today"
        placeholderTextColor={colors.textMuted}
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: colors.border,
            backgroundColor: colors.surface,
          },
        ]}
      />
      <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
        {value.length}/{maxLength}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: spacing.md },
  input: {
    marginTop: spacing.sm,
    minHeight: 120,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    textAlignVertical: "top",
    fontSize: 16,
  },
});
