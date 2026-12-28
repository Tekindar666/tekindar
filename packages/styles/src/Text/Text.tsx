import styles from "./Text.module.css";
import type { TextProps } from "./Text.types";

export function Text({ size = "md", muted = false, children, style }: TextProps) {
  return (
    <p className={styles.text} data-size={size} data-muted={muted} style={style}>
      {children}
    </p>
  );
}
