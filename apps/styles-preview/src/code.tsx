import { fontSize, lineHeight, radius, space } from "@tekindar/styles/src/tokens";
import { Platform, ScrollView, StyleSheet, Text } from "react-native";
import { useColors } from "./look";

/** Code that scrolls sideways instead of wrapping its long lines. */
export function Code({ children }: { children: string }) {
  const colors = useColors();
  return (
    <ScrollView
      horizontal
      alwaysBounceHorizontal={false}
      style={[styles.block, { backgroundColor: colors.hover }]}
      contentContainerStyle={styles.content}
    >
      <Text selectable style={[styles.code, { color: colors.foreground }]}>
        {children}
      </Text>
    </ScrollView>
  );
}

const size = fontSize.sm - 2;

const styles = StyleSheet.create({
  block: { borderRadius: radius.sm },
  content: { padding: space.md },
  code: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    fontSize: size,
    lineHeight: size * lineHeight.body,
  },
});
