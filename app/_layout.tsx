import { useEffect } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useAppearanceScheme } from "@/components/useThemeColors";
import { spacing, typography } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";
import { useAppStore } from "@/stores/app-store";

export default function RootLayout() {
  const bootstrap = useAppStore((s) => s.bootstrap);
  const ready = useAppStore((s) => s.ready);
  const bootstrapError = useAppStore((s) => s.bootstrapError);
  const retryBootstrap = useAppStore((s) => s.retryBootstrap);
  const appearance = useAppearanceScheme();
  const colors = useThemeColors();

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  if (!ready) {
    return (
      <>
        <StatusBar style={appearance === "dark" ? "light" : "dark"} />
        <View style={[styles.boot, { backgroundColor: colors.background }]}>
          <ActivityIndicator color={colors.primary} />
          {bootstrapError ? (
            <>
              <Text
                style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: "center" }]}
              >
                {bootstrapError}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => void retryBootstrap()}
                style={[styles.retry, { borderColor: colors.border }]}
              >
                <Text style={[typography.bodyBold, { color: colors.primary }]}>Try again</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      </>
    );
  }

  return (
    <>
      <StatusBar style={appearance === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="log" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="reminders/index" options={{ headerShown: true, title: "Reminders" }} />
        <Stack.Screen name="privacy/index" options={{ headerShown: true, title: "Privacy" }} />
        <Stack.Screen name="help/index" options={{ headerShown: true, title: "Help" }} />
        <Stack.Screen name="pro/index" options={{ headerShown: true, title: "Pro" }} />
        <Stack.Screen name="settings/index" options={{ headerShown: true, title: "Settings" }} />
        <Stack.Screen name="settings/appearance" options={{ headerShown: true, title: "Appearance" }} />
        <Stack.Screen name="settings/life-stage" options={{ headerShown: true, title: "Life stage" }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  boot: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
  retry: {
    marginTop: spacing.lg,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
