import React, { useEffect, useMemo, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { format, subMonths } from "date-fns";
import { DateRangeCalendar } from "./DateRangeCalendar";
import { PrimaryButton } from "./PrimaryButton";
import { SecondaryButton } from "./SecondaryButton";
import {
  exportDoctorReportPdf,
  formatRangeLabel,
  rangeFromKey,
  recentYearKeys,
  todayIso,
  type DoctorReportRangeKey,
} from "@/services/doctor-report";
import { useLoggingStore } from "@/stores/logging-store";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = {
  visible: boolean;
  onClose: () => void;
};

type PresetOption = { key: DoctorReportRangeKey; label: string };

const ROLLING_PRESETS: PresetOption[] = [
  { key: "30d", label: "30 days" },
  { key: "3m", label: "3 months" },
  { key: "6m", label: "6 months" },
  { key: "1y", label: "12 months" },
  { key: "all", label: "All time" },
];

export function DoctorReportExportSheet({ visible, onClose }: Props) {
  const colors = useThemeColors();
  const firstDayOfWeek = useLoggingStore((s) => s.firstDayOfWeek);
  const [rangeKey, setRangeKey] = useState<DoctorReportRangeKey>("3m");
  const [customStart, setCustomStart] = useState(format(subMonths(new Date(), 3), "yyyy-MM-dd"));
  const [customEnd, setCustomEnd] = useState(todayIso());
  const [exporting, setExporting] = useState(false);

  const yearPresets = useMemo(() => {
    return recentYearKeys(6).map((key) => ({
      key,
      label: key.slice(5),
    }));
  }, []);

  useEffect(() => {
    if (rangeKey === "custom") return;
    const range = rangeFromKey(rangeKey);
    setCustomStart(range.startIso);
    setCustomEnd(range.endIso);
  }, [rangeKey]);

  const onExport = async () => {
    setExporting(true);
    try {
      const range = rangeFromKey(
        rangeKey,
        rangeKey === "custom" ? { startIso: customStart, endIso: customEnd } : undefined,
      );
      const result = await exportDoctorReportPdf(range);
      if (!result.ok) {
        Alert.alert("Could not export", result.message);
        return;
      }
      onClose();
      if (result.uri) {
        Alert.alert("PDF ready", "Use the share sheet to save or send your clinician summary.");
      } else {
        Alert.alert(
          "Print dialog",
          "Choose Save as PDF in the dialog that opened. Allow pop-ups if you do not see it.",
        );
      }
    } catch (error) {
      Alert.alert("Could not export", error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setExporting(false);
    }
  };

  const selectPreset = (key: DoctorReportRangeKey) => {
    setRangeKey(key);
  };

  const rangeSummary =
    rangeKey === "custom"
      ? formatRangeLabel(customStart, customEnd)
      : rangeFromKey(rangeKey).label;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
        <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.xs }]}>
          Export clinician PDF
        </Text>
        <Text style={[typography.body, { color: colors.textMuted, marginBottom: spacing.md }]}>
          Choose a date range. Your report includes periods and daily logs in that window.
        </Text>
        <Text style={[typography.label, { color: colors.primary, marginBottom: spacing.md }]}>
          {rangeSummary}
        </Text>

        <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={[typography.label, { color: colors.text, marginBottom: spacing.sm }]}>Quick range</Text>
          <View style={styles.chips}>
            {ROLLING_PRESETS.map((opt) => (
              <PresetChip
                key={opt.key}
                label={opt.label}
                selected={rangeKey === opt.key}
                onPress={() => selectPreset(opt.key)}
              />
            ))}
          </View>

          <Text style={[typography.label, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm }]}>
            By year
          </Text>
          <View style={styles.chips}>
            {yearPresets.map((opt) => (
              <PresetChip
                key={opt.key}
                label={opt.label}
                selected={rangeKey === opt.key}
                onPress={() => selectPreset(opt.key)}
              />
            ))}
          </View>

          <Text style={[typography.label, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.sm }]}>
            Custom range
          </Text>
          <PresetChip
            label="Pick on calendar"
            selected={rangeKey === "custom"}
            onPress={() => selectPreset("custom")}
          />

          {rangeKey === "custom" ? (
            <DateRangeCalendar
              startIso={customStart}
              endIso={customEnd}
              firstDayOfWeek={firstDayOfWeek}
              onChange={(start, end) => {
                setCustomStart(start);
                setCustomEnd(end);
              }}
            />
          ) : null}
        </ScrollView>

        <View style={styles.actions}>
          <PrimaryButton
            label="Create PDF"
            onPress={() => void onExport()}
            loading={exporting}
            accessibilityLabel="Create PDF"
          />
          <SecondaryButton label="Cancel" onPress={onClose} disabled={exporting} />
        </View>
      </View>
    </Modal>
  );
}

function PresetChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.background,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <Text style={[typography.label, { color: selected ? colors.primaryText : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)" },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    maxHeight: "92%",
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  scroll: { maxHeight: 420 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 40,
    justifyContent: "center",
  },
  actions: { marginTop: spacing.lg, gap: spacing.sm },
});
