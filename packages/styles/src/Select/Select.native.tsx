import { Pressable, StyleSheet, Text as NativeText, View } from "react-native";
import { Field } from "../Field/Field";
import { font } from "../font";
import { useSheet } from "../Sheet/Sheet";
import { useTheme } from "../Theme/Theme";
import { size, space } from "../tokens";
import type { SelectProps } from "./Select.types";

export function Select<Value extends string>({
  value,
  onChange,
  options,
  placeholder,
  cancelLabel,
  ...field
}: SelectProps<Value>) {
  const { colors } = useTheme();
  const picked = options.find((option) => option.value === value);
  const { open, list } = useSheet({
    title: field.label,
    cancelLabel,
    items: options.map((option) => ({
      label: option.label,
      selected: option === picked,
      onPress: () => {
        if (option !== picked) onChange(option.value);
      },
    })),
  });

  return (
    <Field {...field}>
      {(control) => (
        <>
          <Pressable
            {...control}
            accessibilityRole="combobox"
            accessibilityValue={{ text: picked?.label ?? placeholder }}
            disabled={field.disabled}
            onPress={open}
            style={styles.select}
          >
            <NativeText
              numberOfLines={1}
              style={[styles.value, { color: picked ? colors.foreground : colors.muted }]}
            >
              {picked?.label ?? placeholder}
            </NativeText>
            <View style={[styles.arrow, { borderColor: colors.muted }]} />
          </Pressable>
          {list}
        </>
      )}
    </Field>
  );
}

const styles = StyleSheet.create({
  select: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    minHeight: size.touchNative,
    paddingRight: space.xs,
  },
  value: { ...font("md"), flex: 1 },
  // Two borders of a turned box make the arrow.
  arrow: {
    width: 6,
    height: 6,
    marginTop: -3,
    borderRightWidth: 1.5,
    borderBottomWidth: 1.5,
    transform: [{ rotate: "45deg" }],
  },
});
