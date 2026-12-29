import { StyleSheet, Text as NativeText } from "react-native";
import { font } from "../font";
import { useTheme } from "../Theme/Theme";
import type { TagProps } from "./Tag.types";

export function Tag({ children, style }: TagProps) {
  const { colors } = useTheme();
  return (
    <NativeText
      // Without the #, which isn't worth reading out.
      accessibilityLabel={children}
      style={[styles.tag, { color: colors.muted }, style]}
    >
      #{children}
    </NativeText>
  );
}

const styles = StyleSheet.create({
  tag: { ...font("sm"), flexShrink: 1 },
});
