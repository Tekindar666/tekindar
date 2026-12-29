import styles from "./List.module.css";
import type { ListProps } from "./List.types";

export function List({ children, style }: ListProps) {
  return (
    // Safari drops the list role when the bullets are hidden, so it's set again.
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles
    <ul role="list" className={styles.list} style={style}>
      {children}
    </ul>
  );
}
