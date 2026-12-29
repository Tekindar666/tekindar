import { StyleSheet, Text as NativeText } from "react-native";
import { font } from "../font";
import { Tap } from "../Tap/Tap";
import { useTheme } from "../Theme/Theme";
import type { ToggleProps } from "./Toggle.types";

export function Toggle({ on, onChange, children, style }: ToggleProps) {
  const { colors } = useTheme();
  return (
    <Tap
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={() => onChange(!on)}
      style={style}
    >
      <NativeText
        style={[styles.text, { color: on ? colors.foreground : colors.muted }, on && styles.on]}
      >
        {children}
      </NativeText>
    </Tap>
  );
}

const styles = StyleSheet.create({
  text: { ...font("sm"), flexShrink: 1 },
  on: { textDecorationLine: "underline" },
});
