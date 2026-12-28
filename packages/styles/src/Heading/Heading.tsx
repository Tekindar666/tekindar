import styles from "./Heading.module.css";
import type { HeadingProps } from "./Heading.types";

export function Heading({ level = 2, children, style }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag className={styles.heading} data-level={level} style={style}>
      {children}
    </Tag>
  );
}
