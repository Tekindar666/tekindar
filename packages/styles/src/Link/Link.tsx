import type { ElementType } from "react";
import styles from "./Link.module.css";
import type { LinkProps } from "./Link.types";

export function Link({ href, link, children, style }: LinkProps) {
  const Anchor: ElementType = link ?? "a";
  return (
    <Anchor href={href} className={styles.link} style={style}>
      {children}
    </Anchor>
  );
}
