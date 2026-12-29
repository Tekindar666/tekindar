import { Animated, StyleSheet, Text as NativeText } from "react-native";
import { font } from "../font";
import { Tap } from "../Tap/Tap";
import { useTheme } from "../Theme/Theme";
import { opacity } from "../tokens";
import { usePulse } from "../usePulse";
import type { ButtonProps } from "./Button.types";

export function Button({
  variant = "default",
  onPress,
  label,
  loading = false,
  disabled = false,
  children,
  style,
}: ButtonProps) {
  const { colors } = useTheme();
  const pulse = usePulse(loading, opacity.disabled);
  const color = {
    default: colors.foreground,
    quiet: colors.muted,
    danger: colors.danger,
  }[variant];

  return (
    <Tap
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading }}
      disabled={disabled || loading}
      onPress={() => onPress()}
      style={style}
    >
      <Animated.View
        style={[styles.content, loading && { opacity: pulse }, disabled && styles.disabled]}
      >
        <NativeText style={[variant === "quiet" ? font("sm") : font("md", "semibold"), { color }]}>
          {children}
        </NativeText>
      </Animated.View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  content: { flexShrink: 1 },
  disabled: { opacity: opacity.disabled },
});
