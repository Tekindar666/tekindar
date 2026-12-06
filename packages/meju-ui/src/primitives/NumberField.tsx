"use client";

import { useId, type ComponentProps } from "react";
import { tokens } from "../tokens";
import styles from "./primitives.module.css";

type Props = Omit<ComponentProps<"input">, "type"> & {
  label: string;
  unit: string;
};

export function NumberField({ label, unit, id: providedId, style, className, ...props }: Props) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const unitId = `${id}-unit`;

  return (
    <div style={{ display: "grid", gap: tokens.spacing[2], minWidth: 0 }}>
      <label htmlFor={id} style={{ fontSize: 12, color: tokens.color.muted }}>
        {label}
      </label>
      <div style={{ display: "flex", alignItems: "baseline", gap: tokens.spacing[2] }}>
        <input
          {...props}
          id={id}
          type="number"
          className={[styles.numberInput, className].filter(Boolean).join(" ")}
          aria-describedby={[props["aria-describedby"], unitId].filter(Boolean).join(" ")}
          style={{
            width: "100%",
            minWidth: 0,
            minHeight: 44,
            padding: `${tokens.spacing[2]}px 0`,
            border: 0,
            borderBottom: `1px solid ${tokens.color.border}`,
            borderRadius: 0,
            background: "transparent",
            color: tokens.color.foreground,
            fontFamily: "inherit",
            fontSize: 28,
            fontWeight: 400,
            ...style,
          }}
        />
        <span id={unitId} style={{ fontSize: 12, color: tokens.color.muted }}>
          {unit}
        </span>
      </div>
    </div>
  );
}
