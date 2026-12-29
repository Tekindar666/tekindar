import { StyleSheet, TextInput, useWindowDimensions } from "react-native";
import { Field } from "../Field/Field";
import { useInputLook } from "../Field/input";
import { fontSize, lineHeight } from "../tokens";
import type { TextFieldProps } from "./TextField.types";

export function TextField({
  value,
  onChange,
  onSubmit,
  placeholder,
  multiline = false,
  ...field
}: TextFieldProps) {
  const look = useInputLook();
  const { fontScale } = useWindowDimensions();
  const line = fontSize.md * lineHeight.body * fontScale;

  return (
    <Field {...field}>
      {(control) => (
        <TextInput
          {...control}
          {...look}
          autoComplete="off"
          editable={!field.disabled}
          placeholder={placeholder}
          value={value}
          onChangeText={onChange}
          {...(multiline
            ? {
                multiline,
                style: [
                  look.style,
                  styles.multiline,
                  { minHeight: 3 * line, maxHeight: 12 * line },
                ],
              }
            : {
                returnKeyType: "done",
                // Keeps the keyboard open after onSubmit, to add the next item.
                submitBehavior: onSubmit ? "submit" : "blurAndSubmit",
                onSubmitEditing: () => onSubmit?.(),
              })}
        />
      )}
    </Field>
  );
}

const styles = StyleSheet.create({
  multiline: { textAlignVertical: "top" },
});
