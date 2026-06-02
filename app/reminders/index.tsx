import React, { useCallback, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Stack } from "expo-router";
import { ScreenScaffold, ToggleRow, InlineError } from "@/components";
import { typography, spacing } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import {
  listReminders,
  setReminderEnabled,
  type ReminderRow,
} from "@/db/repositories/reminder-repository";
import { getAppSettings } from "@/db/repositories/settings-repository";

export default function RemindersScreen() {
  const colors = useThemeColors();
  const [reminders, setReminders] = useState<ReminderRow[]>([]);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      void listReminders().then(setReminders);
    }, []),
  );

  const onToggle = async (id: string, enabled: boolean) => {
    setError(null);
    const { requestNotificationPermission, rescheduleAllReminders } = await import(
      "@/services/notification-service"
    );
    if (enabled) {
      const granted = await requestNotificationPermission();
      if (!granted) {
        setPermissionDenied(true);
        return;
      }
      setPermissionDenied(false);
    }
    await setReminderEnabled(id, enabled);
    const settings = await getAppSettings();
    await rescheduleAllReminders(Boolean(settings?.notifications_enabled));
    setReminders(await listReminders());
  };

  return (
    <>
      <Stack.Screen options={{ title: "Reminders", headerShown: true }} />
      <ScreenScaffold>
        <Text style={[typography.body, { color: colors.textMuted }]}>
          Local notifications only. Nothing is sent to a server.
        </Text>
        {permissionDenied ? (
          <View style={[styles.banner, { backgroundColor: colors.banner, borderColor: colors.border }]}>
            <Text style={[typography.body, { color: colors.text }]}>
              Notifications are off. Enable them in Settings to receive reminders.
            </Text>
            {Platform.OS !== "web" ? (
              <Pressable accessibilityRole="button" onPress={() => Linking.openSettings()} style={styles.settingsLink}>
                <Text style={[typography.bodyBold, { color: colors.primary }]}>Open system settings</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {reminders.map((r) => (
          <ToggleRow
            key={r.id}
            label={r.title}
            description={`${r.body} · ${String(r.hour).padStart(2, "0")}:${String(r.minute).padStart(2, "0")}`}
            value={Boolean(r.is_enabled)}
            onValueChange={(v) => void onToggle(r.id, v)}
          />
        ))}
        <InlineError message={error} />
      </ScreenScaffold>
    </>
  );
}

const styles = StyleSheet.create({
  banner: { borderWidth: 1, borderRadius: 12, padding: spacing.md, marginTop: spacing.md },
  settingsLink: { marginTop: spacing.sm, minHeight: 44, justifyContent: "center" },
});
