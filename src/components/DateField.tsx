import React, { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import DateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { format, parseISO } from "date-fns";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  label: string;
  value: string | null;
  onChange: (isoDate: string) => void;
  maximumDate?: Date;
};

export function DateField({ label, value, onChange, maximumDate }: Props) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const date = value ? parseISO(value) : new Date();

  const onPickerChange = (_: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === "android") setOpen(false);
    if (selected) onChange(format(selected, "yyyy-MM-dd"));
  };

  return (
    <View style={styles.wrap}>
      <Text style={[typography.label, { color: colors.text }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={[styles.field, { borderColor: colors.border, backgroundColor: colors.surface }]}
      >
        <Text style={[typography.body, { color: colors.text }]}>{value ?? "Select date"}</Text>
      </Pressable>
      {open ? (
        <DateTimePicker value={date} mode="date" display="spinner" maximumDate={maximumDate} onChange={onPickerChange} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginVertical: spacing.sm },
  field: { marginTop: spacing.xs, borderWidth: 1, borderRadius: 12, padding: spacing.md, minHeight: 48, justifyContent: "center" },
});
