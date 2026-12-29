import { StyleSheet, View } from "react-native";
import { useTheme } from "../Theme/Theme";
import type { DividerProps } from "./Divider.types";

export function Divider({ style }: DividerProps) {
  const { colors } = useTheme();
  return <View style={[styles.divider, { borderTopColor: colors.line }, style]} />;
}

const styles = StyleSheet.create({
  divider: { alignSelf: "stretch", borderTopWidth: 1 },
});
