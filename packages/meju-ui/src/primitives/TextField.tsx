"use client";

import { useId, type ComponentProps, type CSSProperties } from "react";
import { tokens } from "../tokens";

type Props = { label: string } & (
  | (ComponentProps<"input"> & { multiline?: false })
  | (ComponentProps<"textarea"> & { multiline: true })
);

export function TextField({ label, ...props }: Props) {
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const inputStyle: CSSProperties = {
    boxSizing: "border-box",
    width: "100%",
    minWidth: 0,
    minHeight: props.multiline ? 140 : 44,
    border: 0,
    borderRadius: tokens.radius.md,
    background: tokens.color.surface,
    color: tokens.color.foreground,
    fontFamily: "inherit",
    fontSize: 16,
    padding: `${tokens.spacing[2]}px ${tokens.spacing[3]}px`,
    ...props.style,
  };

  let input;
  if (props.multiline) {
    const { multiline: _multiline, ...textareaProps } = props;
    input = <textarea {...textareaProps} id={id} style={{ resize: "vertical", ...inputStyle }} />;
  } else {
    const { multiline: _multiline, ...inputProps } = props;
    input = <input {...inputProps} id={id} style={inputStyle} />;
  }

  return (
    <div style={{ display: "grid", gap: tokens.spacing[2] }}>
      <label htmlFor={id} style={{ color: tokens.color.foreground, fontSize: 14, fontWeight: 600 }}>
        {label}
      </label>
      {input}
    </div>
  );
}
