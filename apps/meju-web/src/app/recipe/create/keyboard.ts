import type { KeyboardEvent } from "react";

type Navigation = {
  key: string;
  modified: boolean;
  composing: boolean;
  multiline: boolean;
  start: number | null;
  end: number | null;
  length: number;
};

export function fieldDirection({
  key,
  modified,
  composing,
  multiline,
  start,
  end,
  length,
}: Navigation): -1 | 0 | 1 {
  if (modified || composing || (key !== "ArrowUp" && key !== "ArrowDown")) return 0;
  if (multiline && (start !== end || (key === "ArrowUp" ? start !== 0 : end !== length))) return 0;
  return key === "ArrowUp" ? -1 : 1;
}

type FieldKeyEvent = Pick<
  KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  "target" | "key" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey" | "preventDefault"
> & { nativeEvent: Pick<globalThis.KeyboardEvent, "isComposing"> };

export function navigateFields(event: FieldKeyEvent) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return;
  const direction = fieldDirection({
    key: event.key,
    modified: event.altKey || event.ctrlKey || event.metaKey || event.shiftKey,
    composing: event.nativeEvent.isComposing,
    multiline: target instanceof HTMLTextAreaElement,
    start: target.selectionStart,
    end: target.selectionEnd,
    length: target.value.length,
  });
  if (direction === 0) return;
  const group = target.closest("[data-field-group]");
  if (!group) return;
  const fields = Array.from(
    group.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      "input:not(:disabled), textarea:not(:disabled)",
    ),
  );
  const index = fields.indexOf(target);
  if (index < 0) return;
  const next = fields[index + direction];
  if (next || target.type === "number") event.preventDefault();
  next?.focus();
}
