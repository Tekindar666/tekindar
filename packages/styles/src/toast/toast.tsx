"use client";

import { createContext, useContext, type ReactNode } from "react";
import { showToast, useCurrentToast } from "./store";
import styles from "./toast.module.css";

export function toast(message: string) {
  showToast(message);
}

const InsideTheme = createContext(false);

/** Internal: Theme's children, and the toasts if it's the outermost Theme. */
export function ToastArea({ children }: { children: ReactNode }) {
  const isOutermost = !useContext(InsideTheme);
  return (
    <InsideTheme value={true}>
      {children}
      {isOutermost && <Toasts />}
    </InsideTheme>
  );
}

/**
 * Internal: where toasts show up. A Dialog has its own on top of the one in Theme, because the page
 * behind it is dimmed and hidden from screen readers.
 */
export function Toasts() {
  const current = useCurrentToast();
  return (
    <output className={styles.toasts}>
      {current && (
        <span key={current.id} className={styles.toast}>
          {current.message}
        </span>
      )}
    </output>
  );
}
