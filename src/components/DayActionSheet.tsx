import React from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { format, isValid, parseISO } from "date-fns";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  visible: boolean;
  dateIso: string;
  onClose: () => void;
  onLogDay: () => void;
  onEditPeriod?: () => void;
  onAddPeriod?: () => void;
};

function formatDayLabel(dateIso: string): string {
  const date = parseISO(dateIso);
  if (!isValid(date)) {
    return dateIso;
  }
  return format(date, "EEEE, MMM d");
}

export function DayActionSheet({
  visible,
  dateIso,
  onClose,
  onLogDay,
  onEditPeriod,
  onAddPeriod,
}: Props) {
  const colors = useThemeColors();
  const date = parseISO(dateIso);
  const hasValidDate = Boolean(dateIso) && isValid(date);

  if (!visible || !hasValidDate) {
    return null;
  }

  const label = formatDayLabel(dateIso);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
        <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.lg }]}>{label}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            onLogDay();
            onClose();
          }}
          style={[styles.action, { backgroundColor: colors.primary }]}
        >
          <Text style={[typography.bodyBold, { color: colors.primaryText }]}>Log this day</Text>
        </Pressable>
        {onEditPeriod ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onEditPeriod();
              onClose();
            }}
            style={[styles.actionSecondary, { borderColor: colors.border }]}
          >
            <Text style={[typography.bodyBold, { color: colors.text }]}>Edit period</Text>
          </Pressable>
        ) : null}
        {onAddPeriod ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onAddPeriod();
              onClose();
            }}
            style={[styles.actionSecondary, { borderColor: colors.border }]}
          >
            <Text style={[typography.bodyBold, { color: colors.text }]}>Add period for this day</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancel}>
          <Text style={[typography.body, { color: colors.textMuted }]}>Cancel</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  action: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  actionSecondary: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  cancel: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
  },
});
