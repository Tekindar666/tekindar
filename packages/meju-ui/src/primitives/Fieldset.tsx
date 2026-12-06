import type { ComponentProps, ReactNode } from "react";
import { tokens } from "../tokens";

type Props = ComponentProps<"fieldset"> & {
  legend: ReactNode;
};

export function Fieldset({ legend, children, style, ...props }: Props) {
  return (
    <fieldset
      {...props}
      style={{
        minWidth: 0,
        margin: 0,
        padding: tokens.spacing[4],
        border: 0,
        borderRadius: tokens.radius.md,
        color: tokens.color.foreground,
        ...style,
      }}
    >
      <legend
        style={{
          padding: `0 ${tokens.spacing[2]}px`,
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        {legend}
      </legend>
      <div style={{ display: "grid", gap: tokens.spacing[4] }}>
        {children}
      </div>
    </fieldset>
  );
}
