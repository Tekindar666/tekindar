import styles from "./Tag.module.css";
import type { TagProps } from "./Tag.types";

export function Tag({ children, style }: TagProps) {
  return (
    <span className={styles.tag} style={style}>
      {children}
    </span>
  );
}
