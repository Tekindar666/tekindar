import { createContext } from "react";
import { StyleSheet, Text as NativeText } from "react-native";
import { font } from "../font";
import { useTheme } from "../Theme/Theme";
import type { TextProps } from "./Text.types";

/** Internal: true inside Text and Heading, where a Link takes over their font. */
export const InsideText = createContext(false);

export function Text({ size = "md", muted = false, children, style }: TextProps) {
  const { colors } = useTheme();
  return (
    <InsideText value={true}>
      <NativeText
        style={[
          styles.text,
          font(size),
          { color: muted ? colors.muted : colors.foreground },
          style,
        ]}
      >
        {children}
      </NativeText>
    </InsideText>
  );
}

const styles = StyleSheet.create({
  // Lets long text wrap in a row instead of running off the screen.
  text: { flexShrink: 1 },
});
