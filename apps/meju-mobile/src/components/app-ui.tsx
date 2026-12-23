import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, type TextProps } from "react-native";
import { layoutStyles, textStyles, tokens } from "../theme";

export function AppText({
  variant = "body",
  style,
  ...props
}: TextProps & { variant?: keyof typeof textStyles }) {
  return <Text {...props} style={[textStyles[variant], style]} />;
}

export function AppScreen({ children }: { children: ReactNode }) {
  return (
    <ScrollView
      style={layoutStyles.screen}
      contentContainerStyle={layoutStyles.content}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
    >
      {children}
    </ScrollView>
  );
}

export function AppButton({
  title,
  accessibilityLabel,
  onPress,
  disabled = false,
  variant = "text",
}: {
  title: string;
  accessibilityLabel?: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: "text" | "primary";
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variant === "primary" && styles.primary,
        pressed && (variant === "primary" ? styles.primaryPressed : styles.pressed),
        disabled && styles.disabled,
      ]}
    >
      <AppText style={[styles.buttonText, variant === "primary" && styles.primaryText]}>
        {title}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    alignSelf: "flex-start",
    justifyContent: "center",
    paddingVertical: tokens.spacing[2],
    paddingHorizontal: tokens.spacing[4],
    borderRadius: tokens.radius.sm,
  },
  buttonText: { fontSize: 14, fontWeight: "600", lineHeight: 20 },
  primary: {
    alignSelf: "stretch",
    alignItems: "center",
    backgroundColor: tokens.color.foreground,
    borderRadius: tokens.radius.md,
    paddingVertical: tokens.spacing[3],
  },
  primaryText: { color: tokens.color.background, fontSize: 16, lineHeight: 24 },
  primaryPressed: { opacity: 0.72 },
  pressed: { backgroundColor: tokens.color.navigationPill, opacity: 0.72 },
  disabled: { opacity: 0.5 },
});
