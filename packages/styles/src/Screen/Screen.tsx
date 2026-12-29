import { Heading } from "../Heading/Heading";
import styles from "./Screen.module.css";
import type { ScreenProps } from "./Screen.types";

export function Screen({ title, hideTitle = false, children }: ScreenProps) {
  return (
    <main className={styles.screen}>
      <div className={hideTitle ? styles.hidden : styles.title}>
        <Heading level={1}>{title}</Heading>
      </div>
      {children}
    </main>
  );
}
