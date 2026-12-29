import { StyleSheet, Text as NativeText } from "react-native";
import { font } from "../font";
import { InsideText } from "../Text/Text";
import { useTheme } from "../Theme/Theme";
import type { HeadingProps } from "./Heading.types";

const sizes = { 1: "xl", 2: "lg", 3: "md" } as const;

export function Heading({ level = 2, children, style }: HeadingProps) {
  const { colors } = useTheme();
  return (
    <InsideText value={true}>
      <NativeText
        accessibilityRole="header"
        style={[
          styles.heading,
          font(sizes[level], "semibold", "heading"),
          { color: colors.foreground },
          style,
        ]}
      >
        {children}
      </NativeText>
    </InsideText>
  );
}

const styles = StyleSheet.create({
  heading: { flexShrink: 1 },
});
