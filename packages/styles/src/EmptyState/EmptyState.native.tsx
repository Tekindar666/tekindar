import { StyleSheet, Text as NativeText, View } from "react-native";
import { font } from "../font";
import { useTheme } from "../Theme/Theme";
import { space } from "../tokens";
import type { EmptyStateProps } from "./EmptyState.types";

export function EmptyState({ title, hint, action, style }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.empty, style]}>
      <NativeText style={[styles.title, { color: colors.foreground }]}>{title}</NativeText>
      {hint && <NativeText style={[styles.hint, { color: colors.muted }]}>{hint}</NativeText>}
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", paddingVertical: space.xl },
  title: { ...font("md"), textAlign: "center" },
  hint: { ...font("sm"), textAlign: "center" },
});
