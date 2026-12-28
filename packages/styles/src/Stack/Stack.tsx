import styles from "./Stack.module.css";
import type { StackProps } from "./Stack.types";

export function Stack({
  direction = "column",
  gap = "md",
  align = direction === "row" ? "center" : "stretch",
  justify = "start",
  wrap = false,
  children,
  style,
}: StackProps) {
  return (
    <div
      className={styles.stack}
      data-direction={direction}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap}
      style={{ gap: `var(--ts-space-${gap})`, ...style }}
    >
      {children}
    </div>
  );
}
