import { StyleSheet, View } from "react-native";
import type { ListProps } from "./List.types";

export function List({ children, style }: ListProps) {
  return (
    <View accessibilityRole="list" style={[styles.list, style]}>
      <View style={styles.rows}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Every row has a line above it. This cuts off the first one.
  list: { overflow: "hidden" },
  rows: { marginTop: -1 },
});
