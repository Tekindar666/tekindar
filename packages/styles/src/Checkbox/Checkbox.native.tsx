import { StyleSheet, Text as NativeText, View } from "react-native";
import { font } from "../font";
import { Tap } from "../Tap/Tap";
import { useTheme } from "../Theme/Theme";
import { opacity, radius, size } from "../tokens";
import type { CheckboxProps } from "./Checkbox.types";

export function Checkbox({ label, on, onChange, disabled = false, style }: CheckboxProps) {
  const { colors } = useTheme();
  return (
    <Tap
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      disabled={disabled}
      onPress={() => onChange(!on)}
      style={style}
    >
      <View
        style={[
          styles.box,
          { borderColor: colors.muted },
          on && { borderColor: colors.foreground, backgroundColor: colors.foreground },
          disabled && styles.disabled,
        ]}
      >
        {on && <View style={[styles.mark, { borderColor: colors.background }]} />}
      </View>
      <NativeText style={[styles.label, { color: colors.foreground }, disabled && styles.disabled]}>
        {label}
      </NativeText>
    </Tap>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: "center",
    justifyContent: "center",
    width: size.control,
    height: size.control,
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  // Two borders of a turned box make the check mark.
  mark: {
    width: 6,
    height: 11,
    marginTop: -3,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    transform: [{ rotate: "45deg" }],
  },
  label: { ...font("md"), flexShrink: 1 },
  disabled: { opacity: opacity.disabled },
});
