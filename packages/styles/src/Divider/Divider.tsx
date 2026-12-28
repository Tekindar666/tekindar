import styles from "./Divider.module.css";
import type { DividerProps } from "./Divider.types";

export function Divider({ style }: DividerProps) {
  return <hr className={styles.divider} style={style} />;
}
