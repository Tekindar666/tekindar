"use client";

import type { KeyboardEvent } from "react";
import { Field } from "../Field/Field";
import styles from "./TextField.module.css";
import type { TextFieldProps } from "./TextField.types";

export function TextField({
  value,
  onChange,
  onSubmit,
  placeholder,
  multiline = false,
  ...field
}: TextFieldProps) {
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
            className={`${control.className} ${styles.multiline}`}
            rows={3}
            placeholder={placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <input
            {...control}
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
