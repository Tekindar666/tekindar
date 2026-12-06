import type { ComponentProps, CSSProperties } from "react";
import { tokens } from "../tokens";

type TextVariant = "body" | "heading" | "muted" | "label";
type Props = ComponentProps<"p"> & {
  as?: "p" | "span" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  variant?: TextVariant;
};

const styles: Record<TextVariant, CSSProperties> = {
  body: { fontSize: 16, fontWeight: 600, lineHeight: "24px" },
  heading: { fontSize: 24, fontWeight: 700, lineHeight: "30px" },
  muted: { color: tokens.color.muted, fontSize: 14, lineHeight: "22px" },
  label: {
    color: tokens.color.muted,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: "18px",
  },
};

export function Text({ as, variant = "body", style, ...props }: Props) {
  const Element = as ?? (variant === "heading" ? "h2" : "p");
  return (
    <Element
      {...props}
      style={{
        margin: 0,
        color: tokens.color.foreground,
        fontFamily: "inherit",
        ...styles[variant],
        ...style,
      }}
    />
  );
}
