import type { ElementType } from "react";
import styles from "./ListItem.module.css";
import type { ListItemProps } from "./ListItem.types";

// Not "use client", although it has onPress: a server page can only pass next/link to a component
// that also runs on the server.
export function ListItem({ title, detail, href, link, onPress, children }: ListItemProps) {
  const Anchor: ElementType = link ?? "a";
  const texts = (
    <>
      <span className={styles.title}>{title}</span>
      {detail && <span className={styles.detail}>{detail}</span>}
    </>
  );
  const pressable = `${styles.texts} ${styles.pressable}`;

  return (
    <li className={styles.item}>
      {href !== undefined ? (
        <Anchor href={href} className={pressable}>
          {texts}
        </Anchor>
      ) : onPress ? (
        <button type="button" className={pressable} onClick={() => onPress()}>
          {texts}
        </button>
      ) : (
        <div className={styles.texts}>{texts}</div>
      )}
      {children}
    </li>
  );
}
