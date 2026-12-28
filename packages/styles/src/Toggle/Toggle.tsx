"use client";

import styles from "./Toggle.module.css";
import type { ToggleProps } from "./Toggle.types";

export function Toggle({ on, onChange, children, style }: ToggleProps) {
  return (
    <button
      type="button"
      className={styles.toggle}
      aria-pressed={on}
      onClick={() => onChange(!on)}
      style={style}
    >
      {children}
    </button>
  );
}
