import { StyleSheet, View } from "react-native";
import { space } from "../tokens";
import type { StackProps } from "./Stack.types";

const alignItems = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
} as const;

const justifyContent = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
} as const;

export function Stack({
  direction = "column",
  gap = "md",
  align = direction === "row" ? "center" : "stretch",
  justify = "start",
  wrap = false,
  children,
  style,
}: StackProps) {
  return (
    <View
      style={[
        styles.stack,
        {
          flexDirection: direction,
          flexWrap: wrap ? "wrap" : "nowrap",
          alignItems: alignItems[align],
          justifyContent: justifyContent[justify],
          gap: space[gap],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { flexShrink: 1 },
});
