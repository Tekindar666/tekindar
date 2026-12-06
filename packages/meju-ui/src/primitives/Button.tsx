import type { ComponentProps } from "react";
import { tokens } from "../tokens";
import styles from "./primitives.module.css";

type Props = ComponentProps<"button"> & {
  label?: string;
  variant?: "primary" | "quiet";
};

export function Button({
  label,
  children,
  variant = "primary",
  type = "button",
  className,
  style,
  ...props
}: Props) {
  return (
    <button
      {...props}
      type={type}
      data-variant={variant}
      className={[styles.button, className].filter(Boolean).join(" ")}
      style={{
        alignSelf: "flex-start",
        justifySelf: "start",
        border: 0,
        borderRadius: tokens.radius.sm,
        padding: `${tokens.spacing[2]}px ${tokens.spacing[4]}px`,
        background: "transparent",
        color: tokens.color.foreground,
        fontFamily: "inherit",
        fontSize: 14,
        fontWeight: 600,
        lineHeight: "20px",
        cursor: props.disabled ? "not-allowed" : "pointer",
        opacity: props.disabled ? 0.5 : 1,
        ...style,
      }}
    >
      {children ?? label}
    </button>
  );
}
