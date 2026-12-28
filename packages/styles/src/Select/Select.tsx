"use client";

import { Field } from "../Field/Field";
import styles from "./Select.module.css";
import type { SelectProps } from "./Select.types";

export function Select<Value extends string>({
  value,
  onChange,
  options,
  placeholder,
  ...field
}: SelectProps<Value>) {
  return (
    <Field {...field}>
      {(control) => (
        <div className={styles.wrapper}>
          <select
            {...control}
            className={`${control.className} ${styles.select}`}
            data-empty={value === null}
            value={value ?? ""}
            onChange={(event) => {
              const picked = options.find((option) => option.value === event.target.value);
              if (picked) onChange(picked.value);
            }}
          >
            {value === null && (
              <option value="" disabled hidden>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </Field>
  );
}
