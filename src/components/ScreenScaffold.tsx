import React, { PropsWithChildren } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { spacing } from "@/theme";
import { useThemeColors } from "./useThemeColors";

type Props = PropsWithChildren<{
  footer?: React.ReactNode;
  scroll?: boolean;
  stickyFooter?: boolean;
}>;

export function ScreenScaffold({ children, footer, scroll = true, stickyFooter = false }: Props) {
  const colors = useThemeColors();
  const body = <View style={styles.inner}>{children}</View>;

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top", "left", "right"]}
    >
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.scroll, stickyFooter && footer ? styles.scrollWithFooter : null]}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
        >
          {body}
        </ScrollView>
      ) : (
        body
      )}
      {footer ? (
        <View
          style={[
            styles.footer,
            stickyFooter && styles.footerSticky,
            { backgroundColor: colors.background, borderTopColor: colors.borderSubtle },
          ]}
        >
          {footer}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: spacing.xxl },
  scrollWithFooter: { paddingBottom: 120 },
  inner: {
    flex: 1,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
    gap: spacing.sm,
  },
  footerSticky: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
