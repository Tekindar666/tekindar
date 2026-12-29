import { createContext } from "react";
import { StyleSheet, View } from "react-native";
import type { ListProps } from "./List.types";

/** Internal: true in a List without lines, for ListItem. */
export const PlainList = createContext(false);

export function List({ children, plain = false, style }: ListProps) {
  return (
    <View accessibilityRole="list" style={[styles.list, style]}>
      <PlainList value={plain}>
        <View style={styles.rows}>{children}</View>
      </PlainList>
    </View>
  );
}

const styles = StyleSheet.create({
  // Every row has a line above it. This cuts off the first one.
  list: { overflow: "hidden" },
  rows: { marginTop: -1 },
});
