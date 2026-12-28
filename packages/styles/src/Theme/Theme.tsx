import styles from "./Theme.module.css";
import type { ThemeProps } from "./Theme.types";
import { themeVariables } from "./variables";

export function Theme({ palette = "zen", mode = "system", children }: ThemeProps) {
  return (
    <div className={styles.theme} data-mode={mode} style={themeVariables(palette)}>
      {children}
    </div>
  );
}
