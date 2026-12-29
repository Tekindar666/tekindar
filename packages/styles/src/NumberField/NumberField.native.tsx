import { useState } from "react";
import { Platform, TextInput } from "react-native";
import { Field } from "../Field/Field";
import { useInputLook } from "../Field/input";
import type { NumberFieldProps } from "./NumberField.types";

function toText(value: number | null) {
  return value === null || !Number.isFinite(value) ? "" : String(value);
}

function toNumber(text: string) {
  const number = Number(text);
  return text.trim() === "" || !Number.isFinite(number) ? null : number;
}

export function NumberField({ value, onChange, placeholder, ...field }: NumberFieldProps) {
  const look = useInputLook();
  // Kept as text, because "1." and "-" aren't numbers yet.
  const [text, setText] = useState(() => toText(value));
  if (toNumber(text) !== toNumber(toText(value))) setText(toText(value));

  return (
    <Field {...field}>
      {(control) => (
        <TextInput
          {...control}
          {...look}
          autoComplete="off"
          // The number pad on iOS has no minus.
          keyboardType={Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric"}
          returnKeyType="done"
          editable={!field.disabled}
          placeholder={placeholder}
          value={text}
          onChangeText={(next) => {
            setText(next);
            onChange(toNumber(next));
          }}
        />
      )}
    </Field>
  );
}
