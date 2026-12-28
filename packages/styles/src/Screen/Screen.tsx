import { Heading } from "../Heading/Heading";
import styles from "./Screen.module.css";
import type { ScreenProps } from "./Screen.types";

export function Screen({ title, children }: ScreenProps) {
  return (
    <main className={styles.screen}>
      <Heading level={1}>{title}</Heading>
      {children}
    </main>
  );
}
