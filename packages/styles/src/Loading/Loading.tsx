import styles from "./Loading.module.css";
import type { LoadingProps } from "./Loading.types";

export function Loading({ label = "Loading", style }: LoadingProps) {
  return (
    <output className={styles.loading} style={style}>
      {label}
    </output>
  );
}
