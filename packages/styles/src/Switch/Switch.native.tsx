import { useEffect, useState } from "react";
import { Animated, Pressable, StyleSheet, Text as NativeText, View } from "react-native";
import { font } from "../font";
import { useTheme } from "../Theme/Theme";
import { duration, opacity, radius, size, space } from "../tokens";
import { useReducedMotion } from "../useReducedMotion";
import type { SwitchProps } from "./Switch.types";

const track = { width: 1.8 * size.control, border: 1, padding: 3 };
const thumb = 12;
const slide = track.width - 2 * (track.border + track.padding) - thumb;

export function Switch({ label, on, onChange, disabled = false, style }: SwitchProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const [position] = useState(() => new Animated.Value(on ? slide : 0));

  useEffect(() => {
    Animated.timing(position, {
      toValue: on ? slide : 0,
      duration: reducedMotion ? 0 : duration.fast,
      useNativeDriver: true,
    }).start();
  }, [on, position, reducedMotion]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      disabled={disabled}
      onPress={() => onChange(!on)}
      style={[styles.switch, disabled && styles.disabled, style]}
    >
      <NativeText style={[styles.label, { color: colors.foreground }]}>{label}</NativeText>
      <View
        style={[
          styles.track,
          { borderColor: colors.muted },
          on && { borderColor: colors.foreground, backgroundColor: colors.foreground },
        ]}
      >
        <Animated.View
          style={[
            styles.thumb,
            {
              backgroundColor: on ? colors.background : colors.muted,
              transform: [{ translateX: position }],
            },
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  switch: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
    minHeight: size.touchNative,
  },
  label: { ...font("md"), flexShrink: 1 },
  track: {
    justifyContent: "center",
    width: track.width,
    height: size.control,
    paddingHorizontal: track.padding,
    borderWidth: track.border,
    borderRadius: radius.full,
  },
  thumb: { width: thumb, height: thumb, borderRadius: radius.full },
  disabled: { opacity: opacity.disabled },
});
