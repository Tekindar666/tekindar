import { Text } from "../Text/Text";
import styles from "./EmptyState.module.css";
import type { EmptyStateProps } from "./EmptyState.types";

export function EmptyState({ title, hint, action, style }: EmptyStateProps) {
  return (
    <div className={styles.empty} style={style}>
      <Text>{title}</Text>
      {hint && (
        <Text size="sm" muted>
          {hint}
        </Text>
      )}
      {action}
    </div>
  );
}
