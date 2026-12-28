"use client";

import styles from "./Button.module.css";
import type { ButtonProps } from "./Button.types";

export function Button({
  variant = "default",
  onPress,
  label,
  loading = false,
  disabled = false,
  children,
  style,
}: ButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      data-variant={variant}
      aria-label={label}
      aria-busy={loading || undefined}
      // Not `disabled` while loading: that would drop keyboard focus.
      aria-disabled={loading || undefined}
      disabled={disabled}
      onClick={() => {
        if (!loading) onPress();
      }}
      style={style}
    >
      {children}
    </button>
  );
}
