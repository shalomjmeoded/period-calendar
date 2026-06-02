import React, { useCallback, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { format, isValid, parseISO } from "date-fns";
import { Ionicons } from "@expo/vector-icons";
import { EmptyStateCard, InlineError, JournalPatterns, ScreenHeader, ScreenScaffold } from "@/components";
import { radii, typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { listPeriods } from "@/db/repositories/period-repository";
import { getCycleSettings } from "@/db/repositories/settings-repository";
import { computeInsightsSummary } from "@/utils/insights";
import { useLoggingStore } from "@/stores/logging-store";
import type { HistoryListItem, InsightsSummary } from "@/types";

type SectionRow = { type: "header"; title: string } | { type: "item"; item: HistoryListItem };

function groupByMonth(items: HistoryListItem[]): SectionRow[] {
  const rows: SectionRow[] = [];
  let lastMonth = "";
  for (const item of items) {
    const parsed = parseISO(item.date);
    if (!isValid(parsed)) continue;
    const month = format(parsed, "MMMM yyyy");
    if (month !== lastMonth) {
      rows.push({ type: "header", title: month });
      lastMonth = month;
    }
    if (item.kind !== "cycle") {
      rows.push({ type: "item", item });
    }
  }
  return rows;
}

export default function JournalScreen() {
  const colors = useThemeColors();
  const getHistoryItems = useLoggingStore((s) => s.getHistoryItems);
  const error = useLoggingStore((s) => s.error);
  const [items, setItems] = useState<HistoryListItem[]>([]);
  const [summary, setSummary] = useState<InsightsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void Promise.all([
        getHistoryItems().then(setItems),
        Promise.all([listPeriods(), getCycleSettings()]).then(([periods, settings]) =>
          setSummary(computeInsightsSummary(periods, settings)),
        ),
      ]).finally(() => setLoading(false));
    }, [getHistoryItems]),
  );

  const rows = useMemo(() => groupByMonth(items), [items]);

  const onPressItem = (item: HistoryListItem) => {
    if (item.kind === "log") {
      router.push(`/log/day/${item.date}`);
      return;
    }
    if (item.kind === "period") {
      router.push({ pathname: "/log/period-editor", params: { id: item.id } });
    }
  };

  const ListHeader = (
    <>
      <JournalPatterns summary={summary} />
      {!loading && items.length === 0 ? (
        <EmptyStateCard title="Your journal is empty" message="Daily logs and periods will appear here." />
      ) : null}
    </>
  );

  return (
    <ScreenScaffold scroll={false}>
      <ScreenHeader title="Journal" showSettings />
      {loading ? (
        <Text style={[typography.body, { color: colors.textMuted }]}>Loading…</Text>
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(row, index) => (row.type === "header" ? `h-${row.title}` : `i-${row.item.id}-${index}`)}
          ListHeaderComponent={ListHeader}
          contentContainerStyle={styles.list}
          renderItem={({ item: row }) => {
            if (row.type === "header") {
              return (
                <Text style={[typography.label, styles.month, { color: colors.textMuted }]}>{row.title}</Text>
              );
            }
            const { item } = row;
            return (
              <Pressable
                accessibilityRole="button"
                onPress={() => onPressItem(item)}
                style={({ pressed }) => [
                  styles.row,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.borderSubtle,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}
              >
                <View style={styles.rowText}>
                  <Text style={[typography.micro, { color: colors.textSubtle }]}>
                    {isValid(parseISO(item.date)) ? format(parseISO(item.date), "MMM d") : item.date}
                  </Text>
                  <Text style={[typography.body, { color: colors.text, marginTop: spacing.xs }]}>{item.title}</Text>
                  {item.subtitle ? (
                    <Text style={[typography.caption, { color: colors.textMuted, marginTop: spacing.xs }]}>
                      {item.subtitle}
                    </Text>
                  ) : null}
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>
            );
          }}
        />
      )}
      {error ? <InlineError message={error} /> : null}
    </ScreenScaffold>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: spacing.xxl },
  month: { marginTop: spacing.lg, marginBottom: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 56,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: spacing.sm,
  },
  rowText: { flex: 1, marginRight: spacing.sm },
});
