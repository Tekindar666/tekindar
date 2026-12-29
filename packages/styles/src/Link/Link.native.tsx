import { useContext, useState, type ElementType } from "react";
import { StyleSheet, Text as NativeText, View } from "react-native";
import { font } from "../font";
import { InsideText } from "../Text/Text";
import { useTheme } from "../Theme/Theme";
import { fontSize, lineHeight, opacity, size } from "../tokens";
import type { LinkProps } from "./Link.types";
import { openHref } from "./openHref";

export function Link({ href, link, children, style }: LinkProps) {
  const { colors } = useTheme();
  const [pressed, setPressed] = useState(false);
  const isInsideText = useContext(InsideText);

  const Anchor: ElementType = link ?? NativeText;
  const anchor = (
    <Anchor
      {...(link ? { href } : { onPress: () => openHref(href) })}
      accessibilityRole="link"
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      suppressHighlighting
      style={[
        styles.link,
        !isInsideText && [font("md"), styles.standalone],
        { color: colors.foreground, textDecorationColor: colors.muted },
        pressed && { opacity: opacity.pressed },
      ]}
    >
      {children}
    </Anchor>
  );

  // A view can't sit inside a line of text.
  return isInsideText ? anchor : <View style={[styles.row, style]}>{anchor}</View>;
}

const styles = StyleSheet.create({
  // A row, so the link is only as wide as its text.
  row: { flexDirection: "row" },
  link: { textDecorationLine: "underline" },
  standalone: {
    flexShrink: 1,
    paddingVertical: (size.touchNative - fontSize.md * lineHeight.body) / 2,
  },
});
