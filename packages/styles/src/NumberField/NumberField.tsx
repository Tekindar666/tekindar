"use client";

import { Field } from "../Field/Field";
import styles from "./NumberField.module.css";
import type { NumberFieldProps } from "./NumberField.types";

export function NumberField({ value, onChange, placeholder, ...field }: NumberFieldProps) {
  return (
    <Field {...field}>
      {(control) => (
        <input
          {...control}
          className={`${control.className} ${styles.number}`}
          type="number"
          step="any"
          autoComplete="off"
          placeholder={placeholder}
          value={value ?? ""}
          onChange={(event) => {
            const next = event.target.valueAsNumber;
            onChange(Number.isNaN(next) ? null : next);
          }}
          // Scrolling over a focused number input would change its value.
          onWheel={(event) => event.currentTarget.blur()}
        />
      )}
    </Field>
  );
}
