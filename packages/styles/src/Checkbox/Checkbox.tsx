"use client";

import styles from "./Checkbox.module.css";
import type { CheckboxProps } from "./Checkbox.types";

export function Checkbox({ label, on, onChange, disabled = false, style }: CheckboxProps) {
  return (
    <label className={styles.checkbox} style={style}>
      <input
        type="checkbox"
        className={styles.box}
        checked={on}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}
