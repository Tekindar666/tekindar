import { useImperativeHandle, useRef } from "react";
import { StyleSheet, TextInput, useWindowDimensions, type TextInputInstance } from "react-native";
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
  rows,
  size = "md",
  verbatim = false,
  ref,
  ...field
}: TextFieldProps) {
  const look = useInputLook();
  const { fontScale } = useWindowDimensions();
  const textSize = size === "lg" ? fontSize.xl : fontSize.md;
  const line = textSize * lineHeight.body * fontScale;

  const inputRef = useRef<TextInputInstance>(null);
  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);

  return (
    <Field {...field}>
      {(control) => (
        <TextInput
          {...control}
          {...look}
          ref={inputRef}
          style={[
            look.style,
            { fontSize: textSize },
            multiline && styles.multiline,
            multiline &&
              (rows ? { minHeight: rows * line } : { minHeight: 3 * line, maxHeight: 12 * line }),
          ]}
          autoComplete="off"
          {...(verbatim && { autoCapitalize: "none", autoCorrect: false })}
          editable={!field.disabled}
          placeholder={placeholder}
          value={value}
          onChangeText={onChange}
          {...(multiline
            ? { multiline }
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
