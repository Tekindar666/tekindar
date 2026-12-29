import { useSyncExternalStore } from "react";
import { duration } from "../tokens";

type Toast = { id: number; message: string };

let current: Toast | null = null;
let count = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function change(next: Toast | null) {
  current = next;
  for (const listener of listeners) listener();
}

export function showToast(message: string) {
  clearTimeout(timer);
  // The delay is for toasts that come with the end of a Dialog. Until it's gone, the page behind it
  // is hidden from screen readers, and a message that appears there isn't announced.
  timer = setTimeout(() => {
    count += 1;
    change({ id: count, message });
    timer = setTimeout(() => change(null), duration.toast);
  }, 100);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The toast to show now. Its id changes when the same message comes again. */
export function useCurrentToast() {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => null,
  );
}
