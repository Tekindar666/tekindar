import { useState } from "react";
import {
  ActionSheetIOS,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text as NativeText,
  View,
} from "react-native";
import { Field } from "../Field/Field";
import { font } from "../font";
import { Screen } from "../Screen/Screen";
import { useTheme } from "../Theme/Theme";
import { Toggle } from "../Toggle/Toggle";
import { size, space } from "../tokens";
import type { SelectProps } from "./Select.types";

export function Select<Value extends string>({
  value,
  onChange,
  options,
  placeholder,
  ...field
}: SelectProps<Value>) {
  const { colors, scheme } = useTheme();
  const [isListOpen, setIsListOpen] = useState(false);
  const picked = options.find((option) => option.value === value);

  function pick(option: { value: Value } | undefined) {
    setIsListOpen(false);
    if (option && option.value !== value) onChange(option.value);
  }

  function open() {
    if (Platform.OS !== "ios") return setIsListOpen(true);
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: field.label,
        options: [...options.map((option) => option.label), "Cancel"],
        cancelButtonIndex: options.length,
        tintColor: colors.foreground,
        userInterfaceStyle: scheme,
      },
      (index) => pick(options[index]),
    );
  }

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
          {/* Android has no action sheet. */}
          <Modal
            visible={isListOpen}
            animationType="slide"
            onRequestClose={() => setIsListOpen(false)}
          >
            <View style={[styles.list, { backgroundColor: colors.background }]}>
              <Screen title={field.label}>
                {options.map((option) => (
                  <Toggle
                    key={option.value}
                    on={option.value === value}
                    onChange={() => pick(option)}
                  >
                    {option.label}
                  </Toggle>
                ))}
              </Screen>
            </View>
          </Modal>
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
  list: { flex: 1 },
});
