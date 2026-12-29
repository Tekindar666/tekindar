import { Pressable, StyleSheet, View, type PressableProps } from "react-native";
import type { Placement } from "../placement.types";
import { opacity, size, space } from "../tokens";

type Props = Omit<PressableProps, "style"> & { style?: Placement };

/** Internal: what Button, Toggle, Checkbox and Choice share. High enough to tap, and dims while pressed. */
export function Tap({ style, ...pressable }: Props) {
  // Given a width, the text is centered in it, like a <button>.
  const fills = style?.width !== undefined || style?.flex !== undefined;
  return (
    <View style={[styles.row, style]}>
      <Pressable
        {...pressable}
        hitSlop={{ left: space.sm, right: space.sm }}
        style={({ pressed }) => [
          styles.tap,
          fills && styles.fills,
          pressed && { opacity: opacity.pressed },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // A row, so what's inside is only as wide as its text.
  row: { flexDirection: "row" },
  tap: {
    flexDirection: "row",
    alignItems: "center",
    flexShrink: 1,
    gap: space.sm,
    minHeight: size.touchNative,
  },
  fills: { flexGrow: 1, justifyContent: "center" },
});
