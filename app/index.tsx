import { useEffect } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useAppStore } from "@/stores/app-store";
import { spacing, typography } from "@/theme";
import { useThemeColors } from "@/components/useThemeColors";

export default function IndexScreen() {
  const router = useRouter();
  const colors = useThemeColors();
  const ready = useAppStore((s) => s.ready);
  const onboarded = useAppStore((s) => s.onboarded);
  const bootstrapError = useAppStore((s) => s.bootstrapError);
  const retryBootstrap = useAppStore((s) => s.retryBootstrap);

  useEffect(() => {
    if (!ready) return;
    if (bootstrapError) return;
    router.replace(onboarded ? "/(tabs)/today" : "/(onboarding)/welcome");
  }, [ready, onboarded, bootstrapError, router]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ActivityIndicator color={colors.primary} />
      {bootstrapError ? (
        <>
          <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: "center" }]}>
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
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.lg },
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
