import { useContext, useState, type ElementType, type ReactNode } from "react";
import { Pressable, StyleSheet, Text as NativeText, View } from "react-native";
import { font } from "../font";
import { openHref } from "../Link/openHref";
import { PlainList } from "../List/List";
import { useTheme } from "../Theme/Theme";
import { opacity, size, space } from "../tokens";
import type { ListItemProps } from "./ListItem.types";

export function ListItem({ href, link, onPress, ...content }: ListItemProps) {
  if (href === undefined) return <Row {...content} accessibilityRole="button" onPress={onPress} />;
  if (!link) return <Row {...content} accessibilityRole="link" onPress={() => openHref(href)} />;

  const Anchor: ElementType = link;
  return (
    // Without asChild, expo-router puts everything in a line of text. With it, it gives Row onPress.
    <Anchor href={href} asChild>
      <Row {...content} accessibilityRole="link" />
    </Anchor>
  );
}

type RowProps = {
  title: string;
  detail?: string;
  accessibilityRole: "button" | "link";
  onPress?: () => void;
  children?: ReactNode;
};

function Row({ title, detail, accessibilityRole, onPress, children }: RowProps) {
  const { colors } = useTheme();
  const [pressed, setPressed] = useState(false);
  const isPlain = useContext(PlainList);
  const row = [styles.row, { borderTopColor: isPlain ? "transparent" : colors.line }];
  const texts = (
    <>
      <NativeText style={[font("md"), { color: colors.foreground }]}>{title}</NativeText>
      {detail && <NativeText style={[font("sm"), { color: colors.muted }]}>{detail}</NativeText>}
    </>
  );

  if (!onPress) {
    return (
      <View style={row}>
        <View style={styles.texts}>{texts}</View>
        {children}
      </View>
    );
  }

  const press = {
    onPress: () => onPress(),
    onPressIn: () => setPressed(true),
    onPressOut: () => setPressed(false),
  };
  return (
    // The whole row takes touches, but only the texts are one for screen readers. If the row were,
    // they couldn't reach a Button in it.
    <Pressable {...press} accessible={false} focusable={false} style={row}>
      <Pressable
        {...press}
        accessibilityRole={accessibilityRole}
        accessibilityLabel={detail ? `${title}, ${detail}` : title}
        style={[styles.texts, pressed && styles.pressed]}
      >
        {texts}
      </Pressable>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    minHeight: size.row,
    paddingVertical: space.xs,
    borderTopWidth: 1,
  },
  texts: { flex: 1, justifyContent: "center", minHeight: size.touchNative },
  pressed: { opacity: opacity.pressed },
});
