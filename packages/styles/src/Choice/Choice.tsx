"use client";

import { useId } from "react";
import fieldStyles from "../Field/Field.module.css";
import styles from "./Choice.module.css";
import type { ChoiceProps } from "./Choice.types";

export function Choice<Value extends string>({
  label,
  value,
  onChange,
  options,
  style,
}: ChoiceProps<Value>) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className={fieldStyles.field} style={style}>
      <span id={id} className={fieldStyles.label}>
        {label}
      </span>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={id}
              className={styles.radio}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span className={styles.text}>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
