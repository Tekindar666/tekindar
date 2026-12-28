"use client";

import styles from "./Switch.module.css";
import type { SwitchProps } from "./Switch.types";

export function Switch({ label, on, onChange, disabled = false, style }: SwitchProps) {
  return (
    <label className={styles.switch} style={style}>
      {label}
      <input
        type="checkbox"
        role="switch"
        className={styles.track}
        checked={on}
        aria-checked={on}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}
