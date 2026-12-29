import { useEffect, useState } from "react";
import { Animated, StyleSheet, Text as NativeText } from "react-native";
import { font } from "../font";
import { Tap } from "../Tap/Tap";
import { useTheme } from "../Theme/Theme";
import { opacity } from "../tokens";
import { useReducedMotion } from "../useReducedMotion";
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
  const pulse = usePulse(loading);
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

function usePulse(on: boolean) {
  const reducedMotion = useReducedMotion();
  const [value] = useState(() => new Animated.Value(opacity.disabled));

  useEffect(() => {
    if (!on || reducedMotion) return undefined;
    value.setValue(1);
    const pulse = Animated.loop(
      Animated.sequence(
        [opacity.disabled, 1].map((toValue) =>
          Animated.timing(value, { toValue, duration: 700, useNativeDriver: true }),
        ),
      ),
    );
    pulse.start();
    return () => {
      pulse.stop();
      value.setValue(opacity.disabled);
    };
  }, [on, reducedMotion, value]);

  return value;
}

const styles = StyleSheet.create({
  content: { flexShrink: 1 },
  disabled: { opacity: opacity.disabled },
});
