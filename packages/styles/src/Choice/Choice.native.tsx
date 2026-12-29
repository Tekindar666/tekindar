import { StyleSheet, Text as NativeText, View } from "react-native";
import { font } from "../font";
import { Tap } from "../Tap/Tap";
import { useTheme } from "../Theme/Theme";
import { space } from "../tokens";
import type { ChoiceProps } from "./Choice.types";

export function Choice<Value extends string>({
  label,
  value,
  onChange,
  options,
  style,
}: ChoiceProps<Value>) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.choice, style]}>
      <NativeText style={[font("sm"), { color: colors.muted }]}>{label}</NativeText>
      <View style={styles.options}>
        {options.map((option) => {
          const isPicked = option.value === value;
          return (
            <Tap
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ checked: isPicked }}
              onPress={() => {
                if (!isPicked) onChange(option.value);
              }}
            >
              <NativeText
                style={[
                  styles.option,
                  { color: isPicked ? colors.foreground : colors.muted },
                  isPicked && styles.picked,
                ]}
              >
                {option.label}
              </NativeText>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  choice: { flexShrink: 1, gap: space.xs },
  options: { flexDirection: "row", flexWrap: "wrap", columnGap: space.md },
  option: { ...font("sm"), flexShrink: 1 },
  picked: { textDecorationLine: "underline" },
});
