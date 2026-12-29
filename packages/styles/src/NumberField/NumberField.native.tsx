import { useState } from "react";
import { TextInput } from "react-native";
import { Field } from "../Field/Field";
import { useInputLook } from "../Field/input";
import type { NumberFieldProps } from "./NumberField.types";

function toText(value: number | null) {
  return Number.isFinite(value) ? String(value) : "";
}

function toNumber(text: string) {
  if (text.trim() === "") return null;
  // The number pad has a comma in regions that write decimals with one.
  const number = Number(text.replace(",", "."));
  return Number.isFinite(number) ? number : NaN;
}

export function NumberField({ value, onChange, placeholder, ...field }: NumberFieldProps) {
  const look = useInputLook();
  // Kept as text, because "1." and "-" aren't numbers yet.
  const [text, setText] = useState(() => toText(value));
  const isNumberOrEmpty = value === null || Number.isFinite(value);
  if (isNumberOrEmpty && toNumber(text) !== value) setText(toText(value));

  return (
    <Field {...field}>
      {(control) => (
        <TextInput
          {...control}
          {...look}
          autoComplete="off"
          keyboardType="numeric"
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
