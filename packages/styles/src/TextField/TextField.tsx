"use client";

import { useImperativeHandle, useRef, type KeyboardEvent } from "react";
import { Field } from "../Field/Field";
import styles from "./TextField.module.css";
import type { TextFieldProps } from "./TextField.types";

export function TextField({
  value,
  onChange,
  onSubmit,
  placeholder,
  multiline = false,
  rows,
  size = "md",
  verbatim = false,
  ref,
  ...field
}: TextFieldProps) {
  const inputRef = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useImperativeHandle(ref, () => ({ focus: () => inputRef.current?.focus() }), []);

  const typing = verbatim && { autoCapitalize: "none", autoCorrect: "off", spellCheck: false };

  function submitOnEnter(event: KeyboardEvent) {
    if (event.key !== "Enter" || !onSubmit) return;
    event.preventDefault();
    // This Enter picks a word in a Chinese or Japanese keyboard. Safari only reports it as 229.
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    onSubmit();
  }

  return (
    <Field {...field}>
      {(control) =>
        multiline ? (
          <textarea
            {...control}
            {...typing}
            ref={inputRef}
            className={`${control.className} ${styles.text} ${styles.multiline}`}
            data-size={size}
            rows={rows ?? 3}
            style={rows ? { minHeight: `${rows}lh`, maxHeight: "none" } : undefined}
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <input
            {...control}
            {...typing}
            ref={inputRef}
            className={`${control.className} ${styles.text}`}
            data-size={size}
            type="text"
            autoComplete="off"
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={submitOnEnter}
          />
        )
      }
    </Field>
  );
}
