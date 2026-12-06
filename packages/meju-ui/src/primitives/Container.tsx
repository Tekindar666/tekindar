import type { ComponentProps, CSSProperties } from "react";
import styles from "./primitives.module.css";

type Props = ComponentProps<"div"> & {
  compactPadding?: number;
  widePadding?: number;
};

export function Container({
  compactPadding = 20,
  widePadding = 32,
  className,
  style,
  ...props
}: Props) {
  const containerStyle = {
    "--compact-padding": `${compactPadding}px`,
    "--wide-padding": `${widePadding}px`,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    width: "100%",
    maxWidth: 1120,
    marginInline: "auto",
    ...style,
  } as CSSProperties;

  return (
    <div
      {...props}
      className={[styles.container, className].filter(Boolean).join(" ")}
      style={containerStyle}
    />
  );
}
