import type { ComponentProps, CSSProperties } from "react";
import { tokens } from "../tokens";
import styles from "./ReadingPage.module.css";

export function ReadingPage({
  className,
  style,
  ...props
}: ComponentProps<"main">) {
  const pageStyle: CSSProperties & Record<`--${string}`, string> = {
    "--reading-text": tokens.color.foreground,
    "--reading-muted": tokens.color.muted,
    ...style,
  };
  return (
    <main
      {...props}
      className={[styles.page, className].filter(Boolean).join(" ")}
      style={pageStyle}
    />
  );
}

export function ChronologicalList({
  className,
  ...props
}: ComponentProps<"ul">) {
  return (
    <ul
      {...props}
      className={[styles.list, className].filter(Boolean).join(" ")}
    />
  );
}
