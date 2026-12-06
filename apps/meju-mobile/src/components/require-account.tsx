import { useConvexAuth } from "convex/react";
import { Link } from "expo-router";
import type { ReactNode } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { AppScreen, AppText } from "./app-ui";
import { layoutStyles, tokens } from "../theme";
import { useAppLocale } from "../locale-context";

export function RequireAccount({
  children,
  safeAreaEdges = [],
}: {
  children: ReactNode;
  safeAreaEdges?: Edge[];
}) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const { m } = useAppLocale();

  if (isLoading) {
    return (
      <View style={layoutStyles.loading}>
        <ActivityIndicator color={tokens.color.muted} accessibilityLabel={m.loadingAccount} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <SafeAreaView edges={safeAreaEdges} style={layoutStyles.screen}>
        <AppScreen>
          <AppText variant="heading" accessibilityRole="header">
            {m.signInToAccess}
          </AppText>
          <AppText variant="muted">{m.accountSettingsHint}</AppText>
          <Link href="/settings" style={styles.link}>
            {m.goToSettings}
          </Link>
        </AppScreen>
      </SafeAreaView>
    );
  }

  return children;
}

const styles = StyleSheet.create({
  link: {
    color: tokens.color.foreground,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 20,
    paddingVertical: tokens.spacing[3],
    textDecorationLine: "underline",
  },
});
